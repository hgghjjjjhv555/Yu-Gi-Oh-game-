import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, {
  OcgLocation, OcgMessageType, OcgPosition, OcgResponseType, SelectIdleCMDAction,
  type OcgResponse,
} from 'ocgcore-wasm';
import { cardCatalog, type Bundle } from '../../src/ocgcore/data';
import { decision } from '../../src/ocgcore/choices';
import { openDuel } from '../../src/ocgcore/session';
import { validResponseFor } from '../../src/multiplayer/lockstep';

// Integration-tier fixture: `npm run prepare:ocgcore` generates both duel.json.gz and data.json.gz.
// This authentic off-catalog Ritual scenario intentionally reads the full data.json.gz bundle.
const readFullBundle = (): Bundle =>
  JSON.parse(gunzipSync(readFileSync('assets/ocgcore/data.json.gz')).toString('utf8'));

test('Soul Exchange forces the opponent monster into the original End of the World Ritual material selection', { timeout: 30000 }, async () => {
  const bundle = readFullBundle();
  const soulExchange = 68005187;
  const endOfWorld = 8198712;
  const demise = 72426662;
  const vorseRaider = 14898066;
  const battleOx = 5053103;
  const required = [soulExchange, endOfWorld, demise, vorseRaider, battleOx];
  for (const code of required) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned full OCGCore CDB must contain original card passcode ' + code);
  }

  const soulLua = bundle.scripts['c' + soulExchange + '.lua'] ?? '';
  const ritualSpellLua = bundle.scripts['c' + endOfWorld + '.lua'] ?? '';
  const ritualLua = bundle.scripts['proc_ritual.lua'] ?? '';
  assert.match(soulLua, /EFFECT_EXTRA_RELEASE/,
    'the original Soul Exchange script must grant EFFECT_EXTRA_RELEASE to its target');
  assert.match(ritualSpellLua, /Ritual\.AddProcEqualCode\(c,nil,nil,72426662,46427957\)/,
    'the original End of the World script must register its official Ritual procedure');
  assert.match(ritualLua, /local extra_mat_g=mg:Filter\(ExtraReleaseFilter,nil,tp\)/,
    'the shared Ritual helper must collect opponent-controlled extra-release materials');
  assert.match(ritualLua, /mat=aux\.SelectUnselectGroup\(/,
    'forced Ritual materials must use SelectUnselectGroup rather than SELECT_SUM');

  const { codeFor } = cardCatalog(bundle);
  const debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value) ? Number(value) : 0)
    ? Number(value) : codeFor(value);
  const blueEyesRow = bundle.cards.find(row => row.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyesRow, 'the pinned full OCGCore CDB must contain Blue-Eyes White Dragon for the duel Deck');
  const blueEyes = Number(blueEyesRow.id);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000,
    [BigInt('20261210'), 151n, 157n, 163n], {
      hand: [String(soulExchange), String(endOfWorld), String(demise)],
      monsters: [String(vorseRaider)],
      traps: [],
      opponentMonsters: [String(battleOx)],
      extra: [],
      codeFor: debugCodeFor,
    });

  let soulActivated = false;
  let ritualActivated = false;
  let soulTargetCount = 0;
  let demisePromptSelectionCount = 0;
  let materialPromptCount = 0;
  let injectedInvalidFinish = false;
  let invalidRetryCount = 0;
  let forcedOpponentMaterialSelected = false;
  let ownMaterialSelected = false;
  let ritualFinished = false;
  let ownMaterialMovedToGrave = false;
  let forcedMaterialMovedToGrave = false;
  let demiseSummoned = false;
  let chainEnds = 0;
  const promptHistory: Array<Record<string, unknown>> = [];
  // Keep every Ritual material prompt separately: the duel can continue for many turns after a failed procedure,
  // so a rolling promptHistory tail would otherwise discard the exact choices needed to diagnose the first failure.
  const materialPromptHistory: Array<Record<string, unknown>> = [];
  let ritualFollowupCapture = 0;
  const ritualFollowupHistory: Array<Record<string, unknown>> = [];
  const tracedLocations = [OcgLocation.DECK, OcgLocation.HAND, OcgLocation.MZONE, OcgLocation.SZONE, OcgLocation.GRAVE, OcgLocation.REMOVED, OcgLocation.EXTRA] as const;
  const fullZoneSnapshot = () => ([0, 1] as const).map(controller => ({
    controller,
    zones: tracedLocations.map(location => ({
      location: OcgLocation[location],
      cards: session.cards(controller, location).flatMap((card, sequence) => card ? [{
        code: card.code, name: nameForCode(card.code), sequence,
        reason: session.moveReason({ controller, location, sequence }, card.code),
      }] : []),
    })),
  }));

  const cards = (controller: 0 | 1, location: OcgLocation) =>
    session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 220; guard++) {
      const next = session.advance();
      // Core completes this SelectUnselectGroup automatically once its forced material is selected;
      // it does not necessarily issue a separate SELECT_UNSELECT_CARD finish response.
      // Confirm completion from the actual card moves, not from the test's local decision flags.
      for (const message of next.messages) {
        if (message.type !== OcgMessageType.MOVE) continue;
        if (message.card === vorseRaider
          && message.from?.location === OcgLocation.MZONE
          && message.to?.location === OcgLocation.GRAVE) ownMaterialMovedToGrave = true;
        if (message.card === battleOx
          && message.from?.location === OcgLocation.MZONE
          && message.to?.location === OcgLocation.GRAVE) forcedMaterialMovedToGrave = true;
        if (message.card === demise
          && message.from?.location === OcgLocation.HAND
          && message.to?.location === OcgLocation.MZONE) demiseSummoned = true;
      }
      ritualFinished = ownMaterialMovedToGrave && forcedMaterialMovedToGrave && demiseSummoned;
      if (ritualFollowupCapture > 0) {
        ritualFollowupHistory.push({
          step: 13 - ritualFollowupCapture,
          ended: next.ended,
          retry: next.retry,
          promptType: next.prompt ? OcgMessageType[next.prompt.type] : null,
          promptPlayer: next.prompt?.player ?? null,
          messages: next.messages.map(message => JSON.parse(JSON.stringify(message, (_key, value) => typeof value === 'bigint' ? value.toString() : value))),
          zones: fullZoneSnapshot(),
        });
        ritualFollowupCapture--;
      }
      if (next.retry) invalidRetryCount++;
      if (next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnds++;
        if (ritualFinished) break;
      }
      if (!ritualFinished) assert.equal(next.ended, false,
        'the test duel must remain active until the original Ritual materials are sent and Demise is summoned; ended snapshot=' + JSON.stringify({
          guard,
          messages: next.messages.map(message => JSON.parse(JSON.stringify(message, (_key, value) => typeof value === 'bigint' ? value.toString() : value))),
          flags: { soulActivated, ritualActivated, soulTargetCount, demisePromptSelectionCount, materialPromptCount,
            injectedInvalidFinish, invalidRetryCount, forcedOpponentMaterialSelected, ownMaterialSelected, ritualFinished, chainEnds },
          zones: fullZoneSnapshot(),
          promptHistory: promptHistory.slice(-40),
          materialPromptHistory,
          ritualFollowupHistory,
        }));
      const prompt = next.prompt;
      assert.ok(prompt, 'the live Core must provide its next player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let materialBranch = 'not-material-prompt';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !soulActivated) {
          const choice = mapped.choices.find(item => item.response.type === OcgResponseType.SELECT_IDLECMD
            && item.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[item.response.index]?.code === soulExchange);
          assert.ok(choice, 'player 0 must be offered the original Soul Exchange activation');
          soulActivated = true;
          response = choice.response;
        } else if (prompt.player === 0 && soulActivated && !ritualActivated) {
          const choice = mapped.choices.find(item => item.response.type === OcgResponseType.SELECT_IDLECMD
            && item.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[item.response.index]?.code === endOfWorld);
          assert.ok(choice, 'after Soul Exchange resolves, player 0 must be offered End of the World');
          ritualActivated = true;
          response = choice.response;
        } else {
          const pass = mapped.choices.find(item => item.response.type === OcgResponseType.SELECT_IDLECMD
            && item.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(pass, 'the other player must be able to pass the optional turn window');
          response = pass.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        // The two expected target prompts are Soul Exchange's Battle Ox and the Ritual's Demise.
        // Later SELECT_CARD prompts belong to subsequent effects and must use their live bounds,
        // not be mistaken for a second Demise-target prompt.
        const targetCode = soulTargetCount === 0 ? battleOx
          : demisePromptSelectionCount === 0 ? demise : undefined;
        if (targetCode === undefined) {
          const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
          assert.ok(mapped.selection?.valid(indices),
            'subsequent SELECT_CARD prompt must satisfy its live Core bounds');
          response = mapped.selection!.response(indices);
        } else {
          const index = prompt.selects.findIndex(card => card.code === targetCode);
          if (index < 0) {
            const promptSnapshot = {
              expectedCode: targetCode,
              promptType: OcgMessageType[prompt.type],
              player: prompt.player,
              candidates: prompt.selects.map(card => ({
                code: card.code, name: nameForCode(card.code), controller: card.controller,
                location: card.location, sequence: card.sequence,
              })),
              player0Hand: cards(0, OcgLocation.HAND),
              player0MonsterZone: cards(0, OcgLocation.MZONE),
              player1Hand: cards(1, OcgLocation.HAND),
              player1MonsterZone: cards(1, OcgLocation.MZONE),
              soulActivated, soulTargetCount, ritualActivated, demisePromptSelectionCount,
              fullZones: fullZoneSnapshot(),
              promptHistory: promptHistory.slice(-220),
            };
            assert.ok(index >= 0,
              'the live target prompt must contain expected card ' + targetCode + '; observed=' + JSON.stringify(promptSnapshot));
          }
          assert.ok(mapped.selection?.valid([index]), 'Adapter selection bounds must accept target ' + targetCode);
          response = mapped.selection!.response([index]);
          if (targetCode === battleOx) soulTargetCount++;
          else demisePromptSelectionCount++;
        }
      } else if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD) {
        materialPromptCount++;
        assert.equal(prompt.player, 0, 'the Ritual controller must choose materials');
        assert.ok(cards(1, OcgLocation.MZONE).includes(battleOx),
          'the exact opponent Battle Ox must remain under opponent control in MZONE during material selection');
        assert.ok(cards(0, OcgLocation.MZONE).includes(vorseRaider),
          'the exact own Vorse Raider must remain under player 0 control in MZONE during material selection');

        const ownIndex = prompt.select_cards.findIndex(card => card.code === vorseRaider);
        const forcedIndex = prompt.select_cards.findIndex(card => card.code === battleOx);
        const alreadySelected = prompt.unselect_cards.some(card => card.code === battleOx);
        const ownAlreadySelected = prompt.unselect_cards.some(card => card.code === vorseRaider);
        if (!ownMaterialSelected && !ownAlreadySelected && ownIndex >= 0) {
          materialBranch = 'select-own-material';
          const adapterChoice = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_UNSELECT_CARD
            && choice.response.index === ownIndex);
          assert.ok(adapterChoice, 'Adapter must expose the own material as a selectable choice');
          assert.equal(validResponseFor(prompt, adapterChoice.response), true,
            'Lockstep must accept selecting an otherwise legal own material');
          ownMaterialSelected = true;
          response = adapterChoice.response;
        } else if (!injectedInvalidFinish && !alreadySelected) {
          materialBranch = 'attempt-invalid-finish';
          assert.equal(prompt.can_finish, false,
            'the Ritual group must not be finishable while the mandatory opponent material is omitted');
          const invalidFinish = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: null } as const;
          assert.equal(validResponseFor(prompt, invalidFinish), false,
            'Lockstep must reject finishing a Ritual selection that omits the forced opponent card');
          injectedInvalidFinish = true;
          response = invalidFinish;
        } else if (!alreadySelected && forcedIndex >= 0) {
          materialBranch = 'select-forced-opponent-material';
          const adapterChoice = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_UNSELECT_CARD
            && choice.response.index === forcedIndex);
          assert.ok(adapterChoice, 'Adapter must expose the mandatory opponent material as a selectable choice');
          assert.equal(validResponseFor(prompt, adapterChoice.response), true,
            'Lockstep must accept selecting the forced opponent material');
          forcedOpponentMaterialSelected = true;
          response = adapterChoice.response;
        } else if (alreadySelected && (ownAlreadySelected || ownMaterialSelected) && prompt.can_finish) {
          materialBranch = 'finish-valid-material-group';
          forcedOpponentMaterialSelected = true;
          const finish = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_UNSELECT_CARD
            && choice.response.index === null);
          assert.ok(finish, 'Adapter must expose finish only after the forced material condition is satisfied');
          assert.equal(validResponseFor(prompt, finish.response), true,
            'Lockstep must accept finishing only after the forced opponent material is included');
          response = finish.response;
        } else {
          materialBranch = 'fallback-select-other-material';
          const selectable = prompt.select_cards.findIndex(card => card.code !== battleOx && card.code !== vorseRaider);
          assert.ok(selectable >= 0, 'the Ritual must expose a legal next material or finish state');
          response = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: selectable };
        }
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(item => item.response.type === OcgResponseType.SELECT_POSITION
          && item.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'Demise must have a legal face-up Attack Position');
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'fallback response must satisfy live Core bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'the prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }

      assert.ok(response, 'every live prompt must receive a response');
      const serializedMessages = next.messages.map(message => JSON.parse(JSON.stringify(message, (_key, value) => typeof value === 'bigint' ? value.toString() : value)));
      if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD) {
        materialPromptHistory.push({
          promptNumber: materialPromptCount,
          retry: next.retry,
          branch: materialBranch,
          flagsAfterDecision: { ownMaterialSelected, injectedInvalidFinish, forcedOpponentMaterialSelected, ritualFinished },
          player: prompt.player,
          canFinish: prompt.can_finish,
          canCancel: prompt.can_cancel,
          min: prompt.min,
          max: prompt.max,
          selectCards: prompt.select_cards.map(card => ({ code: card.code, name: nameForCode(card.code), controller: card.controller, location: card.location, sequence: card.sequence })),
          unselectCards: prompt.unselect_cards.map(card => ({ code: card.code, name: nameForCode(card.code), controller: card.controller, location: card.location, sequence: card.sequence })),
          response,
          messages: serializedMessages,
          zones: fullZoneSnapshot(),
        });
      }
      promptHistory.push({
        promptType: OcgMessageType[prompt.type],
        player: prompt.player,
        selects: 'selects' in prompt ? prompt.selects.map(card => ({
          code: card.code, controller: card.controller, location: card.location, sequence: card.sequence,
        })) : undefined,
        selectCards: 'select_cards' in prompt ? prompt.select_cards.map(card => ({
          code: card.code, controller: card.controller, location: card.location, sequence: card.sequence,
        })) : undefined,
        unselectCards: 'unselect_cards' in prompt ? prompt.unselect_cards.map(card => ({
          code: card.code, controller: card.controller, location: card.location, sequence: card.sequence,
        })) : undefined,
        response,
        responseActionName: response.type === OcgResponseType.SELECT_IDLECMD ? SelectIdleCMDAction[response.action] : undefined,
        messages: serializedMessages,
        zones: fullZoneSnapshot(),
      });
      session.respond(response);
      if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD && materialBranch === 'select-forced-opponent-material') {
        ritualFollowupCapture = 12;
      }
    }

    assert.ok(soulActivated, 'the original Soul Exchange must be activated');
    assert.equal(soulTargetCount, 1, 'Soul Exchange must target exactly one opponent monster');
    assert.ok(ritualActivated, 'the original End of the World must be activated');
    assert.equal(demisePromptSelectionCount, 1, 'the original Ritual procedure must select one Ritual Monster');
    assert.ok(materialPromptCount >= 2, 'the forced Ritual material flow must expose multiple selection states');
    assert.ok(injectedInvalidFinish, 'the test must attempt to finish while omitting the forced opponent material');
    assert.ok(invalidRetryCount >= 1, 'Core must reject the invalid forced-material completion and retry');
    assert.ok(forcedOpponentMaterialSelected, 'the opponent Battle Ox must be included in the accepted material group');
    assert.ok(ritualFinished, 'the accepted Ritual material selection must be finished');
    assert.ok(chainEnds >= 2, 'both original Spell chains must resolve');

    assert.ok(cards(0, OcgLocation.MZONE).includes(demise),
      'the original End of the World procedure must Ritual Summon Demise');
    assert.ok(!cards(0, OcgLocation.MZONE).includes(vorseRaider),
      'Vorse Raider must leave player 0 MZONE as Ritual material');
    assert.ok(!cards(1, OcgLocation.MZONE).includes(battleOx),
      'the opponent Battle Ox must leave opponent MZONE as forced Ritual material');
    assert.ok(cards(0, OcgLocation.GRAVE).includes(vorseRaider)
      || cards(1, OcgLocation.GRAVE).includes(vorseRaider),
    'Vorse Raider must reach a Graveyard as Ritual material');
    assert.ok(cards(0, OcgLocation.GRAVE).includes(battleOx)
      || cards(1, OcgLocation.GRAVE).includes(battleOx),
    'the exact opponent Battle Ox must reach a Graveyard as Ritual material');
  } finally {
    session.close();
  }
});

