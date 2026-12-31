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
import { validResponseFor } from '../../src/ocgcore/responseValidation';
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
  promptMetadata: Record<string, unknown>;
};

async function runPuppetMagicOrder(
  monsters: number[],
  rejectFirst: boolean,
  mandatoryCode?: number,
  zeroContributionCode?: number,
  countBoundaryFixture = false,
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
  const originalCall = '\t\tlocal rm=rg:SelectWithSumEqual(tp,Card.GetLevel,lv,ft,99)';
  const callCount = puppetLua.split(originalCall).length - 1;
  if (mandatoryCode !== undefined) {
    assert.equal(mandatoryCode, battleOxCode,
      'the synthetic fixture uses Battle Ox as its explicitly designated mandatory card');
    assert.equal(zeroContributionCode, undefined,
      'mandatory-group and zero-contribution diagnostics remain separate test-only fixtures');
    assert.equal(callCount, 1,
      'synthetic instrumentation must target the single original Puppet Magic SelectWithSumEqual call');
    bundle.scripts['c' + puppetCode + '.lua'] = puppetLua.replace(originalCall, [
      '\t\tlocal must=rg:Filter(function(c) return c:IsCode(' + mandatoryCode + ') end,nil)',
      '\t\tDuel.SetSelectedCard(must)',
      originalCall,
      '\t\trm:Merge(must)',
    ].join('\n'));
  }
  if (zeroContributionCode !== undefined) {
    assert.equal(zeroContributionCode, battleOxCode,
      'the packed zero-low diagnostic uses Battle Ox only as an in-memory SELECT_SUM callback fixture');
    assert.equal(mandatoryCode, undefined);
    assert.equal(countBoundaryFixture, false);
    assert.equal(callCount, 1);
    const zeroCallback = '\t\tlocal rm=rg:SelectWithSumEqual(tp,function(c) if c:IsCode('
      + zeroContributionCode + ') then return 0x00010000 end return c:GetLevel() end,lv,ft,99)';
    bundle.scripts['c' + puppetCode + '.lua'] = puppetLua.replace(originalCall, zeroCallback);
  }
  if (countBoundaryFixture) {
    assert.equal(mandatoryCode, undefined);
    assert.equal(zeroContributionCode, undefined);
    assert.equal(callCount, 1);
    const boundedCallback = [
      '\t\tlocal rm=rg:SelectWithSumEqual(tp,function(c)',
      '\t\t\tif c:IsCode(' + battleOxCode + ') then return 4 end',
      '\t\t\tif c:IsCode(' + skelengelCode + ') then return 0x00010000 end',
      '\t\t\treturn c:GetLevel()',
      '\t\tend,lv,2,2)',
    ].join('\n');
    bundle.scripts['c' + puppetCode + '.lua'] = puppetLua.replace(originalCall, boundedCallback);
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
  let promptMetadata: RunResult['promptMetadata'] = {};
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
        assert.equal(prompt.min, countBoundaryFixture ? 2 : 1);
        assert.equal(prompt.max, countBoundaryFixture ? 2 : 99);
        assert.equal(prompt.selects_must.length, mandatoryCode === undefined ? 0 : 1);
        mandatorySelected = prompt.selects_must.map(card => ({ code: card.code, amount: card.amount }));
        const describePromptCard = (card: typeof prompt.selects[number]) => ({
          code: card.code,
          amount: card.amount,
          controller: 'controller' in card ? card.controller : null,
          location: 'location' in card ? card.location : null,
          sequence: 'sequence' in card ? card.sequence : null,
        });
        promptMetadata = {
          player: prompt.player,
          amount: prompt.amount,
          min: prompt.min,
          max: 'max' in prompt ? prompt.max : null,
          select_max: 'select_max' in prompt ? prompt.select_max : null,
          mandatory: prompt.selects_must.map(describePromptCard),
          candidates: prompt.selects.map(describePromptCard),
        };
        assert.equal(prompt.selects.length,
          mandatoryCode !== undefined ? 3 : zeroContributionCode !== undefined ? 3 : 4);
        promptOrder = prompt.selects.map(card => ({ code: card.code, amount: card.amount }));
        const ox = prompt.selects.findIndex(card => card.code === battleOxCode);
        const skel = prompt.selects.findIndex(card => card.code === skelengelCode);
        const giants = prompt.selects.map((card, index) => card.code === giantSoldierCode ? index : -1).filter(i => i >= 0);
        assert.equal(giants.length, 2);
        if (zeroContributionCode === undefined) {
          assert.ok(skel >= 0);
          assert.equal(prompt.selects[skel].amount, countBoundaryFixture ? 0x00010000 : 2);
        } else {
          assert.equal(skel, -1, 'the zero-contribution fixture deliberately omits Skelengel');
        }
        assert.ok(giants.every(index => prompt.selects[index].amount === 3));
        assert.ok(mapped.selection, 'Adapter must map the live SELECT_SUM prompt');
        let invalidIndex: number;
        if (countBoundaryFixture) {
          assert.ok(ox >= 0 && skel >= 0);
          assert.equal(prompt.selects[ox].amount, 4);
          assert.equal(prompt.selects[skel].amount, 0x00010000);
          assert.deepEqual(mandatorySelected, []);
          assert.equal(mapped.selection.valid([ox]), false,
            'min=2 rejects a single optional candidate and its value is also below the exact target');
          assert.equal(mapped.selection.valid([giants[0], giants[1]]), true,
            'two Level-3 candidates satisfy the exact sum and min/max count limits');
          const zeroAndGiants = [skel, ...giants].sort((a, b) => a - b);
          const lowTotal = zeroAndGiants.reduce((sum, index) =>
            sum + (prompt.selects[index].amount & 0xffff), 0);
          assert.equal(lowTotal, prompt.amount,
            'zero + 3 + 3 would satisfy the exact amount if max allowed three cards');
          assert.equal(mapped.selection.valid(zeroAndGiants), false,
            'max=2 rejects the otherwise exact three-card zero+3+3 group');
          invalidIndex = ox;
        } else if (zeroContributionCode !== undefined) {
          assert.ok(ox >= 0);
          assert.equal(prompt.selects[ox].amount, 0x00010000,
            'test-only callback must produce a Core packed value with low contribution zero and high alternative one');
          assert.deepEqual(mandatorySelected, []);
          assert.equal(mapped.selection.valid([ox, ...giants].sort((a, b) => a - b)), true,
            'the packed zero-low alternative is legal when selected before the final exact-sum materials');
          assert.equal(mapped.selection.valid([ox]), false,
            'the packed zero-low-only selection cannot complete the positive exact sum');
          invalidIndex = ox;
        } else if (mandatoryCode === undefined) {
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
        const cpuIndices = (cpuResponse as Extract<OcgResponse, { type: OcgResponseType.SELECT_SUM }>).indicies;
        assert.ok(Array.isArray(cpuIndices));
        cpuAccepted = mapped.selection.valid(cpuIndices);
        assert.equal(cpuAccepted, true, 'Hard CPU response must remain legal for the same prompt');

        let submittedIndices = cpuIndices;
        let submittedResponse: OcgResponse = cpuResponse;
        if (zeroContributionCode !== undefined) {
          submittedIndices = [ox, ...giants].sort((a, b) => a - b);
          submittedResponse = mapped.selection.response(submittedIndices);
          const ordered = (submittedResponse as Extract<OcgResponse, { type: OcgResponseType.SELECT_SUM }>).indicies;
          assert.equal(ordered.length, 3);
          assert.deepEqual([...ordered].sort((a, b) => a - b), [...submittedIndices].sort((a, b) => a - b),
            'the Adapter must preserve the selected physical candidate set, regardless of output order');
        }
        adapterAccepted = mapped.selection.valid(submittedIndices);
        lockstepAccepted = validResponseFor(prompt, submittedResponse);
        assert.equal(adapterAccepted, true, 'Adapter validator must accept the submitted response indices');
        assert.equal(lockstepAccepted, true, 'Local response validator must accept the submitted prompt/response pair');
        selected = [
          ...mandatorySelected,
          ...submittedIndices.map(index => ({ code: prompt.selects[index].code, amount: prompt.selects[index].amount })),
        ];
        fieldBefore = snapshot();

        if (rejectFirst) {
          if (zeroContributionCode !== undefined) {
            const overSelection = [...giants, ox];
            const overSelectionResponse = mapped.selection.response(overSelection);
            assert.equal(mapped.selection.valid(overSelection), true,
              'the Adapter sees a mathematically valid exact combination when it can permute the selected set');
            assert.equal(validResponseFor(prompt, overSelectionResponse), true,
              'the local validator currently accepts the combination before Core applies pointer ordering');
            session.respond(overSelectionResponse);
            const retry = session.advance();
            assert.equal(retry.retry, true,
              'pinned Core pointer-sorts physical cards and rejects the zero-low over-selection when it is final');
            retryCount++;
            if (process.env.SELECT_SUM_CORE_TRACE === '1') {
              const responseCards = coreTrace
                .filter(line => line.includes('[SELECT_SUM_TRACE] RESPONSE_CARD'))
                .slice(-3);
              assert.equal(responseCards.length, 3,
                'the compile-time Core trace must record each physical card in the first rejected response');
              const resolvedPointerOrder = responseCards.map(line => {
                const match = line.match(/code=(\d+)/);
                assert.ok(match, 'each Core response trace line must include its card passcode');
                return Number(match[1]);
              });
              assert.deepEqual(resolvedPointerOrder, [giantSoldierCode, giantSoldierCode, battleOxCode],
                'Core must resolve the response in pointer order with the packed zero-low card last');
            }

            submittedIndices = [...giants];
            submittedResponse = mapped.selection.response(submittedIndices);
            adapterAccepted = mapped.selection.valid(submittedIndices);
            lockstepAccepted = validResponseFor(prompt, submittedResponse);
            assert.equal(adapterAccepted, true,
              'the minimal positive subset must remain accepted by the Adapter after Core RETRY');
            assert.equal(lockstepAccepted, true,
              'the minimal positive subset must remain valid after Core RETRY');
            selected = [
              ...mandatorySelected,
              ...submittedIndices.map(index => ({
                code: prompt.selects[index].code,
                amount: prompt.selects[index].amount,
              })),
            ];
          } else {
            assert.equal(mapped.selection.valid([invalidIndex]), false,
              'the optional selection is intentionally invalid for this prompt');
            const invalid = mapped.selection.response([invalidIndex]);
            assert.equal(validResponseFor(prompt, invalid), false,
              'Local response validator must reject the intentionally invalid response');
            session.respond(invalid);
            const retry = session.advance();
            assert.equal(retry.retry, true, 'pinned Core must issue RETRY for the invalid live response');
            retryCount++;
          }
        }
        response = submittedResponse;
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
      coreTrace, fieldBefore, fieldAfter, graveAfter, removedAfter, promptMetadata,
    };
  } finally {
    session.close();
    console.log = originalConsoleLog;
  }
}

