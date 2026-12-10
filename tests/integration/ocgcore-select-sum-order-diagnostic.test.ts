import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { test } from 'node:test';
import createCore, {
  OcgLocation, OcgMessageType, OcgPosition, OcgResponseType, SelectIdleCMDAction,
  type OcgMessage, type OcgResponse,
} from 'ocgcore-wasm';
import { cardCatalog, type Bundle } from '../../src/ocgcore/data';
import { cpuChoice, decision } from '../../src/ocgcore/choices';
import { openDuel } from '../../src/ocgcore/session';
import { validResponseFor } from '../../src/multiplayer/lockstep';
import { CARDS } from '../../src/ocgcore/catalog';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
// Diagnostic-only cards may be intentionally absent from the game's trimmed runtime catalog.
// Use the exact pinned full Project Ignis CDB/Lua bundle for those original-script scenarios.
const readFullBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/data.json.gz')).toString('utf8'));
const blueEyesCode = () => {
  const card = CARDS.find(candidate => candidate.name === 'Blue-Eyes White Dragon');
  assert.ok(card, 'Blue-Eyes White Dragon must exist in the runtime catalog');
  return cardCatalog(readBundle()).codeFor(card.id);
};

type RunResult = {
  promptOrder: { code: number; amount: number }[];
  semanticCandidates: { code: number; amount: number }[];
  selected: { code: number; amount: number }[];
  mandatorySelected: { code: number; amount: number }[];
  adapterAccepted: boolean;
  cpuAccepted: boolean;
  lockstepAccepted: boolean;
  retryCount: number;
  coreTrace: string[];
  fieldBefore: number[];
  fieldAfter: number[];
  graveAfter: number[];
  removedAfter: number[];
};

