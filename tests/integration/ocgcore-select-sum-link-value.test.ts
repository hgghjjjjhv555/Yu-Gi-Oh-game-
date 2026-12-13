import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, { OcgLocation, OcgMessageType, OcgPosition, OcgResponseType, SelectIdleCMDAction, type OcgResponse } from 'ocgcore-wasm';
import { cardCatalog, type Bundle } from '../../src/ocgcore/data';
import { cpuChoice, decision } from '../../src/ocgcore/choices';
import { openDuel } from '../../src/ocgcore/session';
import { validResponseFor } from '../../src/multiplayer/lockstep';

const readRuntimeBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const readFullBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/data.json.gz')).toString('utf8'));

test('Benghalancer original Link-value SELECT_SUM resolves after a real Link Summon and Dark Hole', { timeout: 30000 }, async () => {
  const runtimeBundle = readRuntimeBundle();
  const bundle = readFullBundle();
  const jasmine = 21200905, melias = 44478599, benghalancer = 73345237, darkHole = 53129443, sunseed = 27520594;
  const required = [jasmine, melias, benghalancer, darkHole, sunseed];
  for (const code of required) assert.ok(bundle.cards.some(row => Number(row.id) === code), 'pinned CDB row missing: ' + code);
  const jasmineLua = bundle.scripts['c' + jasmine + '.lua'] ?? '';
  const meliasLua = bundle.scripts['c' + melias + '.lua'] ?? '';
  const bengLua = bundle.scripts['c' + benghalancer + '.lua'] ?? '';
  const darkLua = bundle.scripts['c' + darkHole + '.lua'] ?? '';
  assert.match(jasmineLua, /Link\.AddProcedure\(c,aux\.FilterBoolFunctionEx\(Card\.IsRace,RACE_PLANT\),2,2\)/);
  assert.match(meliasLua, /Link\.AddProcedure\(c,aux\.FilterBoolFunctionEx\(Card\.IsRace,RACE_PLANT\),2,nil,s\.matcheck\)/);
  assert.match(bengLua, /g:SelectWithSumEqual\(tp,Card\.GetLink,4,2,4\)/);
  assert.match(bengLua, /Duel\.GetMatchingGroup\(s\.rmfilter,tp,LOCATION_GRAVE,0,e:GetHandler\(\)\)/);
  assert.match(darkLua, /Duel\.Destroy\(/);

  const { codeFor } = cardCatalog(bundle);
  const blueEyesRow = runtimeBundle.cards.find(row => row.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyesRow, 'Blue-Eyes must exist in the generated runtime duel bundle');
  assert.ok(bundle.cards.some(row => Number(row.id) === Number(blueEyesRow.id)), 'Blue-Eyes must also exist in the pinned full CDB');
  const blueEyes = Number(blueEyesRow.id), debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value) ? Number(value) : 0) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000,
    [BigInt('20261214'), 173n, 179n, 181n], {
      hand: [String(darkHole)], monsters: [String(jasmine), String(melias)], traps: [],
      opponentMonsters: [], opponentTraps: [], grave: [String(sunseed)], extra: [String(benghalancer)], codeFor: debugCodeFor,
    });
  const name = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const cards = (controller: 0 | 1, location: OcgLocation) => session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const history: Array<Record<string, unknown>> = [];
  let linkRequested = false, linkSummoned = false, darkActivated = false, darkResolved = false;
  let bengActivated = false, bengRevived = false, meliasLinkTriggerOffered = false, sumCount = 0, retryCount = 0;
  let adapterOK = false, lockstepOK = false, cpuProduced = false, selectedCodes: number[] = [], chainEnded = false;

  try {
    for (let guard = 0; guard < 180; guard++) {
      const next = session.advance();
      if (next.retry) retryCount++;
      for (const m of next.messages) if (m.type === OcgMessageType.MOVE && m.card === benghalancer) {
        if (m.from?.location === OcgLocation.EXTRA && m.to?.location === OcgLocation.MZONE) linkSummoned = true;
        if (m.from?.location === OcgLocation.MZONE && m.to?.location === OcgLocation.GRAVE) darkResolved = true;
        if (m.from?.location === OcgLocation.GRAVE && m.to?.location === OcgLocation.MZONE) bengRevived = true;
      }
      if (next.prompt?.type === OcgMessageType.SELECT_CHAIN && next.prompt.selects.some(card => card.code === melias)) meliasLinkTriggerOffered = true;
      if (bengRevived && sumCount && next.messages.some(m => m.type === OcgMessageType.CHAIN_END)) { chainEnded = true; break; }
      assert.equal(next.ended, false, 'duel ended before the original Link-value cost resolved; ' + JSON.stringify(history.slice(-20)));
      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, name, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !linkRequested) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_SPECIAL_SUMMON
            && prompt.special_summons[x.response.index]?.code === benghalancer);
          assert.ok(choice, 'Benghalancer must be offered as an original Extra Deck Link Summon');
          linkRequested = true; response = choice.response;
        } else if (prompt.player === 0 && linkSummoned && !darkActivated) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[x.response.index]?.code === darkHole);
          assert.ok(choice, 'Dark Hole must be activatable after the Link Summon');
          darkActivated = true; response = choice.response;
        } else if (prompt.player === 0 && darkResolved && !bengActivated) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[x.response.index]?.code === benghalancer);
          assert.ok(choice, 'Benghalancer Graveyard activation missing; player=' + prompt.player
            + '; to_bp=' + prompt.to_bp + '; to_ep=' + prompt.to_ep
            + '; activates=' + JSON.stringify(prompt.activates.map(card => ({ code: card.code, name: name(card.code) })))
            + '; special_summons=' + JSON.stringify(prompt.special_summons.map(card => ({ code: card.code, name: name(card.code) })))
            + '; grave=' + JSON.stringify(cards(0, OcgLocation.GRAVE))
            + '; mzone=' + JSON.stringify(cards(0, OcgLocation.MZONE))
            + '; linkRows=' + JSON.stringify([jasmine, melias].map(code => bundle.cards.find(row => Number(row.id) === code)))
            + '; recent=' + JSON.stringify(history.slice(-12)));
          bengActivated = true; response = choice.response;
        } else {
          const pass = mapped.choices.find(x => x.label === 'Pass')
            ?? mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD && x.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(pass, 'optional windows and opponent must have a legal pass');
          response = pass.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD) {
        const jasmineIndex = prompt.select_cards.findIndex(card => card.code === jasmine);
        const meliasIndex = prompt.select_cards.findIndex(card => card.code === melias);
        const jasmineSelected = prompt.unselect_cards.some(card => card.code === jasmine);
        const meliasSelected = prompt.unselect_cards.some(card => card.code === melias);
        const targetIndex = prompt.unselect_cards.length === 0 && jasmineIndex >= 0 && meliasIndex >= 0
          ? jasmineIndex
          : jasmineSelected ? meliasIndex : meliasSelected ? jasmineIndex : -1;
        assert.ok(targetIndex >= 0,
          'Link material toggling must select both original Plant Link-2 cards in sequence; ' + JSON.stringify({ select: prompt.select_cards, unselect: prompt.unselect_cards }));
        response = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: targetIndex };
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const ji = prompt.selects.findIndex(c => c.code === jasmine), mi = prompt.selects.findIndex(c => c.code === melias);
        if (linkRequested && !linkSummoned) {
          assert.ok(mapped.selection && ji >= 0 && mi >= 0, 'real Link material prompt must expose both original Plant Link-2 cards');
          assert.equal(prompt.min, 2);
          const indices = [ji, mi].sort((a, b) => a - b);
          assert.equal(mapped.selection.valid(indices), true);
          response = mapped.selection.response(indices);
        } else {
          const index = prompt.selects.findIndex(c => c.code === blueEyes);
          assert.ok(index >= 0 && mapped.selection?.valid([index]), 'unexpected card prompt must have a legal Blue-Eyes response');
          response = mapped.selection!.response([index]);
        }
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumCount++;
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 4);
        assert.equal(prompt.min, 2);
        assert.equal(prompt.max, 4);
        assert.deepEqual(prompt.selects_must, []);
        assert.deepEqual(prompt.selects.map(c => ({ code: c.code, amount: c.amount })).sort((a,b) => a.code-b.code),
          [{ code: jasmine, amount: 2 }, { code: melias, amount: 2 }]);
        assert.ok(mapped.selection);
        assert.equal(mapped.selection.valid([0]), false);
        assert.equal(mapped.selection.valid([0, 1]), true);
        const cpu = cpuChoice(mapped, 'hard', () => 0.5);
        assert.ok(cpu && cpu.type === OcgResponseType.SELECT_SUM);
        const indices = (cpu as Extract<OcgResponse, { type: OcgResponseType.SELECT_SUM }>).indicies;
        assert.deepEqual([...indices].sort((a,b) => a-b), [0, 1]);
        adapterOK = mapped.selection.valid(indices);
        lockstepOK = validResponseFor(prompt, cpu);
        cpuProduced = true;
        assert.equal(adapterOK, true);
        assert.equal(lockstepOK, true);
        selectedCodes = indices.map(i => prompt.selects[i].code);
        response = cpu;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_POSITION && x.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack); response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: prompt.forced ? 0 : null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_v, i) => i);
        assert.ok(mapped.selection.valid(indices));
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(x => x.label === 'Pass') ?? mapped.choices.find(x => x.label === 'Yes') ?? mapped.choices[0];
        assert.ok(fallback); response = fallback.response;
      }
      assert.ok(response);
      history.push({ type: OcgMessageType[prompt.type], player: prompt.player, retry: next.retry,
        linkRequested, linkSummoned, darkActivated, darkResolved, bengActivated, bengRevived,
        candidates: 'selects' in prompt ? prompt.selects.map(c => ({ code: c.code, name: name(c.code) })) : [],
        response, messages: next.messages.map(m => JSON.parse(JSON.stringify(m, (_k,v) => typeof v === 'bigint' ? v.toString() : v))) });
      session.respond(response);
    }
    assert.equal(linkRequested, true);
    assert.equal(linkSummoned, true, 'Core must Link Summon Benghalancer from the two original Plant Link-2 materials');
    assert.equal(meliasLinkTriggerOffered, true, 'Sunavalon Melias must confirm the Link Summon via its original IsLinkSummoned trigger');
    assert.equal(darkActivated, true);
    assert.equal(darkResolved, true, 'Dark Hole must send the properly summoned Benghalancer from field to Graveyard');
    assert.equal(bengActivated, true);
    assert.equal(sumCount, 1, 'original Benghalancer Lua must produce one live SELECT_SUM prompt');
    assert.equal(cpuProduced, true);
    assert.deepEqual(selectedCodes.sort((a,b) => a-b), [jasmine, melias]);
    assert.equal(adapterOK, true);
    assert.equal(lockstepOK, true);
    assert.equal(retryCount, 0);
    assert.equal(bengRevived, true);
    assert.equal(chainEnded, true);
    assert.ok(cards(0, OcgLocation.REMOVED).includes(jasmine));
    assert.ok(cards(0, OcgLocation.REMOVED).includes(melias));
    assert.ok(cards(0, OcgLocation.MZONE).includes(benghalancer));
    assert.ok(!cards(0, OcgLocation.GRAVE).includes(benghalancer));
    assert.ok(!cards(0, OcgLocation.MZONE).includes(jasmine) && !cards(0, OcgLocation.MZONE).includes(melias));
  } finally { session.close(); }
});