test('pinned Core RETRYs a zero-low over-selection in pointer order, then accepts the minimal positive subset (test-only Lua callback)', { timeout: 30000 }, async () => {
  const battleOxCode = 5053103;
  const giantSoldierCode = 13039848;
  const result = await runPuppetMagicOrder(
    [giantSoldierCode, giantSoldierCode, battleOxCode], true, undefined, battleOxCode,
  );

  assert.equal(result.promptOrder.length, 3);
  assert.deepEqual(result.promptOrder.map(card => ({ code: card.code, amount: card.amount })).sort((a, b) => a.code - b.code), [
    { code: battleOxCode, amount: 0x00010000 },
    { code: giantSoldierCode, amount: 3 },
    { code: giantSoldierCode, amount: 3 },
  ]);
  assert.deepEqual(result.selected, [
    { code: giantSoldierCode, amount: 3 },
    { code: giantSoldierCode, amount: 3 },
  ], 'after the over-selection is retried, the accepted response contains only the two positive Level-3 materials');
  assert.equal(result.retryCount, 1,
    'Core must RETRY the pointer-sorted zero-low over-selection, then accept the minimal exact subset');
  assert.equal(result.adapterAccepted, true);
  assert.equal(result.cpuAccepted, true);
  assert.equal(result.lockstepAccepted, true);
  assert.equal(result.removedAfter.filter(code => code === battleOxCode).length, 0,
    'the packed zero-low candidate remains on the field because it was not required for the exact sum');
  assert.equal(result.fieldAfter.filter(code => code === battleOxCode).length, 1);
  assert.equal(result.removedAfter.filter(code => code === giantSoldierCode).length, 2);

  if (process.env.SELECT_SUM_CORE_TRACE === '1') {
    const report = {
      schemaVersion: 1,
      classification: 'TEST_ONLY_PACKED_ZERO_LOW_SELECT_SUM_CORE_RETRY_AND_MINIMAL_ACCEPT',
      pinned: {
        package: 'ocgcore-wasm@0.1.6',
        cardScripts: '9a5738639924bbbf3b86c4599f3f7e70ea8711a6',
        babelCdb: '7511a6c94794fb69d437744ee98af42a852ce138',
        wasmSource: '21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1',
        coreSubmodule: 'baa3881d0bae48e9994f915f5c931be53c1ba8ef',
      },
      fixture: {
        originalCardScript: 'official/c40703393.lua (Puppet Magic of Dark Ruler)',
        callbackCard: 'Battle Ox (5053103)',
        packedValue: '0x00010000',
        lowContribution: 0,
        highAlternative: 1,
        mutation: 'in-memory clone of one Lua callback for this test only',
        productionLuaOrCdbModified: false,
      },
      prompt: result.promptMetadata,
      selected: result.selected,
      acceptance: {
        adapter: result.adapterAccepted,
        cpu: result.cpuAccepted,
        lockstep: result.lockstepAccepted,
      },
      retryCount: result.retryCount,
      negativeControl: {
        submittedSelection: 'two Level-3 cards plus packed zero-low Battle Ox',
        coreResolvedPointerOrder: 'two Level-3 cards followed by packed zero-low Battle Ox',
        coreRetried: true,
        acceptedSelection: 'the two Level-3 cards only; Battle Ox remains on the field',
      },
      snapshots: {
        fieldBefore: result.fieldBefore,
        fieldAfter: result.fieldAfter,
        graveAfter: result.graveAfter,
        removedAfter: result.removedAfter,
      },
      coreTrace: result.coreTrace,
      scope: 'This proves pinned-Core RETRY for an over-selection containing a test-only callback-injected packed zero-low candidate in the final pointer-resolved position, followed by acceptance of the minimal positive subset. It does not prove any official card uses this callback, a genuine mandatory SELECT_SUM caller, or universal SELECT_SUM parity.',
    };
    mkdirSync('reports', { recursive: true });
    writeFileSync('reports/select-sum-zero-low-diagnostic.json', JSON.stringify(report, null, 2) + String.fromCharCode(10));
    console.info('[SELECT_SUM_ZERO_LOW_DIAGNOSTIC]', JSON.stringify({
      classification: report.classification,
      prompt: report.prompt,
      selected: report.selected,
      acceptance: report.acceptance,
      retryCount: report.retryCount,
    }));
  }
});