async function runPuppetMagicOrder(
  monsters: number[],
  rejectFirst: boolean,
  mandatoryCode?: number,
): Promise<RunResult> {
  const bundle = readBundle();
  const puppetCode = 40703393;
  const summonedSkullCode = 70781052;
  const battleOxCode = 5053103;
  const skelengelCode = 60694662;
  const giantSoldierCode = 13039848;
  const required = [puppetCode, summonedSkullCode, battleOxCode, skelengelCode, giantSoldierCode];
  for (const code of required) assert.ok(bundle.cards.some(row => Number(row.id) === code), 'pinned CDB card missing: ' + code);

  const puppetLua = bundle.scripts['c' + puppetCode + '.lua'] ?? '';
  assert.match(puppetLua, /rg:SelectWithSumEqual\(tp,Card\.GetLevel,lv,ft,99\)/,
    'the original Puppet Magic script must invoke Group.SelectWithSumEqual');
  if (mandatoryCode !== undefined) {
    assert.equal(mandatoryCode, battleOxCode,
      'the synthetic fixture uses Battle Ox as its explicitly designated mandatory card');
    const originalCall = '\t\tlocal rm=rg:SelectWithSumEqual(tp,Card.GetLevel,lv,ft,99)';
    const callCount = puppetLua.split(originalCall).length - 1;
    assert.equal(callCount, 1,
      'synthetic instrumentation must target the single original Puppet Magic SelectWithSumEqual call');
    bundle.scripts['c' + puppetCode + '.lua'] = puppetLua.replace(originalCall, [
      '\t\tlocal must=rg:Filter(function(c) return c:IsCode(' + mandatoryCode + ') end,nil)',
      '\t\tDuel.SetSelectedCard(must)',
      originalCall,
      '\t\trm:Merge(must)',
    ].join('\n'));
  }
  const { codeFor } = cardCatalog(bundle);
  const blueEyes = codeFor(CARDS.find(card => card.name === 'Blue-Eyes White Dragon')!.id);
  const debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const coreTrace: string[] = [];
  const originalConsoleLog = console.log;
  console.log = (...args: unknown[]) => {
    const line = args.map(value => typeof value === 'string' ? value : JSON.stringify(value)).join(' ');
    if (line.includes('[SELECT_SUM_TRACE]')) coreTrace.push(line);
    else originalConsoleLog(...args);
  };
  const diagnosticWasmPath = resolve('node_modules/ocgcore-wasm/lib/ocgcore.sync.wasm');
  const diagnosticWasmBinary = Uint8Array.from(readFileSync(diagnosticWasmPath));
  assert.ok(diagnosticWasmBinary.byteLength > 0,
    'the pinned diagnostic WASM file must be read as non-empty bytes');
  const core = await createCore({
    sync: true,
    wasmBinary: diagnosticWasmBinary as unknown as ArrayBuffer,
    locateFile: (url, scriptDirectory) => url.endsWith('.wasm') ? diagnosticWasmPath : scriptDirectory + url,
  });
  let session: ReturnType<typeof openDuel>;
  try {
    session = openDuel(core, bundle,
      [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000,
      [BigInt('20261210'), 113n, 127n, 131n], {
        hand: [String(puppetCode)],
        grave: [String(summonedSkullCode)],
        monsters: monsters.map(String),
        traps: [], opponentMonsters: [], extra: [], codeFor: debugCodeFor,
      });
  } catch (error) {
    console.log = originalConsoleLog;
    throw error;
  }

  let activated = false;
  let sumPromptCount = 0;
  let retryCount = 0;
  let promptOrder: RunResult['promptOrder'] = [];
  let selected: RunResult['selected'] = [];
  let mandatorySelected: RunResult['mandatorySelected'] = [];
  let adapterAccepted = false;
  let cpuAccepted = false;
  let lockstepAccepted = false;
  let fieldBefore: number[] = [];
  let chainEnded = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  const snapshot = () => session.cards(0, OcgLocation.MZONE)
    .flatMap(card => card ? [card.code] : []);

  try {
    for (let guard = 0; guard < 160; guard++) {
      const next = session.advance();
      if (next.retry) retryCount++;
      if (sumPromptCount && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'Puppet Magic duel must remain active until its chain resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'live Core must provide the next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !activated) {
          const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === puppetCode);
          assert.ok(activate, 'original Puppet Magic must be activatable from the live hand');
          activated = true;
          response = activate.response;
        } else {
          const end = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(end, 'opponent/player must have a legal End Phase action');
          response = end.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const target = prompt.selects.findIndex(card => card.code === summonedSkullCode);
        assert.ok(target >= 0, 'live target prompt must contain Summoned Skull in the Graveyard');
        assert.ok(mapped.selection?.valid([target]), 'Adapter must accept the original legal target');
        response = mapped.selection!.response([target]);
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 6);
        assert.equal(prompt.min, 1);
        assert.equal(prompt.selects_must.length, mandatoryCode === undefined ? 0 : 1);
        mandatorySelected = prompt.selects_must.map(card => ({ code: card.code, amount: card.amount }));
        assert.equal(prompt.selects.length, mandatoryCode === undefined ? 4 : 3);
        promptOrder = prompt.selects.map(card => ({ code: card.code, amount: card.amount }));
        const ox = prompt.selects.findIndex(card => card.code === battleOxCode);
        const skel = prompt.selects.findIndex(card => card.code === skelengelCode);
        const giants = prompt.selects.map((card, index) => card.code === giantSoldierCode ? index : -1).filter(i => i >= 0);
        assert.ok(skel >= 0 && giants.length === 2);
        assert.equal(prompt.selects[skel].amount, 2);
        assert.ok(giants.every(index => prompt.selects[index].amount === 3));
        assert.ok(mapped.selection, 'Adapter must map the live SELECT_SUM prompt');
        let invalidIndex: number;
        if (mandatoryCode === undefined) {
          assert.ok(ox >= 0);
          assert.equal(prompt.selects[ox].amount, 4);
          assert.deepEqual(mandatorySelected, []);
          assert.equal(mapped.selection.valid([ox, skel].sort((a, b) => a - b)), true);
          assert.equal(mapped.selection.valid([ox, giants[0]].sort((a, b) => a - b)), false);
          invalidIndex = ox;
        } else {
          assert.deepEqual(mandatorySelected, [{ code: mandatoryCode, amount: 4 }],
            'Core must serialize mandatory Battle Ox outside the user-selectable candidates');
          assert.equal(ox, -1, 'mandatory Battle Ox must not appear among selectable candidates');
          assert.equal(prompt.selects.some(card => card.code === mandatoryCode), false);
          assert.equal(mapped.selection.valid([skel]), true,
            'mandatory Level 4 plus optional Level 2 must satisfy the exact sum');
          assert.equal(mapped.selection.valid([giants[0]]), false,
            'mandatory Level 4 plus optional Level 3 must be rejected');
          invalidIndex = giants[0];
        }

        const cpuResponse = cpuChoice(mapped, 'hard', () => 0.5);
        assert.ok(cpuResponse, 'Hard CPU must produce a legal response for the same prompt');
        const indicies = (cpuResponse as Extract<OcgResponse, { type: OcgResponseType.SELECT_SUM }>).indicies;
        assert.ok(Array.isArray(indicies));
        adapterAccepted = mapped.selection.valid(indicies);
        cpuAccepted = adapterAccepted;
        lockstepAccepted = validResponseFor(prompt, cpuResponse);
        assert.equal(adapterAccepted, true, 'Adapter validator must accept CPU response indices');
        assert.equal(lockstepAccepted, true, 'Lockstep must accept the same prompt/response pair');
        selected = [
          ...mandatorySelected,
          ...indicies.map(index => ({ code: prompt.selects[index].code, amount: prompt.selects[index].amount })),
        ];
        fieldBefore = snapshot();

        if (rejectFirst) {
          assert.equal(mapped.selection.valid([invalidIndex]), false,
            'the first optional selection is intentionally invalid when combined with mandatory cards');
          const invalid = mapped.selection.response([invalidIndex]);
          assert.equal(validResponseFor(prompt, invalid), false, 'Lockstep must reject the intentionally invalid response');
          session.respond(invalid);
          const retry = session.advance();
          assert.equal(retry.retry, true, 'pinned Core must issue RETRY for the invalid live response');
          retryCount++;
        }
        response = cpuResponse;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        assert.equal(prompt.forced, false);
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack);
        response = attack.response;
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices));
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes') ?? mapped.choices[0];
        assert.ok(fallback, 'prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }
      if (response) session.respond(response);
    }

    assert.equal(activated, true);
    assert.equal(sumPromptCount, 1, 'each permutation must reach exactly one genuine SELECT_SUM prompt');
    assert.equal(chainEnded, true, 'the original Puppet Magic chain must resolve');
    const fieldAfter = snapshot();
    const graveAfter = session.cards(0, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
    const removedAfter = session.cards(0, OcgLocation.REMOVED).flatMap(card => card ? [card.code] : []);
    assert.ok(fieldAfter.includes(summonedSkullCode));
    const beforeCounts = new Map<number, number>();
    for (const code of [battleOxCode, skelengelCode, giantSoldierCode]) {
      beforeCounts.set(code, fieldBefore.filter(value => value === code).length);
    }
    const selectedCounts = new Map<number, number>();
    for (const card of selected) selectedCounts.set(card.code, (selectedCounts.get(card.code) ?? 0) + 1);
    for (const code of [battleOxCode, skelengelCode, giantSoldierCode]) {
      const selectedCount = selectedCounts.get(code) ?? 0;
      assert.equal(removedAfter.filter(value => value === code).length, selectedCount,
        'Core must banish exactly the selected physical candidate count for code ' + code);
      assert.equal(fieldAfter.filter(value => value === code).length, (beforeCounts.get(code) ?? 0) - selectedCount,
        'unselected physical candidates must remain on the field for code ' + code);
    }
    assert.ok(graveAfter.includes(puppetCode));

    return {
      promptOrder,
      semanticCandidates: [...promptOrder].sort((a, b) => a.code - b.code || a.amount - b.amount),
      selected,
      mandatorySelected,
      adapterAccepted, cpuAccepted, lockstepAccepted, retryCount,
      coreTrace, fieldBefore, fieldAfter, graveAfter, removedAfter,
    };
  } finally {
    session.close();
    console.log = originalConsoleLog;
  }
}

