import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, {
  OcgLocation, OcgMessageType, OcgPosition, OcgResponseType, SelectIdleCMDAction,
  type OcgResponse,
} from 'ocgcore-wasm';
import { cardCatalog, type Bundle } from '../../src/ocgcore/data';
import { cpuChoice, decision } from '../../src/ocgcore/choices';
import { openDuel } from '../../src/ocgcore/session';
import { validResponseFor } from '../../src/ocgcore/responseValidation';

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
            'Local response validator must accept selecting an otherwise legal own material');
          ownMaterialSelected = true;
          response = adapterChoice.response;
        } else if (!injectedInvalidFinish && !alreadySelected) {
          materialBranch = 'attempt-invalid-finish';
          assert.equal(prompt.can_finish, false,
            'the Ritual group must not be finishable while the mandatory opponent material is omitted');
          const invalidFinish = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: null } as const;
          assert.equal(validResponseFor(prompt, invalidFinish), false,
            'Local response validator must reject finishing a Ritual selection that omits the forced opponent card');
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


test('official Subterror Nemesis Warrior SELECT_SUM includes its Soul Exchange-granted opponent material', { timeout: 30000 }, async () => {
  const bundle = readFullBundle();
  const soulExchange = 68005187;
  const nemesisWarrior = 16719140;
  const ultramafus = 92970404;
  const blueEyes = 89631139;
  const darkMagician = 46986414;
  const battleOx = 5053103;
  const required = [soulExchange, nemesisWarrior, ultramafus, blueEyes, darkMagician, battleOx];
  for (const code of required) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the original pinned CDB must contain card passcode ' + code);
  }

  const rowFor = (code: number) => {
    const row = bundle.cards.find(candidate => Number(candidate.id) === code);
    assert.ok(row, 'missing pinned CDB row ' + code);
    return row;
  };
  const originalLevel = (code: number) => Number(rowFor(code).level) & 255;
  assert.equal(originalLevel(nemesisWarrior), 4, 'Nemesis Warrior original Level sets the threshold');
  assert.equal(originalLevel(ultramafus), 12, 'Ultramafus original Level 12 creates an 8-point difference');
  assert.equal(originalLevel(darkMagician), 7, 'Dark Magician contributes 7 original Levels, below the required threshold');
  assert.equal(originalLevel(battleOx), 4, 'opponent Battle Ox contributes 4 original Levels');

  const soulLua = bundle.scripts['c' + soulExchange + '.lua'] ?? '';
  const nemesisLua = bundle.scripts['c' + nemesisWarrior + '.lua'] ?? '';
  assert.match(soulLua, /e1:SetCode\(EFFECT_EXTRA_RELEASE\)/,
    'original Soul Exchange must grant EFFECT_EXTRA_RELEASE to its selected opponent monster');
  assert.match(nemesisLua, /Duel\.GetReleaseGroup\(tp,false,false,REASON_EFFECT\)/,
    'original Subterror Nemesis Warrior must read the Core release group');
  assert.match(nemesisLua, /mg:SelectWithSumGreater\(tp,Card\.GetOriginalLevel,lv\)/,
    'original Subterror Nemesis Warrior must issue the live greater-or-equal-sum selector');

  // Read-only assertions inside in-memory copies of the original scripts.
  // The observer runs only after Soul Exchange has actually registered EFFECT_EXTRA_RELEASE.
  const soulRegister = "tc:RegisterEffect(e1)";
  if (soulLua.split(soulRegister).length - 1 !== 1) {
    throw new Error('Expected one original Soul Exchange target effect registration');
  }
  const soulResolveAnchor = "if tc and tc:IsRelateToEffect(e) then";
  if (!soulLua.includes(soulResolveAnchor)) throw new Error("Missing original Soul Exchange resolution guard");
  const soulResolveProbe = "if not tc then error('[SOUL_EXCHANGE_RESOLVE] original activation resolved without GetFirstTarget()') end; if not tc:IsRelateToEffect(e) then error('[SOUL_EXCHANGE_RESOLVE] selected target no longer relates to activation; code='..tostring(tc:GetCode())..' location='..tostring(tc:GetLocation())..' controller='..tostring(tc:GetControler())) end; if tc and tc:IsRelateToEffect(e) then";
  const inspectedSoulLua = soulLua.replace(soulResolveAnchor, soulResolveProbe).replace(soulRegister, [
    soulRegister,
    "assert(tc:IsHasEffect(EFFECT_EXTRA_RELEASE), '[SUBTERROR_DIAGNOSTIC] Soul Exchange did not register EFFECT_EXTRA_RELEASE on its selected target')",
    "SUBTERROR_TEST_SOUL_EXCHANGE_RESOLVED = true",
  ].join("\n"));

  const releaseGroupAnchor = "local mg=Duel.GetReleaseGroup(tp,false,false,REASON_EFFECT):Filter(Card.IsLevelAbove,nil,1)";
  if (nemesisLua.split(releaseGroupAnchor).length - 1 !== 2) {
    throw new Error('Expected exactly two original Nemesis Warrior release-group reads');
  }
  const releaseObserver = [
    "local test_opp_group=Duel.GetFieldGroup(tp,0,LOCATION_MZONE)",
    "local test_ox_group=test_opp_group:Filter(Card.IsCode,nil," + battleOx + ")",
    "local test_battle_ox=test_ox_group:GetFirst()",
    "local test_ox_has_extra=(test_battle_ox and test_battle_ox:IsHasEffect(EFFECT_EXTRA_RELEASE)) or false",
    "if test_battle_ox and test_ox_has_extra and not mg:IsContains(test_battle_ox) then error('[SUBTERROR_DIAGNOSTIC] opponent Battle Ox retains EFFECT_EXTRA_RELEASE but is excluded from GetReleaseGroup; groupSize='..#mg) end",
    "if not mg:IsContains(c) then error('[SUBTERROR_DIAGNOSTIC] Nemesis handler absent from GetReleaseGroup; groupSize='..#mg) end",
  ].join("\n");
  const inspectedWarriorLua = nemesisLua.replace(releaseGroupAnchor, releaseGroupAnchor + "\n" + releaseObserver);
  const handlerGuardAnchor = "if not mg:IsContains(c) then return false end";
  if (!inspectedWarriorLua.includes(handlerGuardAnchor)) {
    throw new Error('Could not locate the original Nemesis handler release-group guard');
  }
  const handlerObservedLua = inspectedWarriorLua.replace(handlerGuardAnchor, "if not mg:IsContains(c) then error('[SUBTERROR_TARGET_GATE] Nemesis handler is absent from its original release group; groupSize='..#mg..' sum='..tostring(mg:GetSum(Card.GetOriginalLevel))) end");
  const targetGatePattern = /return Duel\.GetLocationCount\(tp,LOCATION_MZONE\)>-2\s+and Duel\.IsExistingMatchingCard\(s\.costfilter,tp,LOCATION_DECK,0,1,nil,e,tp,mg,c:GetOriginalLevel\(\)\)/;
  if (!targetGatePattern.test(handlerObservedLua)) {
    throw new Error('Could not locate the original Nemesis target availability return');
  }
  const targetGateProbe = [
    "local test_mzone_count=Duel.GetLocationCount(tp,LOCATION_MZONE)",
    "local test_deck_group=Duel.GetFieldGroup(tp,LOCATION_DECK,0)",
    "local test_ultra_group=test_deck_group:Filter(Card.IsCode,nil," + ultramafus + ")",
    "local test_opp_group=Duel.GetFieldGroup(tp,0,LOCATION_MZONE)",
    "local test_ox_group=test_opp_group:Filter(Card.IsCode,nil," + battleOx + ")",
    "local test_battle_ox=test_ox_group:GetFirst()",
    "local test_ox_has_extra=(test_battle_ox and test_battle_ox:IsHasEffect(EFFECT_EXTRA_RELEASE)) or false",
    "local test_can_find=Duel.IsExistingMatchingCard(s.costfilter,tp,LOCATION_DECK,0,1,nil,e,tp,mg,c:GetOriginalLevel())",
    "if SUBTERROR_TEST_SOUL_EXCHANGE_RESOLVED then",
    "  print('[SUBTERROR_TARGET_GATE] mzoneCount='..tostring(test_mzone_count)..' canFindSubterror='..tostring(test_can_find)..' deckSize='..#test_deck_group..' ultramafusCount='..#test_ultra_group..' opponentCount='..#test_opp_group..' battleOxCount='..#test_ox_group..' battleOxHasExtra='..tostring(test_ox_has_extra)..' battleOxInReleaseGroup='..tostring(test_battle_ox and mg:IsContains(test_battle_ox) or false)..' releaseGroupSize='..#mg..' releaseGroupSum='..tostring(mg:GetSum(Card.GetOriginalLevel)))",
    "end",
    "return Duel.GetLocationCount(tp,LOCATION_MZONE)>-2 and Duel.IsExistingMatchingCard(s.costfilter,tp,LOCATION_DECK,0,1,nil,e,tp,mg,c:GetOriginalLevel())",
  ].join("\n");
  const targetObservedLua = handlerObservedLua.replace(targetGatePattern, targetGateProbe);
  const costGuardAnchor = "if not (c:HasLevel() and c:IsSetCard(SET_SUBTERROR) and c:IsMonster() and c:IsAbleToGraveAsCost()";
  if (!targetObservedLua.includes(costGuardAnchor)) {
    throw new Error('Could not locate the original Subterror costfilter precondition');
  }
  const preconditionProbe = [
    "if c:IsCode(" + ultramafus + ") then",
    "  local test_battle_ox=Duel.GetFirstMatchingCard(Card.IsCode,tp,0,LOCATION_MZONE,nil," + battleOx + ")",
    "  local oxHasExtra=(test_battle_ox and test_battle_ox:IsHasEffect(EFFECT_EXTRA_RELEASE)) or false",
    "  local oxInGroup=(test_battle_ox and mg:IsContains(test_battle_ox)) or false",
    "  if SUBTERROR_TEST_SOUL_EXCHANGE_RESOLVED then",
    "    print('[SUBTERROR_PRECONDITION] code='..tostring(c:GetCode())..' hasLevel='..tostring(c:HasLevel())..' subterror='..tostring(c:IsSetCard(SET_SUBTERROR))..' monster='..tostring(c:IsMonster())..' graveCost='..tostring(c:IsAbleToGraveAsCost())..' special='..tostring(c:IsCanBeSpecialSummoned(e,0,tp,false,false,POS_DEFENSE))..' zones='..tostring(Duel.GetMZoneCount(tp,c))..' groupSize='..#mg..' groupSum='..tostring(mg:GetSum(Card.GetOriginalLevel))..' requiredGreater='..tostring(c:GetLevel()-rlv)..' sumGreater='..tostring(mg:CheckWithSumGreater(Card.GetOriginalLevel,c:GetLevel()-rlv))..' battleOxFound='..tostring(test_battle_ox~=nil)..' battleOxHasExtra='..tostring(oxHasExtra)..' battleOxInGroup='..tostring(oxInGroup))",
    "  end",
    "end",
  ].join("\n");
  const inspectedCostFilter = targetObservedLua.replace(costGuardAnchor, preconditionProbe + "\n" + costGuardAnchor);
  bundle.scripts['c' + soulExchange + '.lua'] = inspectedSoulLua;
  bundle.scripts['c' + nemesisWarrior + '.lua'] = inspectedCostFilter;
  const { codeFor } = cardCatalog(bundle);
  const blueEyesId = codeFor('ygo_0');
  const debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [[ultramafus, ...Array(19).fill(blueEyesId)], Array(20).fill(blueEyesId)],
    [[], []], 8000,
    [BigInt('20261214'), 173n, 179n, 181n], {
      hand: [String(soulExchange)],
      monsters: [String(nemesisWarrior), String(darkMagician)],
      traps: [],
      opponentMonsters: [String(battleOx)],
      extra: [],
      codeFor: debugCodeFor,
    });

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const cards = (controller: 0 | 1, location: OcgLocation) =>
    session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const snapshot = () => ({
    p0Mzone: cards(0, OcgLocation.MZONE),
    p0Grave: cards(0, OcgLocation.GRAVE),
    p1Mzone: cards(1, OcgLocation.MZONE),
    p1Grave: cards(1, OcgLocation.GRAVE),
    p0Deck: cards(0, OcgLocation.DECK),
  });

  const initialDeck = cards(0, OcgLocation.DECK);
  assert.equal(initialDeck.length, 20,
    'the debug duel must use an exact 20-card main Deck');
  assert.ok(initialDeck.includes(ultramafus),
    'the exact original Ultramafus must physically exist in player 0 Deck before any effect resolves; deck='
      + JSON.stringify(initialDeck));

  let soulExchangeActivated = false;
  let soulExchangeTargeted = false;
  let nemesisEffectActivated = false;
  let subterrorTargetSelected = false;
  let selectSumCount = 0;
  let retryCount = 0;
  let adapterAccepted = false;
  let cpuAccepted = false;
  let lockstepAccepted = false;
  let cpuSelected: number[] = [];
  let promptSnapshot: Record<string, unknown> | undefined;
  let selectionSnapshot: Array<Record<string, unknown>> = [];
  let moveTrace: Array<Record<string, unknown>> = [];
  let ultramafusSummoned = false;

  try {
    for (let guard = 0; guard < 180; guard++) {
      const next = session.advance();
      if (next.retry) retryCount++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.MOVE) {
          moveTrace.push({
            card: message.card,
            from: message.from,
            to: message.to,
            reason: message.reason,
          });
        }
      }
      if (cards(0, OcgLocation.MZONE).includes(ultramafus)) {
        ultramafusSummoned = true;
        break;
      }

      assert.equal(next.ended, false,
        'the duel must remain active until the original Subterror effect resolves; snapshot='
          + JSON.stringify(snapshot()));
      const prompt = next.prompt;
      assert.ok(prompt, 'pinned Core must expose the next live prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !soulExchangeActivated) {
          const activate = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === soulExchange);
          assert.ok(activate, 'player 0 must be offered the original Soul Exchange activation');
          soulExchangeActivated = true;
          response = activate.response;
        } else if (prompt.player === 0 && soulExchangeActivated && !nemesisEffectActivated) {
          const activate = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === nemesisWarrior);
          assert.ok(activate,
            'after Soul Exchange resolves, Nemesis Warrior must expose its original Quick Effect; snapshot='
              + JSON.stringify(snapshot()));
          nemesisEffectActivated = true;
          response = activate.response;
        } else {
          const pass = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(pass, 'the inactive player must have a legal End Phase action');
          response = pass.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const expected = !soulExchangeTargeted ? battleOx
          : !subterrorTargetSelected ? ultramafus : undefined;
        if (expected === undefined) {
          const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) },
            (_value, index) => index);
          assert.ok(mapped.selection?.valid(indices),
            'unrelated later SELECT_CARD prompt must satisfy its live bounds');
          response = mapped.selection!.response(indices);
        } else {
          const index = prompt.selects.findIndex(card => card.code === expected);
          assert.ok(index >= 0,
            'the original card effect must expose the expected target ' + expected
              + '; candidates=' + JSON.stringify(prompt.selects.map(card => ({
                code: card.code, controller: card.controller, location: card.location,
                sequence: card.sequence,
              }))));
          assert.ok(mapped.selection?.valid([index]),
            'Adapter must accept the authentic target selection for ' + expected);
          response = mapped.selection!.response([index]);
          if (expected === battleOx) soulExchangeTargeted = true;
          else subterrorTargetSelected = true;
        }
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        selectSumCount++;
        assert.equal(selectSumCount, 1,
          'the original Subterror script must issue exactly one live SELECT_SUM prompt');
        assert.equal(prompt.player, 0, 'the Subterror controller must select the materials');
        assert.equal(prompt.amount, 8,
          'Ultramafus Level 12 minus Nemesis Warrior Level 4 sets a minimum sum of 8');
        assert.equal(prompt.select_max, 1,
          'SelectWithSumGreater must be represented as the greater-or-equal Core prompt');
        assert.equal(prompt.selects_must.length, 0,
          'the two mixed-controller materials are ordinary SELECT_SUM candidates, not a mandatory list');

        const candidates = prompt.selects.map((card, index) => ({
          index, code: card.code, amount: card.amount, controller: card.controller,
          location: card.location, sequence: card.sequence,
        }));
        promptSnapshot = {
          player: prompt.player,
          amount: prompt.amount,
          select_max: prompt.select_max,
          min: prompt.min,
          max: prompt.max,
          mandatory: prompt.selects_must.map(card => ({
            code: card.code, amount: card.amount, controller: card.controller,
            location: card.location, sequence: card.sequence,
          })),
          candidates,
          zonesBeforeSelection: snapshot(),
        };
        const blueIndex = prompt.selects.findIndex(card => card.code === darkMagician);
        const oxIndex = prompt.selects.findIndex(card => card.code === battleOx);
        assert.ok(blueIndex >= 0 && oxIndex >= 0,
          'the genuine prompt must contain both the own Dark Magician and opponent Battle Ox; prompt='
            + JSON.stringify(promptSnapshot));
        assert.equal(prompt.selects.length, 2,
          'only Dark Magician and the Soul Exchange-granted opponent Battle Ox should be in the release group');
        assert.equal(prompt.selects[blueIndex].amount, 7);
        assert.equal(prompt.selects[oxIndex].amount, 4);
        assert.equal(prompt.selects[blueIndex].controller, 0,
          'Dark Magician must remain controlled by the selecting player');
        assert.equal(prompt.selects[oxIndex].controller, 1,
          'Soul Exchange must make Battle Ox selectable without changing opponent control');
        assert.equal(prompt.selects[blueIndex].location, OcgLocation.MZONE);
        assert.equal(prompt.selects[oxIndex].location, OcgLocation.MZONE);
        assert.ok(Number.isInteger(prompt.selects[blueIndex].sequence)
          && Number.isInteger(prompt.selects[oxIndex].sequence),
          'both cross-controller candidates must preserve their physical field sequence');
        assert.equal(new Set(prompt.selects.map(card =>
          `${card.controller}:${card.location}:${card.sequence}`)).size, 2,
          'the two field candidates must remain distinct by controller and physical sequence');
        assert.equal(mapped.selection?.valid([blueIndex]), false,
          'the own Level-7 candidate alone must not reach the threshold 8');
        assert.equal(mapped.selection?.valid([oxIndex]), false,
          'the opponent Level-4 candidate alone must not reach the threshold 8');
        assert.equal(mapped.selection?.valid([blueIndex, oxIndex]), true,
          'the two candidates together are the only legal group meeting the greater-or-equal-to-8 threshold');

        const cpuResponse = cpuChoice(mapped, 'hard', () => 0.5);
        assert.ok(cpuResponse, 'Hard CPU must produce the valid mixed-controller greater-sum response');
        assert.equal(cpuResponse.type, OcgResponseType.SELECT_SUM);
        const indices = (cpuResponse as Extract<OcgResponse,
          { type: OcgResponseType.SELECT_SUM }>).indicies;
        assert.deepEqual([...indices].sort((a, b) => a - b),
          [blueIndex, oxIndex].sort((a, b) => a - b),
          'CPU must select both candidates because neither candidate is sufficient alone');
        adapterAccepted = mapped.selection.valid(indices);
        cpuAccepted = adapterAccepted;
        lockstepAccepted = validResponseFor(prompt, cpuResponse);
        assert.equal(adapterAccepted, true,
          'Adapter must accept the mixed-controller candidate set');
        assert.equal(lockstepAccepted, true,
          'Lockstep must accept the same mixed-controller prompt/response pair');
        cpuSelected = indices.map(index => prompt.selects[index].code);
        selectionSnapshot = prompt.selects.map(card => ({
          code: card.code, amount: card.amount, controller: card.controller,
          location: card.location, sequence: card.sequence,
        }));
        response = cpuResponse;
        console.info('[SELECT_SUM_CROSS_CONTROLLER_CORE]', JSON.stringify({
          prompt: promptSnapshot,
          selected: cpuSelected,
          adapterAccepted,
          cpuAccepted,
          lockstepAccepted,
        }));
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const position = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_POSITION);
        assert.ok(position, 'Subterror Behemoth must expose a legal position choice');
        response = position.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) },
          (_value, index) => index);
        assert.ok(mapped.selection.valid(indices),
          'fallback response must obey the live Core selection bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'every other live Core prompt must have a supported response');
        response = fallback.response;
      }
      assert.ok(response, 'every live Core prompt must receive a response');
      session.respond(response);
    }

    assert.ok(soulExchangeActivated, 'the original Soul Exchange must be activated');
    assert.ok(soulExchangeTargeted, 'Soul Exchange must target the opponent Battle Ox');
    assert.ok(nemesisEffectActivated, 'the original Subterror Nemesis Warrior effect must activate');
    assert.ok(subterrorTargetSelected, 'the original Subterror effect must select Ultramafus from Deck');
    assert.equal(selectSumCount, 1, 'the original script must reach one genuine mixed-controller SELECT_SUM prompt');
    assert.equal(retryCount, 0, 'the legal mixed-controller CPU response must not cause a Core RETRY');
    assert.equal(adapterAccepted, true);
    assert.equal(cpuAccepted, true);
    assert.equal(lockstepAccepted, true);
    assert.ok(ultramafusSummoned,
      'Subterror Behemoth Ultramafus must be Special Summoned from the original Deck');
    assert.ok(cards(0, OcgLocation.GRAVE).includes(darkMagician),
      'own Dark Magician must be released as one of the selected materials');
    assert.ok(cards(1, OcgLocation.GRAVE).includes(battleOx),
      'opponent Battle Ox must be released under its original controller after Soul Exchange');
    assert.ok(cards(0, OcgLocation.GRAVE).includes(nemesisWarrior),
      'Subterror Nemesis Warrior itself must be released by the original effect');
    assert.ok(!cards(0, OcgLocation.MZONE).includes(darkMagician));
    assert.ok(!cards(1, OcgLocation.MZONE).includes(battleOx));

    console.info('[SELECT_SUM_CROSS_CONTROLLER_RESULT]', JSON.stringify({
      soulExchangeActivated,
      soulExchangeTargeted,
      nemesisEffectActivated,
      subterrorTargetSelected,
      sumPromptCount: selectSumCount,
      prompt: promptSnapshot,
      selected: cpuSelected,
      adapterAccepted,
      cpuAccepted,
      lockstepAccepted,
      retryCount,
      summoned: ultramafusSummoned,
      finalZones: snapshot(),
      moveTrace,
    }));
  } finally {
    session.close();
  }
});