test('pinned Core and Adapter enforce SELECT_SUM min/max count bounds with exact and zero-low alternatives', {
  timeout: 30000,
}, async () => {
  const battleOxCode = 5053103;
  const skelengelCode = 60694662;
  const giantSoldierCode = 13039848;
  const result = await runPuppetMagicOrder(
    [battleOxCode, skelengelCode, giantSoldierCode, giantSoldierCode],
    false, undefined, undefined, true,
  );
  assert.equal(result.promptMetadata.min, 2);
  assert.equal(result.promptMetadata.max, 2);
  assert.equal(result.retryCount, 0);
  assert.equal(result.selected.length, 2);
  assert.deepEqual(result.selected.map(card => card.code).sort((a, b) => a - b),
    [giantSoldierCode, giantSoldierCode],
    'two Level-3 physical candidates satisfy the target while count=2');
  assert.equal(result.adapterAccepted, true);
  assert.equal(result.cpuAccepted, true);
  assert.equal(result.lockstepAccepted, true);
  assert.equal(result.removedAfter.filter(code => code === giantSoldierCode).length, 2);
  assert.equal(result.removedAfter.filter(code => code === battleOxCode).length, 0,
    'the Level-5 candidate remains unselected');
  assert.equal(result.removedAfter.filter(code => code === skelengelCode).length, 0,
    'the zero-low candidate remains unselected because using it with both Giants would exceed max=2');
});