type MixedZoneResult = {
  promptOrder: { code: number; amount: number }[];
  selected: { code: number; amount: number }[];
  handBefore: number[];
  handAfter: number[];
  fieldBefore: number[];
  fieldAfter: number[];
  graveAfter: number[];
  retryCount: number;
  chainEnded: boolean;
  adapterAccepted: boolean;
  cpuAccepted: boolean;
  lockstepAccepted: boolean;
  coreTrace: string[];
};

async function runTokusanoMixedZone(
  handMonster: number,
  fieldMonsters: number[],
  seed: [bigint, bigint, bigint, bigint],
): Promise<MixedZoneResult> {
  const bundle = readFullBundle();
  const spellCode = 50357013;
  const battleOxCode = 5053103;
  const giantSoldierCode = 13039848;
  const expectedMonsters = [battleOxCode, giantSoldierCode, giantSoldierCode];
  const actualMonsters = [handMonster, ...fieldMonsters].sort((a, b) => a - b);

  assert.deepEqual(actualMonsters, [...expectedMonsters].sort((a, b) => a - b),
    'Mixed Zone fixture must contain Battle Ox and two Giant Soldiers');

  for (const code of [spellCode, battleOxCode, giantSoldierCode]) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'pinned CDB card missing: ' + code);
  }

  const spellLua = bundle.scripts['c' + spellCode + '.lua'] ?? '';
  assert.match(spellLua, /LOCATION_HAND\s*\|\s*LOCATION_MZONE/,
    'the original Tokusano script must collect candidates from Hand and Monster Zone');
  assert.match(spellLua, /g:SelectWithSumEqual\(tp,Card\.GetLevel,10,1,ct\)/,
    'the original Tokusano script must use the genuine exact-Level-10 SelectWithSumEqual cost');

  const { codeFor } = cardCatalog(bundle);
  const blueEyes = codeFor(CARDS.find(card => card.name === 'Blue-Eyes White Dragon')!.id);
  const debugCodes = new Set([spellCode, battleOxCode, giantSoldierCode]);
  const debugCodeFor = (value: string) =>
    debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const coreTrace: string[] = [];
  const originalConsoleLog = console.log;
  let session: ReturnType<typeof openDuel> | undefined;
  let retryCount = 0;
  let activated = false;
  let sumPromptCount = 0;
  let chainEnded = false;
  let promptOrder: MixedZoneResult['promptOrder'] = [];
  let selected: MixedZoneResult['selected'] = [];
  let handBefore: number[] = [];
  let fieldBefore: number[] = [];
  let adapterAccepted = false;
  let cpuAccepted = false;
  let lockstepAccepted = false;

  console.log = (...args: unknown[]) => {
    const line = args.map(value => typeof value === 'string' ? value : JSON.stringify(value)).join(' ');
    if (line.includes('[SELECT_SUM_TRACE]')) coreTrace.push(line);
    else originalConsoleLog(...args);
  };

  try {
    const diagnosticWasmPath = resolve('node_modules/ocgcore-wasm/lib/ocgcore.sync.wasm');
    const diagnosticWasmBinary = Uint8Array.from(readFileSync(diagnosticWasmPath));
    assert.ok(diagnosticWasmBinary.byteLength > 0,
      'the pinned diagnostic WASM file must be read as non-empty bytes');

    const core = await createCore({
      sync: true,
      wasmBinary: diagnosticWasmBinary as unknown as ArrayBuffer,
      locateFile: (url, scriptDirectory) =>
        url.endsWith('.wasm') ? diagnosticWasmPath : scriptDirectory + url,
    });

    session = openDuel(core, bundle,
      [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000, seed, {
        hand: [String(spellCode), String(handMonster)],
        monsters: fieldMonsters.map(String),
        traps: [],
        opponentHand: [],
        opponentMonsters: [],
        opponentTraps: [],
        extra: [],
        codeFor: debugCodeFor,
      });

    const nameForCode = (code: number) =>
      bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

    const snapshot = (location: OcgLocation) =>
      session!.cards(0, location).flatMap(card => card ? [card.code] : []);

    for (let guard = 0; guard < 180; guard++) {
      const next = session.advance();
      if (next.retry) retryCount++;

      if (sumPromptCount && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }

      assert.equal(next.ended, false,
        'Tokusano duel must remain active while its activation resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'live Core must provide the next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !activated) {
          const activate = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === spellCode);
          assert.ok(activate,
            'the original Tokusano spell must be activatable from the live hand');
          activated = true;
          response = activate.response;
        } else {
          const end = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(end, 'the other player must have a legal End Phase action');
          response = end.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(sumPromptCount, 1);
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 10);
        assert.equal(prompt.min, 1);
        assert.equal(prompt.selects_must.length, 0);
        const promptCandidates = prompt.selects.map(card => ({
          code: card.code,
          name: nameForCode(card.code),
          level: card.amount,
        }));
        assert.equal(prompt.selects.length, 4,
          'Core SELECT_SUM must include the three designated candidates plus the real first-turn Level-8 draw; '
            + JSON.stringify({
              candidates: promptCandidates,
              hand: snapshot(OcgLocation.HAND),
              monsters: snapshot(OcgLocation.MZONE),
            }));

        promptOrder = prompt.selects.map(card => ({
          code: card.code,
          amount: card.amount,
        }));
        assert.deepEqual(
          [...promptOrder].map(card => card.code).sort((a, b) => a - b),
          [battleOxCode, blueEyes, giantSoldierCode, giantSoldierCode].sort((a, b) => a - b),
          'Core prompt must contain the three designated physical candidates and the drawn Blue-Eyes candidate',
        );
        assert.deepEqual(
          promptOrder.map(card => card.amount).sort((a, b) => a - b),
          [3, 3, 4, 8],
          'the live candidates must retain their original Level values, including the Level-8 draw',
        );

        assert.ok(mapped.selection, 'Adapter must map the genuine Mixed Zone SELECT_SUM prompt');
        const cpuResponse = cpuChoice(mapped, 'hard', () => 0.5);
        assert.ok(cpuResponse, 'Hard CPU must produce a legal exact-sum response');
        assert.equal(cpuResponse.type, OcgResponseType.SELECT_SUM);
        const indices = (cpuResponse as Extract<OcgResponse, {
          type: OcgResponseType.SELECT_SUM
        }>).indicies;

        adapterAccepted = mapped.selection.valid(indices);
        cpuAccepted = adapterAccepted;
        lockstepAccepted = validResponseFor(prompt, cpuResponse);
        assert.equal(adapterAccepted, true);
        assert.equal(lockstepAccepted, true);
        selected = indices.map(index => ({
          code: prompt.selects[index].code,
          amount: prompt.selects[index].amount,
        }));
        assert.equal(selected.reduce((sum, card) => sum + card.amount, 0), 10);
        assert.equal(selected.length, 3,
          'the three designated monsters are required to make the exact Level 10 sum');
        assert.deepEqual(
          selected.map(card => card.code).sort((a, b) => a - b),
          [...expectedMonsters].sort((a, b) => a - b),
          'CPU must select Battle Ox + both Giant Soldiers, not the drawn Level-8 Blue-Eyes',
        );

        handBefore = snapshot(OcgLocation.HAND);
        fieldBefore = snapshot(OcgLocation.MZONE);
        assert.ok(handBefore.includes(handMonster),
          'the designated hand monster must still be in Hand before the cost is paid');
        assert.ok(handBefore.includes(blueEyes),
          'the real first-turn draw must be present as the extra Level-8 Hand candidate');
        for (const code of fieldMonsters) {
          assert.ok(fieldBefore.includes(code),
            'each designated field monster must still be in Monster Zone before the cost');
        }
        response = cpuResponse;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack);
        response = attack.response;
      } else if (mapped.selection) {
        const indices = Array.from(
          { length: Math.max(prompt.min ?? 1, 1) },
          (_value, index) => index,
        );
        assert.ok(mapped.selection.valid(indices));
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback,
          'prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }

      if (response) session.respond(response);
    }

    assert.equal(activated, true);
    assert.equal(sumPromptCount, 1,
      'Tokusano must reach exactly one genuine SELECT_SUM cost prompt');
    assert.equal(retryCount, 0,
      'the valid Mixed Zone response must not cause a Core RETRY');
    assert.equal(chainEnded, true,
      'the original Tokusano activation chain must finish');

    const fieldAfter = snapshot(OcgLocation.MZONE);
    const graveAfter = snapshot(OcgLocation.GRAVE);
    const handAfter = snapshot(OcgLocation.HAND);

    assert.equal(graveAfter.filter(code => code === battleOxCode).length, 1);
    assert.equal(graveAfter.filter(code => code === giantSoldierCode).length, 2);
    assert.ok(graveAfter.includes(spellCode),
      'the original Tokusano activation card must finish in the Graveyard');
    assert.ok(!fieldAfter.includes(battleOxCode));
    assert.equal(fieldAfter.filter(code => code === giantSoldierCode).length, 0);
    assert.equal(handAfter.length, handBefore.length + 1,
      'one Hand monster pays the cost and the spell then draws two cards');
    assert.ok(handAfter.includes(blueEyes),
      'the unselected Level-8 Blue-Eyes candidate must remain in the Hand');
    assert.ok(!graveAfter.includes(blueEyes),
      'the CPU must not send the unselected Level-8 Blue-Eyes to the Graveyard');

    const handLocation = 'location=' + OcgLocation.HAND;
    const monsterLocation = 'location=' + OcgLocation.MZONE;
    assert.ok(coreTrace.some(line =>
      line.includes('PRECHECK_CARD') && line.includes(handLocation)),
    'Core precheck trace must identify a Hand candidate');
    assert.ok(coreTrace.some(line =>
      line.includes('PRECHECK_CARD') && line.includes(monsterLocation)),
    'Core precheck trace must identify a Monster Zone candidate');
    assert.ok(coreTrace.some(line =>
      line.includes('CANDIDATE_PROMPT_ORDER') && line.includes(handLocation)),
    'final prompt trace must retain the Hand candidate location');
    assert.ok(coreTrace.some(line =>
      line.includes('CANDIDATE_PROMPT_ORDER') && line.includes(monsterLocation)),
    'final prompt trace must retain the Monster Zone candidate location');
    assert.ok(coreTrace.some(line => line.includes('RESPONSE_SELECTED')));
    assert.ok(coreTrace.some(line => line.includes('RESULT ACCEPT')));
    assert.ok(!coreTrace.some(line => line.includes('RESULT RETRY')));

    return {
      promptOrder, selected, handBefore, handAfter, fieldBefore, fieldAfter,
      graveAfter, retryCount, chainEnded, adapterAccepted, cpuAccepted,
      lockstepAccepted, coreTrace,
    };
  } finally {
    try {
      session?.close();
    } finally {
      console.log = originalConsoleLog;
    }
  }
}

