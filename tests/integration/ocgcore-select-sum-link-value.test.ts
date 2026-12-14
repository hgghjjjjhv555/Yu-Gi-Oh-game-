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

test('Benghalancer original Link-value SELECT_SUM resolves with Link-3 plus Link-1 materials', { timeout: 30000 }, async () => {
  const runtimeBundle = readRuntimeBundle();
  const bundle = readFullBundle();
  const melias = 44478599; // Sunavalon Melias, Link-3 Plant
  const sunseed = 27520594; // Sunseed Genius Loci, Level 1 Plant
  const dryas = 93896655; // Sunavalon Dryas, Link-1 Plant
  const benghalancer = 73345237; // Benghalancer the Resurgent, Link-4 Plant
  const darkHole = 53129443;
  const required = [melias, sunseed, dryas, benghalancer, darkHole];
  for (const code of required) assert.ok(bundle.cards.some(row => Number(row.id) === code), 'pinned full CDB row missing: ' + code);

  const meliasLua = bundle.scripts['c' + melias + '.lua'] ?? '';
  const dryasLua = bundle.scripts['c' + dryas + '.lua'] ?? '';
  const bengLua = bundle.scripts['c' + benghalancer + '.lua'] ?? '';
  const darkLua = bundle.scripts['c' + darkHole + '.lua'] ?? '';
  assert.match(meliasLua, /Link\.AddProcedure\(c,aux\.FilterBoolFunctionEx\(Card\.IsRace,RACE_PLANT\),2,nil,s\.matcheck\)/);
  assert.match(dryasLua, /Link\.AddProcedure\(c,s\.matfilter,1,1\)/);
  assert.match(bengLua, /g:SelectWithSumEqual\(tp,Card\.GetLink,4,2,4\)/);
  assert.match(bengLua, /Duel\.GetMatchingGroup\(s\.rmfilter,tp,LOCATION_GRAVE,0,e:GetHandler\(\)\)/);
  assert.match(darkLua, /Duel\.Destroy\(/);

  const { codeFor } = cardCatalog(bundle);
  const blueEyesRow = runtimeBundle.cards.find(row => row.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyesRow, 'Blue-Eyes must exist in the generated runtime duel bundle');
  const blueEyes = Number(blueEyesRow.id);
  const debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value) ? Number(value) : 0) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000,
    [BigInt('20261214'), 173n, 179n, 181n], {
      hand: [String(darkHole)],
      monsters: [String(melias), String(sunseed)],
      traps: [],
      opponentMonsters: [],
      opponentTraps: [],
      grave: [String(dryas)],
      extra: [String(benghalancer)],
      codeFor: debugCodeFor,
    });

  const name = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const cards = (controller: 0 | 1, location: OcgLocation) => session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const history: Array<Record<string, unknown>> = [];
  let linkRequested = false, linkSummoned = false, darkActivated = false, darkResolved = false;
  let bengActivated = false, bengRevived = false, sumCount = 0, retryCount = 0;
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
      if (bengRevived && sumCount && next.messages.some(m => m.type === OcgMessageType.CHAIN_END)) { chainEnded = true; break; }
      assert.equal(next.ended, false, 'duel ended before the original Link-value effect resolved; ' + JSON.stringify(history.slice(-20)));
      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, name, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !linkRequested) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_SPECIAL_SUMMON
            && prompt.special_summons[x.response.index]?.code === benghalancer);
          assert.ok(choice, 'Benghalancer must be offered as the original Extra Deck Link Summon');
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
            + '; linkRows=' + JSON.stringify([melias, dryas].map(code => bundle.cards.find(row => Number(row.id) === code)))
            + '; recent=' + JSON.stringify(history.slice(-12)));
          bengActivated = true; response = choice.response;
        } else {
          const pass = mapped.choices.find(x => x.label === 'Pass')
            ?? mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD && x.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(pass, 'optional windows and opponent must have a legal pass');
          response = pass.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD) {
        const selected = prompt.unselect_cards.map(card => card.code);
        if (prompt.can_finish) {
          assert.deepEqual([...selected].sort((a,b) => a-b), [melias, sunseed].sort((a,b) => a-b),
            'Link material confirmation must contain the original Link-3 Plant and Normal Plant');
          response = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: null };
        } else {
          const target = selected.includes(melias) ? sunseed : melias;
          const targetIndex = prompt.select_cards.findIndex(card => card.code === target);
          assert.ok(targetIndex >= 0,
            'Link material toggling must add the missing Plant material; ' + JSON.stringify({ select: prompt.select_cards, unselect: prompt.unselect_cards }));
          response = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: targetIndex };
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const mi = prompt.selects.findIndex(card => card.code === melias);
        const si = prompt.selects.findIndex(card => card.code === sunseed);
        if (linkRequested && !linkSummoned) {
          assert.ok(mapped.selection && mi >= 0 && si >= 0, 'real Link material prompt must expose Melias and Sunseed');
          const indices = [mi, si].sort((a,b) => a-b);
          assert.equal(mapped.selection.valid(indices), true);
          response = mapped.selection.response(indices);
        } else {
          const index = prompt.selects.findIndex(card => card.code === blueEyes);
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
        const byCode = new Map(prompt.selects.map(card => [card.code, card.amount]));
        assert.deepEqual([...byCode.keys()].sort((a,b) => a-b), [dryas, melias].sort((a,b) => a-b));
        const values = (packed: number) => [packed & 65535, packed >>> 16].filter(Boolean);
        assert.ok(values(byCode.get(melias) ?? 0).includes(3), 'Melias must expose its real Link-3 value');
        assert.ok(values(byCode.get(dryas) ?? 0).includes(1), 'Dryas must expose its real Link-1 value');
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
    assert.equal(linkSummoned, true, 'Core must Link Summon Benghalancer using Melias Link-3 plus Sunseed');
    assert.equal(darkActivated, true);
    assert.equal(darkResolved, true, 'Dark Hole must send the properly Link-Summoned Benghalancer to the Graveyard');
    assert.equal(bengActivated, true);
    assert.equal(sumCount, 1, 'original Benghalancer Lua must produce one live Link-value SELECT_SUM prompt');
    assert.equal(cpuProduced, true);
    assert.deepEqual(selectedCodes.sort((a,b) => a-b), [dryas, melias].sort((a,b) => a-b));
    assert.equal(adapterOK, true);
    assert.equal(lockstepOK, true);
    assert.equal(retryCount, 0);
    assert.equal(bengRevived, true);
    assert.equal(chainEnded, true);
    assert.ok(cards(0, OcgLocation.REMOVED).includes(dryas));
    assert.ok(cards(0, OcgLocation.REMOVED).includes(melias));
    assert.ok(cards(0, OcgLocation.MZONE).includes(benghalancer));
    assert.ok(!cards(0, OcgLocation.GRAVE).includes(benghalancer));
    assert.ok(!cards(0, OcgLocation.MZONE).includes(sunseed) && !cards(0, OcgLocation.MZONE).includes(melias));
  } finally { session.close(); }
});