test('official Prediction Ritual greater-sum procedure reaches pinned-Core SELECT_SUM and preserves material accounting', { timeout: 30000 }, async () => {
  const bundle = readFullBundle();
  const predictionRitual = 30392583;
  const tarotrei = 94997874;
  const blueEyes = 89631139;
  const battleOx = 5053103;
  for (const code of [predictionRitual, tarotrei, blueEyes, battleOx]) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned full OCGCore CDB must contain original passcode ' + code);
  }
  assert.match(bundle.scripts['c' + predictionRitual + '.lua'] ?? '',
    /Ritual\.AddProcGreaterCode\(c,9,nil,94997874\)/,
    'the official Prediction Ritual script must register the greater-sum Tarotrei procedure');
  assert.match(bundle.scripts['proc_ritual.lua'] ?? '',
    /Duel\.SetSelectedCard\(sg\)[\s\S]*?CheckWithSumGreater/,
    'the pinned official Ritual helper must preserve its selected group before greater-sum validation');

  const { codeFor } = cardCatalog(bundle);
  const blueEyesId = codeFor('ygo_0'); // Blue-Eyes White Dragon catalog ID; passcode is not a catalog ID.
  const debugCodes = new Set([predictionRitual, tarotrei, blueEyes, battleOx]);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyesId), Array(20).fill(blueEyesId)], [[], []], 8000,
    [BigInt('20261212'), 223n, 227n, 229n], {
      hand: [String(predictionRitual), String(tarotrei)],
      monsters: [String(blueEyes), String(battleOx)],
      traps: [], opponentMonsters: [], extra: [], codeFor: debugCodeFor,
    });

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const zones = (controller: 0 | 1, location: OcgLocation) =>
    session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  let spellActivated = false;
  let ritualTargetSelected = false;
  let sumPromptCount = 0;
  let sumPrompt: Record<string, unknown> | undefined;
  let selectedCodes: number[] = [];
  let coreRetries = 0;
  let summoned = false;

  try {
    for (let guard = 0; guard < 180; guard++) {
      const next = session.advance();
      if (next.retry) coreRetries++;
      if (zones(0, OcgLocation.MZONE).includes(tarotrei)) {
        summoned = true;
        break;
      }
      assert.equal(next.ended, false, 'the official Ritual duel must remain active until Tarotrei is summoned');
      const prompt = next.prompt;
      assert.ok(prompt, 'pinned Core must expose the next live prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !spellActivated) {
          const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === predictionRitual);
          assert.ok(activate, 'the original Prediction Ritual must be activatable from the live hand');
          spellActivated = true;
          response = activate.response;
        } else {
          const pass = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(pass, 'the other player must have a legal End Phase action');
          response = pass.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const index = prompt.selects.findIndex(card => card.code === tarotrei);
        assert.ok(index >= 0, 'the original Ritual target prompt must expose Tarotrei');
        assert.ok(mapped.selection?.valid([index]), 'Adapter must accept the original Tarotrei target');
        ritualTargetSelected = true;
        response = mapped.selection!.response([index]);
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(sumPromptCount, 1, 'the official greater-sum procedure must issue one SELECT_SUM prompt');
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 9, 'Tarotrei is the Level-9 Ritual target');
        assert.equal(prompt.select_max, 1, 'RITPROC_GREATER must set the pinned Core SELECT_SUM greater-than flag (wire value 1)');
        const candidates = prompt.selects.map(card => ({
          code: card.code, amount: card.amount, controller: card.controller,
          location: card.location, sequence: card.sequence,
        }));
        const mandatory = prompt.selects_must.map(card => ({
          code: card.code, amount: card.amount, controller: card.controller,
          location: card.location, sequence: card.sequence,
        }));
        sumPrompt = { amount: prompt.amount, selectMax: prompt.select_max, min: prompt.min,
          max: prompt.max, mandatory, candidates };
        console.info('[RITUAL_GREATER_SELECT_SUM]', JSON.stringify(sumPrompt));
        assert.ok(candidates.some(card => card.code === blueEyes)
          && candidates.some(card => card.code === battleOx),
          'the live greater-sum prompt must expose the two exact physical material candidates: '
            + JSON.stringify(sumPrompt));
        assert.ok(mapped.selection, 'Adapter must map the authentic greater-sum prompt');
        const indexes: number[] = [];
        const limit = Math.min(prompt.selects.length, 20);
        for (let mask = 1; mask < (1 << limit); mask++) {
          const candidate = Array.from({ length: limit }, (_value, index) => index)
            .filter(index => (mask & (1 << index)) !== 0);
          if (mapped.selection.valid(candidate)) { indexes.push(...candidate); break; }
        }
        assert.ok(indexes.length > 0, 'Adapter must find a legal greater-sum response for the live Core prompt');
        response = mapped.selection.response(indexes);
        selectedCodes = [...mandatory.map(card => card.code), ...indexes.map(index => prompt.selects[index].code)];
        assert.equal(validResponseFor(prompt, response), true,
          'Lockstep must accept the exact official prompt/response pair');
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'Tarotrei must offer a legal face-up Attack Position');
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'fallback selection must satisfy live Core bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes') ?? mapped.choices[0];
        assert.ok(fallback, 'every other live prompt must have a supported response');
        response = fallback.response;
      }
      assert.ok(response, 'every live Core prompt must receive a response');
      session.respond(response);
    }

    assert.ok(spellActivated, 'the original Prediction Ritual must be activated');
    assert.ok(ritualTargetSelected, 'the original Tarotrei Ritual target must be selected');
    assert.equal(sumPromptCount, 1, 'the authentic greater-sum route must reach SELECT_SUM');
    assert.ok(summoned, 'the original Ritual procedure must summon Tarotrei');
    assert.equal(coreRetries, 0, 'the chosen greater-sum material response must not be rejected by Core');
    for (const code of selectedCodes) {
      assert.ok(zones(0, OcgLocation.GRAVE).includes(code)
        || zones(1, OcgLocation.GRAVE).includes(code),
      'each selected physical Ritual material must reach a Graveyard: ' + code);
    }
  } finally {
    session.close();
  }
});