type MixedZoneResult = {
  promptOrder: { code: number; amount: number }[];
  candidateMetadata: { code: number; amount: number; controller: number; location: number; sequence: number }[];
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
  let candidateMetadata: MixedZoneResult['candidateMetadata'] = [];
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
        candidateMetadata = prompt.selects.map(card => ({
          code: card.code,
          amount: card.amount,
          controller: card.controller,
          location: card.location,
          sequence: card.sequence,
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
      promptOrder, candidateMetadata, selected, handBefore, handAfter, fieldBefore, fieldAfter,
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

  assert.equal(mixedZoneHandOx.candidateMetadata.find(card => card.code === ox)?.location, OcgLocation.HAND,
    'the first original Tokusano scenario must retain Battle Ox as a Hand candidate');
  assert.equal(mixedZoneHandOx.candidateMetadata.filter(card => card.location === OcgLocation.MZONE).length, 2,
    'the same live prompt must also contain two field candidates');
  assert.equal(mixedZoneHandGiant.candidateMetadata.find(card => card.code === giant)?.location, OcgLocation.HAND,
    'the second original Tokusano scenario moves a physical Level-3 candidate into Hand');
  assert.equal(mixedZoneHandGiant.candidateMetadata.find(card => card.code === ox)?.location, OcgLocation.MZONE,
    'the second original Tokusano scenario retains Battle Ox in Monster Zone');
  for (const run of [mixedZoneHandOx, mixedZoneHandGiant]) {
    const physicalKeys = run.candidateMetadata.map(card =>
      `${card.controller}:${card.location}:${card.sequence}`);
    assert.equal(new Set(physicalKeys).size, run.candidateMetadata.length,
      'same-code field candidates must keep separate controller/zone/sequence identities');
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
  writeFileSync('reports/select-sum-order-diagnostic.json', JSON.stringify(report, null, 2) + String.fromCharCode(10));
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


test('Ferret Flames real-Core opponent-side SELECT_SUM diagnostic', {
  skip: process.env.SELECT_SUM_FERRET_CORE_TRACE !== '1',
  timeout: 60000,
}, async () => {
  const bundle = readFullBundle();
  const ferretCode = 31044787;
  const blueEyesCard = CARDS.find(card => card.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyesCard, 'Blue-Eyes White Dragon must exist in the runtime catalog');
  const { codeFor } = cardCatalog(bundle);
  const blueEyes = codeFor(blueEyesCard.id);
  assert.ok(bundle.cards.some(row => Number(row.id) === ferretCode),
    'pinned CDB must contain Ferret Flames');
  assert.ok(bundle.cards.some(row => Number(row.id) === blueEyes),
    'pinned CDB must contain Blue-Eyes White Dragon');
  const lua = bundle.scripts['c' + ferretCode + '.lua'] ?? '';
  assert.match(lua, /g:SelectWithSumGreater\(1-tp,Card\.GetAttack,diff\)/,
    'the pinned original Ferret Flames script must request the opponent-side greater-sum selection');

  const debugCodes = new Set([ferretCode, blueEyes]);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const wasmPath = resolve('node_modules/ocgcore-wasm/lib/ocgcore.sync.wasm');
  const wasmBinary = Uint8Array.from(readFileSync(wasmPath));
  assert.ok(wasmBinary.byteLength > 0, 'the pinned diagnostic WASM must be present');
  const core = await createCore({
    sync: true,
    wasmBinary: wasmBinary as unknown as ArrayBuffer,
    locateFile: (url, scriptDirectory) => url.endsWith('.wasm') ? wasmPath : scriptDirectory + url,
  });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 4000,
    [BigInt('20261213'), 307n, 311n, 313n], {
      hand: [],
      grave: [],
      monsters: [],
      traps: [String(ferretCode)],
      opponentMonsters: [String(blueEyes), String(blueEyes), String(blueEyes)],
      extra: [],
      codeFor: debugCodeFor,
    });

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  let trapActivated = false;
  let sumPromptCount = 0;
  let retryCount = 0;
  let selected: { code: number; amount: number }[] = [];
  let promptOrder: { code: number; amount: number; controller: number; location: number; sequence: number }[] = [];
  let adapterAccepted = false;
  let lockstepAccepted = false;
  let cpuAccepted = false;
  let deckBefore = 0;
  let chainEnded = false;

  const cards = (player: 0 | 1, location: OcgLocation) =>
    session.cards(player, location).flatMap(card => card ? [card.code] : []);

  try {
    for (let guard = 0; guard < 240; guard++) {
      const next = session.advance();
      if (next.retry) {
        retryCount++;
        throw new Error('Pinned Core unexpectedly RETRYed during the valid Ferret Flames diagnostic response.');
      }
      if (sumPromptCount && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'the duel must remain active while Ferret Flames resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'pinned Core must expose a live player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        if (prompt.player === 0 && !trapActivated) {
          const index = prompt.selects.findIndex(card => card.code === ferretCode);
          if (index >= 0) {
            trapActivated = true;
            response = { type: OcgResponseType.SELECT_CHAIN, index };
          } else {
            response = { type: OcgResponseType.SELECT_CHAIN, index: null };
          }
        } else {
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        }
      } else if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const end = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_IDLECMD
          && choice.response.action === SelectIdleCMDAction.TO_EP);
        assert.ok(end, 'both players must have a legal End Phase response while the diagnostic advances');
        response = end.response;
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(sumPromptCount, 1, 'Ferret Flames must produce exactly one live SELECT_SUM prompt');
        assert.equal(prompt.player, 1,
          'Ferret Flames must ask the opponent (Core player 1) to choose the monsters');
        assert.equal(prompt.amount, 5000,
          'three 3000 ATK Blue-Eyes against 4000 LP must produce a greater-sum threshold of 5000');
        assert.equal(prompt.selects_must.length, 0,
          'this official Ferret Flames path is a greater-sum case with no mandatory group');
        assert.equal(prompt.selects.length, 3,
          'all three opponent monsters must be present in the original live Core prompt');
        promptOrder = prompt.selects.map(card => ({
          code: card.code, amount: card.amount, controller: card.controller,
          location: card.location, sequence: card.sequence,
        }));
        assert.ok(prompt.selects.every(card =>
          card.controller === 1 && card.location === OcgLocation.MZONE),
        'every candidate must belong to player 1 and remain in the Monster Zone');
        assert.ok(prompt.selects.every(card => card.code === blueEyes && card.amount === 3000),
          'the original prompt must preserve each physical Blue-Eyes candidate and its 3000 ATK');
        assert.ok(mapped.selection, 'the Adapter must map the live opponent-side SELECT_SUM prompt');
        deckBefore = cards(1, OcgLocation.DECK).length;
        const cpuResponse = cpuChoice(mapped, 'hard', () => 0.5);
        assert.ok(cpuResponse, 'Hard CPU must produce a response for the opponent-side prompt');
        assert.equal(cpuResponse.type, OcgResponseType.SELECT_SUM);
        const indices = (cpuResponse as Extract<OcgResponse, {
          type: OcgResponseType.SELECT_SUM
        }>).indicies;
        assert.ok(Array.isArray(indices));
        assert.equal(indices.length, 2,
          'the CPU must choose two 3000 ATK monsters because one cannot exceed the 5000 threshold');
        selected = indices.map(index => ({
          code: prompt.selects[index].code,
          amount: prompt.selects[index].amount,
        }));
        assert.equal(selected.reduce((sum, card) => sum + card.amount, 0), 6000);
        adapterAccepted = mapped.selection.valid(indices);
        cpuAccepted = adapterAccepted;
        lockstepAccepted = validResponseFor(prompt, cpuResponse);
        assert.equal(adapterAccepted, true,
          'Adapter validation must accept the CPU indices against the actual player-1 prompt');
        assert.equal(lockstepAccepted, true,
          'Lockstep must accept the same CPU response against the actual player-1 prompt');
        response = cpuResponse;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack);
        response = attack.response;
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        const legal = indices.length && mapped.selection.valid(indices) ? indices : [];
        assert.ok(mapped.selection.valid(legal), 'diagnostic fallback must be a legal live response');
        response = mapped.selection.response(legal);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'every non-target prompt must expose a supported response');
        response = fallback.response;
      }
      if (response) session.respond(response);
    }

    assert.equal(trapActivated, true,
      'the original set Ferret Flames card must be activated from a real Core chain prompt');
    assert.equal(sumPromptCount, 1,
      'the official Ferret Flames effect must reach the opponent-side SELECT_SUM path');
    assert.equal(chainEnded, true, 'the original Ferret Flames chain must resolve completely');
    assert.equal(retryCount, 0);
    assert.equal(adapterAccepted, true);
    assert.equal(cpuAccepted, true);
    assert.equal(lockstepAccepted, true);

    const fieldAfter = cards(1, OcgLocation.MZONE);
    const deckAfter = cards(1, OcgLocation.DECK).length;
    assert.equal(fieldAfter.filter(code => code === blueEyes).length, 1,
      'exactly one unselected Blue-Eyes must remain on the opponent field');
    assert.equal(deckAfter, deckBefore + 2,
      'Core must move exactly the two selected opponent monsters into that player deck');
    assert.equal(cards(0, OcgLocation.GRAVE).filter(code => code === ferretCode).length, 1,
      'the activated Ferret Flames trap must resolve to its Graveyard');

    const report = {
      schema: 1,
      classification: 'OFFICIAL_CARD_REAL_CORE_OPPONENT_SIDE_GREATER_SUM_PASS',
      card: { name: 'Ferret Flames', passcode: ferretCode,
        source: 'ProjectIgnis/CardScripts@9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c31044787.lua' },
      pinned: {
        package: 'ocgcore-wasm@0.1.6',
        wasmSource: '21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1',
        coreSubmodule: 'baa3881d0bae48e9994f915f5c931be53c1ba8ef',
        cardScripts: '9a5738639924bbbf3b86c4599f3f7e70ea8711a6',
      },
      prompt: { player: 1, amount: 5000, candidates: promptOrder },
      response: { selected, adapterAccepted, cpuAccepted, lockstepAccepted },
      result: { retryCount, chainEnded, fieldAfter, deckBefore, deckAfter },
      scope: 'Authentic official Ferret Flames script and pinned OCGCore; opponent player 1 controls all SELECT_SUM candidates; CPU response validated by Adapter and Lockstep; Core accepts and moves the selected physical monsters to the opponent deck. This does not prove a non-empty mandatory SELECT_SUM caller.',
    };
    mkdirSync('reports', { recursive: true });
    writeFileSync('reports/select-sum-ferret-opponent-diagnostic.json', JSON.stringify(report, null, 2) + '\n');
    console.info('[SELECT_SUM_FERRET_OPPONENT_DIAGNOSTIC]', JSON.stringify(report));
  } finally {
    session.close();
  }
});