test('Protectcode Talker original Link-value SELECT_SUM banishes Link-2 plus Link-1 materials', { timeout: 30000 }, async () => {
  const runtimeBundle = readRuntimeBundle();
  const bundle = readFullBundle();
  const firewall = 5043010; // Firewall Dragon, original FIREWALL Link monster
  const protectcode = 58036229; // Protectcode Talker, Link-3
  const masquerena = 65741786; // I:P Masquerena, Link-2
  const linkuriboh = 41999284; // Linkuriboh, Link-1
  const droplet = 24299458; // Forbidden Droplet
  const required = [firewall, protectcode, masquerena, linkuriboh, droplet];
  const rows = new Map(bundle.cards.map(row => [Number(row.id), row]));
  for (const code of required) assert.ok(rows.has(code), 'pinned full CDB row missing: ' + code);
  assert.equal(Number(rows.get(firewall)?.setcode), 400, 'Firewall Dragon must carry the original FIREWALL setcode');
  assert.equal(Number(rows.get(protectcode)?.level), 3);
  assert.equal(Number(rows.get(masquerena)?.level), 2);
  assert.equal(Number(rows.get(linkuriboh)?.level), 1);

  const protectLua = bundle.scripts['c' + protectcode + '.lua'] ?? '';
  const firewallLua = bundle.scripts['c' + firewall + '.lua'] ?? '';
  const masquerenaLua = bundle.scripts['c' + masquerena + '.lua'] ?? '';
  const linkuribohLua = bundle.scripts['c' + linkuriboh + '.lua'] ?? '';
  const dropletLua = bundle.scripts['c' + droplet + '.lua'] ?? '';
  assert.match(protectLua, /Link\.AddProcedure\(c,aux\.FilterBoolFunctionEx\(Card\.IsType,TYPE_EFFECT\),2\)/);
  assert.match(protectLua, /Duel\.IsExistingMatchingCard\(s\.cfilter,tp,LOCATION_MZONE,0,1,nil\)/);
  assert.match(protectLua, /g:SelectWithSumEqual\(tp,Card\.GetLink,3,1,3\)/);
  assert.match(firewallLua, /--Firewall Dragon/);
  assert.match(masquerenaLua, /--I:P Masquerena/);
  assert.match(linkuribohLua, /--Linkuriboh/);
  assert.match(dropletLua, /Duel\.SendtoGrave\(g,REASON_COST\)/);

  const { codeFor } = cardCatalog(bundle);
  const blueEyesRow = runtimeBundle.cards.find(row => row.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyesRow, 'Blue-Eyes must exist in the generated runtime duel bundle');
  const blueEyes = Number(blueEyesRow.id);
  const debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value) ? Number(value) : 0)
    ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(blueEyes), Array(20).fill(blueEyes)], [[], []], 8000,
    [BigInt('20261214'), 191n, 193n, 197n], {
      hand: [String(droplet)],
      monsters: [String(firewall), String(masquerena), String(linkuriboh)],
      traps: [],
      opponentMonsters: [String(masquerena)],
      opponentTraps: [],
      extra: [String(protectcode)],
      codeFor: debugCodeFor,
    });

  const name = (code: number) => rows.get(code)?.name ?? String(code);
  const cards = (controller: 0 | 1, location: OcgLocation) =>
    session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const materialCodes = [masquerena, linkuriboh].sort((a,b) => a-b);
  const history: Array<Record<string, unknown>> = [];
  let protectcodeRequested = false, protectcodeLinkSummoned = false;
  let dropletActivated = false, protectcodeSentToGrave = false, dropletTargetSelected = false;
  let protectcodeActivated = false, protectcodeRevived = false, chainEnded = false;
  let sumCount = 0, retryCount = 0, adapterOK = false, lockstepOK = false, cpuProduced = false;
  let selectedCodes: number[] = [];

  try {
    for (let guard = 0; guard < 220; guard++) {
      const next = session.advance();
      if (next.retry) retryCount++;
      for (const m of next.messages) {
        if (m.type === OcgMessageType.MOVE && m.card === protectcode) {
          if (m.from?.location === OcgLocation.EXTRA && m.to?.location === OcgLocation.MZONE) {
            protectcodeLinkSummoned = true;
          }
          if (m.from?.location === OcgLocation.MZONE && m.to?.location === OcgLocation.GRAVE) {
            protectcodeSentToGrave = true;
          }
          if (m.from?.location === OcgLocation.GRAVE && m.to?.location === OcgLocation.MZONE) {
            protectcodeRevived = true;
          }
        }
        if (protectcodeRevived && sumCount > 0 && m.type === OcgMessageType.CHAIN_END) chainEnded = true;
      }
      if (protectcodeRevived && chainEnded) break;
      assert.equal(next.ended, false, 'duel ended before Protectcode original effect resolved; ' + JSON.stringify(history.slice(-16)));
      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, name, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !protectcodeRequested) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_SPECIAL_SUMMON
            && prompt.special_summons[x.response.index]?.code === protectcode);
          assert.ok(choice, 'original Protectcode Link Summon must be offered using I:P + Linkuriboh');
          protectcodeRequested = true;
          response = choice.response;
        } else if (prompt.player === 0 && protectcodeLinkSummoned && !dropletActivated) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[x.response.index]?.code === droplet);
          assert.ok(choice, 'original Forbidden Droplet must be activatable after Protectcode is Link Summoned');
          dropletActivated = true;
          response = choice.response;
        } else if (prompt.player === 0 && protectcodeSentToGrave && !protectcodeActivated) {
          const choice = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
            && x.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[x.response.index]?.code === protectcode);
          assert.ok(choice, 'Protectcode Graveyard Quick Effect must be offered while Firewall Dragon remains face-up');
          protectcodeActivated = true;
          response = choice.response;
        } else {
          const pass = mapped.choices.find(x => x.label === 'Pass')
            ?? mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_IDLECMD
              && x.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(pass, 'optional windows and opponent must have a legal pass');
          response = pass.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD) {
        const selected = prompt.unselect_cards.map(card => card.code);
        if (prompt.can_finish) {
          assert.deepEqual([...selected].sort((a,b) => a-b), materialCodes,
            'Protectcode Link Summon must use the original Link-2 and Link-1 monsters');
          response = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: null };
        } else {
          const missing = materialCodes.find(code => !selected.includes(code));
          const targetIndex = prompt.select_cards.findIndex(card => card.code === missing);
          assert.ok(targetIndex >= 0, 'Link material prompt must expose the remaining exact material; ' + JSON.stringify(prompt));
          response = { type: OcgResponseType.SELECT_UNSELECT_CARD, index: targetIndex };
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        let code: number | undefined;
        if (protectcodeRequested && !protectcodeLinkSummoned) {
          const available = prompt.selects.map(card => card.code);
          if (materialCodes.every(value => available.includes(value))) {
            const indices = materialCodes.map(value => prompt.selects.findIndex(card => card.code === value)).sort((a,b) => a-b);
            assert.ok(mapped.selection?.valid(indices), 'Core Link material selection must accept I:P + Linkuriboh');
            response = mapped.selection!.response(indices);
          }
        }
        if (!response && dropletActivated && !protectcodeSentToGrave) {
          code = protectcode;
          const index = prompt.selects.findIndex(card => card.code === code);
          assert.ok(index >= 0 && mapped.selection?.valid([index]),
            'Forbidden Droplet must offer Protectcode as the actual send-to-Graveyard cost');
          response = mapped.selection!.response([index]);
        }
        if (!response && dropletActivated && protectcodeSentToGrave && !dropletTargetSelected) {
          code = masquerena;
          const index = prompt.selects.findIndex(card => card.code === code);
          assert.ok(index >= 0 && mapped.selection?.valid([index]),
            'Forbidden Droplet must select the opposing face-up I:P Masquerena');
          response = mapped.selection!.response([index]);
          dropletTargetSelected = true;
        }
        if (!response && mapped.selection) {
          const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_v, i) => i);
          assert.ok(mapped.selection.valid(indices), 'unclassified card prompt must still have a legal response');
          response = mapped.selection.response(indices);
        }
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumCount++;
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 3);
        assert.equal(prompt.min, 1);
        assert.equal(prompt.max, 3);
        assert.deepEqual(prompt.selects_must, []);
        const byCode = new Map(prompt.selects.map(card => [card.code, card.amount]));
        assert.deepEqual([...byCode.keys()].sort((a,b) => a-b), materialCodes,
          'the live original Protectcode prompt must expose only I:P Masquerena and Linkuriboh');
        assert.equal(byCode.get(masquerena), 2);
        assert.equal(byCode.get(linkuriboh), 1);
        assert.ok(mapped.selection);
        assert.equal(mapped.selection.valid([0]), false, 'neither Link material alone reaches exact Link value 3');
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
        const attack = mapped.choices.find(x => x.response.type === OcgResponseType.SELECT_POSITION
          && x.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack); response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        response = { type: OcgResponseType.SELECT_CHAIN, index: prompt.forced ? 0 : null };
      } else if (!response && mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_v, i) => i);
        assert.ok(mapped.selection.valid(indices));
        response = mapped.selection.response(indices);
      } else if (!response) {
        const fallback = mapped.choices.find(x => x.label === 'Pass')
          ?? mapped.choices.find(x => x.label === 'Yes') ?? mapped.choices[0];
        assert.ok(fallback); response = fallback.response;
      }
      assert.ok(response, 'no response produced for ' + OcgMessageType[prompt.type]);
      history.push({
        type: OcgMessageType[prompt.type], player: prompt.player, retry: next.retry,
        protectcodeRequested, protectcodeLinkSummoned, dropletActivated, protectcodeSentToGrave,
        dropletTargetSelected, protectcodeActivated, protectcodeRevived,
        candidates: 'selects' in prompt ? prompt.selects.map(c => ({code:c.code,name:name(c.code)})) : [],
        response,
        messages: next.messages.map(m => JSON.parse(JSON.stringify(m, (_k,v) => typeof v === 'bigint' ? v.toString() : v))),
      });
      session.respond(response);
    }

    assert.equal(protectcodeRequested, true);
    assert.equal(protectcodeLinkSummoned, true, 'Core must Link Summon Protectcode using I:P + Linkuriboh');
    assert.equal(dropletActivated, true);
    assert.equal(protectcodeSentToGrave, true, 'original Forbidden Droplet must send the Link Summoned Protectcode to the Graveyard');
    assert.equal(dropletTargetSelected, true);
    assert.equal(protectcodeActivated, true);
    assert.equal(sumCount, 1, 'original Protectcode Lua must produce one live Link-value SELECT_SUM prompt');
    assert.equal(cpuProduced, true);
    assert.deepEqual(selectedCodes.sort((a,b) => a-b), materialCodes);
    assert.equal(adapterOK, true);
    assert.equal(lockstepOK, true);
    assert.equal(retryCount, 0);
    assert.equal(protectcodeRevived, true);
    assert.equal(chainEnded, true);
    assert.ok(cards(0, OcgLocation.REMOVED).includes(masquerena));
    assert.ok(cards(0, OcgLocation.REMOVED).includes(linkuriboh));
    assert.ok(cards(0, OcgLocation.MZONE).includes(firewall));
    assert.ok(cards(0, OcgLocation.MZONE).includes(protectcode));
    assert.ok(!cards(0, OcgLocation.GRAVE).includes(protectcode));
    assert.ok(cards(1, OcgLocation.MZONE).includes(masquerena), 'Forbidden Droplet target remains on the opponent field');
  } finally { session.close(); }
});