test('SELECT_SUM real-Core permutation diagnostic preserves semantic candidates and records every decision layer', { skip: process.env.SELECT_SUM_CORE_TRACE !== '1', timeout: 60000 }, async () => {
  const ox = 5053103;
  const skel = 60694662;
  const giant = 13039848;
  const natural = await runPuppetMagicOrder([ox, skel, giant, giant], false);
  const permuted = await runPuppetMagicOrder([giant, giant, skel, ox], true);
  const syntheticMandatory = await runPuppetMagicOrder([ox, skel, giant, giant], true, ox);
  const mixedZoneHandOx = await runTokusanoMixedZone(
    ox, [giant, giant], [BigInt('20261210'), 211n, 223n, 227n],
  );
  const mixedZoneHandGiant = await runTokusanoMixedZone(
    giant, [ox, giant], [BigInt('20261210'), 229n, 233n, 239n],
  );

  assert.deepEqual(natural.semanticCandidates, permuted.semanticCandidates,
    'both real duels must expose the same physical cards with the same semantic sum values');
  assert.notDeepEqual(natural.promptOrder, permuted.promptOrder,
    'rearranging the same real field cards must produce a different Core candidate order');

  assert.deepEqual(syntheticMandatory.mandatorySelected, [{ code: ox, amount: 4 }]);
  assert.equal(syntheticMandatory.promptOrder.length, 3);
  assert.equal(syntheticMandatory.promptOrder.some(card => card.code === ox), false);
  assert.equal(syntheticMandatory.retryCount, 1);
  assert.equal(syntheticMandatory.adapterAccepted, true);
  assert.equal(syntheticMandatory.cpuAccepted, true);
  assert.equal(syntheticMandatory.lockstepAccepted, true);
  assert.equal(syntheticMandatory.selected.reduce((sum, card) => sum + card.amount, 0), 6);
  assert.deepEqual(
    syntheticMandatory.selected.map(card => card.code).sort((a, b) => a - b),
    [ox, skel].sort((a, b) => a - b),
    'mandatory Battle Ox plus optional Skelengel must be the accepted exact-sum material set',
  );
  assert.ok(syntheticMandatory.coreTrace.some(line =>
    line.includes('PROMPT_PRE_SORT') && line.includes('must=1')));
  assert.ok(syntheticMandatory.coreTrace.some(line =>
    line.includes('RESULT RETRY') && line.includes('mandatory=1')));
  assert.ok(syntheticMandatory.coreTrace.some(line =>
    line.includes('RESULT ACCEPT') && line.includes('mandatory=1')));

  for (const run of [mixedZoneHandOx, mixedZoneHandGiant]) {
    assert.equal(run.retryCount, 0);
    assert.equal(run.chainEnded, true);
    assert.equal(run.adapterAccepted, true);
    assert.equal(run.cpuAccepted, true);
    assert.equal(run.lockstepAccepted, true);
    assert.equal(run.handBefore.length, 2);
    assert.equal(run.handAfter.length, 3);
    assert.equal(run.fieldBefore.length, 2);
    assert.equal(run.fieldAfter.length, 0);
    assert.equal(run.graveAfter.filter(code => code === ox).length, 1);
    assert.equal(run.graveAfter.filter(code => code === giant).length, 2);
  }
  assert.equal(natural.retryCount, 0, 'the valid response in the natural-order duel must not RETRY');
  assert.equal(permuted.retryCount, 1, 'the invalid control must RETRY exactly once before the valid response');
  console.info('[SELECT_SUM_CORE_TRACE_CAPTURE]', JSON.stringify({
    natural: natural.coreTrace,
    permuted: permuted.coreTrace,
    syntheticMandatory: syntheticMandatory.coreTrace,
  }));
  for (const run of [natural, permuted]) {
    assert.equal(run.adapterAccepted, true);
    assert.equal(run.cpuAccepted, true);
    assert.equal(run.lockstepAccepted, true);
    assert.ok(run.coreTrace.some(line => line.includes('PRECHECK_EQUAL')), 'Core trace must record the precheck candidate order');
    assert.ok(run.coreTrace.some(line => line.includes('PROMPT_PRE_SORT')), 'Core trace must record candidate order before prompt sorting');
    assert.ok(run.coreTrace.some(line => line.includes('CANDIDATE_PROMPT_ORDER')), 'Core trace must record final prompt order');
    assert.ok(run.coreTrace.some(line => line.includes('RESPONSE_SELECTED')), 'Core trace must record cards resolved from response indices');
    assert.ok(run.coreTrace.some(line => line.includes('RESULT ACCEPT')), 'Core trace must record Core acceptance');
    assert.ok(run.fieldBefore.length >= 4);
    assert.ok(run.fieldAfter.includes(70781052));
    assert.equal(run.selected.reduce((sum, card) => sum + card.amount, 0), 6,
      'the CPU response must select the requested exact Level sum');
  }
  assert.ok(permuted.coreTrace.some(line => line.includes('RESULT RETRY')),
    'Core diagnostic trace must record its rejection of the intentionally invalid control');

  const report = {
    schema: 1,
    classification: 'PARTIAL_BOUNDED_PASS_WITH_SYNTHETIC_MANDATORY_CONTRACT',
    scope: 'Authentic Puppet Magic natural/permuted exact-sum cases and two authentic Tokusano Shinkyojin mixed-zone cases, plus one separately labelled synthetic in-memory Puppet Magic must-list API contract fixture. The synthetic fixture is not an official-card behavior claim and does not close the SELECT_SUM family.',
    pinned: {
      package: 'ocgcore-wasm@0.1.6',
      wasmSource: '21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1',
      coreSubmodule: 'baa3881d0bae48e9994f915f5c931be53c1ba8ef',
      cardScripts: '9a5738639924bbbf3b86c4599f3f7e70ea8711a6',
      cdb: '172462f1e7405c7544cc256471d3310df6e6b7c3',
    },
    mixedZone: {
      handBattleOx: mixedZoneHandOx,
      handGiantSoldier: mixedZoneHandGiant,
    },
    syntheticMandatoryContract: {
      classification: 'TEST_ONLY_IN_MEMORY_LUA_INJECTION',
      explanation: 'A cloned in-memory Puppet Magic script sets Battle Ox as mandatory immediately before the original SelectWithSumEqual call and merges it into the diagnostic effect-resolution group. No checked-in Lua or production asset is modified.',
      mandatorySelected: syntheticMandatory.mandatorySelected,
      selectablePromptOrder: syntheticMandatory.promptOrder,
      combinedSelected: syntheticMandatory.selected,
      adapterAccepted: syntheticMandatory.adapterAccepted,
      cpuAccepted: syntheticMandatory.cpuAccepted,
      lockstepAccepted: syntheticMandatory.lockstepAccepted,
      retryCount: syntheticMandatory.retryCount,
      fieldBefore: syntheticMandatory.fieldBefore,
      fieldAfter: syntheticMandatory.fieldAfter,
      graveAfter: syntheticMandatory.graveAfter,
      removedAfter: syntheticMandatory.removedAfter,
      coreTrace: syntheticMandatory.coreTrace,
    },
    natural: { promptOrder: natural.promptOrder, semanticCandidates: natural.semanticCandidates, selected: natural.selected,
      adapterAccepted: natural.adapterAccepted, cpuAccepted: natural.cpuAccepted, lockstepAccepted: natural.lockstepAccepted,
      retryCount: natural.retryCount, fieldBefore: natural.fieldBefore, fieldAfter: natural.fieldAfter,
      graveAfter: natural.graveAfter, removedAfter: natural.removedAfter, coreTrace: natural.coreTrace },
    permuted: { promptOrder: permuted.promptOrder, semanticCandidates: permuted.semanticCandidates, selected: permuted.selected,
      adapterAccepted: permuted.adapterAccepted, cpuAccepted: permuted.cpuAccepted, lockstepAccepted: permuted.lockstepAccepted,
      retryCount: permuted.retryCount, fieldBefore: permuted.fieldBefore, fieldAfter: permuted.fieldAfter,
      graveAfter: permuted.graveAfter, removedAfter: permuted.removedAfter, coreTrace: permuted.coreTrace },
  };
  mkdirSync('reports', { recursive: true });
  writeFileSync('reports/select-sum-order-diagnostic.json', JSON.stringify(report, null, 2) + '\n');
  console.info('[SELECT_SUM_ORDER_DIAGNOSTIC]', JSON.stringify({
    naturalPromptOrder: natural.promptOrder, permutedPromptOrder: permuted.promptOrder,
    retryCounts: [natural.retryCount, permuted.retryCount],
    mixedZoneRetryCounts: [mixedZoneHandOx.retryCount, mixedZoneHandGiant.retryCount],
    syntheticMandatory: {
      mandatorySelected: syntheticMandatory.mandatorySelected,
      selectablePromptOrder: syntheticMandatory.promptOrder,
      combinedSelected: syntheticMandatory.selected,
      retryCount: syntheticMandatory.retryCount,
      adapterAccepted: syntheticMandatory.adapterAccepted,
      cpuAccepted: syntheticMandatory.cpuAccepted,
      lockstepAccepted: syntheticMandatory.lockstepAccepted,
      mandatoryTrace: syntheticMandatory.coreTrace.filter(line =>
        line.includes('must=1') || line.includes('mandatory=1')),
    },
    mixedZoneTraceLines: mixedZoneHandOx.coreTrace.length + mixedZoneHandGiant.coreTrace.length,
    coreTraceLines: natural.coreTrace.length + permuted.coreTrace.length
      + syntheticMandatory.coreTrace.length
      + mixedZoneHandOx.coreTrace.length + mixedZoneHandGiant.coreTrace.length,
  }));
});