test('Ritual Raven authentic whole-level packed alternative reaches pinned-Core SELECT_SUM', {
  timeout: 30000,
}, async () => {
  const bundle = readFullBundle();
  const ritualRaven = 34334692;
  const endOfWorld = 8198712;
  const demise = 72426662;
  const required = [ritualRaven, endOfWorld, demise];
  for (const code of required) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned full OCGCore CDB must contain original passcode ' + code);
  }

  const ravenLua = bundle.scripts['c' + ritualRaven + '.lua'] ?? '';
  const ritualSpellLua = bundle.scripts['c' + endOfWorld + '.lua'] ?? '';
  const ritualLua = bundle.scripts['proc_ritual.lua'] ?? '';
  assert.match(ravenLua,
    /Ritual\.AddWholeLevelTribute\(c,aux\.FilterBoolFunction\(Card\.IsAttribute,ATTRIBUTE_DARK\)\)/,
    'the original Ritual Raven script must register its official whole-level Tribute effect');
  assert.match(ritualSpellLua,
    /Ritual\.AddProcEqualCode\(c,nil,nil,72426662,46427957\)/,
    'the original End of the World script must register Demise as an official Ritual target');
  assert.match(ritualLua, /function Ritual\.WholeLevelTributeValue/);
  assert.match(ritualLua, /return \(lv<<16\)\|clv/,
    'the pinned Ritual helper must encode the natural and whole-Ritual-level alternatives');

  const { codeFor } = cardCatalog(bundle);
  const blueEyesId = 'ygo_0';
  const blueEyes = codeFor(blueEyesId);
  const debugCodes = new Set([...required, blueEyes]);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const diagnosticWasmPath = resolve('node_modules/ocgcore-wasm/lib/ocgcore.sync.wasm');
  const diagnosticWasmBinary = Uint8Array.from(readFileSync(diagnosticWasmPath));
  assert.ok(diagnosticWasmBinary.byteLength > 0,
    'the pinned OCGCore synchronous WebAssembly file must be available');
  const core = await createCore({
    sync: true,
    wasmBinary: diagnosticWasmBinary as unknown as ArrayBuffer,
    locateFile: (url, scriptDirectory) => url.endsWith('.wasm') ? diagnosticWasmPath : scriptDirectory + url,
  });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000,
    [BigInt('20261213'), 331n, 337n, 347n], {
      hand: [String(endOfWorld), String(demise)],
      monsters: [String(ritualRaven)],
      traps: [],
      opponentMonsters: [],
      extra: [],
      codeFor: debugCodeFor,
    });

  const zones = (controller: 0 | 1, location: OcgLocation) =>
    session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  let spellActivated = false;
  let ritualTargetSelected = false;
  let sumPromptCount = 0;
  let sumPrompt: Record<string, unknown> | undefined;
  let selectedCodes: number[] = [];
  let adapterAccepted = false;
  let lockstepAccepted = false;
  let coreRetries = 0;
  let summoned = false;
  let chainEnds = 0;

  try {
    for (let guard = 0; guard < 180; guard++) {
      const next = session.advance();
      if (next.retry) {
        coreRetries++;
        assert.fail('Pinned Core rejected the authentic Ritual Raven packed-alternative response; retry count=' + coreRetries);
      }
      chainEnds += next.messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (zones(0, OcgLocation.MZONE).includes(demise)) {
        summoned = true;
        break;
      }
      assert.equal(next.ended, false,
        'the real Ritual duel must remain active until the original Demise Ritual Summon resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'pinned Core must expose the next live prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !spellActivated) {
          const activate = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === endOfWorld);
          assert.ok(activate, 'the original End of the World must be activatable from the real starting hand');
          spellActivated = true;
          response = activate.response;
        } else {
          const end = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(end, 'the non-activating player must have a legal End Phase response');
          response = end.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        assert.equal(prompt.player, 0, 'the Ritual controller must select the Ritual Monster');
        const index = prompt.selects.findIndex(card => card.code === demise);
        assert.ok(index >= 0, 'the original Ritual target prompt must expose Demise');
        assert.ok(mapped.selection?.valid([index]),
          'Adapter must accept the original Demise target from the authentic prompt');
        ritualTargetSelected = true;
        response = mapped.selection!.response([index]);
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(sumPromptCount, 1, 'the original Ritual procedure must issue exactly one SELECT_SUM prompt');
        assert.equal(prompt.player, 0, 'the Ritual controller must choose the materials');
        assert.equal(prompt.amount, 8, 'Demise, King of Armageddon is a Level-8 Ritual Monster');
        assert.equal(prompt.select_max, 0, 'the original Ritual procedure must request an exact-sum selection');
        assert.equal(prompt.selects_must.length, 0,
          'Ritual Raven whole-level material is a packed candidate alternative, not an injected mandatory card');
        const candidates = prompt.selects.map(card => ({
          code: card.code,
          amount: card.amount,
          alternatives: [card.amount & 65535, card.amount >>> 16].filter(Boolean),
          controller: card.controller,
          location: card.location,
          sequence: card.sequence,
        }));
        sumPrompt = {
          player: prompt.player,
          amount: prompt.amount,
          selectMax: prompt.select_max,
          min: prompt.min,
          max: prompt.max,
          mandatory: prompt.selects_must.map(card => ({
            code: card.code, amount: card.amount, controller: card.controller,
            location: card.location, sequence: card.sequence,
          })),
          candidates,
        };
        const index = prompt.selects.findIndex(card => card.code === ritualRaven);
        assert.ok(index >= 0,
          'the authentic Core prompt must expose the physical Ritual Raven as a material candidate: '
            + JSON.stringify(sumPrompt));
        console.info('[SELECT_SUM_RITUAL_RAVEN_PACKED_PROMPT]', JSON.stringify(sumPrompt));
        assert.equal(prompt.selects.filter(card => card.code === ritualRaven).length, 1,
          'the real Core prompt must contain exactly one physical Ritual Raven candidate; other legal material candidates may also be present');
        const raven = candidates[index];
        assert.ok(raven.amount > 65535,
          'Ritual Raven must arrive as a packed 32-bit alternative value, not a synthetic plain integer');
        assert.equal(raven.alternatives.length, 2,
          'the packed Core value must decode into exactly two non-zero alternatives');
        assert.ok(raven.alternatives.includes(prompt.amount),
          'one authentic packed alternative must equal Demise’s Ritual Level 8: ' + JSON.stringify(raven));
        assert.ok(raven.alternatives.some(value => value !== prompt.amount),
          'the same physical card must retain its distinct natural-Level alternative');
        assert.equal(raven.controller, 0);
        assert.equal(raven.location, OcgLocation.MZONE,
          'the packed alternative must refer to the actual face-up Ritual Raven on the field');
        assert.ok(mapped.selection, 'Adapter must map the original packed SELECT_SUM prompt');
        assert.equal(mapped.selection.valid([index]), true,
          'Adapter must accept selecting Ritual Raven alone through its whole-level alternative');
        response = mapped.selection.response([index]);
        selectedCodes = [ritualRaven];
        adapterAccepted = mapped.selection.valid([index]);
        lockstepAccepted = validResponseFor(prompt, response);
        assert.equal(lockstepAccepted, true,
          'Lockstep must accept the exact original-Core packed-alternative response');
        console.info('[SELECT_SUM_RITUAL_RAVEN_PACKED_PROMPT]', JSON.stringify(sumPrompt));
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'the Ritual Summoned Demise must offer face-up Attack Position');
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices),
          'fallback response must satisfy the actual live Core prompt');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'every other live prompt must expose a supported response');
        response = fallback.response;
      }

      assert.ok(response, 'every live Core prompt must receive a response');
      session.respond(response);
    }

    assert.ok(spellActivated, 'the original End of the World must be activated');
    assert.ok(ritualTargetSelected, 'the original Demise Ritual target must be selected');
    assert.equal(sumPromptCount, 1, 'the real Ritual Raven path must reach packed SELECT_SUM exactly once');
    assert.ok(summoned, 'the original Ritual procedure must summon Demise');
    assert.equal(coreRetries, 0, 'the accepted packed-alternative response must not cause a Core RETRY');
    assert.equal(adapterAccepted, true);
    assert.equal(lockstepAccepted, true);
    assert.ok(chainEnds >= 1, 'the original End of the World chain must resolve');
    assert.ok(!zones(0, OcgLocation.MZONE).includes(ritualRaven),
      'Ritual Raven must leave the Monster Zone as the selected Ritual material');
    assert.ok(zones(0, OcgLocation.GRAVE).includes(ritualRaven)
      || zones(1, OcgLocation.GRAVE).includes(ritualRaven),
    'the exact physical Ritual Raven must reach a Graveyard as Ritual material');

    const report = {
      schema: 1,
      classification: 'OFFICIAL_RITUAL_WHOLE_LEVEL_PACKED_ALTERNATIVE_REAL_CORE_PASS',
      cardScripts: {
        revision: '9a5738639924bbbf3b86c4599f3f7e70ea8711a6',
        ritualRaven: 'official/c34334692.lua',
        endOfWorld: 'official/c8198712.lua',
        sharedRitualProcedure: 'proc_ritual.lua',
      },
      pinned: {
        package: 'ocgcore-wasm@0.1.6',
        wasmSource: '21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1',
        coreSubmodule: 'baa3881d0bae48e9994f915f5c931be53c1ba8ef',
        cdb: '172462f1e7405c7544cc256471d3310df6e6b7c3',
      },
      prompt: sumPrompt,
      response: { selectedCodes, adapterAccepted, lockstepAccepted },
      result: { coreRetries, summoned, chainEnds,
        demiseOnField: zones(0, OcgLocation.MZONE).includes(demise),
        ritualRavenInGrave: zones(0, OcgLocation.GRAVE).includes(ritualRaven)
          || zones(1, OcgLocation.GRAVE).includes(ritualRaven) },
      scope: 'The authentic official Ritual Raven and End of the World scripts, original pinned CDB rows, real OCGCore duel, exact packed two-value material prompt, Adapter and Lockstep validation, and physical material movement are checked. This is one bounded packed-alternative case; it does not establish mandatory SELECT_SUM or universal SELECT_SUM parity.',
    };
    mkdirSync('reports', { recursive: true });
    writeFileSync('reports/select-sum-ritual-raven-packed-diagnostic.json', JSON.stringify(report, null, 2) + '\n');
    console.info('[SELECT_SUM_RITUAL_RAVEN_PACKED_RESULT]', JSON.stringify(report));
  } finally {
    session.close();
  }
});