test('Level Resist Wall original Deck-zone SELECT_SUM revives two Level-2 monsters after the opponent destroys Level 4 Battle Ox', { timeout: 30000 }, async () => {
  const runtimeBundle = readRuntimeBundle();
  const bundle = readFullBundle();
  const levelResist = 86133013; // Level Resist Wall, original Trap
  const battleOx = 5053103; // Level 4 monster
  const darkHole = 53129443; // Original opponent Spell
  const skelengel = 60694662; // Level 2 monster; two physical copies in the Deck
  const required = [levelResist, battleOx, darkHole, skelengel];
  const rows = new Map(bundle.cards.map(row => [Number(row.id), row]));
  for (const code of required) assert.ok(rows.has(code), 'pinned full CDB row missing: ' + code);
  assert.equal(Number(rows.get(battleOx)?.level), 4);
  assert.equal(Number(rows.get(skelengel)?.level), 2);

  const levelResistLua = bundle.scripts['c' + levelResist + '.lua'] ?? '';
  const darkHoleLua = bundle.scripts['c' + darkHole + '.lua'] ?? '';
  assert.match(levelResistLua, /SetCode\(EVENT_DESTROYED\)/,
    'Level Resist Wall must use its original EVENT_DESTROYED activation');
  assert.match(levelResistLua, /c:IsPreviousControler\(tp\)/,
    'the original effect must only target a monster previously controlled by its controller');
  assert.match(levelResistLua, /c:GetReasonPlayer\(\)==1-tp/,
    'the destroyed monster must be eligible when the opponent caused the destruction');
  assert.match(levelResistLua, /LOCATION_DECK/,
    'the original Level-sum group must be built from the Deck');
  assert.match(levelResistLua, /g:SelectWithSumEqual\(tp,Card\.GetLevel,lv,1,ft\)/,
    'the original effect must call the pinned Core exact-Level SELECT_SUM selector');
  assert.match(darkHoleLua, /Duel\.Destroy\(/,
    'the opponent must use the original Dark Hole script, not an injected Core message');

  const { codeFor } = cardCatalog(bundle);
  const blueEyesRow = runtimeBundle.cards.find(row => row.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyesRow, 'Blue-Eyes must exist in the generated runtime duel bundle');
  const blueEyes = Number(blueEyesRow.id);
  const debugCodes = new Set(required);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value) ? Number(value) : 0)
    ? Number(value) : codeFor(value);
  const mainDeck: number[] = [skelengel, skelengel, ...Array(18).fill(blueEyes)];
  const opponentDeck = Array(20).fill(blueEyes);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [mainDeck, opponentDeck], [[], []], 8000,
    [BigInt('20261214'), 211n, 223n, 227n], {
      hand: [],
      opponentHand: [String(darkHole)],
      monsters: [String(battleOx)],
      traps: [String(levelResist)],
      opponentMonsters: [],
      opponentTraps: [],
      extra: [],
      codeFor: debugCodeFor,
    });

  const name = (code: number) => rows.get(code)?.name ?? String(code);
  const cards = (controller: 0 | 1, location: OcgLocation) =>
    session.cards(controller, location).flatMap(card => card ? [card.code] : []);
  const playerTurns = [0, 0];
  const history: Array<Record<string, unknown>> = [];
  let openingTurnEnded = false, darkHoleActivated = false, battleOxDestroyedByOpponent = false;
  let levelResistActivated = false, sumCount = 0, cpuProduced = false;
  let adapterOK = false, lockstepOK = false, retryCount = 0, chainEnded = false;
  let selectedCodes: number[] = [], revivedSkengeleCount = 0;

  try {
    for (let guard = 0; guard < 220; guard++) {
      const next = session.advance();
      if (next.retry) retryCount++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
        if (message.type === OcgMessageType.MOVE && message.card === battleOx
          && message.from?.location === OcgLocation.MZONE
          && message.to?.location === OcgLocation.GRAVE) {
          battleOxDestroyedByOpponent = true;
        }
        if (message.type === OcgMessageType.MOVE && message.card === skelengel
          && message.from?.location === OcgLocation.DECK
          && message.to?.location === OcgLocation.MZONE) {
          revivedSkengeleCount++;
        }
        if (sumCount > 0 && message.type === OcgMessageType.CHAIN_END) chainEnded = true;
      }
      if (chainEnded && revivedSkengeleCount === 2) break;
      assert.equal(next.ended, false,
        'duel ended before Level Resist Wall resolved; ' + JSON.stringify(history.slice(-18)));
      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, name, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !openingTurnEnded) {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end the opening turn so the opponent can activate Dark Hole');
          openingTurnEnded = true;
          response = endTurn.response;
        } else if (prompt.player === 1 && playerTurns[1] >= 1 && !darkHoleActivated) {
          const activate = mapped.choices.find(choice =>
            choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
          assert.ok(activate, 'opponent must activate the original Dark Hole during its own real turn');
          darkHoleActivated = true;
          response = activate.response;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn')
            ?? mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
              && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(endTurn, 'the active player must have a legal pass/End Phase action');
          response = endTurn.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const trapIndex = prompt.selects.findIndex(card => card.code === levelResist);
        if (trapIndex >= 0) {
          assert.equal(prompt.player, 0,
            'Level Resist Wall trigger must be controlled by the player whose Battle Ox was destroyed');
          response = { type: OcgResponseType.SELECT_CHAIN, index: trapIndex };
          levelResistActivated = true;
        } else {
          assert.equal(prompt.forced, false,
            'unrelated chain windows must not force a different effect before Level Resist Wall');
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        }
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumCount++;
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 4,
          'Level Resist Wall must use the actual previous Level of Battle Ox as its target sum');
        assert.equal(prompt.min, 1);
        assert.deepEqual(prompt.selects_must, []);
        assert.equal(prompt.selects.length, 2,
          'only the two original Level-2 Skelengel copies should qualify from this Deck');
        assert.ok(prompt.selects.every(card => card.code === skelengel && card.amount === 2
          && card.location === OcgLocation.DECK),
          'the live Core candidates must be two physical Deck copies, not fabricated values or field cards');
        assert.ok(mapped.selection);
        assert.equal(mapped.selection.valid([0]), false,
          'one Level-2 card must not satisfy the exact Level-4 requirement');
        assert.equal(mapped.selection.valid([0, 1]), true,
          'both physical Level-2 Deck cards must satisfy the exact Level-4 requirement');
        const cpu = cpuChoice(mapped, 'hard', () => 0.5);
        assert.ok(cpu && cpu.type === OcgResponseType.SELECT_SUM);
        const indices = (cpu as Extract<OcgResponse, { type: OcgResponseType.SELECT_SUM }>).indicies;
        assert.deepEqual([...indices].sort((a,b) => a-b), [0, 1]);
        adapterOK = mapped.selection.valid(indices);
        lockstepOK = validResponseFor(prompt, cpu);
        cpuProduced = true;
        assert.equal(adapterOK, true);
        assert.equal(lockstepOK, true);
        selectedCodes = indices.map(index => prompt.selects[index].code);
        response = cpu;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const defense = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_DEFENSE);
        assert.ok(defense, 'the original Level Resist Wall effect must offer face-up Defense Position');
        response = defense.response;
      } else if (prompt.type === OcgMessageType.SELECT_CARD && mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices));
        response = mapped.selection.response(indices);
      } else if (mapped.selection) {
        const count = prompt.type === OcgMessageType.SELECT_PLACE || prompt.type === OcgMessageType.SELECT_DISFIELD
          ? prompt.count : Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices),
          'ancillary live Core selection must satisfy ' + OcgMessageType[prompt.type]);
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes') ?? mapped.choices[0];
        assert.ok(fallback, 'every ancillary Core prompt must have a legal response');
        response = fallback.response;
      }
      assert.ok(response, 'no response produced for ' + OcgMessageType[prompt.type]);
      history.push({
        type: OcgMessageType[prompt.type], player: prompt.player,
        openingTurnEnded, darkHoleActivated, battleOxDestroyedByOpponent,
        levelResistActivated, sumCount, retry: next.retry,
        candidates: 'selects' in prompt ? prompt.selects.map(card => ({
          code: card.code, name: name(card.code), amount: card.amount, location: card.location,
        })) : [],
        response,
        messages: next.messages.map(message => JSON.parse(JSON.stringify(message,
          (_key, value) => typeof value === 'bigint' ? value.toString() : value)),
        ),
      });
      session.respond(response);
    }

    assert.equal(openingTurnEnded, true);
    assert.equal(playerTurns[1] >= 1, true, 'opponent must receive a genuine NEW_TURN before Dark Hole');
    assert.equal(darkHoleActivated, true);
    assert.equal(battleOxDestroyedByOpponent, true,
      'original Dark Hole must destroy the face-up Battle Ox controlled by player 0');
    assert.equal(levelResistActivated, true,
      'the original Level Resist Wall trigger must be selected after the opponent-caused destruction');
    assert.equal(sumCount, 1, 'original Level Resist Wall Lua must produce one live Deck-zone SELECT_SUM');
    assert.equal(cpuProduced, true);
    assert.deepEqual(selectedCodes, [skelengel, skelengel]);
    assert.equal(adapterOK, true);
    assert.equal(lockstepOK, true);
    assert.equal(retryCount, 0, 'pinned Core must accept the legal exact Deck-level sum without RETRY');
    assert.equal(revivedSkengeleCount, 2);
    assert.equal(chainEnded, true);
    assert.ok(cards(0, OcgLocation.GRAVE).includes(battleOx));
    assert.ok(cards(0, OcgLocation.GRAVE).includes(levelResist));
    assert.equal(cards(0, OcgLocation.MZONE).filter(code => code === skelengel).length, 2,
      'both physical Skelengel copies must be Special Summoned from Deck');
    assert.ok(!cards(0, OcgLocation.DECK).includes(skelengel),
      'both selected original Deck copies must leave the Deck');
  } finally { session.close(); }
});
