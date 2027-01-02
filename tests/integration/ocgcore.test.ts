import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, { OcgAttribute, OcgLocation, OcgMessageType, OcgOpCode, OcgRace, OcgResponseType, OcgType, SelectBattleCMDAction, SelectIdleCMDAction, type OcgCardData, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import { OPPONENTS } from '../../src/data/decks';
import { cardCatalog, effectDescription, type Bundle } from '../../src/ocgcore/data';
import { cardMatchesAnnounceOpcodes } from '../../src/ocgcore/announce';
import { cpuChoice, decision } from '../../src/ocgcore/choices';
import { shouldCpuChainOnOpponentEffect } from '../../src/ocgcore/cpuPolicy';
import { openDuel } from '../../src/ocgcore/session';
import { CARDS } from '../../src/ocgcore/catalog';
import { validResponseFor } from '../../src/ocgcore/responseValidation';
import type { DuelRunHooks } from '../../src/ocgcore/duel';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));


test('ANNOUNCE_CARD opcode evaluator follows Core card metadata checks', () => {
  const lightDragon: OcgCardData = {
    code: 89631139, alias: 0, setcodes: [], type: OcgType.MONSTER | OcgType.EFFECT,
    level: 8, attribute: OcgAttribute.LIGHT, race: OcgRace.DRAGON,
    attack: 3000, defense: 2500, lscale: 0, rscale: 0, link_marker: 0,
  };
  assert.equal(cardMatchesAnnounceOpcodes(lightDragon, [BigInt(OcgAttribute.LIGHT), OcgOpCode.ISATTRIBUTE]), true);
  assert.equal(cardMatchesAnnounceOpcodes(lightDragon, [BigInt(OcgAttribute.EARTH), OcgOpCode.ISATTRIBUTE]), false,
    'ISATTRIBUTE must read the attribute bitmask, not the card passcode');
  assert.equal(cardMatchesAnnounceOpcodes(lightDragon, [BigInt(OcgType.MONSTER), OcgOpCode.ISTYPE]), true);
  assert.equal(cardMatchesAnnounceOpcodes(lightDragon, [BigInt(OcgRace.DRAGON), OcgOpCode.ISRACE]), true);
});

test('ANNOUNCE_CARD evaluator covers pinned Core arithmetic, bitwise, metadata, getters and flags', () => {
  const card: OcgCardData = {
    code: 100, alias: 0, setcodes: [0x1123], type: OcgType.MONSTER | OcgType.EFFECT,
    level: 4, attribute: OcgAttribute.LIGHT, race: OcgRace.DRAGON,
    attack: 1000, defense: 1000, lscale: 0, rscale: 0, link_marker: 0,
  };
  const accepts = (opcodes: readonly bigint[], candidate: OcgCardData = card) =>
    cardMatchesAnnounceOpcodes(candidate, opcodes);

  // The pinned Core evaluates these as signed 64-bit RPN stack operations.
  assert.equal(accepts([50n, 50n, OcgOpCode.ADD, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([200n, 100n, OcgOpCode.SUB, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([10n, 10n, OcgOpCode.MUL, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([300n, 3n, OcgOpCode.DIV, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([1n, 1n, OcgOpCode.AND]), true);
  assert.equal(accepts([0n, 1n, OcgOpCode.AND]), false);
  assert.equal(accepts([0n, 1n, OcgOpCode.OR]), true);
  assert.equal(accepts([0n, 0n, OcgOpCode.OR]), false);
  assert.equal(accepts([1n, OcgOpCode.NEG]), true);
  assert.equal(accepts([0n, OcgOpCode.NOT]), true);
  assert.equal(accepts([1n, OcgOpCode.NOT]), false);

  // Bitwise and shift operations are distinct from the logical AND/OR opcodes.
  assert.equal(accepts([100n, 255n, OcgOpCode.BAND, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([96n, 4n, OcgOpCode.BOR, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([103n, 3n, OcgOpCode.BXOR, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([-101n, OcgOpCode.BNOT, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([25n, 2n, OcgOpCode.LSHIFT, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([400n, 2n, OcgOpCode.RSHIFT, OcgOpCode.ISCODE]), true);

  // Core predicates, including the setcode sub-type mask.
  assert.equal(accepts([100n, OcgOpCode.ISCODE]), true);
  assert.equal(accepts([0x0123n, OcgOpCode.ISSETCARD]), true);
  assert.equal(accepts([0x2123n, OcgOpCode.ISSETCARD]), false);
  assert.equal(accepts([BigInt(OcgType.MONSTER), OcgOpCode.ISTYPE]), true);
  assert.equal(accepts([BigInt(OcgRace.DRAGON), OcgOpCode.ISRACE]), true);
  assert.equal(accepts([BigInt(OcgAttribute.LIGHT), OcgOpCode.ISATTRIBUTE]), true);

  // Getter opcodes feed the same RPN operators used by Core.
  assert.equal(accepts([OcgOpCode.GETCODE, 100n, OcgOpCode.SUB, OcgOpCode.NOT]), true);
  assert.equal(accepts([OcgOpCode.GETTYPE, BigInt(OcgType.MONSTER), OcgOpCode.BAND]), true);
  assert.equal(accepts([OcgOpCode.GETRACE, BigInt(OcgRace.DRAGON), OcgOpCode.BAND]), true);
  assert.equal(accepts([OcgOpCode.GETATTRIBUTE, BigInt(OcgAttribute.LIGHT), OcgOpCode.BAND]), true);

  // Alias and token eligibility are applied after the RPN predicate.
  const aliasCard: OcgCardData = { ...card, alias: 200 };
  assert.equal(accepts([100n, OcgOpCode.ISCODE], aliasCard), false);
  assert.equal(accepts([100n, OcgOpCode.ISCODE, OcgOpCode.ALLOW_ALIASES], aliasCard), true);
  const tokenCard: OcgCardData = { ...card, type: OcgType.MONSTER | OcgType.TOKEN };
  assert.equal(accepts([100n, OcgOpCode.ISCODE], tokenCard), false);
  assert.equal(accepts([100n, OcgOpCode.ISCODE, OcgOpCode.ALLOW_TOKENS], tokenCard), true);

  // GETSETCARD is deliberately not implemented by the pinned Core (commented-out GET_OP);
  // both Core and this evaluator therefore treat its opcode word as a literal stack value.
  assert.equal(accepts([0x4000010600000000n]), true);
  const specialCard: OcgCardData = { ...tokenCard, code: 78734254, alias: 200 };
  assert.equal(accepts([1n], specialCard), true);
});



async function runAxelVolcanicShellCostDecision(
  lifePoints: number, seed: [string, string, string, string],
) {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const axel = OPPONENTS.find(opponent => opponent.id === 'axel');
  assert.ok(axel, 'the Axel premade Deck must be present');
  const shellId = id('Volcanic Shell');
  const trapHoleId = id('Trap Hole');
  // Keep Axel's three once-per-turn resource copies, but replace competing plays with inert traps
  // so the test isolates the Graveyard activation rather than deck-specific summon sequencing.
  const controlledAxelDeck = {
    ...axel.deck,
    main: [...Array(Math.max(0, axel.deck.main.length - 3)).fill(trapHoleId), shellId, shellId, shellId],
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const shellCode = codeFor(shellId);
  assert.ok(bundle.scripts['c' + shellCode + '.lua'], 'the pinned Volcanic Shell script must be present');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  let darkHoleActivated = false;
  let cpuTurnStarted = false;
  let shellWasOffered = false;
  let shellActivations = 0;
  let shellHandCountBefore = -1;
  let shellHandCountAfterSearch = -1;
  let deckCountBefore = -1;
  let deckCountAfterSearch = -1;
  let shellWasInSummonChoicesBefore = false;
  const promptTrace: { type: string; player: number; activates?: number[]; summons?: number[]; handCount: number; shellActivationCount: number; deckCount: number; response: unknown }[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, controlledAxelDeck], ['You', 'Axel'], async (prompt, currentDuel) => {
    if (prompt.t === 'main') {
      if (!darkHoleActivated) {
        const darkHole = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Dark Hole');
        if (darkHole) { darkHoleActivated = true; return darkHole; }
      }
      if (cpuTurnStarted) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    // CONFIRM_CARDS is a reveal-only UI notification (reveal=true, min=max=0); the handler consumes no selection.
    if (prompt.t === 'select' && prompt.reveal === true && prompt.min === 0 && prompt.max === 0) return [];
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected human prompt: ' + prompt.t + '; turn=' + currentDuel.turn
      + '; prompt=' + JSON.stringify(prompt));
  }, event => {
    if (event.t === 'turn' && event.player === 1) cpuTurnStarted = true;
    if (event.t === 'activate' && event.card.def.name === 'Volcanic Shell') shellActivations++;
  }, lifePoints, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [id('Dark Hole')],
      monsters: [],
      opponentMonsters: [id('Volcanic Shell')],
      traps: [],
      extra: [],
    }, 0, {
      seed,
      exchange: async (message, _local, answer) => {
        const response = await answer();
        const isIdle = message.type === OcgMessageType.SELECT_IDLECMD;
        const activates = isIdle ? message.activates.map(card => card.code) : undefined;
        const summons = isIdle ? message.summons.map(card => card.code) : undefined;
        if (isIdle && message.player === 1 && activates?.includes(shellCode) && !shellWasOffered) {
          shellWasOffered = true;
          shellHandCountBefore = duel.players[1].hand.length;
          deckCountBefore = duel.players[1].deck.length;
          shellWasInSummonChoicesBefore = summons?.includes(shellCode) ?? false;
        }
        const handCount = duel.players[1].hand.length;
        if (isIdle && message.player === 1 && shellActivations > 0 && summons?.includes(shellCode)
          && shellHandCountAfterSearch < 0) {
          shellHandCountAfterSearch = handCount;
          deckCountAfterSearch = duel.players[1].deck.length;
        }
        promptTrace.push({
          type: OcgMessageType[message.type] ?? String(message.type),
          player: message.player,
          activates,
          summons,
          handCount,
          shellActivationCount: shellActivations,
          deckCount: duel.players[1].deck.length,
          response,
        });
        return response;
      },
    });
    return {
      darkHoleActivated, cpuTurnStarted, shellWasOffered, shellActivations, shellWasInSummonChoicesBefore,
      lifePointsAfter: duel.players[1].lp,
      shellInGraveyard: duel.players[1].gy.some(card => card.def.name === 'Volcanic Shell'),
      shellHandCountBefore, shellHandCountAfterSearch, shellHandCountAfter: duel.players[1].hand.length,
      deckCountBefore, deckCountAfterSearch, deckCountAfter: duel.players[1].deck.length,
      promptTrace, rejected,
    };
  } finally {
    duel.stop();
  }
}

async function runZaneOverdragonMaterialDecision(opposingMonsters: number, lifePoints: number, seed: [string, string, string, string]) {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const zane = OPPONENTS.find(opponent => opponent.id === 'zane');
  assert.ok(zane, 'the Zane premade Deck must be present');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const zaneDeck = { main: zane.deck.main, extra: [id('Chimeratech Overdragon')] };
  let powerBondActivations = 0;
  let fusionSummons = 0;
  const fusionMaterials: string[][] = [];
  const traceRecords: string[] = [];
  const rejected: string[] = [];
  const previousTrace = process.env.OCGCORE_TRACE;
  const originalInfo = console.info;
  process.env.OCGCORE_TRACE = '1';
  console.info = (...args: Parameters<typeof console.info>) => {
    const line = args.map(String).join(' ');
    if (line.startsWith('[OCGCore trace] ')) traceRecords.push(line.slice('[OCGCore trace] '.length));
    else originalInfo(...args);
  };
  const duel = new OcgDuel([humanDeck, zaneDeck], ['You', 'Zane'], async (prompt, currentDuel) => {
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'main') {
      if (fusionSummons > 0 || currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && event.card.def.name === 'Power Bond') powerBondActivations++;
    if (event.t === 'fusion' && event.card.def.name === 'Chimeratech Overdragon') {
      fusionMaterials.push(event.materials.map(card => card.def.name));
    }
    if (event.t === 'summon' && event.card.def.name === 'Chimeratech Overdragon') fusionSummons++;
  }, lifePoints, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, readBundle(), {
      hand: [],
      monsters: Array(opposingMonsters).fill(id('Blue-Eyes White Dragon')),
      opponentMonsters: [
        id('Cyber Dragon'),
        id('Cyberdark Edge'),
        id('Cyberdark Horn'),
        id('Cyberdark Keel'),
      ],
      opponentHand: [id('Power Bond')],
      traps: [],
      extra: [],
    }, 0, { seed, exchange: async (_message, _local, answer) => answer() });

    const records = traceRecords.map(line => JSON.parse(line) as {
      event: string;
      prompt?: { type?: number; can_finish?: boolean;
        select_cards?: { code: number; controller: number; location: number; sequence: number }[];
        unselect_cards?: { code: number; controller: number; location: number; sequence: number }[] };
      response?: { type?: number; index?: number | null };
    });
    const materialChoices = records.flatMap((record, index) => record.event === 'prompt'
      && record.prompt?.type === OcgMessageType.SELECT_UNSELECT_CARD
      ? [{ prompt: record.prompt, response: records[index + 1]?.response }] : []);
    return {
      powerBondActivations, fusionSummons, fusionMaterials, materialChoices, rejected,
    };
  } finally {
    console.info = originalInfo;
    if (previousTrace === undefined) delete process.env.OCGCORE_TRACE;
    else process.env.OCGCORE_TRACE = previousTrace;
    duel.stop();
  }
}

test('Mirror Force destroys an attacking monster and emits effect destruction', async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const destroyed: string[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (destroyed.length) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Mirror Force') ?? null;
    if (prompt.t === 'select') return prompt.cards.filter(card => card.def.name === 'Battle Ox').slice(0, prompt.max);
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => { if (event.t === 'destroy' && event.by === 'effect') destroyed.push(event.card.def.name); }, 8000, 0, 0);
  await duel.run(core, readBundle(), {
    hand: [], monsters: [], opponentMonsters: [id('Battle Ox')], traps: [id('Mirror Force')], extra: [],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.deepEqual(destroyed, ['Battle Ox']);
  assert.ok(duel.players[1].gy.some(card => card.def.name === 'Battle Ox'));
});

test('the OCGCore board adapter accepts a Graveyard card choice for Monster Reborn', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let stage = 0;
  let selected = '';
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (stage >= 2) return SURRENDER;
      const name = stage === 0 ? 'Raigeki' : 'Monster Reborn';
      const activate = prompt.actions.find(action => action.a === 'act' && action.card.def.name === name);
      if (activate) { stage++; return activate; }
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      assert.ok(prompt.cards.length >= 2, 'the Graveyard choices should be presented');
      assert.ok(prompt.cards.every(card => card.zone === 'gy'), 'this effect should offer cards in the Graveyard');
      const card = prompt.cards.find(card => card.def.name === 'Battle Ox');
      assert.ok(card, 'Battle Ox should be one of the offered cards');
      selected = card.def.name;
      return [card];
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'position') return 'atk';
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  try {
    await duel.run(core, readBundle(), {
      hand: [id('Raigeki'), id('Monster Reborn')], monsters: [],
      opponentMonsters: [id('Battle Ox'), id('Feral Imp')], traps: [], extra: [],
    }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
    assert.equal(stage, 2, 'both spells should have been activated');
    assert.equal(selected, 'Battle Ox');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Battle Ox'), 'the selected card should be revived');
  } finally { duel.stop(); }
});

test('Ground Collapse selects two field zones through the live SELECT_DISFIELD adapter and Core response', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'The duel catalog must contain ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const groundCollapse = id('Ground Collapse');
  const { codeFor } = cardCatalog(bundle);
  const groundCollapseCode = codeFor(groundCollapse);
  const script = bundle.scripts['c' + groundCollapseCode + '.lua'];
  assert.ok(script?.includes('Duel.SelectDisableField'),
    'the exact pinned original Ground Collapse Lua script must call Duel.SelectDisableField');

  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Mystic Tomato')), extra: [] as string[] };
  const wantedZones = [
    { side: 0, zone: 'mzone', slot: 1 },
    { side: 1, zone: 'mzone', slot: 3 },
  ] as const;
  let activationChosen = false;
  let placePrompt: { count: number; zones: { side: number; zone: string; slot: number }[]; purpose?: string } | undefined;
  let selectedPlacement: { side: number; zone: string; slot: number } | undefined;
  let placeResponse: any;
  let zonePrompt: { count: number; zones: { side: number; zone: string; slot: number }[]; purpose?: string } | undefined;
  let selectedUiZones: { side: number; zone: string; slot: number }[] = [];
  let placeRequest: { player: number; count: number } | undefined;
  let disfieldRequest: { player: number; count: number; field_mask: number } | undefined;
  let disfieldResponse: any;
  const rejected: string[] = [];
  const fieldDisabledMessages: number[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activationChosen) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Ground Collapse');
        assert.ok(action, 'OCGCore must offer the original Ground Collapse activation from the debug hand');
        activationChosen = true;
        return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'zones') {
      if (prompt.purpose === 'place') {
        assert.equal(prompt.count, 1, 'placing Ground Collapse must request one Spell/Trap Zone');
        placePrompt = {
          count: prompt.count,
          purpose: prompt.purpose,
          zones: prompt.zones.map(zone => ({ side: zone.side, zone: zone.zone, slot: zone.slot })),
        };
        const index = prompt.zones.findIndex(zone => zone.side === 0 && zone.zone === 'szone' && zone.slot === 0);
        assert.ok(index >= 0, 'the player must be offered an empty Spell/Trap Zone for Ground Collapse');
        const zone = prompt.zones[index]!;
        selectedPlacement = { side: zone.side, zone: zone.zone, slot: zone.slot };
        return [index];
      }
      assert.equal(prompt.purpose, 'disable',
        'the later SELECT_DISFIELD prompt must be distinct from the earlier SELECT_PLACE activation placement');
      assert.equal(prompt.count, 2, 'Ground Collapse must ask for exactly two Monster Card Zones');
      zonePrompt = {
        count: prompt.count,
        purpose: prompt.purpose,
        zones: prompt.zones.map(zone => ({ side: zone.side, zone: zone.zone, slot: zone.slot })),
      };
      const indexes = wantedZones.map(wanted => prompt.zones.findIndex(zone =>
        zone.side === wanted.side && zone.zone === wanted.zone && zone.slot === wanted.slot));
      assert.ok(indexes.every(index => index >= 0),
        'the field-zone UI must offer one requested empty Monster Zone for each controller; offered='
          + JSON.stringify(zonePrompt.zones));
      selectedUiZones = indexes.map(index => {
        const zone = prompt.zones[index]!;
        return { side: zone.side, zone: zone.zone, slot: zone.slot };
      });
      return indexes;
    }
    throw new Error('Unexpected Ground Collapse prompt: ' + prompt.t + '; ' + JSON.stringify(prompt));
  }, () => {}, 8000, 0, 0);

  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const internal = duel as unknown as { update: (message: any) => Promise<void> };
  const originalUpdate = internal.update.bind(duel);
  internal.update = async (message: any) => {
    if (message.type === OcgMessageType.FIELD_DISABLED) fieldDisabledMessages.push(message.field_mask >>> 0);
    await originalUpdate(message);
  };

  try {
    await duel.run(core, bundle, {
      hand: [groundCollapse],
      monsters: [],
      opponentMonsters: [],
      traps: [],
      extra: [],
    }, 0, {
      seed: ['20261126', '721', '733', '739'],
      exchange: async (message, _local, answer) => {
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_PLACE) {
          placeRequest = { player: message.player, count: message.count };
          placeResponse = response;
        }
        if (message.type === OcgMessageType.SELECT_DISFIELD) {
          disfieldRequest = {
            player: message.player,
            count: message.count,
            field_mask: message.field_mask >>> 0,
          };
          disfieldResponse = response;
        }
        return response;
      },
    });

    assert.ok(activationChosen, 'the original Ground Collapse card must be activated');
    assert.ok(placePrompt, 'the adapter must first handle the SELECT_PLACE prompt for activating the Spell');
    assert.deepEqual(selectedPlacement, { side: 0, zone: 'szone', slot: 0 },
      'the activation placement must be mapped to the selected Spell/Trap Zone');
    assert.equal(placeRequest?.player, 0);
    assert.equal(placeRequest?.count, 1);
    assert.equal(placeResponse?.type, OcgResponseType.SELECT_PLACE);
    assert.deepEqual(placeResponse?.places, [
      { player: 0, location: OcgLocation.SZONE, sequence: 0 },
    ], 'the earlier placement response must use SELECT_PLACE with its own wire tuple');
    assert.ok(zonePrompt, 'the human-facing field-zone picker must then receive SELECT_DISFIELD');
    assert.deepEqual(selectedUiZones, wantedZones,
      'the UI-side 0/1 mapping must preserve the intended physical zones for both controllers');
    assert.deepEqual(disfieldRequest && {
      player: disfieldRequest.player,
      count: disfieldRequest.count,
    }, { player: 0, count: 2 }, 'Core must request two zones for the activating player');

    assert.equal(disfieldResponse?.type, OcgResponseType.SELECT_DISFIELD,
      'the adapter must respond with SELECT_DISFIELD, not SELECT_PLACE');
    assert.deepEqual(disfieldResponse?.places, [
      { player: 0, location: OcgLocation.MZONE, sequence: 1 },
      { player: 1, location: OcgLocation.MZONE, sequence: 3 },
    ], 'the adapter must translate UI indexes back to Core player/location/sequence tuples');
    assert.deepEqual(fieldDisabledMessages, [(1 << 1) | (1 << (16 + 3))],
      'Core FIELD_DISABLED must contain the exact two selected zone bits, not merely accept the response');

    const expectedMask = ((1 << 1) | (1 << (16 + 3))) >>> 0;
    const allMainMonsterZones = (0x1f | (0x1f << 16)) >>> 0;
    assert.equal(duel.disabledZones & allMainMonsterZones, expectedMask,
      'the board adapter must project the disabled zones to the same two physical sides/slots');
    assert.deepEqual(rejected, [], 'Core must accept the placement and both disabled-zone tuples without RETRY');
  } finally {
    duel.stop();
  }
});

test('CPU Chain Retry scores the accepted Quick-Play effect, not the rejected one', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const names = ['Book of Moon', 'Rush Recklessly', 'Spirit Reaper', 'Blue-Eyes White Dragon', 'Vorse Raider'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Spirit Reaper')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let attackDeclared = false;
  const mainPromptTrace: string[] = [];
  const timeline: string[] = [];
  const followupPromptTrace: string[] = [];
  let injected = false;
  let fallbackAccepted = false;
  let specializedChainChoice = '';
  let fallbackChainChoice = '';
  let targetHint: bigint | undefined;
  let offeredTargets: string[] = [];
  let chosenTarget = '';
  let activeEffectAtTarget = '<unset>';
  let pendingEffectAtTarget = '<unset>';
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async (prompt, currentDuel) => {
    if (prompt.t === 'main') {
      mainPromptTrace.push(JSON.stringify({
        turn: currentDuel.turn, phase: currentDuel.phase,
        actions: prompt.actions.map(action => action.a === 'attack'
          ? 'attack:' + action.card.def.name + '->' + (action.target?.def.name ?? 'direct')
          : action.a === 'phase' ? 'phase:' + action.to : action.a),
      }));
      if (currentDuel.turn < 3) {
        return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
      }
      const summon = prompt.actions.find(action => action.a === 'summon' && action.card.def.name === 'Spirit Reaper');
      if (summon) return summon;
      const attack = prompt.actions.find(action => action.a === 'attack'
        && action.card.def.name === 'Spirit Reaper'
        && action.target?.def.name === 'Blue-Eyes White Dragon');
      if (attack) { attackDeclared = true; return attack; }
      const battlePhase = prompt.actions.find(action => action.a === 'phase' && action.to === 'BP');
      if (battlePhase) return battlePhase;
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected human prompt ' + prompt.t);
  }, event => {
    if (event.t === 'phase' || event.t === 'turn') timeline.push(`EVENT ${event.t} ${'phase' in event ? event.phase : ''} ${'turn' in event ? event.turn : ''}`);
    if (event.t === 'attack') timeline.push(`EVENT attack ${event.attacker.def.name}->${event.target?.def.name ?? 'direct'}`);
    if (event.t === 'destroy') timeline.push(`EVENT destroy ${event.card.def.name}`);
  }, 8000, 0, 0, undefined, ['normal', 'normal']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  await duel.run(core, bundle, {
    hand: [id('Spirit Reaper')],
    monsters: [],
    opponentMonsters: [id('Blue-Eyes White Dragon'), id('Vorse Raider')],
    traps: [],
    opponentTraps: [id('Book of Moon'), id('Rush Recklessly')],
    extra: [],
  }, 0, {
    seed: ['20261203', '4', '2', '3'],
    exchange: async (message, _local, answer) => {
      const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
      if (fallbackAccepted) {
        const context = duel as unknown as { cpuEffect?: { name: string }; pendingCpuEffect?: { name: string } };
        const offered = 'selects' in message ? message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`) : [];
        followupPromptTrace.push(`${OcgMessageType[message.type]} p${message.player} hint=${selectionHint?.toString() ?? '<none>'} offered=${offered.join(',')} active=${context.cpuEffect?.name ?? '<unset>'} pending=${context.pendingCpuEffect?.name ?? '<unset>'}`);
      }
      // Once the retry fixture has accepted Rush, pass later CPU chain windows so a second Quick-Play
      // cannot replace the effect whose target this test is measuring.
      if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 1 && fallbackAccepted) {
        return { type: OcgResponseType.SELECT_CHAIN, index: null };
      }
      const response = await answer();

      if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 1 && !message.forced
        && message.selects.length === 2
        && message.selects.every(loc => namesByCode.has(loc.code) &&
          ['Book of Moon', 'Rush Recklessly'].includes(namesByCode.get(loc.code)!))) {
        const offered = message.selects.map(loc => namesByCode.get(loc.code)!);
        assert.ok(response && response.type === OcgResponseType.SELECT_CHAIN);
        const internals = duel as unknown as {
          cpuChains: (side: 0 | 1, card: { name: string; kind: string; stype?: string; text: string }) => boolean;
          activeAttack?: { attacker: { ctrl: number; def: { name: string } } };
        };
        const eligible = message.selects.map(loc => {
          const def = (duel as unknown as { definition: (code: number) => any }).definition(loc.code);
          return { name: def.name, kind: def.kind, stype: def.stype, eligible: internals.cpuChains(1, def) };
        });
        // Pass every pre-attack chain window before considering Quick-Play eligibility; this fixture targets
        // only the real Spirit Reaper attack, not a summon or phase response.
        if (!internals.activeAttack) return { type: OcgResponseType.SELECT_CHAIN, index: null };
        if (!eligible.every(item => item.eligible)) return response;
        assert.equal(internals.activeAttack.attacker.ctrl, 0, 'the active attack must belong to the human side');
        assert.equal(internals.activeAttack.attacker.def.name, 'Spirit Reaper');
        if (!injected) {
          assert.deepEqual(offered, ['Book of Moon', 'Rush Recklessly'],
            'Core must offer Book of Moon first and Rush Recklessly second for the deterministic fixture');
          assert.equal(response.index, 0, JSON.stringify({
            response, offered, eligible, tp: internals.tp, phase: internals.phase,
            activeAttacker: internals.activeAttack?.attacker.def.name,
            difficulty: (duel as unknown as { cpuDifficulty: readonly string[] }).cpuDifficulty,
            selectionHint: selectionHint?.toString(),
          }));
          specializedChainChoice = offered[response.index!];
          injected = true;
          return { type: OcgResponseType.SELECT_CHAIN, index: 99 };
        }

        if (!fallbackAccepted && rejected.includes('SELECT_CHAIN#1')) {
          assert.equal(response.index, 1,
            'the generic Normal fallback should choose Rush Recklessly with the pinned retry-sequence seed');
          fallbackChainChoice = offered[response.index!];
          fallbackAccepted = true;
        }
      }

      if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
        && fallbackAccepted && !chosenTarget) {
        targetHint = selectionHint;
        offeredTargets = message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`);
        const context = duel as unknown as { cpuEffect?: { name: string }; pendingCpuEffect?: { name: string } };
        activeEffectAtTarget = context.cpuEffect?.name ?? '<unset>';
        pendingEffectAtTarget = context.pendingCpuEffect?.name ?? '<unset>';
        assert.ok(response && response.type === OcgResponseType.SELECT_CARD);
        assert.equal(response.indicies.length, 1);
        chosenTarget = offeredTargets[response.indicies[0]]!;
      }
      return response;
    },
  });

  assert.equal(attackDeclared, true, 'human attack action was not offered: ' + mainPromptTrace.join(' | '));
  assert.deepEqual(rejected, ['SELECT_CHAIN#1'], `timeline=${timeline.join(' | ')}; injected=${injected}; fallbackAccepted=${fallbackAccepted}`);
  assert.equal(specializedChainChoice, 'Book of Moon');
  assert.equal(fallbackChainChoice, 'Rush Recklessly');
  assert.equal(targetHint, 514n, `Rush Recklessly uses HINTMSG_FACEUP (514) for its target prompt; prompts=${followupPromptTrace.join(' | ')}`);
  assert.deepEqual(offeredTargets, ['Spirit Reaper', 'Blue-Eyes White Dragon', 'Vorse Raider'], 'assert the exact Rush Recklessly targets offered by live OCGCore');
  assert.equal(activeEffectAtTarget, 'Rush Recklessly', 'the inspected target prompt must belong to the effect accepted after Retry');
  assert.equal(pendingEffectAtTarget, '<unset>', 'the accepted effect context must be promoted before target selection');
  assert.equal(chosenTarget, 'Blue-Eyes White Dragon',
    `Rush Recklessly should boost the strongest CPU monster; selected ${chosenTarget} (active=${activeEffectAtTarget}, pending=${pendingEffectAtTarget})`);
});

test('CPU chains Compulsory Evacuation Device to remove a strong threat during an opponent spell chain', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const compulsory = CARDS.find(card => card.name === 'Compulsory Evacuation Device');
  assert.ok(compulsory);
  assert.equal(shouldCpuChainOnOpponentEffect(compulsory, 1, 0, 3000), true,
    `the real card text should qualify as removal: ${compulsory.text}`);
  const humanDeck = { main: Array(20).fill(id('Pot of Greed')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let activated = false;
  const rejected: string[] = [];
  const observed: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, readBundle(), {
      hand: [id('Pot of Greed')], monsters: [id('Blue-Eyes White Dragon')], opponentMonsters: [],
      traps: [], opponentTraps: [id('Compulsory Evacuation Device')], extra: [],
    }, 0, { seed: ['20261123', '4', '5', '6'], exchange: async (_message, _local, answer) => answer() });
    assert.ok(activated, 'the human must activate Pot of Greed to create the opponent chain window');
    assert.deepEqual(rejected, [], 'the OCGCore must accept every CPU chain and target response');
    assert.ok(!duel.players[1].s.some(card => card?.def.name === 'Compulsory Evacuation Device'),
      'the normal Trap should leave the Spell/Trap Zone after its effect resolves');
    assert.ok(duel.players[0].hand.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'the CPU should return the high-ATK opponent monster to the hand');
    assert.ok(!duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'the removed monster should no longer remain on the field');
  } finally { duel.stop(); }
});

test('CPU uses a set Quick-Play Spell in response to an opponent summon', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Gene-Warped Warwolf')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let summoned = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!summoned) {
        const action = prompt.actions.find(item => item.a === 'summon' && item.card.def.name === 'Gene-Warped Warwolf');
        if (action) { summoned = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, readBundle(), {
      hand: [id('Gene-Warped Warwolf')], monsters: [], opponentMonsters: [],
      traps: [], opponentTraps: [id('Book of Moon')], extra: [],
    }, 0, { seed: ['20261123', '7', '8', '9'], exchange: async (_message, _local, answer) => answer() });
    assert.ok(summoned, 'the human must summon Gene-Warped Warwolf');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Quick-Play Spell and target response');
    assert.ok(!duel.players[0].m.some(card => card?.def.name === 'Gene-Warped Warwolf' && card.faceUp),
      'Book of Moon should turn the summoned monster face-down');
    assert.ok(!duel.players[1].s.some(card => card?.def.name === 'Book of Moon'),
      'the Quick-Play Spell should leave the Spell/Trap Zone after resolving');
  } finally { duel.stop(); }
});

test('CPU goes to Main Phase 2 when its only attack would lose', async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let main2 = false;
  const attacks: string[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (main2) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    if (event.t === 'phase' && event.phase === 'M2') main2 = true;
    if (event.t === 'attack') attacks.push(event.attacker.def.name);
  }, 8000, 0, 0);
  await duel.run(core, readBundle(), {
    hand: [], monsters: [id('Blue-Eyes White Dragon')], opponentMonsters: [id('Battle Ox')], traps: [], extra: [],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(main2);
  assert.deepEqual(attacks, []);
});

test('a seeded cancelled CPU attacker is eligible again after same-turn MZONE leave and return', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const pot = id('Pot of Greed');
  const compulsory = id('Compulsory Evacuation Device');
  const attacker = id('Battle Ox');
  const target = id('Saggi the Dark Clown');
  const potCode = codeFor(pot);
  const compulsoryCode = codeFor(compulsory);
  const attackerCode = codeFor(attacker);
  const namesByCode = new Map([
    [potCode, 'Pot of Greed'],
    [compulsoryCode, 'Compulsory Evacuation Device'],
    [attackerCode, 'Battle Ox'],
    [codeFor(target), 'Saggi the Dark Clown'],
  ]);
  const returnHint = 98311;
  // The human chains Compulsory to the CPU's Pot of Greed. The test-only script
  // returns the exact same physical CPU monster to its owner's MZONE.
  bundle.scripts['c' + compulsoryCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetCondition(s.condition)',
    '  e:SetTarget(s.target)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return Duel.GetCurrentChain()>0',
    'end',
    'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return true end',
    '  Duel.SelectTarget(tp,aux.TRUE,1-tp,LOCATION_MZONE,LOCATION_MZONE,1,1,nil)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  local tc=Duel.GetFirstTarget()',
    '  if not tc or not tc:IsRelateToEffect(e) then return end',
    '  local owner=tc:GetOwner()',
    '  local sent=Duel.SendtoHand(tc,owner,REASON_EFFECT)',
    '  if sent>0 then',
    '    local summoned=Duel.SpecialSummon(tc,0,owner,owner,false,false,POS_FACEUP_ATTACK)',
    '    if summoned>0 then Duel.Hint(HINT_MESSAGE,tp,' + returnHint + ') end',
    '  end',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const inertDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  const cancelled = (duel: object) =>
    (duel as { cancelledCpuAttacks: Set<number> }).cancelledCpuAttacks;
  let seededUid: number | undefined;
  let potForced = false;
  let compulsoryActivated = false;
  let battlePhaseForced = false;
  let markerAfterReturn: boolean | undefined;
  const moveEvents: { from: string; to: string; uid: number }[] = [];
  const attacks: string[] = [];
  const battlePrompts: {
    offered: string[];
    markerPresent: boolean;
    uid: number | undefined;
    position: string | undefined;
    faceUp: boolean | undefined;
    response: string;
  }[] = [];
  const targetPrompts: string[][] = [];
  const rejected: string[] = [];
  let humanMainPrompts = 0;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      humanMainPrompts++;
      if (humanMainPrompts > 1) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const action = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Compulsory Evacuation Device');
      if (action && !compulsoryActivated) {
        compulsoryActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const selected = prompt.cards.find(card => card.def.name === 'Battle Ox');
      assert.ok(selected, 'Compulsory must target the CPU Battle Ox');
      return [selected];
    }
    throw new Error('Unexpected human prompt in cancelled-attacker re-entry fixture: ' + prompt.t);
  }, event => {
    // Opponent-hand privacy intentionally anonymizes the card definition on MZONE -> HAND.
    // Track the physical card by its pre-captured UID, not by its now-hidden name.
    if (event.t === 'move' && seededUid !== undefined && event.card.uid === seededUid) {
      moveEvents.push({ from: event.from, to: event.to, uid: event.card.uid });
    }
    if (event.t === 'attack') attacks.push(
      event.attacker.def.name + ' -> ' + (event.target?.def.name ?? 'direct'),
    );
  }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [target],
      traps: [compulsory],
      opponentHand: [pot],
      opponentMonsters: [attacker],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '1013', '1019', '1021'],
      exchange: async (message, _local, answer) => {
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1 && !potForced) {
          const cpuAttacker = duel.players[1].m.find(card => card?.def.name === 'Battle Ox');
          assert.ok(cpuAttacker, 'the seeded Battle Ox must be projected before the CPU Main Phase prompt');
          seededUid = cpuAttacker.uid;
          // Seed the exact accepted-cancel marker to isolate its lifecycle. The following
          // real-Core MOVE pair must invalidate it before Core offers BattleCmd again.
          cancelled(duel).add(seededUid);
          const index = message.activates.findIndex(card => card.code === potCode);
          assert.ok(index >= 0, 'the CPU must have Pot of Greed available for the chain fixture');
          potForced = true;
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.SELECT_ACTIVATE,
            index,
          };
        }
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && potForced && !battlePhaseForced && message.to_bp) {
          markerAfterReturn = seededUid === undefined ? undefined : cancelled(duel).has(seededUid);
          battlePhaseForced = true;
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.TO_BP,
            index: null,
          };
        }

        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const cpuAttacker = duel.players[1].m.find(card => card?.def.name === 'Battle Ox');
          const selected = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            && response.index !== null
            ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? 'unknown'
            : response?.type === OcgResponseType.SELECT_BATTLECMD
              ? 'phase:' + response.action
              : 'other';
          battlePrompts.push({
            offered: message.attacks.map(loc => namesByCode.get(loc.code) ?? String(loc.code)),
            markerPresent: seededUid === undefined ? false : cancelled(duel).has(seededUid),
            uid: cpuAttacker?.uid,
            position: cpuAttacker?.pos,
            faceUp: cpuAttacker?.faceUp,
            response: selected,
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n) {
          targetPrompts.push(message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code)));
        }
        return response;
      },
    });

    assert.equal(potForced, true, 'the CPU must activate Pot of Greed to open the real chain window');
    assert.equal(compulsoryActivated, true, 'the human must chain Compulsory to the CPU activation');
    assert.equal(battlePhaseForced, true, 'the CPU must enter Battle Phase after the leave/return effect');
    assert.ok(seededUid !== undefined, 'the original attacker UID must be captured');
    assert.deepEqual(moveEvents.map(({ from, to }) => [from, to]), [
      ['mzone', 'hand'],
      ['hand', 'mzone'],
    ], 'the same Battle Ox must leave MZONE and return before the BattleCmd prompt');
    assert.ok(moveEvents.every(move => move.uid === seededUid),
      'both real Core MOVE transitions must preserve the same projected physical UID');
    assert.ok(battlePrompts.some(prompt => prompt.uid === seededUid && prompt.position === 'atk'
      && prompt.faceUp && prompt.offered.includes('Battle Ox')),
    'the authoritative raw Core SELECT_BATTLECMD must re-offer the same returned face-up Attack-position monster; prompts='
      + JSON.stringify(battlePrompts));
    assert.equal(markerAfterReturn, false,
      'leaving MZONE must clear a stale cancelled-attacker marker before the same card returns; prompts='
        + JSON.stringify(battlePrompts));
    assert.ok(battlePrompts.some(prompt => prompt.offered.includes('Battle Ox')),
      'the authoritative Core must offer the returned Battle Ox in SELECT_BATTLECMD');
    assert.ok(battlePrompts.some(prompt => prompt.uid === seededUid && !prompt.markerPresent
      && prompt.response === 'Battle Ox'),
    'the adapter must accept the Core-legal returned attacker instead of suppressing its UID');
    assert.deepEqual(targetPrompts, [['Saggi the Dark Clown']],
      'the returned Battle Ox must be allowed to choose the real weak defender');
    assert.deepEqual(attacks, ['Battle Ox -> Saggi the Dark Clown'],
      'the returned attacker must complete the Core-legal attack');
    assert.deepEqual(rejected, [], 'Core must accept the chain, leave/return and attack without RETRY');
  } finally {
    duel.stop();
  }
});


test('a natural Hint 549 cancellation marker is cleared by same-turn MZONE leave and return', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const attackerId = id('Battle Ox');
  const defenderId = id('Blue-Eyes White Dragon');
  const attractiveDecoyId = id('Feral Imp');
  const tauntId = id('Taunt');
  const potId = id('Pot of Greed');
  const compulsoryId = id('Compulsory Evacuation Device');
  const attackerCode = codeFor(attackerId);
  const defenderCode = codeFor(defenderId);
  const tauntCode = codeFor(tauntId);
  const potCode = codeFor(potId);
  const compulsoryCode = codeFor(compulsoryId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'the fixture must use the original pinned Taunt target restriction');
  const namesByCode = new Map([
    [attackerCode, 'Battle Ox'],
    [defenderCode, 'Blue-Eyes White Dragon'],
    [codeFor(attractiveDecoyId), 'Feral Imp'],
    [tauntCode, 'Taunt'],
    [potCode, 'Pot of Greed'],
    [compulsoryCode, 'Compulsory Evacuation Device'],
  ]);

  // Test-only script replacement: create one real MZONE -> HAND -> MZONE move pair
  // after the natural CPU cancellation has been accepted. This is not the official
  // Compulsory Evacuation Device effect and does not change the production bundle.
  const returnHint = 98312;
  bundle.scripts['c' + compulsoryCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetCondition(s.condition)',
    '  e:SetTarget(s.target)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return Duel.GetCurrentChain()>0',
    'end',
    'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return true end',
    '  Duel.SelectTarget(tp,aux.TRUE,1-tp,LOCATION_MZONE,LOCATION_MZONE,1,1,nil)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  local tc=Duel.GetFirstTarget()',
    '  if not tc or not tc:IsRelateToEffect(e) then return end',
    '  local owner=tc:GetOwner()',
    '  local sent=Duel.SendtoHand(tc,owner,REASON_EFFECT)',
    '  if sent>0 then',
    '    local summoned=Duel.SpecialSummon(tc,0,owner,owner,false,false,POS_FACEUP_ATTACK)',
    '    if summoned>0 then Duel.Hint(HINT_MESSAGE,tp,' + returnHint + ') end',
    '  end',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const cancelled = (duel: object) =>
    (duel as { cancelledCpuAttacks: Set<number> }).cancelledCpuAttacks;
  const moveEvents: { from: string; to: string; uid: number }[] = [];
  const promptTrace: Array<Record<string, unknown>> = [];
  const rejected: string[] = [];
  let humanMainPrompts = 0;
  let battlePhaseForced = false;
  let main2Reached = false;
  let potForced = false;
  let tauntActivated = false;
  let tauntTargetSelected = false;
  let naturalCancelObserved = false;
  let compulsoryActivated = false;
  let attackerUid: number | undefined;
  let naturalCancelOptions: string[] = [];
  let naturalCancelCanCancel: boolean | undefined;
  let naturalCancelResponse: { type: number; indicies?: number[] | null } | undefined;
  let markerAtMain2: boolean | undefined;
  let markerAfterReturn: boolean | undefined;
  let turnAtNaturalCancel: number | undefined;
  let turnAtReturn: number | undefined;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      humanMainPrompts++;
      if (humanMainPrompts > 1) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Taunt');
      if (taunt && !tauntActivated) {
        tauntActivated = true;
        return taunt;
      }
      const compulsory = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Compulsory Evacuation Device');
      if (compulsory && naturalCancelObserved && !compulsoryActivated) {
        compulsoryActivated = true;
        return compulsory;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const selected = prompt.cards.find(card => card.def.name === (compulsoryActivated
        ? 'Battle Ox' : 'Blue-Eyes White Dragon'));
      assert.ok(selected, compulsoryActivated
        ? 'the test-only return effect must target the naturally cancelled CPU Battle Ox'
        : 'the original Taunt script must select the Blue-Eyes target that restricts the CPU attack');
      if (!compulsoryActivated) tauntTargetSelected = true;
      return [selected];
    }
    throw new Error('Unexpected human prompt in natural cancelled-attacker lifecycle fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'phase' && event.phase === 'M2') main2Reached = true;
    if (event.t === 'move' && attackerUid !== undefined && event.card.uid === attackerUid) {
      moveEvents.push({ from: event.from, to: event.to, uid: event.card.uid });
      if (event.from === 'hand' && event.to === 'mzone') {
        markerAfterReturn = cancelled(duel).has(attackerUid);
        turnAtReturn = duel.turn;
      }
    }
  }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [defenderId, attractiveDecoyId],
      traps: [tauntId, compulsoryId],
      opponentHand: [potId],
      opponentMonsters: [attackerId],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '271', '277', '281'],
      exchange: async (message, _local, answer) => {
        const rawHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const rawTrace: Record<string, unknown> = {
          kind: 'RAW_PROMPT',
          type: OcgMessageType[message.type] ?? String(message.type),
          raw_type: message.type,
          player: message.player,
          hint: message.type === OcgMessageType.SELECT_CARD ? String(rawHint) : undefined,
          to_m2: message.type === OcgMessageType.SELECT_BATTLECMD ? message.to_m2 : undefined,
          to_ep: message.type === OcgMessageType.SELECT_BATTLECMD ? message.to_ep : undefined,
          attackers: message.type === OcgMessageType.SELECT_BATTLECMD
            ? message.attacks.map(loc => namesByCode.get(loc.code) ?? String(loc.code)) : undefined,
          options: message.type === OcgMessageType.SELECT_CARD
            ? message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code)) : undefined,
          can_cancel: message.type === OcgMessageType.SELECT_CARD ? message.can_cancel : undefined,
          idle: message.type === OcgMessageType.SELECT_IDLECMD ? {
            to_bp: message.to_bp,
            activates: message.activates.map(loc => namesByCode.get(loc.code) ?? String(loc.code)),
          } : undefined,
          chains: message.type === OcgMessageType.SELECT_CHAIN
            ? message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code)) : undefined,
        };
        promptTrace.push(rawTrace);
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && message.to_bp && !main2Reached && (!battlePhaseForced || tauntActivated)
          && !naturalCancelObserved) {
          // Taunt's activation chain can return Core to M1. Re-enter BP after that chain
          // resolves instead of letting the CPU spend Pot of Greed before attempting battle.
          battlePhaseForced = true;
          rawTrace.response = { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.TO_BP, index: null };
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.TO_BP,
            index: null,
          };
        }

        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && main2Reached && naturalCancelObserved && !potForced) {
          assert.ok(attackerUid !== undefined, 'capture the physical attacker before checking its marker');
          markerAtMain2 = cancelled(duel).has(attackerUid);
          assert.equal(markerAtMain2, true,
            'the naturally accepted Hint 549 cancellation marker must already be committed before M2');
          const index = message.activates.findIndex(card => card.code === potCode);
          assert.ok(index >= 0, 'Pot of Greed must remain available to create a later real chain window in M2');
          potForced = true;
          rawTrace.response = { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.SELECT_ACTIVATE, index };
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.SELECT_ACTIVATE,
            index,
          };
        }

        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        rawTrace.response = response?.type === OcgResponseType.SELECT_BATTLECMD
          ? { type: response.type, action: response.action, index: response.index }
          : response?.type === OcgResponseType.SELECT_CARD
            ? { type: response.type, indicies: response.indicies }
            : response?.type;
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          promptTrace.push({
            kind: 'SELECT_BATTLECMD',
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? String(loc.code)),
            response: response?.type === OcgResponseType.SELECT_BATTLECMD
              ? { action: response.action, index: response.index }
              : response?.type,
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1) {
          promptTrace.push({
            kind: 'SELECT_CARD',
            hint: String(hint),
            can_cancel: message.can_cancel,
            options: message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code)),
            response: response?.type === OcgResponseType.SELECT_CARD
              ? { type: response.type, indicies: response.indicies }
              : response?.type,
            cpuAttacker: duel.players[1].m.find(card => card?.def.name === 'Battle Ox')?.def.name,
          });
        }

        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n) {
          naturalCancelOptions = message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code));
          naturalCancelCanCancel = message.can_cancel;
          naturalCancelResponse = response as { type: number; indicies?: number[] | null };
          if (response?.type === OcgResponseType.SELECT_CARD && response.indicies === null) {
            naturalCancelObserved = true;
            attackerUid = duel.players[1].m.find(card => card?.def.name === 'Battle Ox')?.uid;
            turnAtNaturalCancel = duel.turn;
          }
        }
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0
          && response?.type === OcgResponseType.SELECT_CHAIN && response.index !== null
          && message.selects[response.index]?.code === compulsoryCode) {
          compulsoryActivated = true;
        }
        return response;
      },
    });

    assert.equal(battlePhaseForced, true, 'the CPU must enter Battle Phase before Pot of Greed is used');
    assert.ok(tauntActivated && tauntTargetSelected,
      'the original Taunt must select Blue-Eyes while Feral Imp remains an attractive but disallowed decoy');
    assert.ok(naturalCancelObserved,
      'the CPU must naturally cancel the real Core hint-549 target prompt without any injected response; trace='
        + JSON.stringify(promptTrace));
    assert.equal(naturalCancelCanCancel, true,
      'Core must mark the initial weak-target selection as cancelable');
    assert.deepEqual(naturalCancelResponse, {
      type: OcgResponseType.SELECT_CARD,
      indicies: null,
    }, 'the adapter must submit its ordinary null-index cancellation response');
    assert.deepEqual(naturalCancelOptions, ['Blue-Eyes White Dragon'],
      'the original Taunt effect must leave only the losing Blue-Eyes target in the real Core prompt');
    assert.ok(attackerUid !== undefined, 'the cancelled Saggi physical UID must be captured');
    assert.equal(markerAtMain2, true,
      'the accepted natural cancellation must commit the cancelledCpuAttacks marker before the later chain');
    assert.equal(main2Reached, true, 'Core must exit BP to Main Phase 2 after the natural cancellation');
    assert.equal(potForced, true, 'the CPU must activate Pot of Greed in M2 to open a genuine chain window');
    assert.equal(compulsoryActivated, true,
      'the human must chain the test-only return effect after the natural cancellation has already been accepted');
    assert.deepEqual(moveEvents.map(({ from, to }) => [from, to]), [
      ['mzone', 'hand'],
      ['hand', 'mzone'],
    ], 'the exact cancelled attacker must leave MZONE and return before the duel turn changes');
    assert.ok(moveEvents.every(move => move.uid === attackerUid),
      'both physical move events must refer to the same CPU attacker UID');
    assert.equal(markerAfterReturn, false,
      'the natural cancellation marker must clear when the cancelled attacker leaves MZONE');
    assert.equal(turnAtReturn, turnAtNaturalCancel,
      'the attacker must return during the same turn in which Core accepted the natural cancellation');
    assert.deepEqual(rejected, [], 'Core must accept the natural cancel, M2 chain, leave/return and phase responses without RETRY');
  } finally {
    duel.stop();
  }
});

test('CPU chooses the weaker legal defender instead of attacking the first slot', { timeout: 5000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Battle Ox')), extra: [] };
  const targets: string[] = [];
  let main2 = false;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (main2) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    if (event.t === 'phase' && event.phase === 'M2') main2 = true;
    if (event.t === 'attack' && event.target) targets.push(event.target.def.name);
  }, 8000, 0, 0);
  await duel.run(core, readBundle(), {
    hand: [], monsters: [id('Blue-Eyes White Dragon'), id('Saggi the Dark Clown')],
    opponentMonsters: [id('Blue-Eyes White Dragon')], traps: [], extra: [],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.deepEqual(targets, ['Saggi the Dark Clown']);
});

test('CPU Retry scores the target using the attacker accepted by OCGCore', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const names = ['Battle Ox', 'Blue-Eyes White Dragon', 'Dark Magician', 'Saggi the Dark Clown'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const core = await createCore({ sync: true });
  // Use inert monsters in the Deck: Burst Stream of Destruction would clear the opponent's setup
  // before the Battle Phase because the CPU controls Blue-Eyes White Dragon.
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const rejected: string[] = [];
  const attacks: string[] = [];
  const history: string[] = [];
  const battlePrompts: string[] = [];
  let main2 = false;
  let injected = false;
  let specializedAttacker = '';
  let fallbackAttacker = '';
  let fallbackCaptured = false;
  let targetPrompt: string[] = [];

  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (main2) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    history.push(event.t === 'attack'
      ? `attack:${event.attacker.def.name}->${event.target?.def.name ?? 'direct'}:owner=${event.attacker.owner}:ctrl=${event.attacker.ctrl}`
      : `${event.t}${'player' in event ? `:P${event.player}` : ''}${'phase' in event ? `:${event.phase}` : ''}${'card' in event ? `:${event.card.def.name}` : ''}`);
    if (event.t === 'phase' && event.phase === 'M2') main2 = true;
    if (event.t === 'attack' && event.target) {
      attacks.push(`${event.attacker.def.name} -> ${event.target.def.name}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);

  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);

  await duel.run(core, bundle, {
    hand: [],
    monsters: [id('Dark Magician'), id('Saggi the Dark Clown')],
    opponentMonsters: [id('Battle Ox'), id('Blue-Eyes White Dragon')],
    traps: [],
    extra: [],
  }, 0, {
    seed: ['20261203', '31', '37', '41'],
    exchange: async (message, _local, answer) => {
      const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
      const response = await answer();
      if (message.type === OcgMessageType.SELECT_BATTLECMD) {
        const offered = message.attacks.map(card => namesByCode.get(card.code) ?? `code:${card.code}`);
        battlePrompts.push(`corePlayer=${message.player}; offered=${JSON.stringify(offered)}; response=${JSON.stringify(response)}; to_m2=${message.to_m2}; to_ep=${message.to_ep}`);
      }

      if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
        const offered = message.attacks.map(card => namesByCode.get(card.code) ?? `code:${card.code}`);
        if (!injected) {
          assert.ok(response && response.type === OcgResponseType.SELECT_BATTLECMD);
          assert.equal(response.action, SelectBattleCMDAction.SELECT_BATTLE);
          assert.notEqual(response.index, null);
          const selected = offered[response.index!];
          specializedAttacker = selected!;
          assert.equal(offered[0], 'Battle Ox', `Core attack order: ${offered.join(', ')}`);
          const cpuBoard = duel.players[1].m.filter((card): card is NonNullable<typeof card> => card !== null)
            .map(card => ({ name: card.def.name, atk: duel.atk(card), pos: card.pos, faceUp: card.faceUp }));
          const humanBoard = duel.players[0].m.filter((card): card is NonNullable<typeof card> => card !== null)
            .map(card => ({ name: card.def.name, atk: duel.atk(card), pos: card.pos, faceUp: card.faceUp }));
          assert.deepEqual(humanBoard.map(card => card.name), ['Dark Magician', 'Saggi the Dark Clown'],
            `both defender cards must remain available at initial BattleCmd: ${JSON.stringify(humanBoard)}`);
          assert.equal(specializedAttacker, 'Blue-Eyes White Dragon', JSON.stringify({
            offered, response, cpuBoard, humanBoard,
            difficulty: (duel as unknown as { cpuDifficulty: readonly string[] }).cpuDifficulty,
          }));
          injected = true;
          return {
            type: OcgResponseType.SELECT_BATTLECMD,
            action: SelectBattleCMDAction.SELECT_BATTLE,
            index: 99,
          };
        }

        // run() calls onRejected before invoking the fallback callback for the preserved prompt.
        // Capture that one retry response, then leave later BattleCmd prompts to their normal flow.
        if (!fallbackCaptured && rejected.includes('SELECT_BATTLECMD#1')) {
          assert.ok(response && response.type === OcgResponseType.SELECT_BATTLECMD);
          assert.equal(response.action, SelectBattleCMDAction.SELECT_BATTLE);
          assert.notEqual(response.index, null);
          fallbackAttacker = offered[response.index!]!;
          fallbackCaptured = true;
        }
      }
      if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n && !targetPrompt.length) {
        targetPrompt = message.selects.map(card => namesByCode.get(card.code) ?? `code:${card.code}`);
      }
      return response;
    },
  });

  assert.deepEqual(rejected, ['SELECT_BATTLECMD#1']);
  assert.equal(specializedAttacker, 'Blue-Eyes White Dragon');
  assert.equal(fallbackAttacker, 'Battle Ox');
  assert.deepEqual(targetPrompt, ['Dark Magician', 'Saggi the Dark Clown']);
  assert.equal(attacks[0], 'Battle Ox -> Saggi the Dark Clown',
    `the accepted Battle Ox must score the target using its own 1700 ATK; actual attacks: ${attacks.join(', ')}`);
});


test('CPU completes Berserk Gorilla mandatory attack when its only target is stronger', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const gorillaId = id('Berserk Gorilla');
  const gorillaCode = codeFor(gorillaId);
  assert.ok(bundle.scripts['c' + gorillaCode + '.lua'], 'the pinned Berserk Gorilla script must be loaded');
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const rejected: string[] = [];
  let firstCpuBattlePrompt: { to_m2: boolean; to_ep: boolean; offered: number } | undefined;
  let targetCanCancel: boolean | undefined;
  let targetResponse: { type: number; indicies?: number[] | null } | undefined;
  let mandatoryAttackObserved = false;
  let cpuBattlePrompts = 0;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (mandatoryAttackObserved) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select' && prompt.reveal === true && prompt.min === 0 && prompt.max === 0) return [];
    throw new Error('Unexpected human prompt: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
      if (event.attacker.def.name === 'Berserk Gorilla') mandatoryAttackObserved = true;
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  await duel.run(core, bundle, {
    hand: [], monsters: [id('Blue-Eyes White Dragon')],
    opponentMonsters: [gorillaId], traps: [], extra: [],
  }, 0, {
    seed: ['20261208', '71', '73', '79'],
    exchange: async (message, _local, answer) => {
      const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
      const response = await answer();
      if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
        cpuBattlePrompts++;
        if (!firstCpuBattlePrompt) firstCpuBattlePrompt = {
          to_m2: message.to_m2, to_ep: message.to_ep, offered: message.attacks.length,
        };
        if (cpuBattlePrompts > 12) throw new Error('Repeated mandatory BattleCmd prompt without an attack resolving.');
      }
      if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
        targetCanCancel = message.can_cancel;
        targetResponse = response as { type: number; indicies?: number[] | null };
      }
      return response;
    },
  });

  assert.ok(firstCpuBattlePrompt, 'the real Core must ask the CPU for a BattleCmd');
  assert.equal(firstCpuBattlePrompt.to_m2, false, 'EFFECT_MUST_ATTACK removes Main Phase 2 before the attack');
  assert.equal(firstCpuBattlePrompt.to_ep, false, 'EFFECT_MUST_ATTACK removes End Phase before the attack');
  assert.equal(firstCpuBattlePrompt.offered, 1, 'the mandatory Gorilla is the only attacker');
  assert.equal(targetCanCancel, true, 'the first target-selection prompt can be cancelable even for MUST_ATTACK');
  assert.ok(targetResponse && targetResponse.indicies?.length === 1,
    'CPU must select the only legal target instead of canceling the mandatory attack');
  assert.deepEqual(attacks, ['Berserk Gorilla -> Blue-Eyes White Dragon']);
  assert.deepEqual(rejected, []);
});

test('CPU obeys Volcanic Doomfire MUST_ATTACK_MONSTER legal-target restriction', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const doomfireId = id('Volcanic Doomfire');
  const doomfireCode = codeFor(doomfireId);
  assert.ok(bundle.scripts['c' + doomfireCode + '.lua'],
    'the exact pinned Volcanic Doomfire script must be loaded');

  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = ['Volcanic Doomfire', 'Blue-Eyes White Dragon', 'Battle Ox'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attacks: string[] = [];
  const rejected: string[] = [];
  let mandatoryAttackObserved = false;
  let firstCpuBattlePrompt: { to_m2: boolean; to_ep: boolean; attackers: string[] } | undefined;
  let targetCanCancel: boolean | undefined;
  let targetOptions: string[] = [];
  let targetResponse: { type: number; indicies?: number[] | null } | undefined;
  let cpuBattlePrompts = 0;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (mandatoryAttackObserved) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    if (prompt.t === 'chain') return null;
    throw new Error('Unexpected human prompt: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
      if (event.attacker.def.name === 'Battle Ox') mandatoryAttackObserved = true;
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  await duel.run(core, bundle, {
    hand: [],
    monsters: [doomfireId, id('Blue-Eyes White Dragon')],
    opponentMonsters: [id('Battle Ox')],
    traps: [],
    opponentHand: [],
    opponentTraps: [],
    extra: [],
  }, 0, {
    seed: ['20261208', '101', '103', '107'],
    exchange: async (message, _local, answer) => {
      const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
      const response = await answer();
      if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
        cpuBattlePrompts++;
        if (!firstCpuBattlePrompt) firstCpuBattlePrompt = {
          to_m2: message.to_m2,
          to_ep: message.to_ep,
          attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
        };
        if (cpuBattlePrompts > 12) throw new Error('Repeated CPU BattleCmd prompts without completing the restricted attack.');
      }
      if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
        targetCanCancel = message.can_cancel;
        targetOptions = message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`);
        targetResponse = response as { type: number; indicies?: number[] | null };
      }
      return response;
    },
  });

  assert.ok(firstCpuBattlePrompt, 'real OCGCore must request the CPU BattleCmd');
  assert.deepEqual(firstCpuBattlePrompt.attackers, ['Battle Ox']);
  assert.equal(firstCpuBattlePrompt.to_m2, false, 'the live MUST_ATTACK effect removes Main Phase 2');
  assert.equal(firstCpuBattlePrompt.to_ep, false, 'the live MUST_ATTACK effect removes End Phase');
  assert.equal(targetCanCancel, true, 'initial Core target-selection may still be marked cancelable');
  assert.deepEqual(targetOptions, ['Volcanic Doomfire'],
    'MUST_ATTACK_MONSTER must exclude the other opposing monster from the legal target list');
  assert.ok(targetResponse && targetResponse.type === OcgResponseType.SELECT_CARD
    && targetResponse.indicies?.length === 1 && targetResponse.indicies[0] === 0,
  'CPU must select the sole legal Core-provided target instead of canceling the mandatory attack');
  assert.deepEqual(attacks, ['Battle Ox -> Volcanic Doomfire']);
  assert.deepEqual(rejected, [], 'OCGCore must accept the CPU attack and its restricted target response');
});

test('Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const doomfireId = id('Volcanic Doomfire');
  const doomfireCode = codeFor(doomfireId);
  const compulsoryId = id('Compulsory Evacuation Device');
  const compulsoryCode = codeFor(compulsoryId);
  assert.equal(doomfireCode, 32543380, 'the catalogue must resolve the pinned Volcanic Doomfire passcode');
  const doomfireScript = bundle.scripts['c' + doomfireCode + '.lua'];
  assert.ok(doomfireScript?.includes('EFFECT_MUST_ATTACK')
    && doomfireScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && doomfireScript.includes('SetRange(LOCATION_MZONE)')
    && doomfireScript.includes('Duel.IsBattlePhase()'),
  'the fixture must exercise the original face-up MZONE continuous mandatory-attack source');
  assert.ok(bundle.scripts['c' + compulsoryCode + '.lua'],
    'the original Compulsory Evacuation Device script must be loaded');

  const saggiId = id('Saggi the Dark Clown');
  const feralImpId = id('Feral Imp');
  const attackerId = id('Battle Ox');
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = [
    'Volcanic Doomfire', 'Compulsory Evacuation Device',
    'Saggi the Dark Clown', 'Feral Imp', 'Battle Ox',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attacks: string[] = [];
  const battlePrompts: {
    doomfireOnField: boolean;
    to_m2: boolean;
    to_ep: boolean;
    attackers: string[];
    selected: string;
  }[] = [];
  const cpuTargetPrompts: {
    compulsoryChainAccepted: boolean;
    doomfireOnField: boolean;
    doomfireInHand: boolean;
    options: string[];
  }[] = [];
  const compulsoryTargetPrompts: string[][] = [];
  const humanSelections: { text: string; cards: string[]; chosen: string | null }[] = [];
  const humanChainResponses: { options: string[]; selected: string | null }[] = [];
  const rejected: string[] = [];
  let attackChosen = false;
  let compulsoryOffered = false;
  let compulsoryChainAccepted = false;
  let compulsoryActivated = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const compulsory = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Compulsory Evacuation Device');
      if (compulsory && attackChosen && !compulsoryOffered) {
        compulsoryOffered = true;
        compulsoryActivated = true;
        return compulsory;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const options = prompt.cards.map(card => card.def.name);
      const target = prompt.cards.find(card => card.def.name === 'Volcanic Doomfire')
        ?? prompt.cards[0];
      const chosen = target?.def.name ?? null;
      humanSelections.push({ text: prompt.text, cards: options, chosen });
      return target ? [target] : [];
    }
    throw new Error('Unexpected human prompt in Volcanic Doomfire source-removal fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(event.attacker.def.name + ' -> ' + (event.target?.def.name ?? 'direct'));
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [doomfireId, saggiId, feralImpId],
      traps: [compulsoryId],
      opponentMonsters: [attackerId, attackerId],
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '211', '223', '227'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0) {
          const selectedCode = response?.type === OcgResponseType.SELECT_CHAIN
            && response.index !== null
            ? message.selects[response.index]?.code
            : undefined;
          const options = message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code);
          const selected = selectedCode === undefined
            ? null
            : namesByCode.get(selectedCode) ?? 'code:' + selectedCode;
          humanChainResponses.push({ options, selected });
          if (selectedCode === compulsoryCode) compulsoryChainAccepted = true;
        }
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const selected = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            && response.index !== null
            ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? 'unknown'
            : response?.type === OcgResponseType.SELECT_BATTLECMD
              ? 'phase:' + response.action
              : 'other';
          battlePrompts.push({
            doomfireOnField: duel.players[0].m.some(card => card?.def.name === 'Volcanic Doomfire'),
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
            selected,
          });
          if (response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE) attackChosen = true;
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          const doomfireOnField = duel.players[0].m.some(card => card?.def.name === 'Volcanic Doomfire');
          const doomfireInHand = duel.players[0].hand.some(card => card.def.name === 'Volcanic Doomfire');
          cpuTargetPrompts.push({
            compulsoryChainAccepted,
            doomfireOnField,
            doomfireInHand,
            options: message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 0 && compulsoryActivated) {
          compulsoryTargetPrompts.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        return response;
      },
    });

    assert.ok(compulsoryOffered && compulsoryActivated,
      'Compulsory Evacuation Device must be offered after the first real attack declaration');
    assert.ok(compulsoryChainAccepted,
      'Core must accept the Compulsory Evacuation Device chain response; chainResponses='
        + JSON.stringify(humanChainResponses));
    assert.ok(compulsoryTargetPrompts.some(options => options.includes('Volcanic Doomfire')),
      'the real Compulsory target prompt must include Volcanic Doomfire');
    assert.ok(cpuTargetPrompts.some(prompt => !prompt.compulsoryChainAccepted
      && prompt.options.length === 1 && prompt.options[0] === 'Volcanic Doomfire'),
    'while the continuous source remains face-up, Core must restrict the first attack target to Doomfire; prompts='
      + JSON.stringify(cpuTargetPrompts));
    const afterRemoval = cpuTargetPrompts.filter(prompt => prompt.compulsoryChainAccepted
      && !prompt.doomfireOnField && prompt.doomfireInHand);
    assert.ok(afterRemoval.length >= 1,
      'after the continuous source leaves MZONE, Core must produce a new live target prompt; prompts='
        + JSON.stringify(cpuTargetPrompts));
    assert.ok(afterRemoval.some(prompt => prompt.options.includes('Saggi the Dark Clown')
      && prompt.options.includes('Feral Imp') && !prompt.options.includes('Volcanic Doomfire')),
    'after source removal, the live Core target list must no longer be pinned to Doomfire and must offer the other monsters; prompts='
      + JSON.stringify(cpuTargetPrompts));
    assert.ok(battlePrompts.some(prompt => !prompt.doomfireOnField
      && prompt.to_m2 && prompt.to_ep),
    'after the continuous source leaves, Core must restore the ordinary M2/EP exit flags; prompts='
      + JSON.stringify(battlePrompts));
    assert.ok(attacks.some(attack => attack.includes('-> Saggi the Dark Clown')
      || attack.includes('-> Feral Imp')),
    'at least one real CPU attack must resolve against a remaining non-Doomfire monster after source removal; attacks='
      + JSON.stringify(attacks));
    assert.ok(duel.players[0].hand.some(card => card.def.name === 'Volcanic Doomfire'),
      'Compulsory Evacuation Device must return the continuous-effect source to the human hand');
    assert.deepEqual(rejected, [],
      'pinned OCGCore must accept the attack, source-removal chain, replay target and later battle decisions without RETRY');
  } finally {
    duel.stop();
  }
});


test('Taunt enforces its original MUST_ATTACK_MONSTER target restriction in pinned OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const tauntCode = codeFor(tauntId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.ok(tauntScript, 'the pinned original Taunt script must be present');
  assert.ok(tauntScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'the fixture must exercise Taunt\'s original field-ID-based MUST_ATTACK_MONSTER effect');

  const targetId = id('Marshmallon');
  const decoyId = id('Blue-Eyes White Dragon');
  const cpuAttackerIds = [id('Battle Ox'), id('Dark Elf')];
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = ['Taunt', 'Marshmallon', 'Blue-Eyes White Dragon', 'Battle Ox', 'Dark Elf'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attacks: string[] = [];
  const battlePrompts: { to_m2: boolean; to_ep: boolean; attackers: string[] }[] = [];
  const targetOptions: string[][] = [];
  const targetResponses: { type: number; indicies?: number[] | null }[] = [];
  const rejected: string[] = [];
  let tauntActivated = false;
  let selectedTarget = '';

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Taunt');
      if (taunt) {
        tauntActivated = true;
        return taunt;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Marshmallon');
      assert.ok(target, 'Taunt must offer the face-up Marshmallon as its target');
      selectedTarget = target.def.name;
      return [target];
    }
    throw new Error('Unexpected human prompt in Taunt runtime fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId],
      opponentMonsters: cpuAttackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261208', '907', '911', '919'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          targetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`));
          targetResponses.push(response as { type: number; indicies?: number[] | null });
        }
        return response;
      },
    });

    assert.ok(tauntActivated, 'the real Taunt trap must activate during the CPU player\'s Main Phase 1');
    assert.equal(selectedTarget, 'Marshmallon',
      'Taunt must target the selected face-up monster controlled by its activator');
    assert.ok(battlePrompts.length > 0, 'the real Core must request a CPU BattleCmd after Taunt resolves');
    assert.equal(battlePrompts[0]!.to_m2, true,
      'Taunt-only MUST_ATTACK_MONSTER must not be conflated with generic MUST_ATTACK when Core reports the M2 exit');
    assert.equal(battlePrompts[0]!.to_ep, true,
      'Taunt-only MUST_ATTACK_MONSTER must not be conflated with generic MUST_ATTACK when Core reports the EP exit');
    assert.ok(battlePrompts[0]!.attackers.includes('Battle Ox')
      && battlePrompts[0]!.attackers.includes('Dark Elf'),
    'both CPU monsters must be eligible attackers while the selected target remains available');
    assert.ok(targetOptions.length >= 1, 'Core must issue a real hint-549 target-selection prompt');
    assert.ok(targetOptions.every(options => options.length === 1
      && options[0] === 'Marshmallon'),
    'Taunt must restrict every offered CPU attack target to the selected monster, excluding the decoy');
    assert.ok(targetResponses.every(response => response.type === OcgResponseType.SELECT_CARD
      && response.indicies?.length === 1 && response.indicies[0] === 0),
    'the adapter must answer each restricted target prompt with the sole Core-provided legal target');
    assert.deepEqual([...attacks].sort(), [
      'Battle Ox -> Marshmallon',
      'Dark Elf -> Marshmallon',
    ].sort(), 'both stronger CPU attackers must attack the battle-indestructible Taunt target');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Marshmallon'),
      'Marshmallon must survive both attacks so Core can enforce the restriction for each attacker');
    assert.deepEqual(rejected, [], 'pinned OCGCore must accept all Taunt and battle responses without RETRY');
  } finally {
    duel.stop();
  }
});


test('Taunt resolves its original target restriction after Mystical Space Typhoon destroys the source in the same chain', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const mstId = id('Mystical Space Typhoon');
  const tauntCode = codeFor(tauntId);
  const mstCode = codeFor(mstId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  const mstScript = bundle.scripts['c' + mstCode + '.lua'];
  assert.equal(tauntCode, 90740329, 'the catalogue must resolve the pinned original Taunt script');
  assert.equal(mstCode, 5318639, 'the catalogue must resolve the pinned original Mystical Space Typhoon script');
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()')
    && tauntScript.includes('Effect.CreateEffect(e:GetHandler())')
    && !tauntScript.includes('Effect.GlobalEffect()'),
  'the fixture must use Taunt original handler-bound field-ID restriction without script rewriting');
  assert.ok(mstScript?.includes('Duel.Destroy'),
    'the fixture must use the original pinned Mystical Space Typhoon destruction script');

  const targetId = id('Marshmallon');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = [
    'Taunt', 'Mystical Space Typhoon', 'Marshmallon',
    'Blue-Eyes White Dragon', 'Battle Ox', 'Dark Elf',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const chainTrace: Array<{ kind: 'activate' | 'resolve'; card: string; uid: number; link: number }> = [];
  const timeline: Array<{ kind: string; card?: string; uid?: number; link?: number; from?: string; to?: string }> = [];
  const sourceMoves: Array<{ uid: number; from: string; to: string }> = [];
  const chainPrompts: Array<{
    player: number; candidates: string[];
    locations: Array<{ controller: number; location: number; sequence: number }>;
    tauntActivated: boolean; phase: string; tp: number; forced: boolean;
    hintTiming: number; hintTimingOther: number;
    mstStillSet: boolean; tauntStillSet: boolean; lastChainCard: string | null;
  }> = [];
  const mstTargetPrompt: { candidates: string[]; selected: string; controller: number; location: number; sequence: number }[] = [];
  const targetPromptTrace: Array<{
    candidates: string[];
    locations: Array<{ controller: number; location: number; sequence: number }>;
    sourceInGraveyard: boolean;
  }> = [];
  const battlePrompts: Array<{ attackers: string[]; selected: string | null }> = [];
  const attacks: string[] = [];
  const rejected: string[] = [];
  let tauntActivated = false;
  let earlyMstWindowsPassed = 0;
  let mstChained = false;
  let mstTargetSelected = false;
  let tauntTargetSelected = false;
  let sourceUid: number | undefined;
  let sourceSlot: number | undefined;
  let targetUid: number | undefined;
  let targetSlot: number | undefined;
  const cpuIdleDecisionTrace: Array<{
    phase: string; turn: number;
    spellSets: string[];
    spellSetDetails: Array<{ name: string; kind: string; stype?: string; text: string }>;
    attackers: Array<{ name: string; faceUp: boolean; pos: string; atk: number; attacks: number; noAttackTurn: number }>;
    selectedAction: number | null; selectedIndex: number | null; selectedCard: string | null;
    m1HoldEligible: boolean;
  }> = [];
  const cpuIdleScoreTrace: Array<Array<{ action: number; index: number | null; score: number }>> = [];

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Taunt');
      if (taunt && !tauntActivated) {
        const source = duel.players[0].s.find(card => card?.def.name === 'Taunt');
        assert.ok(source, 'capture the exact physical Taunt source before activation');
        sourceUid = source.uid;
        sourceSlot = source.slot;
        tauntActivated = true;
        return taunt;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Marshmallon');
      assert.ok(target, 'the original Taunt operation must still offer Marshmallon after its source is destroyed');
      assert.ok(sourceUid !== undefined
        && duel.players[0].s.some(card => card?.uid === sourceUid)
        && !duel.players[0].gy.some(card => card.uid === sourceUid),
      'Taunt selects its target at activation; its exact source must still occupy the Spell/Trap Zone before the higher MST chain link resolves');
      targetUid = target.uid;
      targetSlot = target.slot;
      tauntTargetSelected = true;
      timeline.push({ kind: 'taunt-target-prompt', card: target.def.name, uid: target.uid });
      return [target];
    }
    throw new Error('Unexpected human prompt in Taunt same-chain source-departure fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'activate' || event.t === 'resolve') {
      const entry = { kind: event.t, card: event.card.def.name, uid: event.card.uid, link: event.link } as const;
      chainTrace.push(entry);
      timeline.push(entry);
    }
    if (event.t === 'move' && sourceUid !== undefined && event.card.uid === sourceUid) {
      const move = { uid: event.card.uid, from: event.from, to: event.to };
      sourceMoves.push(move);
      timeline.push({ kind: 'source-move', uid: event.card.uid, from: event.from, to: event.to });
    }
    if (event.t === 'attack') {
      attacks.push(event.attacker.def.name + ' -> ' + (event.target?.def.name ?? 'direct'));
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  const policyInternals = duel as unknown as {
    rankIdleChoices: (
      message: OcgMessage,
      side: number,
      choices: Array<{ response: OcgResponse; score: number }>,
      difficulty: 'easy' | 'normal' | 'hard' | 'expert',
    ) => void;
  };
  const originalRankIdleChoices = policyInternals.rankIdleChoices.bind(duel);
  policyInternals.rankIdleChoices = (message, side, choices, difficulty) => {
    originalRankIdleChoices(message, side, choices, difficulty);
    if (message.type === OcgMessageType.SELECT_IDLECMD && side === 1) {
      cpuIdleScoreTrace.push(choices.map(choice => ({
        action: choice.response.type === OcgResponseType.SELECT_IDLECMD ? choice.response.action : -1,
        index: choice.response.type === OcgResponseType.SELECT_IDLECMD ? choice.response.index : null,
        score: choice.score,
      })));
    }
  };

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId],
      opponentMonsters: attackerIds,
      // Taunt is activated during the CPU's own Battle Phase. A Set Quick-Play Spell cannot be
      // activated from the field in the same turn it was Set; keep MST in hand so this tests the legal
      // same-turn hand activation and the actual chain/source-departure behavior.
      opponentHand: [mstId],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261211', '337', '347', '349'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();

        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1) {
          const state = duel as unknown as { phase: string; turn: number };
          const selectedCard = response?.type === OcgResponseType.SELECT_IDLECMD
            && response.action === SelectIdleCMDAction.SELECT_SPELL_SET
            && response.index !== null
            ? namesByCode.get(message.spell_sets[response.index]?.code ?? -1) ?? null
            : response?.type === OcgResponseType.SELECT_IDLECMD
              && response.action === SelectIdleCMDAction.SELECT_ACTIVATE
              && response.index !== null
              ? namesByCode.get(message.activates[response.index]?.code ?? -1) ?? null
              : null;
          const internals = duel as unknown as {
            definition: (code: number) => { name: string; kind: string; stype?: string; text: string };
            atk: (card: unknown) => number;
          };
          const cpuMonsters = duel.players[1].m.filter((card): card is NonNullable<typeof card> => card !== null);
          const attackers = cpuMonsters.map(card => ({
            name: card.def.name,
            faceUp: card.faceUp,
            pos: card.pos,
            atk: internals.atk(card),
            attacks: card.attacks,
            noAttackTurn: card.noAttackTurn,
          }));
          const spellSetDetails = message.spell_sets.map(loc => internals.definition(loc.code))
            .map(card => ({ name: card.name, kind: card.kind, stype: card.stype, text: card.text }));
          const m1HoldEligible = state.phase === 'M1' && cpuMonsters.some(card =>
            card.faceUp && card.pos === 'atk' && internals.atk(card) > 0
            && card.attacks === 0 && card.noAttackTurn !== state.turn);
          cpuIdleDecisionTrace.push({
            phase: state.phase,
            turn: state.turn,
            spellSets: message.spell_sets.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
            spellSetDetails,
            attackers,
            selectedAction: response?.type === OcgResponseType.SELECT_IDLECMD ? response.action : null,
            selectedIndex: response?.type === OcgResponseType.SELECT_IDLECMD ? response.index : null,
            selectedCard,
            m1HoldEligible,
          });
        }

        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 1) {
          const internals = duel as unknown as {
            phase: string; tp: number; chain: Map<number, { def: { name: string } }>;
            players: readonly [{ s: readonly ({ def: { name: string } } | null)[] }, { s: readonly ({ def: { name: string } } | null)[] }];
          };
          const lastChainCard = [...internals.chain.values()].at(-1)?.def.name ?? null;
          chainPrompts.push({
            player: message.player,
            candidates: message.selects.map(loc => namesByCode.get(loc.code) ?? ('code:' + loc.code)),
            locations: message.selects.map(loc => ({
              controller: loc.controller, location: loc.location, sequence: loc.sequence,
            })),
            tauntActivated,
            phase: internals.phase,
            tp: internals.tp,
            forced: message.forced,
            hintTiming: message.hint_timing,
            hintTimingOther: message.hint_timing_other,
            mstStillSet: internals.players[1].s.some(card => card?.def.name === 'Mystical Space Typhoon'),
            tauntStillSet: internals.players[0].s.some(card => card?.def.name === 'Taunt'),
            lastChainCard,
          });
          const mstIndex = message.selects.findIndex(loc => loc.code === mstCode);
          if (mstIndex >= 0 && !mstChained) {
            // The turn player may receive an earlier optional chain window before the opponent can activate
            // Taunt. Pass that window deliberately so the trace proves MST is chained to Taunt itself.
            if (!tauntActivated) {
              earlyMstWindowsPassed++;
              return { type: OcgResponseType.SELECT_CHAIN, index: null };
            }
            mstChained = true;
            return { type: OcgResponseType.SELECT_CHAIN, index: mstIndex };
          }
        }

        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
          && mstChained && !mstTargetSelected) {
          const sourceIndex = message.selects.findIndex(loc => loc.code === tauntCode);
          if (sourceIndex >= 0) {
            const loc = message.selects[sourceIndex]!;
            mstTargetPrompt.push({
              candidates: message.selects.map(item => namesByCode.get(item.code) ?? ('code:' + item.code)),
              selected: 'Taunt',
              controller: loc.controller,
              location: loc.location,
              sequence: loc.sequence,
            });
            assert.equal(loc.controller, 0, 'MST must target the human-controlled Taunt source');
            assert.equal(loc.sequence, sourceSlot,
              'the Core target sequence must identify the same physical Taunt source slot captured before activation');
            mstTargetSelected = true;
            return { type: OcgResponseType.SELECT_CARD, indicies: [sourceIndex] };
          }
        }

        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const selected = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            && response.index !== null
            ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? null
            : null;
          battlePrompts.push({
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? ('code:' + loc.code)),
            selected,
          });
        }

        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          const sourceInGraveyard = sourceUid !== undefined
            && duel.players[0].gy.some(card => card.uid === sourceUid);
          targetPromptTrace.push({
            candidates: message.selects.map(loc => namesByCode.get(loc.code) ?? ('code:' + loc.code)),
            locations: message.selects.map(loc => ({
              controller: loc.controller, location: loc.location, sequence: loc.sequence,
            })),
            sourceInGraveyard,
          });
        }
        return response;
      },
    });

    assert.ok(tauntActivated && sourceUid !== undefined,
      'the human must activate the original Taunt and its source UID must be captured');
    assert.ok(cpuIdleDecisionTrace.some(item => item.m1HoldEligible),
      'the fixture must expose a Main Phase 1 decision with an unused attacker; ' + JSON.stringify(cpuIdleDecisionTrace));
    assert.ok(!cpuIdleDecisionTrace.some(item => item.m1HoldEligible && item.selectedCard === 'Mystical Space Typhoon'),
      'the CPU must preserve a reactive Quick-Play Spell while it still has unused attackers; ' + JSON.stringify({ cpuIdleDecisionTrace, cpuIdleScoreTrace }));
    assert.ok(mstChained && mstTargetSelected,
      'the CPU must chain the original Mystical Space Typhoon and target the exact Taunt source; trace='
        + JSON.stringify({ earlyMstWindowsPassed, tauntActivated, chainPrompts, mstTargetPrompt, cpuIdleDecisionTrace }));
    assert.ok(sourceMoves.some(move => move.uid === sourceUid && move.to === 'gy'),
      'the exact Taunt source UID must move from its set Spell/Trap zone to the Graveyard before Taunt resolves; moves='
        + JSON.stringify(sourceMoves));
    assert.ok(!duel.players[0].s.some(card => card?.uid === sourceUid)
      && duel.players[0].gy.some(card => card.uid === sourceUid),
    'the same physical Taunt source must remain in the Graveyard after the chain resolves');
    assert.deepEqual(chainTrace.filter(item => item.kind === 'activate').map(item => item.card),
      ['Taunt', 'Mystical Space Typhoon'],
    'the Core activation events must show Taunt as Chain Link 1 and Mystical Space Typhoon as Chain Link 2');
    assert.deepEqual(chainTrace.filter(item => item.kind === 'resolve').map(item => item.card),
      ['Mystical Space Typhoon', 'Taunt'],
    'the Core resolution events must resolve Chain Link 2 before Chain Link 1');
    const sourceMoveIndex = timeline.findIndex(item => item.kind === 'source-move' && item.uid === sourceUid);
    const mstResolveIndex = timeline.findIndex(item => item.kind === 'resolve' && item.card === 'Mystical Space Typhoon');
    const tauntPromptIndex = timeline.findIndex(item => item.kind === 'taunt-target-prompt');
    const tauntResolveIndex = timeline.findIndex(item => item.kind === 'resolve' && item.card === 'Taunt');
    assert.ok(tauntPromptIndex >= 0 && sourceMoveIndex > tauntPromptIndex
      && mstResolveIndex > sourceMoveIndex && tauntResolveIndex > mstResolveIndex,
    'Taunt must select its target on activation, then MST must destroy its source, then the two chain links must resolve in reverse order; timeline='
      + JSON.stringify(timeline));
    assert.ok(tauntTargetSelected && targetUid !== undefined && targetSlot !== undefined,
      'capture the physical target UID and field slot selected while Taunt resolves');
    assert.ok(duel.players[0].m.some(card => card?.uid === targetUid && card.slot === targetSlot),
      'the same physical Marshmallon target must remain in its original field slot after the attacks');
    assert.ok(battlePrompts.length > 0 && battlePrompts[0]!.attackers.includes('Battle Ox')
      && battlePrompts[0]!.attackers.includes('Dark Elf'),
    'Core must request BattleCmd with both CPU attackers after Taunt resolves');
    assert.equal(targetPromptTrace.length, 2,
      'both CPU attacks must receive real hint-549 prompts after Taunt source removal; trace='
        + JSON.stringify(targetPromptTrace));
    assert.ok(targetPromptTrace.every(prompt => prompt.sourceInGraveyard
      && prompt.candidates.length === 1 && prompt.candidates[0] === 'Marshmallon'
      && prompt.locations[0]!.controller === 0
      && prompt.locations[0]!.sequence === targetSlot!),
    'the Core candidate list must retain the exact Marshmallon field identity and exclude the Blue-Eyes decoy after source removal');
    assert.deepEqual(attacks.sort(), [
      'Battle Ox -> Marshmallon',
      'Dark Elf -> Marshmallon',
    ].sort(), 'both CPU attacks must resolve against the target selected by Taunt after its source is destroyed');
    assert.deepEqual(rejected, [],
      'Core must accept the original two-link chain, source departure, target registration and both attacks without RETRY');
  } finally {
    duel.stop();
  }
});




test('Taunt does not offer another monster after its selected target leaves before the next BattleCmd', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const tauntCode = codeFor(tauntId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'the fixture must exercise the original field-ID-based Taunt effect');

  const targetId = id('Feral Imp');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerId = id('Battle Ox');
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = ['Taunt', 'Feral Imp', 'Blue-Eyes White Dragon', 'Battle Ox'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attacks: string[] = [];
  const battlePrompts: { to_m2: boolean; to_ep: boolean; attackers: string[] }[] = [];
  const targetOptions: string[][] = [];
  const targetResponses: { type: number; indicies?: number[] | null }[] = [];
  const rejected: string[] = [];
  let tauntActivated = false;
  let selectedTarget = '';

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 1) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Taunt');
      if (taunt) {
        tauntActivated = true;
        return taunt;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Feral Imp');
      assert.ok(target, 'Taunt must offer the face-up Feral Imp as its target');
      selectedTarget = target.def.name;
      return [target];
    }
    throw new Error('Unexpected human prompt in Taunt target-leaves fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId],
      opponentMonsters: [attackerId, attackerId],
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261208', '929', '937', '941'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          targetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`));
          targetResponses.push(response as { type: number; indicies?: number[] | null });
        }
        return response;
      },
    });

    assert.ok(tauntActivated, 'the real Taunt trap must activate during the CPU player\'s Main Phase 1');
    assert.equal(selectedTarget, 'Feral Imp');
    assert.ok(battlePrompts.length >= 1, 'Core must issue the initial CPU BattleCmd');
    assert.equal(battlePrompts[0]!.attackers.filter(name => name === 'Battle Ox').length, 2,
      'both Battle Ox monsters must initially be eligible while the selected target exists');
    assert.deepEqual(targetOptions, [['Feral Imp']],
      'the first attack must be restricted to the selected Feral Imp, not the Blue-Eyes decoy');
    assert.deepEqual(targetResponses.map(response => response.type), [OcgResponseType.SELECT_CARD],
      'the adapter must answer the actual restricted-target prompt');
    assert.deepEqual(attacks, ['Battle Ox -> Feral Imp'],
      'one Battle Ox must destroy Feral Imp; the remaining attacker must not attack the decoy');
    assert.ok(!duel.players[0].m.some(card => card?.def.name === 'Feral Imp'),
      'Feral Imp must have left the field before the next BattleCmd decision');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'the Blue-Eyes decoy must remain available, proving the remaining attacker was not allowed to retarget it');
    assert.ok(battlePrompts.slice(1).every(prompt => prompt.attackers.length === 0),
      'after the selected target leaves, Core must not offer the remaining attacker against another monster');
    assert.deepEqual(rejected, [], 'Core must accept the restricted attack and subsequent no-target phase response without RETRY');
  } finally {
    duel.stop();
  }
});


test('Taunt target leaving during attack replay does not permit retargeting to another monster', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const compulsoryId = id('Compulsory Evacuation Device');
  const targetId = id('Feral Imp');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerId = id('Battle Ox');
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = ['Taunt', 'Compulsory Evacuation Device', 'Feral Imp', 'Blue-Eyes White Dragon', 'Battle Ox'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attacks: string[] = [];
  const battlePrompts: string[][] = [];
  const targetOptions: string[][] = [];
  const compulsoryTargetOptions: string[][] = [];
  const selectedTargets: string[] = [];
  const rejected: string[] = [];
  let tauntActivated = false;
  let attackChosen = false;
  let compulsoryActivated = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length > 0) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Taunt');
      if (taunt && !tauntActivated) {
        tauntActivated = true;
        return taunt;
      }
      const compulsory = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Compulsory Evacuation Device');
      if (compulsory && attackChosen && !compulsoryActivated) {
        compulsoryActivated = true;
        return compulsory;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Feral Imp');
      assert.ok(target, 'both Taunt and Compulsory Evacuation Device must be able to select Feral Imp');
      selectedTargets.push(target.def.name);
      return [target];
    }
    throw new Error('Unexpected human prompt in Taunt attack-replay fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId, compulsoryId],
      opponentMonsters: [attackerId, attackerId],
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261208', '947', '953', '967'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push(message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`));
          if (response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE) attackChosen = true;
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          targetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`));
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 0 && compulsoryActivated) {
          compulsoryTargetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`));
        }
        return response;
      },
    });

    assert.ok(tauntActivated, 'Taunt must resolve before the CPU attack');
    assert.ok(attackChosen, 'Core must accept a real Battle Ox attack selection before the trap chain');
    assert.ok(compulsoryActivated, 'the human must activate Compulsory Evacuation Device after attack declaration');
    assert.ok(selectedTargets.length >= 2,
      'the human must select Feral Imp once for Taunt and again for the Compulsory target');
    assert.ok(compulsoryTargetOptions.some(options => options.includes('Feral Imp')),
      'the live Compulsory target prompt must include Feral Imp');
    assert.ok(targetOptions.length >= 1 && targetOptions.every(options => options.length === 1
      && options[0] === 'Feral Imp'),
    'the CPU attack target must remain restricted to Feral Imp; replay must not offer Blue-Eyes');
    assert.ok(attacks.length >= 1 && attacks.every(attack => attack.endsWith('-> Feral Imp')),
      'no attack may be redirected to Blue-Eyes after Feral Imp leaves');
    assert.ok(duel.players[0].hand.some(card => card.def.name === 'Feral Imp'),
      'Compulsory Evacuation Device must return Feral Imp to the human hand');
    assert.ok(!duel.players[0].m.some(card => card?.def.name === 'Feral Imp'),
      'Feral Imp must leave the field before attack replay is processed');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'Blue-Eyes must remain as a decoy and must not become a replay target');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Battle Ox'),
      'Battle Ox must remain on the CPU field because the attack cannot be redirected to Blue-Eyes');
    assert.equal(duel.players[0].lp, 8000, 'the replayed attack must not inflict battle damage');
    assert.deepEqual(rejected, [], 'Core must accept the attack, trap chain, target bounce and replay without RETRY');
  } finally {
    duel.stop();
  }
});


test('OCGCore choices show coin calls and card effect descriptions in response order', () => {
  const bundle = readBundle();
  const { rows } = cardCatalog(bundle);
  const describe = (id: bigint) => effectDescription(id, rows, bundle.systemStrings);
  const choose = (options: bigint[]) => decision({ type: OcgMessageType.SELECT_OPTION, player: 0, options }, String, describe);
  const coin = choose([60n, 61n]);
  assert.equal(coin.title, 'Call the coin toss');
  assert.deepEqual(coin.choices.map(choice => choice.label), ['Heads', 'Tails']);
  assert.equal(coin.randomChoice, true,
    'the explicit two-face OCGCore coin prompt must be marked as a fair random guess');

  // Seeded samples must be balanced for every difficulty. This is card-rule randomness, not general AI noise:
  // hard/expert must not deterministically call Heads just because their strategic score has no tie-break noise.
  for (const difficulty of ['easy', 'normal', 'hard', 'expert'] as const) {
    let sample = 0;
    const outcomes = [0, 0];
    for (let i = 0; i < 1000; i++) {
      const value = sample++ / 1000;
      const response = cpuChoice(coin, difficulty, () => value);
      const expectedIndex = value < 0.5 ? 0 : 1;
      assert.deepEqual(response, { type: OcgResponseType.SELECT_OPTION, index: expectedIndex });
      outcomes[expectedIndex]++;
    }
    assert.deepEqual(outcomes, [500, 500], `${difficulty} coin calls should be balanced for the deterministic test stream`);
  }
  const card = [...rows.values()].find(row => row.str1?.trim() && row.str2?.trim() && row.str1 !== row.str2);
  assert.ok(card);
  const id = BigInt(card.id) << 20n;
  const effects = choose([id | 1n, id]);
  assert.deepEqual(effects.choices.map(choice => choice.label), [card.str2!.trim(), card.str1!.trim()]);
  assert.deepEqual(effects.choices.map(choice => choice.response), [
    { type: OcgResponseType.SELECT_OPTION, index: 0 },
    { type: OcgResponseType.SELECT_OPTION, index: 1 },
  ]);
});

test('OCGCore uses classic opening draws and resolves a Lua Spell', async () => {
  const bundle = readBundle();
  const core = await createCore({ sync: true });
  const pot = 55144522;
  const duel = openDuel(core, bundle, [Array(15).fill(pot), Array(15).fill(pot)], [[], []], 4000, [1n, 2n, 3n, 4n]);
  try {
    let opening = duel.advance();
    while (opening.prompt?.type === OcgMessageType.SELECT_CHAIN && !opening.prompt.forced) {
      duel.respond({ type: OcgResponseType.SELECT_CHAIN, index: null });
      opening = duel.advance();
    }
    assert.equal(opening.prompt?.type, OcgMessageType.SELECT_IDLECMD);
    assert.equal(duel.field().players[0].hand_size, 6);
    assert.equal(duel.field().players[1].hand_size, 5);
    const action = decision(opening.prompt!, code => String(code)).choices.find(x =>
      x.response.type === OcgResponseType.SELECT_IDLECMD && x.response.action === SelectIdleCMDAction.SELECT_ACTIVATE);
    assert.ok(action);
    duel.respond(action.response);
    let next = duel.advance();
    const messages = [...next.messages];
    while (next.prompt && (next.prompt.type === OcgMessageType.SELECT_PLACE || next.prompt.type === OcgMessageType.SELECT_CHAIN && !next.prompt.forced)) {
      duel.respond(cpuChoice(decision(next.prompt, String)));
      next = duel.advance();
      messages.push(...next.messages);
    }
    assert.ok(messages.some(m => m.type === OcgMessageType.DRAW && m.drawn.length === 2));
    assert.equal(duel.field().players[0].hand_size, 7);
  } finally { duel.close(); }
});

test('every premade opponent completes an OCGCore CPU duel', async () => {
  const bundle = readBundle();
  const core = await createCore({ sync: true });
  const { codeFor } = cardCatalog(bundle);
  for (const [i, opponent] of OPPONENTS.entries()) {
    const rival = OPPONENTS[(i * 3 + 5) % OPPONENTS.length];
    const main: [number[], number[]] = [opponent.deck.main.map(codeFor), rival.deck.main.map(codeFor)];
    const extra: [number[], number[]] = [opponent.deck.extra.map(codeFor), rival.deck.extra.map(codeFor)];
    const duel = openDuel(core, bundle, main, extra, 8000, [1n, 2n, 3n, 4n]);
    try {
      let finished = false;
      for (let step = 0; step < 5000; step++) {
        const next = duel.advance();
        if (next.ended) { finished = true; break; }
        assert.ok(next.prompt, opponent.name);
        const prompt = next.prompt;
        const announceOptions = [...duel.rows.values()].map(row => ({
          code: Number(row.id), score: Number(row.atk) + Number(row.def) * 0.15,
        })).filter(option => Number.isSafeInteger(option.code) && option.code > 0);
        const choice = decision(prompt, code => duel.rows.get(code)?.name ?? String(code), undefined, announceOptions);
        // The direct core smoke test does not have the board adapter's attack-cost handler.
        if (prompt.type === OcgMessageType.SELECT_UNSELECT_CARD && prompt.can_cancel
            && prompt.min === 1 && prompt.max === 1 && !prompt.unselect_cards.length) {
          const select = choice.choices.find(option => option.response.type === OcgResponseType.SELECT_UNSELECT_CARD && option.response.index === 0);
          if (select) { duel.respond(select.response); continue; }
        }
        duel.respond(cpuChoice(choice));
      }
      assert.ok(finished, opponent.name);
    } finally { duel.close(); }
  }
});

test('the original board adapter receives turns, draws and legal Phaser actions', async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const core = await createCore({ sync: true });
  const yugi = OPPONENTS[0].deck;
  const kaiba = OPPONENTS[1].deck;
  const events: string[] = [];
  let turns = 0;
  const duel = new OcgDuel([yugi, kaiba], ['You', 'Kaiba'], async prompt => {
    if (prompt.t === 'main') {
      turns++;
      const action = prompt.actions.find(a => a.a === 'summon') ?? prompt.actions.find(a => a.a === 'sset');
      if (turns === 1 && action && 'card' in action) return { ...action, slot: 2 };
      if (turns >= 2) return SURRENDER;
      return prompt.actions.find(a => a.a === 'phase');
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => { events.push(event.t); }, 4000, 0, 0);
  await duel.run(core, bundle, undefined, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(turns >= 2);
  assert.ok(events.includes('turn'));
  assert.ok(events.includes('draw'));
  assert.ok(events.includes('end'));
  assert.equal(duel.players[0].lp, 4000);
  assert.equal(duel.players[1].hand.length, 5);
  assert.ok(duel.players[1].hand.every(card => card.def.id === ''));
});

test('CPU resolves Panther Warrior tribute before selecting its attack target', { timeout: 5000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Burst Stream of Destruction')), extra: [] };
  let main2 = false;
  const attacks: string[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'Joey'], async prompt => {
    if (main2) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    if (event.t === 'phase' && event.phase === 'M2') main2 = true;
    if (event.t === 'attack') attacks.push(event.attacker.def.name);
  }, 8000, 0, 0);
  await duel.run(core, readBundle(), {
    hand: [], monsters: [id('Vorse Raider'), id('Saggi the Dark Clown')], opponentMonsters: [id('Panther Warrior'), id('Goblin Attack Force')], traps: [], extra: [],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(main2);
  assert.equal(attacks.filter(name => name === 'Panther Warrior').length, 1);
  assert.ok(duel.players[1].gy.some(card => card.def.name === 'Goblin Attack Force'));
});

test('CPU Retry cancels and re-prompts Panther Warrior before paying its tribute once', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const names = ['Panther Warrior', 'Goblin Attack Force', 'Vorse Raider', 'Saggi the Dark Clown'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Burst Stream of Destruction')), extra: [] };
  const rejected: string[] = [];
  const battleAttackers: string[] = [];
  const costResponses: { phase: string; can_finish: boolean; can_cancel: boolean; selected: string | null }[] = [];
  const attacks: string[] = [];
  let main2 = false;
  let lastBattleAttacker = '';
  let attackerAtInjectedCost = '';
  let repromptBattleAttacker = '';
  let injected = false;
  let fallbackCancelled = false;
  let tributePaidAfterReprompt = false;

  const duel = new OcgDuel([deck, deck], ['You', 'Joey'], async prompt => {
    if (main2) return SURRENDER;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return null;
    throw new Error('Unexpected human prompt ' + prompt.t);
  }, event => {
    if (event.t === 'phase' && event.phase === 'M2') main2 = true;
    if (event.t === 'attack') attacks.push(event.attacker.def.name);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  await duel.run(core, bundle, {
    hand: [],
    monsters: [id('Vorse Raider'), id('Saggi the Dark Clown')],
    opponentMonsters: [id('Panther Warrior'), id('Goblin Attack Force')],
    traps: [],
    extra: [],
  }, 0, {
    seed: ['20261121', '0', '0', '0'],
    exchange: async (message, _local, answer) => {
      const response = await answer();

      if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
        assert.ok(response && response.type === OcgResponseType.SELECT_BATTLECMD);
        if (response.action === SelectBattleCMDAction.SELECT_BATTLE && response.index !== null) {
          lastBattleAttacker = namesByCode.get(message.attacks[response.index].code) ?? 'unknown';
          battleAttackers.push(lastBattleAttacker);
          if (injected && fallbackCancelled && !repromptBattleAttacker) repromptBattleAttacker = lastBattleAttacker;
        }
      }

      if (message.type === OcgMessageType.SELECT_UNSELECT_CARD && message.player === 1
        && lastBattleAttacker === 'Panther Warrior'
        && message.min === 1 && message.max === 1 && message.select_cards.length > 0
        && message.unselect_cards.length === 0) {
        const selectedName = response?.type === OcgResponseType.SELECT_UNSELECT_CARD
          && typeof response.index === 'number'
          ? namesByCode.get(message.select_cards[response.index]?.code ?? -1) ?? 'unknown'
          : null;
        costResponses.push({
          phase: !injected ? 'specialized-before-injection' : !fallbackCancelled ? 'fallback-after-retry' : 'specialized-after-reprompt',
          can_finish: message.can_finish,
          can_cancel: message.can_cancel,
          selected: selectedName,
        });

        if (!injected) {
          attackerAtInjectedCost = lastBattleAttacker;
          assert.equal(message.can_finish, true, 'Panther cost prompt must allow the pre-cost cancel/finish branch');
          assert.equal(message.can_cancel, true, 'Panther cost prompt must be cancelable before the tribute is paid');
          assert.ok(message.select_cards.some(card => namesByCode.get(card.code) === 'Goblin Attack Force'),
            'Goblin Attack Force must be an available tribute');
          assert.equal(selectedName, 'Goblin Attack Force', 'specialized CPU should initially choose Goblin Attack Force');
          injected = true;
          return { type: OcgResponseType.SELECT_UNSELECT_CARD, index: 999 };
        }

        if (!fallbackCancelled) {
          assert.ok(response && response.type === OcgResponseType.SELECT_UNSELECT_CARD);
          assert.equal(response.index, null, 'Hard fallback should confirm/cancel the current attack-cost attempt');
          fallbackCancelled = true;
          return response;
        }

        assert.ok(response && response.type === OcgResponseType.SELECT_UNSELECT_CARD);
        assert.equal(response.index, 0, 'after Core re-prompts BattleCmd and reselects Panther, the CPU must pay the tribute');
        assert.equal(selectedName, 'Goblin Attack Force');
        tributePaidAfterReprompt = true;
      }

      return response;
    },
  });

  assert.deepEqual(rejected, ['SELECT_UNSELECT_CARD#1']);
  assert.ok(battleAttackers.length >= 2, 'Core must return to BattleCmd after the fallback cancels the current attack attempt');
  assert.equal(attackerAtInjectedCost, 'Panther Warrior',
    `the rejected cost prompt must belong to Panther Warrior; battle choices: ${battleAttackers.join(', ')}`);
  assert.equal(repromptBattleAttacker, 'Panther Warrior',
    `after cancelling the first attempt, Core must ask for Panther again before its accepted attack; battle choices: ${battleAttackers.join(', ')}`);
  assert.ok(battleAttackers.filter(name => name === 'Panther Warrior').length >= 2,
    `Panther must be selected before and after the cancelled attempt; battle choices: ${battleAttackers.join(', ')}`);
  assert.deepEqual(costResponses.map(item => item.phase), [
    'specialized-before-injection',
    'fallback-after-retry',
    'specialized-after-reprompt',
  ]);
  assert.ok(costResponses.every(item => item.can_finish && item.can_cancel),
    'the live Panther cost prompt must expose both finish and cancel before the tribute is paid');
  assert.equal(tributePaidAfterReprompt, true);
  assert.equal(attacks.filter(name => name === 'Panther Warrior').length, 1,
    'Panther must perform exactly one actual attack after the cancelled attempt');
  assert.equal(duel.players[1].gy.filter(card => card.def.name === 'Goblin Attack Force').length, 1,
    'the Goblin tribute must be paid exactly once after the retry and reach the Graveyard');
});

test('Gravity Bind blocks Necroshade while Wildheart can attack', async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name.toLowerCase() === name.toLowerCase())!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Burst Stream of Destruction')), extra: [] };
  let checked = false;
  const duel = new OcgDuel([deck, deck], ['You', 'Jaden'], async prompt => {
    if (prompt.t === 'chain') return prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Gravity Bind') ?? null;
    if (prompt.t === 'main' && prompt.phase === 'M1') {
      return prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Gravity Bind')
        ?? prompt.actions.find(action => action.a === 'phase' && action.to === 'BP')
        ?? prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    }
    if (prompt.t === 'main' && prompt.phase === 'BP') {
      const attackers = prompt.actions.flatMap(action => action.a === 'attack' ? [action.card.def.name] : []);
      assert.ok(attackers.some(name => name.toLowerCase() === "elemental hero wildheart"));
      assert.ok(!attackers.some(name => name.toLowerCase() === "elemental hero necroshade"));
      checked = true;
      return SURRENDER;
    }
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'yesno') return true;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  await duel.run(core, readBundle(), {
    hand: [], monsters: [id('Elemental HERO Necroshade'), id('Elemental HERO Wildheart')], opponentMonsters: [], traps: [id('Gravity Bind')], extra: [],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(checked);
});

test('CPU activates Pot of Greed from hand and sets its Trap', { timeout: 5000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(16).fill(id('Battle Ox')), extra: [] };
  const events: string[] = [];
  const opponent = new OcgDuel([deck, deck], ['You', 'CPU'], async () => SURRENDER, event => {
    if (event.t === 'set' || event.t === 'activate') events.push(`${event.t}:${event.card.def.name}`);
  }, 8000, 0, 0);
  await opponent.run(core, readBundle(), {
    hand: [id('Pot of Greed'), id('Mirror Force')], monsters: [], opponentMonsters: [], traps: [], extra: [],
  }, 1, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(events.includes('activate:Pot of Greed'));
  assert.equal(opponent.players[1].s.filter(Boolean).length, 1, 'the Trap from hand should occupy one Spell/Trap zone');
  assert.equal(opponent.players[1].s.find(Boolean)?.faceUp, false, 'the Trap should remain Set');
  assert.ok(opponent.players[1].gy.some(card => card.def.name === 'Pot of Greed'));
  assert.ok(events.filter(event => event.startsWith('set:')).length >= 1, 'the CPU should set a card after drawing');
  assert.ok(!events.includes('set:Pot of Greed'));
});

test('Card Trooper accepts every declared number', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  for (const declared of ['1', '2', '3']) {
    const core = await createCore({ sync: true });
    const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
    let activated = false;
    let offered: string[] = [];
    const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
      if (prompt.t === 'main') {
        if (activated) return SURRENDER;
        const act = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Card Trooper');
        if (act) { activated = true; return act; }
        return prompt.actions.find(action => action.a === 'summon' && action.card.def.name === 'Card Trooper');
      }
      if (prompt.t === 'chain') return null;
      if (prompt.t === 'option') { offered = prompt.options; return prompt.options.indexOf(declared); }
      if (prompt.t === 'position') return 'atk';
      if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
      throw new Error(`Unexpected prompt ${prompt.t}`);
    }, () => {}, 8000, 0, 0);
    await duel.run(core, readBundle(), {
      hand: [id('Card Trooper')], monsters: [], opponentMonsters: [], traps: [], extra: [],
    }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
    assert.deepEqual([...offered].sort(), ['1', '2', '3']);
    assert.equal(duel.players[0].gy.length, Number(declared));
  }
});

test('CPU does not activate a second copy of a Continuous Trap it already has face-up', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const activations: string[] = [];
  let mains = 0;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (++mains > 1) return SURRENDER;
      return prompt.actions.find(action => action.a === 'summon' && action.card.def.name === 'Command Knight');
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => { if (event.t === 'activate') activations.push(event.card.def.name); }, 8000, 0, 0);
  await duel.run(core, readBundle(), {
    hand: [id('Command Knight')], monsters: [], opponentMonsters: [], traps: [], extra: [],
    opponentTraps: [id('Toon Defense'), id('Toon Defense')],
    opponentFaceUpTraps: [id('Toon Defense')],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(activations.filter(name => name === 'Toon Defense').length <= 1, activations.join(', '));
});

test('Smart chain prompts skip phase openings and the human\'s own chain links', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const windows: { optional: boolean; phase: string; tp: number }[] = [];
  let mains = 0;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async (prompt, d) => {
    if (prompt.t === 'main') {
      if (++mains > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    }
    if (prompt.t === 'chain') { windows.push({ optional: prompt.optionalWindow === true, phase: d.phase, tp: d.tp }); return null; }
    if (prompt.t === 'option') return 0;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  // A set Dust Tornado can be activated in every window of both turns.
  await duel.run(core, readBundle(), {
    hand: [], monsters: [], opponentMonsters: [], traps: [id('Dust Tornado')], extra: [],
    opponentTraps: [id('Mystical Space Typhoon')],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(windows.length > 0);
  const shown = windows.filter(w => !w.optional);
  // Only the opponent's End Phase opening is worth stopping for here.
  assert.ok(shown.length <= 2, JSON.stringify(windows));
  assert.ok(shown.every(w => w.tp === 1), JSON.stringify(windows));
});

test('every card with an effect has a Lua script in the duel bundle', () => {
  const bundle = readBundle();
  const missing = bundle.cards.filter(row => {
    const type = Number(row.type);
    if (type & 0x4000) return false; // Tokens
    if ((type & 0x1) && (type & 0x10) && !(type & 0x20)) return false; // Normal Monsters
    return !bundle.scripts[`c${row.id}.lua`] && !(Number(row.alias) && bundle.scripts[`c${row.alias}.lua`]);
  }).map(row => `${row.name} (${row.id})`);
  assert.deepEqual(missing, []);
});


test('pinned ANNOUNCE_RACE cards and Lua scripts are present in the generated duel bundle', () => {
  const bundle = readBundle();
  for (const [name, code] of [
    ['Tribe-Infecting Virus', 33184167],
    ['The Regulation of Tribe', 296499],
  ] as const) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code), `${name} (${code}) must be in the generated OCGCore catalog`);
    assert.ok(bundle.scripts[`c${code}.lua`], `${name} must have its pinned CardScript in the generated duel bundle`);
  }
});

test('a duel with Red-Eyes Darkness Metal Dragon in the deck starts', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: [...Array(19).fill(id('Blue-Eyes White Dragon')), id('Red-Eyes Darkness Metal Dragon')], extra: [] };
  let mains = 0;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') { mains++; return SURRENDER; }
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  await duel.run(core, readBundle(), undefined, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.equal(mains, 1);
});

test('a rejected answer is asked again instead of ending the duel', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let mains = 0;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') return ++mains > 1 ? SURRENDER : prompt.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  const rejected: { prompt: string; human: boolean; attempt: number }[] = [];
  duel.onRejected = info => rejected.push(info);
  // The first Main Phase answer names a hand card that does not exist: the core rejects it.
  const internals = duel as unknown as { answer: (message: { type: number }) => Promise<unknown> };
  const answer = internals.answer.bind(duel);
  let broken = false;
  internals.answer = async message => {
    if (!broken && message.type === OcgMessageType.SELECT_IDLECMD) {
      broken = true;
      return { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.SELECT_SUMMON, index: 99 };
    }
    return answer(message);
  };
  await duel.run(core, readBundle(), undefined, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.deepEqual(rejected.map(r => [r.prompt, r.human, r.attempt]), [['SELECT_IDLECMD', true, 1]]);
  // the human was asked again and ended the turn, then surrendered on the next Main Phase
  assert.equal(mains, 2);
});

test('OcgDuel permits three consecutive Core rejections and throws on the fourth', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const rejected: { prompt: string; human: boolean; attempt: number }[] = [];
  let injectedResponses = 0;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    if (prompt.t === 'chain') return null;
    throw new Error('Unexpected human prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info);

  await assert.rejects(duel.run(core, readBundle(), undefined, 0, {
    seed: ['20261203', '181', '191', '193'],
    exchange: async (message, _local, answer) => {
      const response = await answer();
      if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 0) {
        injectedResponses++;
        assert.ok(response && response.type === OcgResponseType.SELECT_IDLECMD);
        return {
          type: OcgResponseType.SELECT_IDLECMD,
          action: SelectIdleCMDAction.SELECT_SUMMON,
          index: 99,
        };
      }
      return response;
    },
  }), /OCGCore rejected the selection/);

  assert.equal(injectedResponses, 4,
    'exactly four invalid responses should reach Core; the fifth response must not be sent');
  assert.deepEqual(rejected.map(info => [info.prompt, info.human, info.attempt]), [
    ['SELECT_IDLECMD', true, 1],
    ['SELECT_IDLECMD', true, 2],
    ['SELECT_IDLECMD', true, 3],
    ['SELECT_IDLECMD', true, 4],
  ]);
});

test('OcgDuel resets the consecutive rejection counter after Core accepts a response', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const rejected: { prompt: string; human: boolean; attempt: number }[] = [];
  const attemptsByTurn = new Map<number, number>();
  const acceptedTurns: number[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async (prompt, currentDuel) => {
    if (prompt.t === 'main') {
      if (currentDuel.turn >= 5) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return false;
    if (prompt.t === 'position') return 'atk';
    throw new Error('Unexpected human prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info);

  await duel.run(core, readBundle(), undefined, 0, {
    seed: ['20261203', '197', '199', '211'],
    exchange: async (message, _local, answer) => {
      if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 0) {
        const turn = duel.turn;
        if (turn >= 5) return answer();
        const attempt = (attemptsByTurn.get(turn) ?? 0) + 1;
        attemptsByTurn.set(turn, attempt);
        if (attempt <= 2) {
          await answer();
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.SELECT_SUMMON,
            index: 99,
          };
        }
        if (attempt === 3) acceptedTurns.push(turn);
      }
      return answer();
    },
  });

  assert.equal(acceptedTurns.length, 2,
    'two separate human turns must each accept a response after two consecutive Core rejections; turns='
      + JSON.stringify(acceptedTurns));
  assert.equal(new Set(acceptedTurns).size, 2, 'the accepted responses must occur on two different turns');
  assert.deepEqual(rejected.map(info => [info.prompt, info.human, info.attempt]), [
    ['SELECT_IDLECMD', true, 1],
    ['SELECT_IDLECMD', true, 2],
    ['SELECT_IDLECMD', true, 1],
    ['SELECT_IDLECMD', true, 2],
  ]);
  assert.deepEqual(acceptedTurns.map(turn => attemptsByTurn.get(turn)), [3, 3],
    'each turn must progress on its third response after the consecutive rejection count is reset');
});

test('Destiny Mirage checking cards milled from the Deck does not stop the duel', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name.toLowerCase() === name.toLowerCase())!.id;
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Pot of Greed')), extra: [] };
  const log: string[] = [];
  let activated = false;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (activated) return SURRENDER;
      const act = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Destruction of Destiny');
      if (!act) throw new Error(prompt.actions.map(a => a.a + ('card' in a ? ' ' + a.card.def.name : '')).join(', '));
      activated = true;
      return act;
    }
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => { if (event.t === 'log') log.push(event.text); }, 8000, 0, 0);
  // The opponent's set Destiny Mirage checks the previous identity of the 3 cards this mills (passcode 0).
  await duel.run(core, readBundle(), {
    hand: [], monsters: [], opponentMonsters: [], traps: [id('Destruction of Destiny')], extra: [],
    opponentTraps: [id('Destiny Mirage')],
  }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });
  assert.ok(activated);
  assert.ok(log.some(line => line.includes('Pot of Greed')), log.join('\n'));
});

test('Big Eye reaches the live SORT_CARD prompt and its byte-safe response is accepted by OCGCore', { timeout: 10000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const bigEyeId = id('Big Eye');
  const bundle = readBundle();
  const bigEyeCode = cardCatalog(bundle).codeFor(bigEyeId);
  assert.equal(bigEyeCode, 16768387, 'Big Eye must resolve to its original passcode');
  assert.match(bundle.scripts['c' + bigEyeCode + '.lua'] ?? '', /Duel\.SortDecktop\(tp,tp,ct\)/,
    'the pinned original Big Eye Flip script must call Duel.SortDecktop');

  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(bigEyeId), extra: [] };
  const rejected: string[] = [];
  const played: string[] = [];
  const trace: any[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const book = prompt.actions.find(action => action.a === 'act' && !played.includes(action.card.def.name)
        && (action.card.def.name === (played.length ? 'Book of Taiyou' : 'Book of Moon')));
      if (book && book.a === 'act') { played.push(book.card.def.name); return book; }
      return SURRENDER;
    }
    if (prompt.t === 'select') return prompt.cards.filter(card => card.def.name === 'Big Eye').slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    return SURRENDER;
  }, () => {}, 8000, 0, 0);
  // Capture the exact parsed Core prompt and the high-level response before the wrapper serializes it.
  (duel as any).trace = (record: any) => { trace.push(record); };
  duel.onRejected = info => { if (info.prompt.startsWith('SORT')) rejected.push(info.prompt); };
  try {
    await duel.run(core, bundle, {
      hand: [id('Book of Moon'), id('Book of Taiyou')], monsters: [], opponentMonsters: [bigEyeId], traps: [], extra: [],
    }, 0, { seed: ['20261121', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });

    assert.deepEqual(played, ['Book of Moon', 'Book of Taiyou']);
    const sortPrompts = trace.filter(record => record.event === 'prompt'
      && record.prompt?.type === OcgMessageType.SORT_CARD);
    assert.equal(sortPrompts.length, 1, 'Big Eye must cause exactly one live SORT_CARD prompt');
    const sortPrompt = sortPrompts[0].prompt;
    assert.equal(sortPrompt.player, 1, 'the Flip Effect controller must choose the order');
    assert.equal(sortPrompt.cards.length, 5, 'Big Eye must offer the five cards at the top of its controller deck');
    assert.ok(sortPrompt.cards.every((card: any) => card.code === bigEyeCode
      && card.controller === 1 && card.location === OcgLocation.DECK),
    'the original script must offer the expected five Big Eye deck records');

    const sortResponses = trace.filter(record => record.event === 'response'
      && record.prompt?.type === OcgMessageType.SORT_CARD);
    assert.equal(sortResponses.length, 1, 'the live SORT_CARD prompt must receive exactly one response');
    const response = sortResponses[0].response;
    assert.equal(response.type, OcgResponseType.SELECT_PLACE,
      'the byte-safe workaround must serialize SORT_CARD order bytes through the SELECT_PLACE response writer');
    assert.equal(response.places.length, 2,
      'five order bytes must be grouped into two three-byte SELECT_PLACE tuples');
    const encodedOrder = response.places.flatMap((place: any) => [place.player, place.location, place.sequence]);
    assert.deepEqual(encodedOrder, [0, 1, 2, 3, 4, 0],
      'the first five wire bytes must encode the complete legal order; only the final padding byte is ignored by Core');
    assert.deepEqual(rejected, [], 'OCGCore must accept the original Big Eye SORT_CARD response without RETRY');
  } finally { duel.stop(); }
});


test('CPU obeys D.D. Designator ANNOUNCE_CARD non-Extra filter through OCGCore', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const aquaSnakeId = id('Aqua Snake');
  const masterOfOzId = id('Master of Oz');
  const designatorId = id('D.D. Designator');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const designatorCode = codeFor(designatorId);
  const aquaSnakeCode = codeFor(aquaSnakeId);
  const masterOfOzCode = codeFor(masterOfOzId);
  assert.ok(bundle.scripts['c' + designatorCode + '.lua'],
    'the exact pinned D.D. Designator script must be loaded');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(aquaSnakeId), extra: [masterOfOzId] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  const rejected: string[] = [];
  let announcePrompts = 0;
  let announceOpcodes: readonly bigint[] = [];
  let announcedCode: number | undefined;
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') return SURRENDER;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, bundle, {
      hand: [id('Blue-Eyes White Dragon')],
      opponentHand: [aquaSnakeId],
      monsters: [], opponentMonsters: [], traps: [designatorId], extra: [],
    }, 1, {
      seed: ['20261208', '109', '113', '127'],
      exchange: async (message, _local, answer) => {
        const response = await answer();
        if (message.type === OcgMessageType.ANNOUNCE_CARD) {
          announcePrompts++;
          announceOpcodes = message.opcodes;
          if (response.type === OcgResponseType.ANNOUNCE_CARD) announcedCode = response.card;
        }
        return response;
      },
    });
    assert.equal(announcePrompts, 1, 'the real Lua effect must request a card announcement');
    assert.ok(announceOpcodes.length >= 3, 'Core must send the ANNOUNCE_CARD opcode program');
    assert.equal(announcedCode, aquaSnakeCode,
      'CPU must choose the known non-Extra card, not the higher-scoring Extra Deck card');
    assert.notEqual(announcedCode, masterOfOzCode);
    assert.deepEqual(rejected, [], 'Core must accept the filtered announcement without RETRY');
  } finally { duel.stop(); }
});

test('human D.D. Designator ANNOUNCE_CARD menu only offers Core-legal cards', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const aquaSnakeId = id('Aqua Snake');
  const masterOfOzId = id('Master of Oz');
  const designatorId = id('D.D. Designator');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const aquaSnakeCode = codeFor(aquaSnakeId);
  const masterOfOzCode = codeFor(masterOfOzId);
  assert.ok(bundle.scripts['c' + codeFor(designatorId) + '.lua'],
    'the exact pinned D.D. Designator script must be loaded');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(aquaSnakeId), extra: [masterOfOzId] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  const rejected: string[] = [];
  let activated = false;
  let announceCards: { name: string; code: number }[] | undefined;
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'D.D. Designator');
        if (action) {
          activated = true;
          return action;
        }
      }
      return SURRENDER;
    }
    if (prompt.t === 'announce') {
      announceCards = prompt.cards;
      return aquaSnakeCode;
    }
    if (prompt.t === 'select' && prompt.min === 0 && prompt.max === 0 && prompt.reveal) return [];
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, bundle, {
      hand: [aquaSnakeId],
      opponentHand: [id('Blue-Eyes White Dragon')],
      monsters: [], opponentMonsters: [], traps: [designatorId], extra: [],
    }, 0, {
      seed: ['20261208', '131', '137', '139'],
      exchange: async (_message, _local, answer) => answer(),
    });
    assert.equal(activated, true, 'the human must activate the real D.D. Designator script');
    assert.ok(announceCards, 'the real Lua effect must request a human card announcement');
    assert.ok(announceCards.some(card => card.code === aquaSnakeCode),
      'the legal Main Deck card must remain selectable');
    assert.ok(!announceCards.some(card => card.code === masterOfOzCode),
      'the higher-ATK Extra Deck card must not be offered by the human announcement menu');
    assert.deepEqual(rejected, [], 'the selected legal declaration must be accepted without RETRY');
  } finally { duel.stop(); }
});

test('CPU answers a real Prohibition ANNOUNCE_CARD prompt through OCGCore and Lua', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  // Prohibition is a Continuous Spell: the CPU must activate it in its own Main Phase, not chain it to a summon.
  // The CPU knows the opponent's deck composition, but the decision must not depend on the hidden draw order.
  const humanDeck = { main: Array(20).fill(id('Battle Ox')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') return SURRENDER;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, readBundle(), {
      hand: [], monsters: [], opponentMonsters: [], traps: [id('Prohibition')], extra: [],
    }, 1, { seed: ['20261123', '1', '2', '3'], exchange: async (_message, _local, answer) => answer() });
    assert.deepEqual(rejected, [], 'the core must accept the CPU announcement without a rejected answer');
    assert.ok(duel.players[1].s.some(card => card?.def.name === 'Prohibition' && card.faceUp),
      'the CPU must activate Prohibition and complete its card-name announcement');
  } finally { duel.stop(); }
});


test('a chain link disabled during resolution is distinct from an activation negation', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let activated = false;
  const activations: string[] = [];
  const resolutions: { card: string; link: number; negated: boolean; disabled?: boolean }[] = [];
  const activationLinks: { card: string; link: number }[] = [];
  const chainWire: { type: string; chain_size: number | null }[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Card Trooper');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    if (event.t === 'activate') {
      activations.push(event.card.def.name);
      activationLinks.push({ card: event.card.def.name, link: event.link });
    }
    if (event.t === 'resolve') resolutions.push({
      card: event.card.def.name, link: event.link, negated: event.negated, disabled: event.disabled,
    });
  }, 8000, 0, 0);
  // Capture raw OCGCore lifecycle messages to verify link numbering and reverse resolution order.
  const internals = duel as unknown as {
    update: (message: { type: number; chain_size?: number }) => Promise<void>;
  };
  const update = internals.update.bind(duel);
  internals.update = async message => {
    const type = OcgMessageType[message.type] ?? String(message.type);
    if (['CHAINING', 'CHAINED', 'CHAIN_SOLVING', 'CHAIN_SOLVED', 'CHAIN_END', 'CHAIN_NEGATED', 'CHAIN_DISABLED'].includes(type)) {
      chainWire.push({ type, chain_size: typeof message.chain_size === 'number' ? message.chain_size : null });
    }
    return update(message);
  };
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, readBundle(), {
      hand: [], monsters: [id('Card Trooper')], opponentMonsters: [],
      traps: [], opponentTraps: [id('Skill Drain')], extra: [],
    }, 0, { seed: ['20261123', '17', '23', '31'], exchange: async (_message, _local, answer) => answer() });
    assert.ok(activated, 'the human must activate Card Trooper');
    assert.ok(activations.includes('Skill Drain'), 'the CPU must chain Skill Drain to the monster effect');
    assert.deepEqual(activationLinks, [
      { card: 'Card Trooper', link: 1 }, { card: 'Skill Drain', link: 2 },
    ], 'the two activations must receive consecutive Chain Link numbers');
    assert.deepEqual(resolutions.map(link => [link.card, link.link]), [
      ['Skill Drain', 2], ['Card Trooper', 1],
    ], 'Chain Links must resolve in reverse activation order');
    const trooper = resolutions.find(link => link.card === 'Card Trooper');
    assert.ok(trooper, 'the Card Trooper chain link must reach its resolution marker');
    assert.equal(trooper.negated, false, 'Skill Drain does not negate the activation');
    assert.equal(trooper.disabled, true, 'the core reports the already-activated monster effect as disabled');
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAINING').map(event => event.chain_size), [1, 2]);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_SOLVING').map(event => event.chain_size), [2, 1]);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_SOLVED').map(event => event.chain_size), [2, 1]);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_DISABLED').map(event => event.chain_size), [1]);
    assert.equal(chainWire.filter(event => event.type === 'CHAIN_NEGATED').length, 0,
      'Skill Drain disables the resolving effect; it does not negate either activation');
    assert.equal(chainWire.filter(event => event.type === 'CHAIN_END').length, 1,
      'the two-link chain must emit one chain-session end after resolution');
    assert.deepEqual(rejected, [], 'OCGCore must accept every human and CPU response');
  } finally { duel.stop(); }
});


test('CPU chains Book of Moon to neutralize a high-ATK monster during an opponent effect chain', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Pot of Greed')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let activated = false;
  const rejected: string[] = [];
  const observed: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Card Trooper');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return Math.min(2, prompt.options.length - 1);
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    if (event.t === 'activate') observed.push(`activate:${event.player}:${event.card.def.name}`);
    if (event.t === 'chainTargets') observed.push(`targets:${event.cards.map(card => card.def.name).join(',')}`);
    if (event.t === 'resolve') observed.push(`resolve:${event.card.def.name}:${event.negated}:${event.disabled === true}`);
    if (event.t === 'log') observed.push(`log:${event.text}`);
  }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, readBundle(), {
      hand: [], monsters: [id('Card Trooper'), id('Blue-Eyes White Dragon')], opponentMonsters: [],
      traps: [], opponentTraps: [id('Book of Moon')], extra: [],
    }, 0, { seed: ['20261123', '37', '41', '43'], exchange: async (_message, _local, answer) => answer() });
    assert.ok(activated, 'the human must activate Card Trooper to open a monster-effect chain window');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Book of Moon chain and target responses');
    const blueEyes = duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon');
    assert.ok(blueEyes, 'the threatened Blue-Eyes must remain projected on the field');
    assert.equal(blueEyes.faceUp, false, `Book of Moon must turn the opponent threat face-down; observed=${JSON.stringify(observed)}; board=${JSON.stringify(duel.players[0].m.filter(Boolean).map(card => ({name:card!.def.name,faceUp:card!.faceUp,pos:card!.pos}))) }`);
    assert.equal(blueEyes.pos, 'def', 'Book of Moon must set the target in Defense Position');
    assert.ok(!duel.players[1].s.some(card => card?.def.name === 'Book of Moon'),
      'the Quick-Play Spell must leave the Spell/Trap Zone after resolving');
  } finally { duel.stop(); }
});


test('CPU negates a Spell activation with Solemn Judgment, distinct from disabling its effect', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, `the test card ${name} must exist in the runtime catalog`);
    return card.id;
  };
  const core = await createCore({ sync: true });
  const potOfGreed = id('Pot of Greed');
  const solemn = id('Solemn Judgment');
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const cpuDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let activated = false;
  const activationLinks: { card: string; link: number }[] = [];
  const resolutions: { card: string; link: number; negated: boolean; disabled?: boolean }[] = [];
  const chainWire: { type: string; chain_size: number | null }[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'position') return 'atk';
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, event => {
    if (event.t === 'activate') activationLinks.push({ card: event.card.def.name, link: event.link });
    if (event.t === 'resolve') resolutions.push({
      card: event.card.def.name, link: event.link, negated: event.negated, disabled: event.disabled,
    });
  }, 8000, 0, 0);
  const internal = duel as unknown as {
    update: (message: { type: number; chain_size?: number }) => Promise<void>;
  };
  const update = internal.update.bind(duel);
  internal.update = async message => {
    const type = OcgMessageType[message.type] ?? String(message.type);
    if (['CHAINING', 'CHAINED', 'CHAIN_SOLVING', 'CHAIN_SOLVED', 'CHAIN_END', 'CHAIN_NEGATED', 'CHAIN_DISABLED'].includes(type)) {
      chainWire.push({ type, chain_size: typeof message.chain_size === 'number' ? message.chain_size : null });
    }
    return update(message);
  };
  duel.onRejected = info => rejected.push(`${info.prompt}#${info.attempt}`);
  try {
    await duel.run(core, readBundle(), {
      hand: [potOfGreed], monsters: [], opponentMonsters: [],
      traps: [], opponentTraps: [solemn], extra: [],
    }, 0, { seed: ['20261123', '53', '59', '61'], exchange: async (_message, _local, answer) => answer() });
    assert.ok(activated, 'the player must activate Pot of Greed');
    assert.deepEqual(activationLinks, [
      { card: 'Pot of Greed', link: 1 }, { card: 'Solemn Judgment', link: 2 },
    ], 'Solemn Judgment must become the second Chain Link');
    assert.deepEqual(resolutions.map(link => [link.card, link.link, link.negated, link.disabled === true]), [
      ['Solemn Judgment', 2, false, false],
      ['Pot of Greed', 1, true, false],
    ], `the counter trap resolves first and the original Spell activation is negated; chainWire=${JSON.stringify(chainWire)}; activations=${JSON.stringify(activationLinks)}; resolutions=${JSON.stringify(resolutions)}`);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_SOLVING').map(event => event.chain_size), [2, 1]);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_SOLVED').map(event => event.chain_size), [2, 1]);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_NEGATED').map(event => event.chain_size), [1]);
    assert.deepEqual(chainWire.filter(event => event.type === 'CHAIN_DISABLED'), [],
      'an activation-negated link must not be reported as a disabled effect');
    assert.equal(chainWire.filter(event => event.type === 'CHAIN_END').length, 1);
    assert.equal(duel.players[1].lp, 4000, 'Solemn Judgment must pay half the CPU starting Life Points');
    assert.deepEqual(rejected, [], 'OCGCore must accept both activations and all cost/response messages');
  } finally { duel.stop(); }
});


test("Zane's CPU confirms four Overdragon materials when a fifth cannot justify Power Bond's cost", { timeout: 25000 }, async () => {
  const scenarios = [
    {
      name: 'the fifth material cannot attack a fifth opposing monster',
      opposingMonsters: 4,
      lifePoints: 8000,
      seed: ['20261124', '79', '83', '89'] as [string, string, string, string],
    },
    {
      name: 'the fifth material would leave exactly the 1000 LP safety floor',
      opposingMonsters: 5,
      lifePoints: 5000,
      seed: ['20261124', '97', '101', '103'] as [string, string, string, string],
    },
  ];

  for (const scenario of scenarios) {
    const result = await runZaneOverdragonMaterialDecision(
      scenario.opposingMonsters, scenario.lifePoints, scenario.seed,
    );
    const finalMaterialPrompt = result.materialChoices.find(({ prompt }) =>
      prompt.can_finish && prompt.select_cards?.length === 1 && prompt.unselect_cards?.length === 4);
    assert.ok(finalMaterialPrompt,
      'Core must expose the fifth legal material after four selections; scenario=' + scenario.name
        + '; prompts=' + JSON.stringify(result.materialChoices));
    assert.equal(finalMaterialPrompt.response?.index, null,
      'CPU must confirm four materials instead of taking the fifth; scenario=' + scenario.name);
    assert.equal(result.materialChoices.filter(({ prompt }) =>
      prompt.can_finish && prompt.select_cards?.length === 1 && prompt.unselect_cards?.length === 4).length, 1,
    'the final material decision must be observed once; scenario=' + scenario.name);
    assert.equal(result.powerBondActivations, 1, 'Zane must activate Power Bond; scenario=' + scenario.name);
    assert.deepEqual(result.fusionMaterials.map(materials => materials.length), [4],
      'Overdragon must resolve with four materials; scenario=' + scenario.name
        + '; materials=' + JSON.stringify(result.fusionMaterials));
    assert.equal(result.fusionSummons, 1, 'Overdragon must be Fusion Summoned; scenario=' + scenario.name);
    assert.deepEqual(result.rejected, [], 'OCGCore must accept every response; scenario=' + scenario.name);
  }
});

test("Zane's CPU takes the fifth Overdragon material when it unlocks an extra attack", { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, `missing card definition: ${name}`);
    return card.id;
  };
  const zane = OPPONENTS.find(opponent => opponent.id === 'zane');
  assert.ok(zane, 'the Zane premade Deck must be present');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const zaneDeck = { main: zane.deck.main, extra: [id('Chimeratech Overdragon')] };
  let powerBondActivations = 0;
  let fusionSummons = 0;
  const fusionMaterials: string[][] = [];
  const traceRecords: string[] = [];
  const rejected: string[] = [];
  const previousTrace = process.env.OCGCORE_TRACE;
  const originalInfo = console.info;
  process.env.OCGCORE_TRACE = '1';
  console.info = (...args: Parameters<typeof console.info>) => {
    const line = args.map(String).join(' ');
    if (line.startsWith('[OCGCore trace] ')) traceRecords.push(line.slice('[OCGCore trace] '.length));
    else originalInfo(...args);
  };
  const duel = new OcgDuel([humanDeck, zaneDeck], ['You', 'Zane'], async (prompt, currentDuel) => {
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'main') {
      if (fusionSummons > 0 || currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && event.card.def.name === 'Power Bond') powerBondActivations++;
    if (event.t === 'fusion' && event.card.def.name === 'Chimeratech Overdragon') {
      fusionMaterials.push(event.materials.map(card => card.def.name));
    }
    if (event.t === 'summon' && event.card.def.name === 'Chimeratech Overdragon') fusionSummons++;
  }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, readBundle(), {
      hand: [],
      monsters: Array(5).fill(id('Blue-Eyes White Dragon')),
      opponentMonsters: [
        id('Cyber Dragon'),
        id('Cyberdark Edge'),
        id('Cyberdark Horn'),
        id('Cyberdark Keel'),
      ],
      opponentHand: [id('Power Bond')],
      traps: [],
      extra: [],
    }, 0, { seed: ['20261124', '67', '71', '73'], exchange: async (_message, _local, answer) => answer() });
    const records = traceRecords.map(line => JSON.parse(line) as {
      event: string;
      prompt?: { type?: number; min?: number; max?: number; can_finish?: boolean;
        select_cards?: { code: number; controller: number; location: number; sequence: number }[];
        unselect_cards?: { code: number; controller: number; location: number; sequence: number }[] };
      response?: { type?: number; index?: number | null };
    });
    const materialChoices = records.flatMap((record, index) => record.event === 'prompt' && record.prompt?.type === OcgMessageType.SELECT_UNSELECT_CARD
      ? [{ prompt: record.prompt, response: records[index + 1]?.response }] : []);
    const lastLegalMaterial = materialChoices.find(({ prompt }) =>
      prompt.can_finish && prompt.select_cards?.length === 1);
    assert.ok(lastLegalMaterial, 'Core should expose the fifth legal Machine material after four are selected');
    assert.equal(lastLegalMaterial.prompt.unselect_cards?.length, 4,
      'the previous four legal materials should remain selected');
    assert.equal(lastLegalMaterial.response?.index, 0,
      'CPU should add the fifth material rather than confirm early while five opposing monsters make the extra attack useful');
    assert.equal(materialChoices.filter(({ prompt }) =>
      prompt.can_finish && prompt.select_cards?.length === 1 && prompt.unselect_cards?.length === 4).length, 1,
    'the fifth-material decision should occur once, at the precise Core prompt where finishing is already legal');

    originalInfo('[Chimeratech Overdragon material trace]', JSON.stringify(materialChoices));
    assert.equal(powerBondActivations, 1, 'Zane should activate Power Bond');
    assert.deepEqual(fusionMaterials.map(materials => [...materials].sort()), [[
      'Cyber Dragon', 'Cyberdark Edge', 'Cyberdark Edge', 'Cyberdark Horn', 'Cyberdark Keel',
    ].sort()], 'all five legal field Machine monsters should be used because the fifth material enables an additional attack against the five-monster opposing field; unused own cards are sent to the GY when Overdragon is Fusion Summoned');
    assert.equal(fusionSummons, 1, 'Chimeratech Overdragon should be Fusion Summoned');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Chimeratech Overdragon'),
      'Chimeratech Overdragon must remain on Zane’s field');
    assert.deepEqual(rejected, [], 'OCGCore must accept every response during Fusion material selection');
  } finally {
    console.info = originalInfo;
    if (previousTrace === undefined) delete process.env.OCGCORE_TRACE;
    else process.env.OCGCORE_TRACE = previousTrace;
    duel.stop();
  }
});

test("Zane's CPU chooses Cyber Twin Dragon for its stronger Power Bond Fusion", { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const zane = OPPONENTS.find(opponent => opponent.id === 'zane');
  assert.ok(zane, 'the Zane premade Deck must be present');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  let powerBondActivations = 0;
  let fusionSummons = 0;
  const fusionCards: string[] = [];
  const fusionMaterials: string[][] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([humanDeck, zane.deck], ['You', 'Zane'], async (prompt, currentDuel) => {
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'main') {
      if (fusionSummons > 0 || currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && event.card.def.name === 'Power Bond') powerBondActivations++;
    if (event.t === 'fusion') {
      fusionCards.push(event.card.def.name);
      fusionMaterials.push(event.materials.map(card => card.def.name));
    }
    if (event.t === 'summon' && event.card.def.name === 'Cyber Twin Dragon') fusionSummons++;
  }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, readBundle(), {
      hand: [],
      monsters: [],
      opponentMonsters: [id('Cyber Dragon')],
      opponentHand: [id('Power Bond'), id('Cyber Dragon')],
      traps: [],
      extra: [],
    }, 0, { seed: ['20261124', '17', '23', '29'], exchange: async (_message, _local, answer) => answer() });
    assert.equal(powerBondActivations, 1, 'Zane should activate Power Bond when both Cyber Dragon materials are available');
    assert.deepEqual(fusionCards, ['Cyber Twin Dragon'],
      'the CPU should prefer the 2800-ATK double attacker over Chimeratech Overdragon in this state');
    assert.deepEqual(fusionMaterials, [['Cyber Dragon', 'Cyber Dragon']],
      'Cyber Twin Dragon should use both Cyber Dragons and preserve Cyberdark Edge');
    assert.equal(fusionSummons, 1, 'the chosen Fusion Monster should be summoned');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Cyber Twin Dragon'),
      'Cyber Twin Dragon must remain on Zane’s field after the summon');
    assert.ok(!duel.players[1].gy.some(card => card.def.name === 'Cyberdark Edge'),
      'Cyberdark Edge must not be consumed as a Fusion Material');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Power Bond'),
      'Power Bond must be sent to the Graveyard after resolving');
    assert.deepEqual(rejected, [], 'OCGCore must accept every CPU response in the fusion sequence');
  } finally {
    duel.stop();
  }
});



test('Power Bond Retry carries the Fusion target accepted by OCGCore into Overdragon material choices', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const names = ['Chimeratech Overdragon', 'Cyber Twin Dragon', 'Cyber Dragon', 'Cyberdark Edge'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const zaneDeck = {
    // Draw only inert Spells so the fixture has exactly three available Machine materials.
    main: Array(20).fill(id('Burst Stream of Destruction')),
    extra: [id('Cyber Twin Dragon'), id('Chimeratech Overdragon')],
  };
  let powerBondActivations = 0;
  let overdragonSummons = 0;
  const fusionMaterials: string[][] = [];
  const rejected: string[] = [];
  const targetChoices: { offered: string[]; response: string | null; stage: string }[] = [];
  const materialChoices: { can_finish: boolean; selected: number; candidates: number; response: number | null }[] = [];
  let injected = false;
  let fallbackTargetAccepted = false;

  const duel = new OcgDuel([humanDeck, zaneDeck], ['You', 'Zane'], async (prompt, currentDuel) => {
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'main') {
      if (overdragonSummons > 0 || currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && event.card.def.name === 'Power Bond') powerBondActivations++;
    if (event.t === 'fusion' && event.card.def.name === 'Chimeratech Overdragon') {
      fusionMaterials.push(event.materials.map(card => card.def.name));
    }
    if (event.t === 'summon' && event.card.def.name === 'Chimeratech Overdragon') overdragonSummons++;
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  await duel.run(core, bundle, {
    hand: [],
    monsters: Array(5).fill(id('Blue-Eyes White Dragon')),
    opponentMonsters: [id('Cyber Dragon')],
    opponentHand: [id('Power Bond'), id('Cyber Dragon'), id('Cyberdark Edge')],
    traps: [],
    extra: [],
  }, 0, {
    seed: ['20261203', '157', '163', '167'],
    exchange: async (message, _local, answer) => {
      const response = await answer();

      if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
        && message.min === 1 && message.max === 1
        && message.selects.length === 2
        && message.selects.every(loc => loc.location === OcgLocation.EXTRA && loc.controller === 1)
        && message.selects.some(loc => namesByCode.get(loc.code) === 'Chimeratech Overdragon')
        && message.selects.some(loc => namesByCode.get(loc.code) === 'Cyber Twin Dragon')) {
        const offered = message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`);
        assert.ok(response && response.type === OcgResponseType.SELECT_CARD);
        assert.equal(response.indicies.length, 1);
        const responseTarget = namesByCode.get(message.selects[response.indicies[0]]!.code) ?? 'unknown';

        if (!injected) {
          targetChoices.push({ offered, response: responseTarget, stage: 'specialized-before-retry' });
          assert.deepEqual(offered, ['Chimeratech Overdragon', 'Cyber Twin Dragon'],
            'the fixture must expose Overdragon first so fallback chooses it by the normal shortest-valid selection');
          assert.equal(responseTarget, 'Cyber Twin Dragon',
            'with three Machine materials, specialized Power Bond scoring should prefer Cyber Twin Dragon');
          injected = true;
          return { type: OcgResponseType.SELECT_CARD, indicies: [999] };
        }

        if (!fallbackTargetAccepted && rejected.includes('SELECT_CARD#1')) {
          targetChoices.push({ offered, response: responseTarget, stage: 'fallback-after-retry' });
          assert.equal(responseTarget, 'Chimeratech Overdragon',
            'the generic fallback should choose the first legal Extra Deck card');
          fallbackTargetAccepted = true;
        }
      }

      if (message.type === OcgMessageType.SELECT_UNSELECT_CARD && message.player === 1 && fallbackTargetAccepted) {
        materialChoices.push({
          can_finish: message.can_finish,
          selected: message.unselect_cards.length,
          candidates: message.select_cards.length,
          response: response?.type === OcgResponseType.SELECT_UNSELECT_CARD ? response.index : null,
        });
      }
      return response;
    },
  });

  const finalThirdMaterialPrompt = materialChoices.find(choice =>
    choice.can_finish && choice.selected === 2 && choice.candidates === 1);
  assert.deepEqual(rejected, ['SELECT_CARD#1']);
  assert.equal(powerBondActivations, 1);
  assert.equal(targetChoices.length, 2, 'both the specialized and fallback Fusion target responses must be captured');
  assert.equal(targetChoices[0].response, 'Cyber Twin Dragon');
  assert.equal(targetChoices[1].response, 'Chimeratech Overdragon');
  assert.ok(finalThirdMaterialPrompt,
    'Core must allow a third Overdragon material after two have been selected; prompts=' + JSON.stringify(materialChoices));
  assert.equal(finalThirdMaterialPrompt.response, 0,
    'the accepted Overdragon target should use its specialized material policy to take the third material against five opposing monsters');
  assert.deepEqual(fusionMaterials.map(materials => materials.length), [3],
    'Overdragon must resolve with all three available Machine materials after fallback selected it');
  assert.equal(overdragonSummons, 1);
  assert.ok(duel.players[1].m.some(card => card?.def.name === 'Chimeratech Overdragon'));
});

test('a rejected Overdragon target-cancel does not consume its remaining attack', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const names = ['Chimeratech Overdragon', 'Cyber Dragon', 'Cyberdark Edge', 'Cyberdark Horn', 'Blue-Eyes White Dragon', 'Marauding Captain', 'Overload Fusion'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  const cpuDeck = {
    main: Array(20).fill(id('Burst Stream of Destruction')),
    extra: [id('Chimeratech Overdragon')],
  };
  const battleCommands: { offered: string[]; chosen: string | null; action: number | null }[] = [];
  const targetPrompts: { offered: string[]; response: number[] | null }[] = [];
  const promptTrace: string[] = [];
  const attacks: string[] = [];
  const rejected: string[] = [];
  let injected = false;
  let fallbackTargetAccepted = false;
  let overdragonSummons = 0;

  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'Zane'], async (prompt, currentDuel) => {
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'main') {
      if (currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'select') return prompt.cards.slice(0, prompt.min);
    throw new Error('Unexpected human prompt ' + prompt.t);
  }, event => {
    if (event.t === 'summon' && event.card.def.name === 'Chimeratech Overdragon') overdragonSummons++;
    if (event.t === 'attack') attacks.push(event.attacker.def.name);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  await duel.run(core, bundle, {
    hand: [],
    monsters: [id('Marauding Captain'), id('Marauding Captain')],
    defenseMonsters: [id('Blue-Eyes White Dragon'), id('Blue-Eyes White Dragon')],
    opponentMonsters: [id('Cyber Dragon'), id('Cyberdark Edge'), id('Cyberdark Horn')],
    opponentHand: [id('Overload Fusion')],
    traps: [],
    extra: [],
  }, 0, {
    seed: ['20261203', '223', '227', '229'],
    exchange: async (message, _local, answer) => {
      if (message.type === OcgMessageType.SELECT_CARD) {
        const offered = message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code));
        promptTrace.push('SELECT_CARD p' + message.player + ' min=' + message.min + ' max=' + message.max
          + ' cancel=' + message.can_cancel + ' offered=' + offered.join(',')
          + ' locations=' + message.selects.map(loc => loc.controller + ':' + loc.location + ':' + loc.sequence).join(','));
      } else if (message.type === OcgMessageType.SELECT_BATTLECMD) {
        promptTrace.push('SELECT_BATTLECMD p' + message.player + ' attackers='
          + message.attacks.map(loc => namesByCode.get(loc.code) ?? String(loc.code)).join(','));
      }
      const response = await answer();

      if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
        const offered = message.attacks.map(loc => namesByCode.get(loc.code) ?? String(loc.code));
        const chosen = response?.type === OcgResponseType.SELECT_BATTLECMD
          && response.action === SelectBattleCMDAction.SELECT_BATTLE
          && response.index !== null
          ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? 'unknown'
          : null;
        battleCommands.push({
          offered,
          chosen,
          action: response?.type === OcgResponseType.SELECT_BATTLECMD ? response.action : null,
        });
      }

      if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
        && message.min === 1 && message.max === 1
        && message.selects.length >= 1
        && message.selects.every(loc => loc.location === OcgLocation.MZONE && loc.controller === 0)) {
        const offered = message.selects.map(loc => namesByCode.get(loc.code) ?? String(loc.code));
        const selected = response?.type === OcgResponseType.SELECT_CARD && response.indicies
          ? [...response.indicies] : null;
        targetPrompts.push({ offered, response: selected });

        if (!injected) {
          assert.ok(response && response.type === OcgResponseType.SELECT_CARD);
          assert.equal(response.indicies, null, 'the specialized battle policy should cancel when every face-up Defense target is stronger');
          injected = true;
          return { type: OcgResponseType.SELECT_CARD, indicies: [999] };
        }

        if (!fallbackTargetAccepted && rejected.includes('SELECT_CARD#1')) {
          assert.deepEqual(selected, [0], 'fallback must choose a legal target after Core rejects the cancel response');
          fallbackTargetAccepted = true;
        }
      }

      return response;
    },
  });

  assert.deepEqual(rejected, ['SELECT_CARD#1'], 'expected one rejected target-cancel; injected=' + injected
    + '; fallback=' + fallbackTargetAccepted + '; prompts=' + JSON.stringify(promptTrace)
    + '; battleCommands=' + JSON.stringify(battleCommands) + '; targets=' + JSON.stringify(targetPrompts));
  assert.equal(injected, true, 'the fixture must reach the real Overdragon attack-target prompt');
  assert.equal(fallbackTargetAccepted, true, 'Core must accept fallback target selection after the rejected cancel');
  assert.equal(overdragonSummons, 1, 'Overdragon must be Fusion Summoned by the real Overload Fusion script');
  assert.deepEqual(targetPrompts[0]?.offered, ['Blue-Eyes White Dragon', 'Blue-Eyes White Dragon'],
    'Marauding Captain copies must block each other as battle targets, leaving only the high-DEF Blue-Eyes defenders legal; prompts=' + JSON.stringify(promptTrace));
  assert.ok(attacks.includes('Chimeratech Overdragon'), 'fallback-selected target must result in a real Overdragon attack');
  assert.ok(battleCommands.length >= 2, 'Core must offer another BattleCmd after Overdragon completes its first attack');
  assert.ok(battleCommands[1].offered.includes('Chimeratech Overdragon'),
    'OCGCore must expose Overdragon for its extra attack from two Fusion Materials');
  assert.equal(battleCommands[1].chosen, 'Chimeratech Overdragon',
    'a rejected cancel must not leave the attacker marked cancelled; battleCommands='
      + JSON.stringify(battleCommands) + '; targets=' + JSON.stringify(targetPrompts));
});

test('Axel CPU preserves Volcanic Shell when its 500 LP cost would reach the safety floor', { timeout: 30000 }, async () => {
  const low = await runAxelVolcanicShellCostDecision(1500, ['20261125', '107', '109', '113']);
  const high = await runAxelVolcanicShellCostDecision(2000, ['20261125', '127', '131', '137']);
  const diagnostic = JSON.stringify({ low, high });

  for (const result of [low, high]) {
    assert.ok(result.darkHoleActivated && result.cpuTurnStarted && result.shellInGraveyard,
      'the human must send Volcanic Shell to the CPU Graveyard before its turn; ' + diagnostic);
    assert.ok(result.shellWasOffered,
      'Core must offer the optional once-per-turn Volcanic Shell effect from the Graveyard; ' + diagnostic);
    assert.deepEqual(result.rejected, [], 'all live Core responses must be accepted; ' + diagnostic);
  }

  assert.equal(low.shellActivations, 0,
    'preserve the once-per-turn 500 LP search when paying would leave exactly 1000 LP; ' + diagnostic);
  assert.equal(low.lifePointsAfter, 1500, 'the low-LP CPU must retain its 1500 LP; ' + diagnostic);
  assert.equal(low.deckCountAfter, low.deckCountBefore,
    'preserving the effect must leave the Deck unchanged after the CPU draw; ' + diagnostic);
  assert.equal(low.shellHandCountAfterSearch, -1,
    'the low-LP CPU must not receive a post-activation Shell summon option; ' + diagnostic);

  assert.equal(high.shellActivations, 1,
    'use the once-per-turn search when paying leaves the CPU safely above 1000 LP; ' + diagnostic);
  assert.equal(high.lifePointsAfter, 1500, 'the high-LP CPU may pay 500 and retain 1500 LP; ' + diagnostic);
  assert.equal(high.shellWasInSummonChoicesBefore, false,
    'the high-LP CPU must not already have a Shell in hand before the search; ' + diagnostic);
  assert.equal(high.shellHandCountAfterSearch, high.shellHandCountBefore + 1,
    'the successful search must add exactly one card to the hidden CPU hand before subsequent use; ' + diagnostic);
  assert.equal(high.deckCountAfterSearch, high.deckCountBefore - 1,
    'the successful search must move one card out of the Deck; ' + diagnostic);
});

test('CPU uses Time Wizard when the opposing field clearly outweighs the coin-flip risk', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const timeWizard = CARDS.find(card => card.name === 'Time Wizard')!;
  const bundle = readBundle();
  const timeWizardCode = cardCatalog(bundle).codeFor(timeWizard.id);
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Mirror Force')), extra: [] };
  let offered = false;
  const activations: string[] = [];
  const turns: number[] = [];
  const prompts: { type: string; player: number; activates?: string[]; cpuField?: string[]; opponentField?: string[] }[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async () => SURRENDER, event => {
    if (event.t === 'turn') turns.push(event.player);
    if (event.t === 'activate') activations.push(event.card.def.name);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  await duel.run(core, bundle, {
    hand: [],
    monsters: [id('Time Wizard'), id('Blue-Eyes White Dragon')],
    opponentMonsters: [
      id('Blue-Eyes White Dragon'), id('Blue-Eyes White Dragon'),
      id('Blue-Eyes White Dragon'), id('Battle Ox'),
    ],
    traps: [], extra: [],
  }, 1, {
    seed: ['20261125', '19', '23', '29'],
    exchange: async (message, _local, answer) => {
      const entry: { type: string; player: number; activates?: string[]; cpuField?: string[]; opponentField?: string[] } = {
        type: OcgMessageType[message.type] ?? String(message.type),
        player: message.player,
        cpuField: duel.players[1].m.filter((card): card is NonNullable<typeof card> => card !== null)
          .map(card => `${card.def.name}:${card.data.atk ?? card.def.atk ?? '?'}:${card.faceUp ? 'up' : 'down'}`),
        opponentField: duel.players[0].m.filter((card): card is NonNullable<typeof card> => card !== null)
          .map(card => `${card.def.name}:${card.data.atk ?? card.def.atk ?? '?'}:${card.faceUp ? 'up' : 'down'}`),
      };
      if (message.type === OcgMessageType.SELECT_IDLECMD) {
        entry.activates = message.activates.map(card => String(card.code));
        if (message.player === 0) offered ||= message.activates.some(card => String(card.code) === String(timeWizardCode));
      }
      prompts.push(entry);
      return answer();
    },
  });
  assert.equal(turns[0], 1, 'the CPU must receive the first turn');
  assert.ok(offered, 'the raw OCGCore prompt must offer Time Wizard against the stronger opposing field');
  const diagnostic = JSON.stringify({ turns, prompts, activations });
  assert.ok(activations.includes('Time Wizard'),
    'the CPU must retain the option to use Time Wizard when expected opposing-field value exceeds the risk; ' + diagnostic);
  assert.deepEqual(activations, ['Time Wizard']);
  duel.stop();
});


test('CPU preserves Time Wizard when a coin flip risks its stronger field for one weak target', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const timeWizard = CARDS.find(card => card.name === 'Time Wizard')!;
  assert.match(timeWizard.text, /once per turn/i, 'the selected card has a once-per-turn effect');
  const bundle = readBundle();
  const timeWizardCode = cardCatalog(bundle).codeFor(timeWizard.id);
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Mirror Force')), extra: [] };
  const activations: string[] = [];
  const turns: number[] = [];
  const promptTrace: { type: string; player: number; activates?: string[]; summons?: string[]; end?: boolean }[] = [];
  let offeredTimeWizard = false;
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async () => SURRENDER, event => {
    if (event.t === 'activate') activations.push(event.card.def.name);
    if (event.t === 'turn') turns.push(event.player);
  }, 8000, 0, 0);
  await duel.run(core, bundle, {
    hand: [], monsters: [id('Time Wizard'), id('Blue-Eyes White Dragon')], opponentMonsters: [id('Battle Ox')], traps: [], extra: [],
  }, 1, {
    seed: ['20261125', '11', '13', '17'],
    exchange: async (message, _local, answer) => {
      const entry: { type: string; player: number; activates?: string[]; summons?: string[]; end?: boolean } = {
        type: OcgMessageType[message.type] ?? String(message.type), player: message.player,
      };
      if (message.type === OcgMessageType.SELECT_IDLECMD) {
        entry.activates = message.activates.map(card => String(card.code));
        entry.summons = message.summons.map(card => String(card.code));
        offeredTimeWizard ||= message.player === 0 && message.activates.some(card => String(card.code) === String(timeWizardCode));
      }
      promptTrace.push(entry);
      return answer();
    },
  });
  const diagnostic = JSON.stringify({
    turns, prompts: promptTrace, cpuField: duel.players[1].m.map(card => card?.def.name ?? null),
    humanField: duel.players[0].m.map(card => card?.def.name ?? null),
    activations,
  });
  assert.equal(turns[0], 1, 'the CPU (Core player 0) must receive the first turn; ' + diagnostic);
  assert.ok(offeredTimeWizard, 'the raw OCGCore SELECT_IDLECMD prompt must offer Time Wizard against the opposing Battle Ox; ' + diagnostic);
  assert.ok(!activations.includes('Time Wizard'),
    'do not risk the CPU\'s stronger field and 1750 LP to destroy only one weaker opposing monster; preserve the once-per-turn effect; ' + diagnostic);
  assert.ok(duel.players[1].m.some(card => card?.def.name === 'Time Wizard'),
    'Time Wizard should remain available for a later turn with a more valuable opposing field');
  assert.deepEqual(activations, [], 'the low-value board state should not consume an effect activation');
});

async function runDoomLordResourceDecision(
  opposingMonsterName: string, seed: [string, string, string, string],
) {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const doomLord = CARDS.find(card => card.name === 'Destiny Hero - Doom Lord')!;
  const opposingMonster = CARDS.find(card => card.name === opposingMonsterName)!;
  assert.match(doomLord.text, /once per turn/i);
  const bundle = readBundle();
  const doomLordCode = cardCatalog(bundle).codeFor(doomLord.id);
  assert.ok(bundle.scripts['c' + doomLordCode + '.lua'], 'the pinned Doom Lord script must be present');
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Mirror Force')), extra: [] };
  const activations: string[] = [];
  const turns: number[] = [];
  const rejected: string[] = [];
  let offered = false;
  const duel = new OcgDuel([deck, deck], ['You', 'Aster'], async () => SURRENDER, event => {
    if (event.t === 'turn') turns.push(event.player);
    if (event.t === 'activate') activations.push(event.card.def.name);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [doomLord.id],
      opponentMonsters: [opposingMonster.id],
      traps: [],
      extra: [],
    }, 1, {
      seed,
      exchange: async (message, _local, answer) => {
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 0) {
          offered ||= message.activates.some(card => String(card.code) === String(doomLordCode));
        }
        return answer();
      },
    });
    return {
      offered,
      activations,
      turns,
      rejected,
      humanField: duel.players[0].m
        .filter((card): card is NonNullable<typeof card> => card !== null)
        .map(card => card.def.name),
      humanGrave: duel.players[0].gy.map(card => card.def.name),
    };
  } finally {
    duel.stop();
  }
}

test("CPU preserves Doom Lord against a weak target, but uses it against a stronger threat", { timeout: 30000 }, async () => {
  const weak = await runDoomLordResourceDecision('Kuriboh', ['20261125', '151', '157', '163']);
  const strong = await runDoomLordResourceDecision('Blue-Eyes White Dragon', ['20261125', '167', '173', '179']);
  const diagnostic = JSON.stringify({ weak, strong });

  for (const result of [weak, strong]) {
    assert.equal(result.turns[0], 1, 'Aster must receive the first turn; ' + diagnostic);
    assert.ok(result.offered, 'Raw OCGCore SELECT_IDLECMD must offer Doom Lord; ' + diagnostic);
    assert.deepEqual(result.rejected, [], 'all live Core responses must be accepted; ' + diagnostic);
  }

  assert.deepEqual(weak.activations, [],
    'Doom Lord should preserve its once-per-turn removal when its 600 ATK can destroy the 300 ATK Kuriboh by battle; ' + diagnostic);
  assert.ok(weak.humanField.includes('Kuriboh'),
    'the weak target should remain on the field because Doom Lord was preserved instead of temporarily banishing it; ' + diagnostic);

  assert.deepEqual(strong.activations, ['Destiny Hero - Doom Lord'],
    'Doom Lord should use its temporary removal against a 3000 ATK threat it cannot defeat by battle; ' + diagnostic);
  assert.ok(!strong.humanField.includes('Blue-Eyes White Dragon'),
    'the stronger threat should leave the field after Doom Lord resolves; ' + diagnostic);
});

async function runMarikLavaGolemDecision(opposingMonsters: string[], seed: [string, string, string, string]) {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const marik = OPPONENTS.find(opponent => opponent.id === 'marik');
  assert.ok(marik, 'the Marik premade Deck must be present');
  const lavaGolem = CARDS.find(card => card.name === 'Lava Golem');
  assert.ok(lavaGolem, 'Lava Golem must be present in the card catalog');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const lavaGolemCode = codeFor(lavaGolem.id);
  const nameForCode = new Map<number, string>();
  for (const card of CARDS) {
    try {
      nameForCode.set(codeFor(card.id), card.name);
    } catch {
      // Some catalog entries are not present in the pinned Project Ignis data.
    }
  }
  const trapHoleId = id('Trap Hole');
  const controlledMarikDeck = {
    ...marik.deck,
    main: [...Array(Math.max(0, marik.deck.main.length - 2)).fill(trapHoleId), lavaGolem.id, lavaGolem.id],
  };
  assert.ok(bundle.scripts['c' + lavaGolemCode + '.lua'], 'the pinned Lava Golem script must be present');
  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  const turns: number[] = [];
  const rejected: string[] = [];
  let offered = false;
  let selected = false;
  const tributeSelections: string[][] = [];
  const exchangeTrace: { messageType: string; player: number; responseType: string; response: unknown }[] = [];
  const duel = new OcgDuel([humanDeck, controlledMarikDeck], ['You', 'Marik'], async () => SURRENDER, event => {
    if (event.t === 'turn') turns.push(event.player);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [lavaGolem.id],
      monsters: [],
      opponentMonsters: opposingMonsters.map(id),
      traps: [],
      extra: [],
    }, 1, {
      seed,
      exchange: async (message, _local, answer) => {
        const response = await answer();
        exchangeTrace.push({
          messageType: OcgMessageType[message.type] ?? String(message.type),
          player: message.player,
          responseType: response ? OcgResponseType[response.type] ?? String(response.type) : 'undefined',
          response,
        });
        if (response && message.type === OcgMessageType.SELECT_UNSELECT_CARD
          && response.type === OcgResponseType.SELECT_UNSELECT_CARD && response.index !== null) {
          const choices = [...message.select_cards, ...message.unselect_cards];
          const selectedCard = choices[response.index];
          const selectedName = selectedCard && (nameForCode.get(selectedCard.code) ?? `code:${selectedCard.code}`);
          if (selectedName === 'Blue-Eyes White Dragon') {
            if (response.index < message.select_cards.length) {
              if (!tributeSelections.length) tributeSelections.push([]);
              tributeSelections[0].push(selectedName);
            } else {
              const selectedAt = tributeSelections[0]?.lastIndexOf(selectedName) ?? -1;
              if (selectedAt >= 0) tributeSelections[0].splice(selectedAt, 1);
            }
          }
        }
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 0) {
          const candidates = message.special_summons.map(card => card.code);
          offered ||= candidates.includes(lavaGolemCode);
          if (response.action === SelectIdleCMDAction.SELECT_SPECIAL_SUMMON) {
            const selectedCard = message.special_summons[response.index ?? -1];
            if (selectedCard?.code === lavaGolemCode) selected = true;
          }
        }
        return response;
      },
    });
    return {
      turns,
      offered,
      selected,
      tributeSelections,
      exchangeTrace,
      rejected,
      humanField: duel.players[0].m
        .filter((card): card is NonNullable<typeof card> => card !== null)
        .map(card => card.def.name),
      cpuGrave: duel.players[1].gy.map(card => card.def.name),
    };
  } finally {
    duel.stop();
  }
}

test("Marik's CPU uses Lava Golem to remove two strong monsters but preserves it against weak monsters", { timeout: 30000 }, async () => {
  const weak = await runMarikLavaGolemDecision(['Kuriboh', 'Kuriboh'], ['20261125', '181', '191', '197']);
  const strong = await runMarikLavaGolemDecision(
    ['Blue-Eyes White Dragon', 'Blue-Eyes White Dragon'], ['20261125', '199', '211', '223'],
  );
  const diagnostic = JSON.stringify({ weak, strong });

  for (const result of [weak, strong]) {
    assert.equal(result.turns[0], 1, 'Marik must receive the first turn; ' + diagnostic);
    assert.ok(result.offered, 'Raw OCGCore SELECT_IDLECMD must offer Lava Golem; ' + diagnostic);
    assert.deepEqual(result.rejected, [], 'all live Core responses must be accepted; ' + diagnostic);
  }

  assert.equal(weak.selected, false,
    'the CPU should not give the opponent a 3000 ATK monster to tribute two weak monsters; ' + diagnostic);
  assert.equal(weak.humanField.filter(name => name === 'Kuriboh').length, 2,
    'weak opposing monsters should remain when Lava Golem is preserved; ' + diagnostic);

  assert.equal(strong.selected, true,
    'the CPU should use Lava Golem to tribute two 3000 ATK threats; ' + diagnostic);
  assert.deepEqual(strong.tributeSelections, [['Blue-Eyes White Dragon', 'Blue-Eyes White Dragon']],
    'the live Core tribute response must select exactly the two offered Blue-Eyes; ' + diagnostic);
  assert.equal(strong.humanField.filter(name => name === 'Blue-Eyes White Dragon').length, 0,
    'both strong threats should leave the field after Lava Golem resolves; ' + diagnostic);
  assert.equal(strong.humanField.filter(name => name === 'Lava Golem').length, 1,
    'Lava Golem should be summoned to the opponent field by its own effect; ' + diagnostic);
});


test('Armor Exe removes one Spell Counter from multiple original card sources through SELECT_COUNTER', { timeout: 25000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'the duel catalog must contain ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const armorExe = id('Armor Exe');
  const marionette = id('Magical Marionette');
  const potOfGreed = id('Pot of Greed');
  const { codeFor } = cardCatalog(bundle);
  const armorCode = codeFor(armorExe);
  const marionetteCode = codeFor(marionette);
  const potCode = codeFor(potOfGreed);
  const armorScript = bundle.scripts['c' + armorCode + '.lua'];
  const marionetteScript = bundle.scripts['c' + marionetteCode + '.lua'];
  const potScript = bundle.scripts['c' + potCode + '.lua'];
  assert.ok(armorScript?.includes('Duel.RemoveCounter') && armorScript.includes('Duel.SelectYesNo'),
    'the pinned original Armor Exe script must use Duel.RemoveCounter after its yes/no choice');
  assert.ok(marionetteScript?.includes('aux.chainreg') && marionetteScript.includes('AddCounter(COUNTER_SPELL,1)'),
    'the pinned original Magical Marionette script must gain Spell Counters from resolved Spell activations');
  assert.ok(potScript?.includes('Duel.Draw'), 'the pinned original Pot of Greed script must resolve as a real Spell');

  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(id('Blue-Eyes White Dragon')), extra: [] as string[] };
  let potActivated = false;
  let armorSummoned = false;
  let counterOptionCalls = 0;
  let selectCounterRequest: {
    player: number;
    count: number;
    cards: { code: number; controller: number; location: number; sequence: number; count: number }[];
  } | undefined;
  let selectCounterResponse: { type: number; counters?: number[] } | undefined;
  let armorExeOnFieldAtCounterPrompt = false;
  const counterOptionTrace: string[][] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async (prompt, currentDuel) => {
    if (prompt.t === 'main') {
      if (!potActivated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) { potActivated = true; return action; }
      }
      if (!armorSummoned) {
        const action = prompt.actions.find(item => item.a === 'summon' && item.card.def.name === 'Armor Exe');
        if (action) { armorSummoned = true; return action; }
      }
      if (selectCounterResponse) return SURRENDER;
      if (currentDuel.turn > 4) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'zones' && prompt.purpose === 'place') return [0];
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'yesno') return !selectCounterResponse;
    if (prompt.t === 'option' && /counter/i.test(prompt.text)) {
      counterOptionCalls++;
      counterOptionTrace.push([...prompt.options]);
      if (counterOptionCalls === 1) {
        assert.ok(prompt.options.length >= 2,
          'Core must expose at least two physical counter slots from the two Spell Counter holders');
        assert.ok(prompt.options.every(option => option.includes('Magical Marionette')),
          'both counter choices must identify the original Magical Marionette cards');
        return 0;
      }
      const confirm = prompt.options.findIndex(option => option.toLowerCase() === 'confirm');
      assert.ok(confirm >= 0, 'the adapter must offer Confirm after one legal counter slot is selected');
      return confirm;
    }
    throw new Error('Unexpected SELECT_COUNTER test prompt: ' + prompt.t + '; ' + JSON.stringify(prompt));
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [potOfGreed, armorExe],
      monsters: [marionette, marionette],
      opponentMonsters: [],
      traps: [],
      extra: [],
    }, 0, {
      seed: ['20261126', '751', '757', '761'],
      exchange: async (message, _local, answer) => {
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_COUNTER) {
          armorExeOnFieldAtCounterPrompt = duel.players[0].m.some(card => card?.def.name === 'Armor Exe');
          selectCounterRequest = {
            player: message.player,
            count: message.count,
            cards: message.cards.map(card => ({
              code: card.code,
              controller: card.controller,
              location: card.location,
              sequence: card.sequence,
              count: card.count,
            })),
          };
          selectCounterResponse = response as { type: number; counters?: number[] };
        }
        return response;
      },
    });

    assert.ok(potActivated, 'the first real Spell must be activated while both Magical Marionettes are face-up');
    assert.ok(armorSummoned, 'Armor Exe must be Normal Summoned after the Spell Counters have been created');
    assert.ok(selectCounterRequest, 'the original Armor Exe effect must make OCGCore emit SELECT_COUNTER');
    assert.equal(selectCounterRequest.player, 0);
    assert.equal(selectCounterRequest.count, 1, 'Armor Exe must request removal of exactly one Spell Counter');
    assert.equal(selectCounterRequest.cards.length, 2,
      'Core must list both physical cards instead of silently auto-selecting a single counter source');
    assert.deepEqual(selectCounterRequest.cards.map(card => card.code), [marionetteCode, marionetteCode]);
    assert.ok(selectCounterRequest.cards.every(card =>
      card.controller === 0 && card.location === OcgLocation.MZONE && card.count === 1),
    'each eligible counter source must retain its own controller, location, and available count');
    assert.equal(selectCounterResponse?.type, OcgResponseType.SELECT_COUNTER,
      'the Adapter must return the SELECT_COUNTER response, not a generic card or option response');
    assert.deepEqual(selectCounterResponse?.counters, [1, 0],
      'choosing the first physical counter slot must map back to the first card in Core order');
    assert.equal(counterOptionCalls, 2, 'the UI selection must choose one counter and then explicitly confirm it');
    assert.deepEqual(rejected, [], 'OCGCore must accept the real SELECT_COUNTER response without RETRY');
    assert.ok(armorExeOnFieldAtCounterPrompt, 'Armor Exe must be on the field when its original counter cost is paid');

    const remainingCounters = duel.players[0].m.map((card, sequence) => ({ card, sequence }))
      .filter(({ card }) => card?.def.name === 'Magical Marionette')
      .map(({ card }) => Object.values(card!.data.ctr ?? {}).reduce((total, count) => total + Number(count), 0))
      .sort((a, b) => a - b);
    assert.deepEqual(remainingCounters, [0, 1],
      'the Core counter removal must update exactly one of the two original Spell Counter holders');
    assert.ok(!selectCounterResponse || selectCounterResponse.counters?.length === 2,
      'the captured response must retain one counter entry for each physical source card');
  } finally {
    duel.stop();
  }
});


test('the real OCGCore WASM emits MATCH_KILL before WIN for lethal direct battle damage', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const blueEyes = CARDS.find(card => card.name === 'Blue-Eyes White Dragon');
  assert.ok(blueEyes, 'the fixture host monster must exist in the runtime catalog');
  const { codeFor } = cardCatalog(bundle);
  const blueEyesCode = codeFor(blueEyes.id);

  // Minimal match-kill registration copied from the pinned Victory Dragon Lua script.
  // The duel, battle calculation, damage processing, message writer and WIN resolution
  // all run in the pinned OCGCore WASM; only this fixture card script is supplied by the test.
  const matchKillScript = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e1=Effect.CreateEffect(c)',
    '  e1:SetType(EFFECT_TYPE_SINGLE)',
    '  e1:SetProperty(EFFECT_FLAG_CANNOT_DISABLE+EFFECT_FLAG_UNCOPYABLE)',
    '  e1:SetCode(EFFECT_MATCH_KILL)',
    '  c:RegisterEffect(e1)',
    'end',
    '',
  ].join('\n');
  const fixtureBundle: Bundle = {
    ...bundle,
    scripts: { ...bundle.scripts, ['c' + blueEyesCode + '.lua']: matchKillScript },
  };

  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(blueEyes.id), extra: [] as string[] };
  const rawTrace: string[] = [];
  const damage: { player: number; amount: number }[] = [];
  const matchKillCodes: number[] = [];
  let win: { player: number; reason: number } | undefined;
  let opponentLpAtWin: number | undefined;
  let ended: { winner: number; reason: string } | undefined;
  let directAttackObserved = false;
  const turns: number[] = [];
  const rejected: string[] = [];

  // The human takes the first turn and passes; the CPU attacks on its second-player turn.
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    return SURRENDER;
  }, event => {
    if (event.t === 'turn') turns.push(event.player);
    if (event.t === 'end') ended = { winner: event.winner, reason: event.reason };
  }, 1000, 0, 0);

  const internals = duel as unknown as {
    update: (message: OcgMessage) => Promise<void>;
    session?: { field: () => { players: readonly [{ lp?: number }, { lp?: number }] } };
  };
  const update = internals.update.bind(duel);
  internals.update = async message => {
    if (message.type === OcgMessageType.ATTACK) {
      directAttackObserved ||= message.target == null;
    } else if (message.type === OcgMessageType.DAMAGE) {
      rawTrace.push('DAMAGE');
      damage.push({ player: message.player, amount: message.amount });
    } else if (message.type === OcgMessageType.MATCH_KILL) {
      rawTrace.push('MATCH_KILL');
      matchKillCodes.push(message.card);
    } else if (message.type === OcgMessageType.WIN) {
      rawTrace.push('WIN');
      win = { player: message.player, reason: message.reason };
      const lp = internals.session?.field().players[0].lp;
      if (typeof lp === 'number') opponentLpAtWin = lp | 0;
    }
    await update(message);
  };
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, fixtureBundle, {
      hand: [],
      monsters: [],
      opponentMonsters: [blueEyes.id],
      traps: [],
      extra: [],
    }, 0, {
      seed: ['20261127', '811', '821', '823'],
      exchange: async (_message, _local, answer) => answer(),
    });

    assert.deepEqual(turns.slice(0, 2), [0, 1], 'the human must take the first turn and the CPU the second turn');
    assert.ok(directAttackObserved, 'the raw Core trace must contain an ATTACK message with no target');
    assert.deepEqual(rejected, [], 'the pinned Core must accept every response without RETRY');
    assert.equal(damage.length, 1, 'one lethal direct battle-damage event must be emitted');
    assert.deepEqual(damage[0], { player: 0, amount: 3000 });
    assert.deepEqual(matchKillCodes, [blueEyesCode], 'MATCH_KILL must identify the effect-bearing attacker');
    assert.ok(win, 'the Core must emit the terminal WIN message after MATCH_KILL');
    assert.equal(win.player, 1, 'the attacking Core player must be the winner');
    assert.ok(Number.isInteger(win.reason), 'the raw WIN reason must be retained and inspectable');
    assert.ok(opponentLpAtWin !== undefined && opponentLpAtWin <= 0,
      'the authoritative Core field snapshot at WIN must show opponent LP at or below zero');
    assert.deepEqual(rawTrace, ['DAMAGE', 'MATCH_KILL', 'WIN'],
      'the raw adapter-observed order must be damage, match-kill marker, then terminal WIN');
    assert.deepEqual(ended, { winner: 1, reason: 'Duel complete' },
      'the public duel result must agree with the raw Core winner after side mapping');
    assert.equal(duel.players[0].lp, 0,
      'the UI projection must clamp lethal negative LP to zero without changing Core result');
  } finally {
    duel.stop();
  }
});


test('Terra Firma Gravity forces only Level 4 CPU monsters to attack its face-up Elemental Hero target', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const terraFirmaId = id('Elemental Hero Terra Firma');
  const gravityId = id('Terra Firma Gravity');
  const terraFirmaCode = codeFor(terraFirmaId);
  const gravityCode = codeFor(gravityId);
  const gravityScript = bundle.scripts['c' + gravityCode + '.lua'];
  assert.ok(gravityScript, 'the exact pinned Terra Firma Gravity Lua script must be in the duel bundle');
  assert.ok(gravityScript.includes('EFFECT_MUST_ATTACK')
    && gravityScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && gravityScript.includes('IsLevelBelow(4)')
    && gravityScript.includes('IsCode(74711057)'),
  'the fixture must exercise Terra Firma Gravity original Level-4 and named-target restrictions');

  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const names = ['Elemental Hero Terra Firma', 'Terra Firma Gravity', 'Battle Ox', 'Dark Elf'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: { to_m2: boolean; to_ep: boolean; attackers: string[] }[] = [];
  const targetOptions: string[][] = [];
  const rejected: string[] = [];
  let gravityActivated = false;
  let activePromptMeta: { type: string; player: number; hint: string | null; min?: number; max?: number; candidates: string[] } | undefined;
  const humanSelections: { text: string; cards: string[]; meta?: typeof activePromptMeta }[] = [];

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const gravity = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Terra Firma Gravity');
      if (gravity && !gravityActivated) {
        gravityActivated = true;
        return gravity;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const cards = prompt.cards.map(card => card.def.name);
      humanSelections.push({ text: prompt.text, cards, meta: activePromptMeta });
      const preferred = prompt.cards.find(card => card.def.name === 'Elemental Hero Terra Firma');
      return preferred ? [preferred] : prompt.cards.slice(0, prompt.min);
    }
    throw new Error('Unexpected human prompt in Terra Firma Gravity fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [terraFirmaId],
      traps: [gravityId],
      opponentMonsters: attackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261208', '991', '997', '1009'],
      exchange: async (message, _local, answer) => {
        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const candidates = message.type === OcgMessageType.SELECT_CARD
          ? message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`)
          : message.type === OcgMessageType.SELECT_UNSELECT_CARD
            ? [...message.select_cards, ...message.unselect_cards].map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`)
            : [];
        activePromptMeta = { type: OcgMessageType[message.type] ?? String(message.type), player: message.player,
          hint: hint?.toString() ?? null,
          min: message.type === OcgMessageType.SELECT_CARD ? message.min : undefined,
          max: message.type === OcgMessageType.SELECT_CARD ? message.max : undefined,
          candidates };
        const response = await answer();
        activePromptMeta = undefined;
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n) {
          targetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`));
        }
        return response;
      },
    });

    if (humanSelections.length) {
      console.log('[Terra Firma Gravity selection metadata]', JSON.stringify(humanSelections));
    }
    // In the pinned Core, Adjust step 20 emits HINTMSG_DISCARD (501) and SelectCard
    // when the end-phase hand exceeds its limit. These are hand-limit discards,
    // not the separate hint-549 forced-attack target selections below.
    assert.ok(humanSelections.length > 0, 'the fixture must expose its human-side selection prompts');
    assert.ok(humanSelections.every(selection => selection.meta?.type === 'SELECT_CARD'
      && selection.meta.player === 0 && selection.meta.hint === '501'
      && selection.meta.min === 1 && selection.meta.max === 1
      && selection.cards.length === 7 && selection.cards.every(name => name === 'Mirror Force')),
    'hint-501 prompts must be one-card hand-limit discards from the seven-card Mirror Force hand, not Terra Firma forced-target prompts');
    assert.ok(gravityActivated, 'Terra Firma Gravity must activate in the CPU Battle Phase');
    assert.ok(battlePrompts.length > 0, 'the live Core must request a CPU BattleCmd');
    assert.equal(battlePrompts[0]!.to_m2, false,
      'the original global MUST_ATTACK effect must remove the Main Phase 2 exit while Level-4 attackers remain');
    assert.equal(battlePrompts[0]!.to_ep, false,
      'the original global MUST_ATTACK effect must remove the End Phase exit while Level-4 attackers remain');
    assert.deepEqual([...battlePrompts[0]!.attackers].sort(), ['Battle Ox', 'Dark Elf'].sort(),
      'both Level-4 monsters must be included in the real Core BattleCmd');
    assert.ok(targetOptions.length >= 2,
      'Core must request a real hint-549 target for each forced attack');
    assert.ok(targetOptions.every(options => options.length === 1
      && options[0] === 'Elemental Hero Terra Firma'),
    'the original MUST_ATTACK_MONSTER value must exclude every other target and keep only Elemental Hero Terra Firma');
    assert.deepEqual([...attacks].sort(), [
      'Battle Ox -> Elemental Hero Terra Firma',
      'Dark Elf -> Elemental Hero Terra Firma',
    ].sort(), 'both Level-4 CPU monsters must attack the single permitted target');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Elemental Hero Terra Firma'),
      'the Fusion target must remain on the field after the weaker attackers battle it');
    assert.deepEqual(rejected, [], 'the pinned Core must accept the effect, forced attacks and target selections without RETRY');
  } finally {
    duel.stop();
  }
});


test('Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const staunchId = id('Staunch Defender');
  const staunchCode = codeFor(staunchId);
  const staunchScript = bundle.scripts['c' + staunchCode + '.lua'];
  assert.equal(staunchCode, 92854392, 'the catalogue must resolve the pinned Staunch Defender passcode');
  assert.ok(staunchScript?.includes('EVENT_ATTACK_ANNOUNCE')
    && staunchScript.includes('EFFECT_MUST_ATTACK')
    && staunchScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && staunchScript.includes('GetRealFieldID()'),
  'the fixture must exercise the original pinned attack-announcement and field-ID target restriction script');

  const targetId = id('Marshmallon');
  const chosenId = id('Blue-Eyes White Dragon');
  const attackerId = id('Battle Ox');
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = ['Staunch Defender', 'Marshmallon', 'Blue-Eyes White Dragon', 'Battle Ox'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attackEvents: { attacker: string; target: string }[] = [];
  const battlePrompts: {
    afterStaunchChainAccepted: boolean;
    to_m2: boolean;
    to_ep: boolean;
    attackers: string[];
    response: string;
  }[] = [];
  const humanTargetPrompts: string[][] = [];
  const humanSelectionTrace: { text: string; selectionKind?: string; cards: string[]; chosen: string | null }[] = [];
  const rawPromptTrace: { type: string; player: number; hint?: string; candidates?: string[]; min?: number; max?: number }[] = [];
  const restrictedTargetPrompts: { afterStaunchChainAccepted: boolean; options: string[] }[] = [];
  const humanChainResponses: { options: string[]; selected: string | null; responseType: number | undefined }[] = [];
  const rejected: string[] = [];
  let staunchOffered = false;
  let staunchChainAccepted = false;
  let selectedTarget = '';

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const action = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Staunch Defender');
      if (action && !staunchOffered) {
        staunchOffered = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const options = prompt.cards.map(card => card.def.name);
      const target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon')
        ?? prompt.cards[0];
      const chosen = target?.def.name ?? null;
      humanSelectionTrace.push({
        text: prompt.text,
        selectionKind: prompt.selectionKind,
        cards: options,
        chosen,
      });
      if (chosen === 'Blue-Eyes White Dragon') selectedTarget = chosen;
      else if (!selectedTarget && chosen) selectedTarget = chosen;
      return target ? [target] : [];
    }
    throw new Error('Unexpected human prompt in Staunch Defender fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attackEvents.push({
        attacker: event.attacker.def.name,
        target: event.target?.def.name ?? 'direct',
      });
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, chosenId],
      traps: [staunchId],
      opponentMonsters: [attackerId, attackerId],
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '137', '149', '157'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        if (message.type === OcgMessageType.SELECT_CARD) {
          rawPromptTrace.push({
            type: 'SELECT_CARD',
            player: message.player,
            hint: selectionHint?.toString(),
            candidates: message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
            min: message.min,
            max: message.max,
          });
        }
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0) {
          rawPromptTrace.push({
            type: 'SELECT_CHAIN',
            player: message.player,
            candidates: message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
          });
        }
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0) {
          const selectedCode = response?.type === OcgResponseType.SELECT_CHAIN
            && response.index !== null
            ? message.selects[response.index]?.code
            : undefined;
          const options = message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code);
          const selected = selectedCode === undefined
            ? null
            : namesByCode.get(selectedCode) ?? 'code:' + selectedCode;
          humanChainResponses.push({ options, selected, responseType: response?.type });
          if (selectedCode === staunchCode) staunchChainAccepted = true;
        }
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const chosen = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            && response.index !== null
            ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? 'unknown'
            : response?.type === OcgResponseType.SELECT_BATTLECMD
              ? 'phase:' + response.action
              : 'other';
          battlePrompts.push({
            afterStaunchChainAccepted: staunchChainAccepted,
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
            response: chosen,
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 0) {
          humanTargetPrompts.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          restrictedTargetPrompts.push({
            afterStaunchChainAccepted: staunchChainAccepted,
            options: message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
          });
        }
        return response;
      },
    });

    assert.ok(staunchOffered && staunchChainAccepted,
      'the original Staunch Defender trap must be offered and accepted in the attack-announcement chain; chainResponses='
        + JSON.stringify(humanChainResponses) + '; rawPrompts=' + JSON.stringify(rawPromptTrace));
    assert.equal(selectedTarget, 'Blue-Eyes White Dragon',
      'the human must select the intended face-up defender for Staunch Defender; humanSelections='
        + JSON.stringify(humanSelectionTrace) + '; rawPrompts=' + JSON.stringify(rawPromptTrace));
    assert.ok(humanTargetPrompts.some(options => options.includes('Blue-Eyes White Dragon')
      && options.includes('Marshmallon')),
    'the real Core target prompt must offer both face-up human monsters');
    assert.ok(battlePrompts.length >= 1, 'Core must issue the CPU BattleCmd before the attack');
    assert.ok(battlePrompts.some(prompt => prompt.afterStaunchChainAccepted
      && prompt.attackers.includes('Battle Ox') && !prompt.to_m2 && !prompt.to_ep),
    'after the Staunch Defender chain response is accepted, generic MUST_ATTACK must suppress M2 and EP while a CPU attacker remains; prompts='
      + JSON.stringify(battlePrompts));
    const preEffectTargetPrompts = restrictedTargetPrompts.filter(prompt => !prompt.afterStaunchChainAccepted);
    const postEffectTargetPrompts = restrictedTargetPrompts.filter(prompt => prompt.afterStaunchChainAccepted);
    assert.ok(postEffectTargetPrompts.length >= 1,
      'the pinned Core must issue a real hint-549 target prompt after the Staunch Defender chain resolves; prompts='
        + JSON.stringify(restrictedTargetPrompts));
    assert.ok(preEffectTargetPrompts.every(prompt => prompt.options.length >= 1),
      'the attack target-selection prompt before EVENT_ATTACK_ANNOUNCE may still contain ordinary targets');
    assert.ok(postEffectTargetPrompts.every(prompt => prompt.options.length === 1
      && prompt.options[0] === 'Blue-Eyes White Dragon'),
    'only target prompts after the accepted Staunch Defender chain must be restricted to the selected face-up monster; prompts='
      + JSON.stringify(restrictedTargetPrompts));
    assert.ok(attackEvents.some(event => event.target === 'Blue-Eyes White Dragon'),
      'at least one CPU attack must resolve against the monster selected by Staunch Defender; attacks='
        + JSON.stringify(attackEvents));
    assert.ok(attackEvents.every(event => event.target === 'Blue-Eyes White Dragon'
      || event.target === 'Marshmallon'),
    'the already-declared attack may resolve/replay according to Core, but no attack may be redirected to an unrelated target');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'the selected Blue-Eyes target must remain on the human field for the second mandatory attacker');
    assert.deepEqual(rejected, [],
      'pinned OCGCore must accept the attack-announcement chain, selected target and mandatory attacks without RETRY');
  } finally {
    duel.stop();
  }
});

test('two independent Taunt effects preserve both selected targets in pinned OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const firstTargetId = id('Marshmallon');
  const secondTargetId = id('Blue-Eyes White Dragon');
  const unrelatedTargetId = id('Saggi the Dark Clown');
  const cpuAttackerIds = [id('Battle Ox'), id('Dark Elf')];
  const tauntCode = codeFor(tauntId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.equal(tauntCode, 90740329, 'the catalogue must resolve the pinned Taunt passcode');
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'both fixtures must exercise the original pinned field-ID-based MUST_ATTACK_MONSTER script');

  const names = [
    'Taunt', 'Marshmallon', 'Blue-Eyes White Dragon',
    'Saggi the Dark Clown', 'Battle Ox', 'Dark Elf',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: { to_m2: boolean; to_ep: boolean; attackers: string[] }[] = [];
  const targetOptions: string[][] = [];
  const targetResponses: { type: number; indicies?: number[] | null }[] = [];
  const humanSelections: { cards: string[]; chosen: string | null }[] = [];
  const rejected: string[] = [];
  let tauntOffered = 0;
  let tauntAccepted = 0;
  let firstTargetSelected = false;
  let secondTargetSelected = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Taunt');
      if (taunt && tauntOffered < 2) {
        tauntOffered++;
        return taunt;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const cards = prompt.cards.map(card => card.def.name);
      let target = !firstTargetSelected
        ? prompt.cards.find(card => card.def.name === 'Marshmallon')
        : undefined;
      if (target) firstTargetSelected = true;
      if (!target && !secondTargetSelected) {
        target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
        if (target) secondTargetSelected = true;
      }
      target ??= prompt.cards[0];
      humanSelections.push({ cards, chosen: target?.def.name ?? null });
      return target ? [target] : prompt.cards.slice(0, prompt.min);
    }
    throw new Error('Unexpected human prompt in multiple Taunt fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [firstTargetId, secondTargetId],
      defenseMonsters: [unrelatedTargetId],
      traps: [tauntId, tauntId],
      opponentMonsters: cpuAttackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '197', '199', '211'],
      exchange: async (message, _local, answer) => {
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
          });
        }
        // With multiple distinct MUST_ATTACK_MONSTER effects, Core asks the defending player
        // to choose which effect's target the attacker must attack (not the turn player).
        const isMultipleEffectTargetPrompt = message.type === OcgMessageType.SELECT_CARD && message.player === 0
          && message.min === 1 && message.max === 1 && message.selects.length === 2
          && message.selects.every(loc => loc.location === OcgLocation.MZONE && loc.controller === 0);
        if (isMultipleEffectTargetPrompt && attacks.length < 2) {
          targetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0
          && response?.type === OcgResponseType.SELECT_CHAIN && response.index !== null
          && message.selects[response.index]?.code === tauntCode) {
          tauntAccepted++;
        }
        if (isMultipleEffectTargetPrompt && attacks.length < 2) {
          targetResponses.push(response as { type: number; indicies?: number[] | null });
        }
        return response;
      },
    });

    assert.equal(tauntOffered, 2, 'both set Taunt copies must be offered in the opponent Main Phase 1');
    assert.equal(tauntAccepted, 2, 'Core must accept both original Taunt activations');
    assert.ok(firstTargetSelected && secondTargetSelected,
      'the two Taunt copies must select different face-up targets; selections=' + JSON.stringify(humanSelections));
    assert.ok(battlePrompts.length > 0, 'Core must issue a real CPU BattleCmd after both Taunt effects resolve');
    assert.equal(battlePrompts[0]!.to_m2, true,
      'Taunt-only MUST_ATTACK_MONSTER must not be conflated with generic MUST_ATTACK');
    assert.equal(battlePrompts[0]!.to_ep, true,
      'Taunt-only MUST_ATTACK_MONSTER must not be conflated with generic MUST_ATTACK');
    assert.ok(battlePrompts[0]!.attackers.includes('Battle Ox')
      && battlePrompts[0]!.attackers.includes('Dark Elf'),
    'both CPU monsters must remain eligible attackers while both targets are available');
    assert.ok(targetOptions.length >= 2,
      'Core must ask the defending player to choose between the two independent MUST_ATTACK_MONSTER targets for each attacker; prompts='
        + JSON.stringify(targetOptions) + '; selections=' + JSON.stringify(humanSelections)
        + '; battle=' + JSON.stringify(battlePrompts) + '; attacks=' + JSON.stringify(attacks));
    assert.ok(targetOptions.every(options => options.length === 2
      && options.includes('Marshmallon')
      && options.includes('Blue-Eyes White Dragon')
      && !options.includes('Saggi the Dark Clown')),
    'each Core target prompt must expose both independent Taunt targets and exclude the unrelated monster; prompts='
      + JSON.stringify(targetOptions));
    assert.ok(targetResponses.every(response => response.type === OcgResponseType.SELECT_CARD
      && response.indicies?.length === 1),
    'the adapter must answer each real Core target prompt with one of the offered legal targets');
    assert.equal(attacks.length, 2, 'the fixture must stop after the two attacks in the tested Battle Phase; attacks='
      + JSON.stringify(attacks));
    assert.ok(attacks.every(attack => attack.endsWith(' -> Marshmallon')
      || attack.endsWith(' -> Blue-Eyes White Dragon')),
    'both CPU attacks must resolve against one of the two selected targets, never the unrelated Saggi; attacks='
      + JSON.stringify(attacks));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Marshmallon')
      && duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon')
      && duel.players[0].m.some(card => card?.def.name === 'Saggi the Dark Clown'),
    'both selected targets and the unrelated decoy must remain available through the two-attack fixture');
    assert.deepEqual(rejected, [], 'pinned OCGCore must accept both Taunt effects and all battle responses without RETRY');
  } finally {
    duel.stop();
  }
});

test('Taunt and Staunch Defender expose distinct original mandatory-attack targets to the defender in pinned OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const staunchId = id('Staunch Defender');
  const tauntCode = codeFor(tauntId);
  const staunchCode = codeFor(staunchId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  const staunchScript = bundle.scripts['c' + staunchCode + '.lua'];
  assert.equal(tauntCode, 90740329);
  assert.equal(staunchCode, 92854392);
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'Taunt must use its original pinned field-ID target restriction');
  assert.ok(staunchScript?.includes('EVENT_ATTACK_ANNOUNCE')
    && staunchScript.includes('EFFECT_MUST_ATTACK')
    && staunchScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && staunchScript.includes('GetRealFieldID()'),
  'Staunch Defender must use its original pinned attack-announcement, generic mandatory-attack and target-restriction effects');

  const targetTauntId = id('Marshmallon');
  const targetStaunchId = id('Blue-Eyes White Dragon');
  const unrelatedTargetId = id('Saggi the Dark Clown');
  const cpuAttackerIds = [id('Battle Ox'), id('Dark Elf')];
  const names = [
    'Taunt', 'Staunch Defender', 'Marshmallon', 'Blue-Eyes White Dragon',
    'Saggi the Dark Clown', 'Battle Ox', 'Dark Elf',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: {
    afterTauntAccepted: boolean;
    afterStaunchAccepted: boolean;
    to_m2: boolean;
    to_ep: boolean;
    attackers: string[];
  }[] = [];
  const multipleEffectOptions: string[][] = [];
  const multipleEffectResponses: { type: number; indicies?: number[] | null }[] = [];
  const humanSelections: { cards: string[]; chosen: string | null }[] = [];
  const rejected: string[] = [];
  let tauntOffered = false;
  let tauntAccepted = false;
  let staunchOffered = false;
  let staunchAccepted = false;
  let tauntTargetSelected = false;
  let staunchTargetSelected = false;
  let multipleEffectChoiceCount = 0;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Taunt');
      if (taunt && !tauntOffered) {
        tauntOffered = true;
        return taunt;
      }
      const staunch = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Staunch Defender');
      if (staunch && !staunchOffered) {
        staunchOffered = true;
        return staunch;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const cards = prompt.cards.map(card => card.def.name);
      let target = !tauntTargetSelected
        ? prompt.cards.find(card => card.def.name === 'Marshmallon')
        : undefined;
      if (target) tauntTargetSelected = true;
      if (!target && !staunchTargetSelected) {
        target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
        if (target) staunchTargetSelected = true;
      }
      if (!target && prompt.cards.length === 2
        && cards.includes('Marshmallon') && cards.includes('Blue-Eyes White Dragon')) {
        multipleEffectChoiceCount++;
        const desired = multipleEffectChoiceCount === 1
          ? 'Blue-Eyes White Dragon'
          : 'Marshmallon';
        target = prompt.cards.find(card => card.def.name === desired);
      }
      target ??= prompt.cards[0];
      humanSelections.push({ cards, chosen: target?.def.name ?? null });
      return target ? [target] : prompt.cards.slice(0, prompt.min);
    }
    throw new Error('Unexpected human prompt in mixed Taunt/Staunch fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetTauntId, targetStaunchId],
      defenseMonsters: [unrelatedTargetId],
      traps: [tauntId, staunchId],
      opponentMonsters: cpuAttackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '223', '227', '229'],
      exchange: async (message, _local, answer) => {
        const isMixedEffectChoice = message.type === OcgMessageType.SELECT_CARD && message.player === 0
          && message.min === 1 && message.max === 1 && message.selects.length === 2
          && message.selects.some(loc => loc.code === codeFor(targetTauntId))
          && message.selects.some(loc => loc.code === codeFor(targetStaunchId))
          && message.selects.every(loc => loc.location === OcgLocation.MZONE && loc.controller === 0);
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            afterTauntAccepted: tauntAccepted,
            afterStaunchAccepted: staunchAccepted,
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
          });
        }
        if (isMixedEffectChoice && tauntAccepted && staunchAccepted && attacks.length < 2) {
          multipleEffectOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0
          && response?.type === OcgResponseType.SELECT_CHAIN && response.index !== null) {
          const selectedCode = message.selects[response.index]?.code;
          if (selectedCode === tauntCode) tauntAccepted = true;
          if (selectedCode === staunchCode) staunchAccepted = true;
        }
        if (isMixedEffectChoice && tauntAccepted && staunchAccepted && attacks.length < 2) {
          multipleEffectResponses.push(response as { type: number; indicies?: number[] | null });
        }
        return response;
      },
    });

    assert.ok(tauntOffered && tauntAccepted,
      'original Taunt must activate and resolve during opponent Main Phase 1');
    assert.ok(staunchOffered && staunchAccepted,
      'original Staunch Defender must activate and resolve at attack announcement');
    assert.ok(tauntTargetSelected && staunchTargetSelected,
      'Taunt and Staunch must select different face-up monsters; selections=' + JSON.stringify(humanSelections));
    assert.ok(multipleEffectOptions.length >= 1,
      'Core must ask the defender to choose between the distinct Taunt and Staunch effect targets; prompts='
        + JSON.stringify(multipleEffectOptions) + '; selections=' + JSON.stringify(humanSelections)
        + '; battle=' + JSON.stringify(battlePrompts) + '; attacks=' + JSON.stringify(attacks));
    assert.ok(multipleEffectOptions.every(options => options.length === 2
      && options.includes('Marshmallon')
      && options.includes('Blue-Eyes White Dragon')
      && !options.includes('Saggi the Dark Clown')),
    'the defender-side Core prompt must expose both distinct original targets and exclude unrelated Saggi; prompts='
      + JSON.stringify(multipleEffectOptions));
    assert.ok(multipleEffectResponses.every(response => response.type === OcgResponseType.SELECT_CARD
      && response.indicies?.length === 1),
    'the adapter must answer the defender-side multiple-effect prompt with one of Core legal options');
    assert.ok(battlePrompts.some(prompt => prompt.afterStaunchAccepted
      && prompt.attackers.length > 0 && !prompt.to_m2 && !prompt.to_ep),
    'Staunch generic MUST_ATTACK must keep the Battle Phase open while a CPU attacker remains; prompts='
      + JSON.stringify(battlePrompts));
    assert.ok(attacks.length >= 2,
      'both CPU monsters must attack in the same Battle Phase under Staunch MUST_ATTACK; attacks='
        + JSON.stringify(attacks));
    assert.ok(attacks.every(attack => attack.endsWith(' -> Marshmallon')
      || attack.endsWith(' -> Blue-Eyes White Dragon')),
    'no CPU attack may target the unrelated Saggi; attacks=' + JSON.stringify(attacks));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'the Staunch-selected Blue-Eyes target must remain on the field through the tested Battle Phase');
    assert.deepEqual(rejected, [],
      'pinned OCGCore must accept the mixed original effect groups and all responses without RETRY');
  } finally {
    duel.stop();
  }
});



test('Taunt keeps its mandatory target restriction when the selected CPU attacker leaves MZONE', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const compulsoryId = id('Compulsory Evacuation Device');
  const targetId = id('Feral Imp');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const tauntCode = codeFor(tauntId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.equal(tauntCode, 90740329, 'the catalogue must resolve the pinned Taunt passcode');
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'the fixture must exercise the original pinned field-ID-based Taunt restriction');

  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const names = [
    'Taunt', 'Compulsory Evacuation Device', 'Feral Imp', 'Blue-Eyes White Dragon',
    'Battle Ox', 'Dark Elf',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const attacks: string[] = [];
  const moveEvents: { uid: number; from: string; to: string }[] = [];
  const battlePrompts: {
    afterCompulsory: boolean;
    attackers: string[];
    chosen: string | null;
  }[] = [];
  const restrictedTargetPrompts: string[][] = [];
  const compulsoryTargetOptions: string[][] = [];
  const rejected: string[] = [];
  let tauntActivated = false;
  let compulsoryActivated = false;
  let attackChosen = false;
  let chosenAttacker: string | null = null;
  let chosenAttackerUid: number | undefined;
  let remainingAttacker: string | null = null;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (remainingAttacker && attacks.some(attack => attack.startsWith(remainingAttacker + ' -> '))) {
        return SURRENDER;
      }
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Taunt');
      if (taunt && !tauntActivated) {
        tauntActivated = true;
        return taunt;
      }
      const compulsory = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Compulsory Evacuation Device');
      if (compulsory && attackChosen && !compulsoryActivated) {
        compulsoryActivated = true;
        return compulsory;
      }
      return null;
    }
    if (prompt.t === 'select') {
      if (compulsoryActivated) {
        const attacker = prompt.cards.find(card => card.def.name === chosenAttacker);
        assert.ok(attacker, 'Compulsory must be able to select the CPU attacker that just declared its attack');
        return [attacker];
      }
      const target = prompt.cards.find(card => card.def.name === 'Feral Imp');
      assert.ok(target, 'Taunt must select the original Feral Imp target');
      return [target];
    }
    throw new Error('Unexpected human prompt in attacker-departure fixture: ' + prompt.t);
  }, event => {
    // Opponent-hand privacy anonymizes card definitions after MZONE -> HAND.
    // Preserve physical identity before the move and assert by UID afterward.
    if (event.t === 'move' && chosenAttackerUid !== undefined && event.card.uid === chosenAttackerUid) {
      moveEvents.push({ uid: event.card.uid, from: event.from, to: event.to });
    }
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId, compulsoryId],
      opponentMonsters: attackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '233', '239', '241'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const chosen = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            && response.index !== null
            ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? null
            : null;
          battlePrompts.push({
            afterCompulsory: compulsoryActivated,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
            chosen,
          });
          if (chosen && !chosenAttacker) {
            chosenAttacker = chosen;
            chosenAttackerUid = duel.players[1].m.find(card => card?.def.name === chosen)?.uid;
            remainingAttacker = attackerIds
              .map(code => namesByCode.get(codeFor(code))!)
              .find(name => name !== chosen) ?? null;
            attackChosen = true;
          }
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && selectionHint === 549n) {
          restrictedTargetPrompts.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 0 && compulsoryActivated) {
          compulsoryTargetOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        return response;
      },
    });

    assert.ok(tauntActivated, 'Taunt must resolve before the CPU BattleCmd');
    assert.ok(chosenAttacker, 'Core must accept an actual CPU attack declaration');
    assert.ok(compulsoryActivated, 'Compulsory must activate after the selected CPU attacker declares its attack');
    assert.ok(remainingAttacker, 'the fixture must retain a distinct second CPU attacker');
    assert.ok(compulsoryTargetOptions.some(options => options.includes(chosenAttacker!)),
      'the live Compulsory target prompt must include the attacker selected by Core');
    assert.ok(chosenAttackerUid !== undefined,
      'capture the selected CPU attacker UID while its face-up identity is still visible in MZONE');
    assert.ok(moveEvents.some(move => move.uid === chosenAttackerUid
      && move.from === 'mzone' && move.to === 'hand'),
    'Compulsory must emit the exact selected attacker UID move from MZONE to HAND; observed='
      + JSON.stringify(moveEvents));
    assert.ok(duel.players[1].m.some(card => card?.def.name === remainingAttacker),
      'the second CPU attacker must remain in MZONE');
    assert.ok(battlePrompts.some(prompt => prompt.afterCompulsory && prompt.attackers.includes(remainingAttacker!)),
      'after the first attacker leaves, Core must offer the remaining attacker in a fresh BattleCmd');
    assert.ok(battlePrompts.some(prompt => prompt.afterCompulsory && prompt.chosen === remainingAttacker),
      'the CPU must choose the remaining attacker after the first attacker leaves');
    assert.ok(restrictedTargetPrompts.length >= 1
      && restrictedTargetPrompts.every(options => options.length === 1 && options[0] === 'Feral Imp'),
    'the active Taunt restriction must continue to exclude Blue-Eyes after the attacker leaves MZONE');
    assert.ok(attacks.some(attack => attack.startsWith(remainingAttacker + ' -> Feral Imp')),
      'the remaining attacker must still attack the original Taunt target');
    assert.ok(!attacks.some(attack => attack.startsWith(remainingAttacker + ' -> Blue-Eyes White Dragon')),
      'the remaining attacker must not retarget the unrelated Blue-Eyes decoy');
    assert.deepEqual(rejected, [], 'pinned OCGCore must accept attacker removal, replay and the remaining restricted attack without RETRY');
  } finally {
    duel.stop();
  }
});


test('direct pinned-Core Taunt target cancellation probe records whether Core emits RETRY', { timeout: 20000 }, async () => {
  const { openDuel } = await import('../../src/ocgcore/session');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const tauntCode = codeFor(tauntId);
  const attackerId = id('Battle Ox');
  const targetId = id('Feral Imp');
  const decoyId = id('Blue-Eyes White Dragon');
  const inertDeck = Array(20).fill(codeFor(id('Mirror Force')));
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [inertDeck, inertDeck], [[], []], 8000,
    [401n, 409n, 419n, 421n], {
      hand: [],
      opponentHand: [],
      monsters: [attackerId],
      opponentMonsters: [targetId, decoyId],
      traps: [],
      opponentTraps: [tauntId],
      extra: [],
      codeFor,
    });
  const currentHints = new Map<number, bigint>();
  let attackDeclared = false;
  let tauntActivated = false;
  let tauntTargetSelected = false;
  let targetPromptSeen = false;
  let targetCancelSubmitted = false;
  let cancelAllowed = false;
  let naturalRetry = false;
  let legalRecoveryAccepted = false;
  let targetPrompt: {
    player: number; hint: string | null; can_cancel: boolean;
    candidates: string[]; response: string;
  } | undefined;
  let retryPrompt: {
    player: number; can_cancel: boolean; candidates: string[];
  } | undefined;
  const trace: string[] = [];

  const respondTo = (prompt: any): any => {
    if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
      // The deterministic seed may give Core player 1 the opening turn. Pass it legally,
      // then let human Core player 0 enter the Battle Phase.
      const action = prompt.player === 0 && prompt.to_bp
        ? SelectIdleCMDAction.TO_BP
        : SelectIdleCMDAction.TO_EP;
      return { type: OcgResponseType.SELECT_IDLECMD, action, index: null };
    }
    if (prompt.type === OcgMessageType.SELECT_BATTLECMD) {
      if (prompt.player === 0 && prompt.attacks.length > 0) {
        const attacker = prompt.attacks.find((loc: any) => loc.code === codeFor(attackerId));
        assert.ok(attacker, 'Battle Ox must be present in the raw Core BattleCmd list');
        attackDeclared = true;
        return { type: OcgResponseType.SELECT_BATTLECMD, action: SelectBattleCMDAction.SELECT_BATTLE,
          index: prompt.attacks.indexOf(attacker) };
      }
      return { type: OcgResponseType.SELECT_BATTLECMD, action: SelectBattleCMDAction.TO_EP, index: null };
    }
    if (prompt.type === OcgMessageType.SELECT_CHAIN) {
      if (prompt.player === 1) {
        const index = prompt.selects.findIndex((loc: any) => loc.code === tauntCode);
        if (index >= 0 && !tauntActivated) {
          tauntActivated = true;
          return { type: OcgResponseType.SELECT_CHAIN, index };
        }
      }
      // The attacking player also receives a legal optional chain window after declaring the attack.
      // Pass it so the opponent's original Taunt can be selected from its own Core-provided window.
      const index = prompt.forced && prompt.selects.length ? 0 : null;
      return { type: OcgResponseType.SELECT_CHAIN, index };
    }
    if (prompt.type === OcgMessageType.SELECT_CARD && prompt.player === 1 && tauntActivated && !tauntTargetSelected) {
      const index = prompt.selects.findIndex((loc: any) => loc.code === codeFor(targetId));
      assert.ok(index >= 0, 'the original Taunt effect must offer its CPU-controlled Feral Imp target');
      tauntTargetSelected = true;
      return { type: OcgResponseType.SELECT_CARD, indicies: [index] };
    }
    if (prompt.type === OcgMessageType.SELECT_CARD && prompt.player === 0
      && currentHints.get(prompt.player) === 549n && !targetPromptSeen) {
      const candidates = prompt.selects.map((loc: any) =>
        loc.code === codeFor(targetId) ? 'Feral Imp'
          : loc.code === codeFor(decoyId) ? 'Blue-Eyes White Dragon' : 'code:' + loc.code);
      targetPromptSeen = true;
      cancelAllowed = prompt.can_cancel;
      targetPrompt = {
        player: prompt.player,
        hint: '549',
        can_cancel: prompt.can_cancel,
        candidates,
        response: prompt.can_cancel ? 'SELECT_CARD:null' : 'SELECT_CARD:[0]',
      };
      assert.ok(candidates.includes('Feral Imp'),
        'the raw Core attack-target prompt must preserve the chosen Feral Imp card');
      if (prompt.can_cancel) {
        targetCancelSubmitted = true;
        return { type: OcgResponseType.SELECT_CARD, indicies: null };
      }
      const legalIndex = prompt.selects.findIndex((loc: any) => loc.code === codeFor(targetId));
      assert.ok(legalIndex >= 0, 'if cancel is unavailable, Core must still offer the chosen legal target');
      return { type: OcgResponseType.SELECT_CARD, indicies: [legalIndex] };
    }
    if (prompt.type === OcgMessageType.SELECT_CARD && prompt.player === 0 && targetCancelSubmitted) {
      const candidates = prompt.selects.map((loc: any) =>
        loc.code === codeFor(targetId) ? 'Feral Imp' : 'code:' + loc.code);
      retryPrompt = { player: prompt.player, can_cancel: prompt.can_cancel, candidates };
      return { type: OcgResponseType.SELECT_CARD, indicies: [0] };
    }
    if (prompt.type === OcgMessageType.SELECT_YESNO) {
      return { type: OcgResponseType.SELECT_YESNO, yes: false };
    }
    if (prompt.type === OcgMessageType.SELECT_EFFECTYN) {
      return { type: OcgResponseType.SELECT_EFFECTYN, yes: false };
    }
    throw new Error('Unexpected direct Core prompt in Taunt cancellation probe: '
      + OcgMessageType[prompt.type] + ' / player ' + prompt.player);
  };

  try {
    for (let step = 0; step < 40 && !targetPromptSeen; step++) {
      const next = session.advance();
      for (const message of next.messages) {
        if (message.type === OcgMessageType.HINT && message.player !== undefined) {
          if (String(message.hint) === '549') currentHints.set(message.player, 549n);
          else currentHints.delete(message.player);
        }
        trace.push((OcgMessageType[message.type] ?? String(message.type))
          + '/p' + (message.player ?? '?')
          + (message.type === OcgMessageType.HINT ? '/h' + String(message.hint) : ''));
      }
      if (next.ended) throw new Error('The duel ended before the authentic Taunt target prompt.');
      assert.ok(next.prompt, 'Core must return a player prompt while setting up the Taunt attack scenario');
      const response = respondTo(next.prompt);
      session.respond(response);
    }

    assert.ok(attackDeclared && tauntActivated && tauntTargetSelected && targetPromptSeen,
      'the authentic Battle Ox → CPU Taunt → Feral Imp target sequence must be reached; trace=' + trace.join(','));
    let afterCancel: any;
    if (targetCancelSubmitted) {
      afterCancel = session.advance();
      naturalRetry = afterCancel.retry === true;
    }
    if (naturalRetry) {
      assert.equal(afterCancel.prompt?.type, OcgMessageType.SELECT_CARD,
        'a natural Core RETRY must re-issue the exact pending SELECT_CARD prompt');
      retryPrompt = {
        player: afterCancel.prompt.player,
        can_cancel: afterCancel.prompt.can_cancel,
        candidates: afterCancel.prompt.selects.map((loc: any) => loc.code === codeFor(targetId)
          ? 'Feral Imp' : 'code:' + loc.code),
      };
      session.respond({ type: OcgResponseType.SELECT_CARD, indicies: [0] });
      const recovered = session.advance();
      legalRecoveryAccepted = recovered.retry !== true;
      assert.ok(legalRecoveryAccepted,
        'after Core RETRY, the ordinary legal index 0 response must be accepted');
    } else {
      legalRecoveryAccepted = true;
    }

    console.log('DIRECT_NATURAL_TAUNT_CANCEL_PROBE ' + JSON.stringify({
      targetPrompt,
      cancelAllowed,
      cancelSubmitted: targetCancelSubmitted,
      naturalRetry,
      retryPrompt,
      legalRecoveryAccepted,
      trace,
    }));
    assert.ok(legalRecoveryAccepted);
  } finally {
    session.close();
  }
});


test('adapter-injected invalid Taunt target response exercises Core RETRY and legal recovery', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const targetId = id('Feral Imp');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerId = id('Battle Ox');
  const tauntCode = codeFor(tauntId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.equal(tauntCode, 90740329, 'the catalogue must resolve the pinned original Taunt passcode');
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'the fixture must exercise the original pinned field-ID-based Taunt script');

  const names = ['Taunt', 'Feral Imp', 'Blue-Eyes White Dragon', 'Battle Ox'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const rejected: string[] = [];
  const targetPromptTrace: {
    stage: 'initial-valid-response' | 'retry-fallback-response';
    options: string[];
    responseType: number | undefined;
    indices: number[] | null | undefined;
  }[] = [];
  let tauntActivated = false;
  let injectedInvalidResponse = false;
  let retryPending = false;
  let retryFallbackObserved = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length > 0) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Taunt');
      if (taunt && !tauntActivated) {
        tauntActivated = true;
        return taunt;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Feral Imp');
      assert.ok(target, 'the original Taunt target-selection prompt must offer Feral Imp');
      return [target];
    }
    throw new Error('Unexpected human prompt in restricted-target RETRY fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId],
      opponentMonsters: [attackerId],
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '251', '257', '263'],
      exchange: async (message, _local, answer) => {
        const selectionHint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();

        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
          && selectionHint === 549n && !injectedInvalidResponse) {
          const options = message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code);
          assert.deepEqual(options, ['Feral Imp'],
            'the initial real-Core hint-549 prompt must already contain only Taunt’s selected target');
          assert.equal(response?.type, OcgResponseType.SELECT_CARD,
            'the adapter must first generate an ordinary SELECT_CARD response from Core’s legal list');
          assert.deepEqual(response.indicies, [0],
            'before fault injection, the adapter’s suggested answer must be the sole legal index');
          targetPromptTrace.push({
            stage: 'initial-valid-response',
            options,
            responseType: response.type,
            indices: response.indicies ?? null,
          });

          // Deliberate adapter-response fault injection. Index 999 is not a player-legal choice;
          // this isolates the Core RETRY/re-prompt path and must not be described as a natural game action.
          injectedInvalidResponse = true;
          retryPending = true;
          return { type: OcgResponseType.SELECT_CARD, indicies: [999] };
        }

        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
          && retryPending && !retryFallbackObserved) {
          const options = message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code);
          targetPromptTrace.push({
            stage: 'retry-fallback-response',
            options,
            responseType: response?.type,
            indices: response?.type === OcgResponseType.SELECT_CARD ? response.indicies ?? null : null,
          });
          retryFallbackObserved = true;
          retryPending = false;
        }

        return response;
      },
    });

    assert.ok(tauntActivated, 'the original Taunt script must resolve before the CPU attack');
    assert.ok(injectedInvalidResponse,
      'the test must inject one explicitly invalid adapter response after observing a valid Core target list');
    assert.deepEqual(rejected, ['SELECT_CARD#1'],
      'pinned OCGCore must reject the injected response once and report one SELECT_CARD RETRY');
    assert.ok(retryFallbackObserved,
      'Core must re-prompt the same restricted target selection and invoke legal fallback');
    assert.equal(targetPromptTrace.length, 2,
      'the fixture must capture exactly the initial target response and the Core retry response');
    assert.deepEqual(targetPromptTrace[1]!.options, ['Feral Imp'],
      'the legal Core candidate list must remain restricted on the retry');
    assert.equal(targetPromptTrace[1]!.responseType, OcgResponseType.SELECT_CARD,
      'the fallback must return a proper SELECT_CARD response');
    assert.deepEqual(targetPromptTrace[1]!.indices, [0],
      'the fallback must recover with the sole legal target index');
    assert.deepEqual(attacks, ['Battle Ox -> Feral Imp'],
      'after retry recovery, the CPU must attack only Taunt’s original Feral Imp target');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'the unrelated Blue-Eyes decoy must remain on the field and must not become the retry target');
  } finally {
    duel.stop();
  }
});



test('real Core REMOVE_CARDS message clears a naturally cancelled CPU attacker marker', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const attackerId = id('Battle Ox');
  const defenderId = id('Blue-Eyes White Dragon');
  const attractiveDecoyId = id('Feral Imp');
  const tauntId = id('Taunt');
  const potId = id('Pot of Greed');
  const removeCarrierId = id('Compulsory Evacuation Device');
  const attackerCode = codeFor(attackerId);
  const defenderCode = codeFor(defenderId);
  const tauntCode = codeFor(tauntId);
  const potCode = codeFor(potId);
  const removeCarrierCode = codeFor(removeCarrierId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'the natural cancellation must use the original pinned Taunt target restriction');

  const namesByCode = new Map([
    [attackerCode, 'Battle Ox'],
    [defenderCode, 'Blue-Eyes White Dragon'],
    [codeFor(attractiveDecoyId), 'Feral Imp'],
    [tauntCode, 'Taunt'],
    [potCode, 'Pot of Greed'],
    [removeCarrierCode, 'Compulsory Evacuation Device'],
  ]);

  // The carrier uses a purpose-built in-memory test script only. Duel.RemoveCards()
  // exercises the real pinned Core REMOVE_CARDS protocol; this is not the official
  // Compulsory Evacuation Device script/effect and is never written to production assets.
  bundle.scripts['c' + removeCarrierCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetCondition(s.condition)',
    '  e:SetTarget(s.target)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return Duel.GetCurrentChain()>0',
    'end',
    'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return true end',
    '  Duel.SelectTarget(tp,aux.TRUE,1-tp,LOCATION_MZONE,LOCATION_MZONE,1,1,nil)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  local tc=Duel.GetFirstTarget()',
    '  if tc and tc:IsRelateToEffect(e) then Duel.RemoveCards(tc) end',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const cancelled = (duel: object) =>
    (duel as { cancelledCpuAttacks: Set<number> }).cancelledCpuAttacks;
  const rejected: string[] = [];
  let humanMainPrompts = 0;
  let battlePhaseForced = false;
  let main2Reached = false;
  let potForced = false;
  let tauntActivated = false;
  let tauntTargetSelected = false;
  let naturalCancelObserved = false;
  let removeCarrierActivated = false;
  let attackerUid: number | undefined;
  let markerAtMain2: boolean | undefined;
  let markerBeforeRemove: boolean | undefined;
  let attackerPresentBeforeRemove: boolean | undefined;
  let markerAfterRemove: boolean | undefined;
  let attackerPresentAfterRemove: boolean | undefined;
  let removeCardsMessageCount = 0;
  let removedCardLocations: Array<{
    controller: number;
    location: number;
    sequence: number;
    position: number;
  }> = [];
  let expectedAttackerSequence: number | undefined;
  let turnAtNaturalCancel: number | undefined;
  let turnAtRemove: number | undefined;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      humanMainPrompts++;
      if (humanMainPrompts > 1) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Taunt');
      if (taunt && !tauntActivated) {
        tauntActivated = true;
        return taunt;
      }
      const removeCarrier = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Compulsory Evacuation Device');
      if (removeCarrier && naturalCancelObserved && !removeCarrierActivated) {
        removeCarrierActivated = true;
        return removeCarrier;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const selected = prompt.cards.find(card => card.def.name === (removeCarrierActivated
        ? 'Battle Ox' : 'Blue-Eyes White Dragon'));
      assert.ok(selected, removeCarrierActivated
        ? 'the test-only RemoveCards effect must target the naturally cancelled Battle Ox'
        : 'the original Taunt script must select Blue-Eyes as its mandatory target');
      if (!removeCarrierActivated) tauntTargetSelected = true;
      return [selected];
    }
    throw new Error('Unexpected human prompt in REMOVE_CARDS cleanup fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'phase' && event.phase === 'M2') main2Reached = true;
  }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  // OcgDuel.run() forwards only the active player prompt to exchange(); raw Core
  // messages are applied through update(). Observe REMOVE_CARDS at that boundary
  // before the real adapter handler mutates the card projection and marker set.
  const rawCoreMessages: string[] = [];
  const protocol = duel as unknown as {
    update: (message: { type: number; cards?: Array<{
      controller: number; location: number; sequence: number; position: number;
    }> }) => Promise<void>;
  };
  const applyCoreMessage = protocol.update.bind(duel);
  protocol.update = async message => {
    rawCoreMessages.push(String(OcgMessageType[message.type] ?? message.type));
    if (message.type === OcgMessageType.REMOVE_CARDS) {
      removeCardsMessageCount++;
      assert.ok(attackerUid !== undefined,
        'the naturally cancelled attacker UID must be known before Core removes it');
      const payloadCards = message.cards ?? [];
      removedCardLocations = payloadCards.map(card => ({
        controller: card.controller,
        location: card.location,
        sequence: card.sequence,
        position: card.position,
      }));
      markerBeforeRemove = cancelled(duel).has(attackerUid);
      attackerPresentBeforeRemove = duel.players[1].m.some(card => card?.uid === attackerUid);
      expectedAttackerSequence = duel.players[1].m.findIndex(card => card?.uid === attackerUid);
      turnAtRemove = duel.turn;
      await applyCoreMessage(message);
      markerAfterRemove = cancelled(duel).has(attackerUid);
      attackerPresentAfterRemove = duel.players[1].m.some(card => card?.uid === attackerUid);
      return;
    }
    await applyCoreMessage(message);
  };

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [defenderId, attractiveDecoyId],
      traps: [tauntId, removeCarrierId],
      opponentHand: [potId],
      opponentMonsters: [attackerId],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261209', '283', '293', '307'],
      exchange: async (message, _local, answer) => {
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && message.to_bp && !main2Reached && (!battlePhaseForced || tauntActivated)
          && !naturalCancelObserved) {
          battlePhaseForced = true;
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.TO_BP,
            index: null,
          };
        }

        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && main2Reached && naturalCancelObserved && !potForced) {
          assert.ok(attackerUid !== undefined, 'capture the physical Battle Ox before M2');
          markerAtMain2 = cancelled(duel).has(attackerUid);
          assert.equal(markerAtMain2, true,
            'the real natural Hint 549 cancellation must create the marker before the removal chain');
          const index = message.activates.findIndex(card => card.code === potCode);
          assert.ok(index >= 0, 'Pot of Greed must be available to open the M2 chain window');
          potForced = true;
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.SELECT_ACTIVATE,
            index,
          };
        }

        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();

        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n
          && response?.type === OcgResponseType.SELECT_CARD && response.indicies === null) {
          naturalCancelObserved = true;
          attackerUid = duel.players[1].m.find(card => card?.def.name === 'Battle Ox')?.uid;
          turnAtNaturalCancel = duel.turn;
        }

        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0
          && response?.type === OcgResponseType.SELECT_CHAIN && response.index !== null
          && message.selects[response.index]?.code === removeCarrierCode) {
          removeCarrierActivated = true;
        }

        return response;
      },
    });

    assert.ok(tauntActivated && tauntTargetSelected,
      'the original Taunt must resolve and select Blue-Eyes before the CPU battle');
    assert.ok(naturalCancelObserved,
      'the CPU must naturally accept the cancelable real Core hint-549 target prompt');
    assert.ok(attackerUid !== undefined, 'the cancelled Battle Ox physical UID must be captured');
    assert.equal(markerAtMain2, true,
      'the accepted natural cancellation marker must exist before Pot of Greed opens the chain');
    assert.equal(main2Reached, true, 'the duel must reach Main Phase 2');
    assert.equal(potForced, true, 'Pot of Greed must open the real chain window');
    assert.equal(removeCarrierActivated, true,
      'the human must activate the test-only RemoveCards effect in response to the M2 chain');
    assert.equal(removeCardsMessageCount, 1,
      'Duel.RemoveCards must emit exactly one real Core REMOVE_CARDS message; raw messages='
        + JSON.stringify(rawCoreMessages));
    assert.equal(markerBeforeRemove, true,
      'cancelledCpuAttacks must still contain the attacker immediately before REMOVE_CARDS is applied');
    assert.equal(attackerPresentBeforeRemove, true,
      'the cancelled attacker must still occupy MZONE immediately before Core removes it');
    assert.equal(turnAtRemove, turnAtNaturalCancel,
      'the REMOVE_CARDS effect must resolve during the same turn as the natural cancellation');
    assert.deepEqual(removedCardLocations, [{
      controller: 1,
      location: OcgLocation.MZONE,
      sequence: expectedAttackerSequence,
      position: 1,
    }], 'the real Core REMOVE_CARDS payload must identify the exact face-up Attack CPU attacker location');
    assert.equal(markerAfterRemove, false,
      'the REMOVE_CARDS adapter branch must clear the marker during raw-message application');
    assert.equal(attackerPresentAfterRemove, false,
      'the REMOVE_CARDS adapter branch must delete the removed physical attacker during raw-message application');
    assert.equal(cancelled(duel).has(attackerUid), false,
      'the cancelledCpuAttacks marker must remain cleared after the duel run');
    assert.deepEqual(rejected, [],
      'Core must accept the natural cancellation, M2 chain and real REMOVE_CARDS response path without RETRY');
  } finally {
    duel.stop();
  }
});


test('two Taunts plus Staunch Defender preserve three independent MUST_ATTACK_MONSTER targets in pinned OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const staunchId = id('Staunch Defender');
  const tauntCode = codeFor(tauntId);
  const staunchCode = codeFor(staunchId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  const staunchScript = bundle.scripts['c' + staunchCode + '.lua'];
  assert.equal(tauntCode, 90740329);
  assert.equal(staunchCode, 92854392);
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()'),
  'both Taunt copies must exercise the original pinned field-ID-based restriction');
  assert.ok(staunchScript?.includes('EVENT_ATTACK_ANNOUNCE')
    && staunchScript.includes('EFFECT_MUST_ATTACK')
    && staunchScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && staunchScript.includes('GetRealFieldID()'),
  'Staunch Defender must exercise both original mandatory-attack effects and its field-ID target');

  const targetOneId = id('Goblin Attack Force');
  const targetTwoId = id('Blue-Eyes White Dragon');
  const targetThreeId = id('Dark Magician');
  const decoyId = id('Saggi the Dark Clown');
  const cpuAttackerIds = [id('Battle Ox'), id('Dark Elf')];
  const targetCodes = [
    codeFor(targetOneId),
    codeFor(targetTwoId),
    codeFor(targetThreeId),
  ];
  const names = [
    'Taunt', 'Staunch Defender', 'Goblin Attack Force',
    'Blue-Eyes White Dragon', 'Dark Magician', 'Saggi the Dark Clown',
    'Battle Ox', 'Dark Elf',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: {
    afterBothTaunts: boolean;
    afterStaunch: boolean;
    to_m2: boolean;
    to_ep: boolean;
    attackers: string[];
  }[] = [];
  const threeEffectOptions: string[][] = [];
  const threeEffectResponses: { type: number; indicies?: number[] | null }[] = [];
  const humanSelections: { cards: string[]; chosen: string | null }[] = [];
  const rejected: string[] = [];
  let tauntOffers = 0;
  let tauntAccepts = 0;
  let staunchOffered = false;
  let staunchAccepted = false;
  let firstTauntTargetSelected = false;
  let secondTauntTargetSelected = false;
  let staunchTargetSelected = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Taunt');
      if (taunt && tauntOffers < 2) {
        tauntOffers++;
        return taunt;
      }
      const staunch = prompt.actions.find(action => action.a === 'act'
        && action.card.def.name === 'Staunch Defender');
      if (staunch && !staunchOffered) {
        staunchOffered = true;
        return staunch;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const cards = prompt.cards.map(card => card.def.name);
      let target;
      if (!firstTauntTargetSelected) {
        target = prompt.cards.find(card => card.def.name === 'Goblin Attack Force');
        if (target) firstTauntTargetSelected = true;
      }
      if (!target && !secondTauntTargetSelected) {
        target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
        if (target) secondTauntTargetSelected = true;
      }
      if (!target && staunchAccepted && !staunchTargetSelected) {
        target = prompt.cards.find(card => card.def.name === 'Dark Magician');
        if (target) staunchTargetSelected = true;
      }
      // This is the defender-side Core prompt containing one target from each
      // independent MUST_ATTACK_MONSTER effect, after all three card effects resolve.
      if (!target && cards.length === 3
        && targetCodes.every(code => prompt.cards.some(card => codeFor(card.def.id) === code))) {
        target = prompt.cards.find(card => card.def.name === 'Goblin Attack Force');
      }
      target ??= prompt.cards[0];
      humanSelections.push({ cards, chosen: target?.def.name ?? null });
      return target ? [target] : prompt.cards.slice(0, prompt.min);
    }
    throw new Error('Unexpected prompt in triple MUST_ATTACK_MONSTER fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') {
      attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetOneId, targetTwoId, targetThreeId],
      defenseMonsters: [decoyId],
      traps: [tauntId, tauntId, staunchId],
      opponentMonsters: cpuAttackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261211', '251', '257', '263'],
      exchange: async (message, _local, answer) => {
        const isThreeEffectChoice = message.type === OcgMessageType.SELECT_CARD
          && message.player === 0
          && message.min === 1 && message.max === 1
          && message.selects.length === 3
          && targetCodes.every(code => message.selects.some(loc => loc.code === code))
          && message.selects.every(loc => loc.location === OcgLocation.MZONE && loc.controller === 0);
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            afterBothTaunts: tauntAccepts === 2,
            afterStaunch: staunchAccepted,
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code),
          });
        }
        if (isThreeEffectChoice && tauntAccepts === 2 && staunchAccepted) {
          threeEffectOptions.push(message.selects.map(loc => namesByCode.get(loc.code) ?? 'code:' + loc.code));
        }
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_CHAIN && message.player === 0
          && response?.type === OcgResponseType.SELECT_CHAIN && response.index !== null) {
          const selectedCode = message.selects[response.index]?.code;
          if (selectedCode === tauntCode) tauntAccepts++;
          if (selectedCode === staunchCode) staunchAccepted = true;
        }
        if (isThreeEffectChoice && tauntAccepts === 2 && staunchAccepted) {
          threeEffectResponses.push(response as { type: number; indicies?: number[] | null });
        }
        return response;
      },
    });

    assert.equal(tauntOffers, 2, 'both original Taunt copies must be offered in opponent Main Phase 1');
    assert.equal(tauntAccepts, 2, 'Core must accept both original Taunt activations');
    assert.ok(staunchOffered && staunchAccepted,
      'the original Staunch Defender must activate and resolve at attack announcement');
    assert.ok(firstTauntTargetSelected && secondTauntTargetSelected && staunchTargetSelected,
      'the three original effects must select three distinct face-up monsters; selections='
        + JSON.stringify(humanSelections));
    assert.ok(threeEffectOptions.length >= 1,
      'Core must expose the three separate mandatory targets to the defender; prompts='
        + JSON.stringify(threeEffectOptions) + '; selections=' + JSON.stringify(humanSelections)
        + '; battle=' + JSON.stringify(battlePrompts) + '; attacks=' + JSON.stringify(attacks));
    assert.ok(threeEffectOptions.every(options => options.length === 3
      && options.includes('Goblin Attack Force')
      && options.includes('Blue-Eyes White Dragon')
      && options.includes('Dark Magician')
      && !options.includes('Saggi the Dark Clown')),
    'each defender-side Core prompt must contain exactly the three original effect targets and exclude the decoy; prompts='
      + JSON.stringify(threeEffectOptions));
    assert.ok(threeEffectResponses.every(response => response.type === OcgResponseType.SELECT_CARD
      && response.indicies?.length === 1),
    'the Adapter must answer each three-effect prompt with exactly one legal target');
    assert.ok(battlePrompts.some(prompt => prompt.afterStaunch && prompt.attackers.length > 0
      && !prompt.to_m2 && !prompt.to_ep),
    'Staunch generic MUST_ATTACK must keep the Battle Phase open while a CPU attacker remains; prompts='
      + JSON.stringify(battlePrompts));
    assert.ok(attacks.length >= 2,
      'both CPU attackers must attack in the same Battle Phase under Staunch MUST_ATTACK; attacks='
        + JSON.stringify(attacks));
    assert.ok(attacks.every(attack => attack.endsWith(' -> Goblin Attack Force')
      || attack.endsWith(' -> Blue-Eyes White Dragon')
      || attack.endsWith(' -> Dark Magician')),
    'every CPU attack must target one of the three original effect targets, never the unrelated Saggi; attacks='
      + JSON.stringify(attacks));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Goblin Attack Force')
      && duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon')
      && duel.players[0].m.some(card => card?.def.name === 'Dark Magician')
      && duel.players[0].m.some(card => card?.def.name === 'Saggi the Dark Clown'),
    'all three restricted targets and the unrelated decoy must remain on the field');
    assert.deepEqual(rejected, [],
      'pinned OCGCore must accept all three original effect groups and all legal responses without RETRY');
  } finally {
    duel.stop();
  }
});


test("Taunt's registered MUST_ATTACK_MONSTER restriction survives D.D. Crow banishing its source from the Graveyard", { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const tauntId = id('Taunt');
  const crowId = id('D.D. Crow');
  const tauntCode = codeFor(tauntId);
  const crowCode = codeFor(crowId);
  const tauntScript = bundle.scripts['c' + tauntCode + '.lua'];
  const crowScript = bundle.scripts['c' + crowCode + '.lua'];
  assert.equal(tauntCode, 90740329);
  assert.equal(crowCode, 24508238);
  assert.ok(tauntScript?.includes('EFFECT_MUST_ATTACK_MONSTER')
    && tauntScript.includes('GetRealFieldID()')
    && tauntScript.includes('Effect.CreateEffect(e:GetHandler())')
    && !tauntScript.includes('Effect.GlobalEffect()'),
  'the test must use the unmodified official Taunt script, with no local source-lifetime rewrite');
  assert.ok(crowScript?.includes('Duel.IsExistingTarget(Card.IsAbleToRemove,tp,0,LOCATION_GRAVE,1,nil)')
    && crowScript.includes('Duel.Remove(tc,POS_FACEUP,REASON_EFFECT)'),
  'the pinned original D.D. Crow script must banish a card from the opponent Graveyard');

  const targetId = id('Marshmallon');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const names = ['Taunt', 'D.D. Crow', 'Marshmallon', 'Blue-Eyes White Dragon', 'Battle Ox', 'Dark Elf'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: { to_m2: boolean; to_ep: boolean; attackers: string[] }[] = [];
  const targetOptions: string[][] = [];
  const targetResponses: { type: number; indicies?: number[] | null }[] = [];
  const crowTargetOptions: string[][] = [];
  const targetPromptTrace: Array<{
    turn: number; phase: string; hint: string | null; sourceInGraveyard: boolean;
    sourceBanished: boolean; crowForced: boolean; crowTargetSelected: boolean;
    battlePhaseForced: boolean; activeAttack: string | null;
    prompt: { player: number; min: number; max: number; can_cancel: boolean; selects: Array<{ name: string; code: number; controller: number; location: number; sequence: number }> };
  }> = [];
  const rawCoreTrace: Array<Record<string, unknown>> = [];
  const rejected: string[] = [];
  let tauntOffered = false;
  let tauntActivated = false;
  let tauntTargetSelected = false;
  let tauntSourceUid: number | undefined;
  let crowForced = false;
  let crowTargetSelected = false;
  let battlePhaseForced = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      // Taunt's official text applies only "this turn" and its script resets at PHASE_END.
      // Stop once both CPU attacks in the activation turn have resolved; do not carry the fixture
      // into later turns, where allowing the decoy is the correct rules behavior.
      if (attacks.length >= 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const taunt = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Taunt');
      if (taunt && !tauntOffered) {
        tauntOffered = true;
        tauntActivated = true;
        return taunt;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Marshmallon');
      assert.ok(target, 'the original Taunt activation must select the face-up Marshmallon');
      tauntTargetSelected = true;
      return [target];
    }
    throw new Error('Unexpected human prompt in Taunt source-departure fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  const internals = duel as unknown as { update: (message: any) => Promise<void> };
  const applyUpdate = internals.update.bind(duel);
  internals.update = async (message: any) => {
    const type = OcgMessageType[message.type] ?? String(message.type);
    if ((type === 'HINT' && String(message.hint) === '549')
      || ['SELECT_CARD', 'MOVE', 'ATTACK', 'CHAINING', 'CHAIN_SOLVED', 'CHAIN_END'].includes(type)) {
      rawCoreTrace.push({
        type,
        player: message.player,
        hint_type: message.hint_type,
        hint: message.hint === undefined ? undefined : String(message.hint),
        code: message.code,
        controller: message.controller,
        location: message.location,
        from: message.from,
        to: message.to,
        selects: Array.isArray(message.selects) ? message.selects.map((loc: any) => ({
          code: loc.code, controller: loc.controller, location: loc.location, sequence: loc.sequence,
        })) : undefined,
      });
    }
    await applyUpdate(message);
  };

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [targetId, decoyId],
      traps: [tauntId],
      opponentHand: [crowId],
      opponentMonsters: attackerIds,
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261211', '311', '313', '317'],
      exchange: async (message, _local, answer) => {
        // Wait until the resolved Taunt has reached its owner's Graveyard. Force
        // the CPU's authentic D.D. Crow activation to banish that source before BP.
        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && !crowForced && duel.players[0].gy.some(card => card?.def.name === 'Taunt')) {
          const index = message.activates.findIndex(card => card.code === crowCode);
          assert.ok(index >= 0, 'the CPU must be offered original D.D. Crow after Taunt resolves');
          tauntSourceUid = duel.players[0].gy.find(card => card?.def.name === 'Taunt')?.uid;
          assert.ok(tauntSourceUid !== undefined, 'capture the physical Taunt source UID before banishment');
          crowForced = true;
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.SELECT_ACTIVATE,
            index,
          };
        }

        // Use the real Core candidate list from the official D.D. Crow script,
        // deterministically choosing the Taunt source in the opponent Graveyard.
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && crowForced && !crowTargetSelected) {
          const options = message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`);
          const index = message.selects.findIndex(loc => loc.code === tauntCode
            && loc.controller === 0 && loc.location === OcgLocation.GRAVE);
          assert.ok(index >= 0, 'D.D. Crow Core prompt must include Taunt in player 0 Graveyard; options='
            + JSON.stringify(options));
          crowTargetOptions.push(options);
          crowTargetSelected = true;
          return { type: OcgResponseType.SELECT_CARD, indicies: [index] };
        }

        if (message.type === OcgMessageType.SELECT_IDLECMD && message.player === 1
          && crowTargetSelected && !battlePhaseForced && message.to_bp) {
          battlePhaseForced = true;
          return {
            type: OcgResponseType.SELECT_IDLECMD,
            action: SelectIdleCMDAction.TO_BP,
            index: null,
          };
        }

        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          battlePrompts.push({
            to_m2: message.to_m2,
            to_ep: message.to_ep,
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
          });
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n) {
          const sourceInGraveyard = duel.players[0].gy.some(card => card?.uid === tauntSourceUid);
          const sourceBanished = duel.players[0].banished.some(card => card?.uid === tauntSourceUid);
          const options = message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`);
          targetOptions.push(options);
          targetPromptTrace.push({
            turn: duel.turn,
            phase: duel.phase,
            hint: String(hint),
            sourceInGraveyard,
            sourceBanished,
            crowForced,
            crowTargetSelected,
            battlePhaseForced,
            activeAttack: duel.activeAttack
              ? `${duel.activeAttack.attacker.def.name}->${duel.activeAttack.target?.def.name ?? 'direct'}`
              : null,
            prompt: {
              player: message.player,
              min: message.min,
              max: message.max,
              can_cancel: message.can_cancel,
              selects: message.selects.map(loc => ({
                name: namesByCode.get(loc.code) ?? `code:${loc.code}`,
                code: loc.code, controller: loc.controller, location: loc.location, sequence: loc.sequence,
              })),
            },
          });
          targetResponses.push(response as { type: number; indicies?: number[] | null });
        }
        return response;
      },
    });

    assert.ok(tauntOffered && tauntActivated && tauntTargetSelected,
      'the authentic Taunt trap must activate and resolve before the CPU source-removal effect');
    assert.ok(crowForced && crowTargetSelected,
      'the CPU must activate authentic D.D. Crow and select the Taunt source from the opponent Graveyard');
    assert.equal(crowTargetOptions.length, 1, 'capture exactly one official D.D. Crow source-selection prompt');
    assert.ok(duel.players[0].gy.some(card => card?.def.name === 'Taunt') === false,
      'the Taunt source card must no longer remain in the Graveyard');
    const banishedSource = duel.players[0].banished.find(card => card?.uid === tauntSourceUid);
    assert.ok(banishedSource?.def.name === 'Taunt',
      'the same physical Taunt source UID must be banished by D.D. Crow');
    assert.ok(battlePhaseForced, 'the CPU must continue to Battle Phase after banishing Taunt');
    assert.ok(battlePrompts.length > 0, 'Core must request BattleCmd after the source card leaves the Graveyard');
    assert.ok(battlePrompts[0]!.attackers.includes('Battle Ox')
      && battlePrompts[0]!.attackers.includes('Dark Elf'),
    'both CPU monsters must remain eligible while the original Taunt target is still present');
    assert.equal(targetPromptTrace.length, 2,
      'both CPU attackers must request a hint-549 target in the same activation turn; trace='
        + JSON.stringify({ targetPromptTrace, rawCoreTrace }));
    assert.ok(targetPromptTrace.every(prompt => prompt.turn === 2
      && prompt.phase === 'BP'
      && prompt.sourceBanished
      && !prompt.sourceInGraveyard
      && prompt.prompt.selects.length === 1
      && prompt.prompt.selects[0]!.name === 'Marshmallon'),
    'after D.D. Crow banishes the Taunt source, both attack target prompts in the same turn must still be restricted to Marshmallon; trace='
      + JSON.stringify({ targetPromptTrace, rawCoreTrace }));
    assert.deepEqual(targetOptions, [['Marshmallon'], ['Marshmallon']],
      'the same-turn Taunt restriction must exclude the Blue-Eyes decoy for both remaining attacks');
    assert.ok(targetResponses.every(response => response.type === OcgResponseType.SELECT_CARD
      && response.indicies?.length === 1 && response.indicies[0] === 0),
    'the Adapter must choose the single Core-provided legal target for every remaining attack');
    assert.deepEqual(attacks.sort(), [
      'Battle Ox -> Marshmallon',
      'Dark Elf -> Marshmallon',
    ].sort(), 'both CPU attackers in Taunt\'s activation turn must target Marshmallon after the source is banished');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Marshmallon')
      && duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
    'the legal target and unrelated decoy must remain present to prove the restriction, not field absence, controls the choice');
    assert.deepEqual(rejected, [],
      'Core must accept source banishment, restricted target prompts and both attacks without RETRY');
  } finally {
    duel.stop();
  }
});


test('Terra Firma Gravity target departure after target selection records natural Core retry behavior', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const terraFirmaId = id('Elemental Hero Terra Firma');
  const gravityId = id('Terra Firma Gravity');
  const compulsoryId = id('Compulsory Evacuation Device');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const terraFirmaCode = codeFor(terraFirmaId);
  const gravityCode = codeFor(gravityId);
  const names = ['Elemental Hero Terra Firma', 'Terra Firma Gravity', 'Compulsory Evacuation Device',
    'Blue-Eyes White Dragon', 'Battle Ox', 'Dark Elf'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const gravityScript = bundle.scripts['c' + gravityCode + '.lua'];
  const compulsoryScript = bundle.scripts['c' + codeFor(compulsoryId) + '.lua'];
  assert.ok(gravityScript?.includes('EFFECT_MUST_ATTACK')
    && gravityScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && gravityScript.includes('IsLevelBelow(4)')
    && gravityScript.includes('IsCode(74711057)'),
  'the fixture must use the original pinned Terra Firma Gravity restriction');
  assert.ok(compulsoryScript?.includes('Duel.SendtoHand'),
    'the fixture must use the original pinned Compulsory Evacuation Device script');

  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: { attackers: string[]; chosen?: string }[] = [];
  const targetPrompts: { candidates: string[]; response: unknown }[] = [];
  const trace: { type: string; player: number; hint: string | null; candidates: string[]; response: unknown }[] = [];
  const rejected: { prompt: string; attempt: number }[] = [];
  let gravityActivated = false;
  let attackChosen = false;
  let compulsoryActivated = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async (prompt, currentDuel) => {
    if (prompt.t === 'main') {
      if (compulsoryActivated || currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      if (!gravityActivated) {
        const gravity = prompt.actions.find(action => action.a === 'act'
          && action.card.def.name === 'Terra Firma Gravity');
        if (gravity) {
          gravityActivated = true;
          return gravity;
        }
      }
      if (attackChosen && !compulsoryActivated) {
        const compulsory = prompt.actions.find(action => action.a === 'act'
          && action.card.def.name === 'Compulsory Evacuation Device');
        if (compulsory) {
          compulsoryActivated = true;
          return compulsory;
        }
      }
      return null;
    }
    if (prompt.t === 'select') {
      if (compulsoryActivated) {
        const target = prompt.cards.find(card => card.def.name === 'Elemental Hero Terra Firma');
        assert.ok(target, 'Compulsory Evacuation Device must be offered the exact restricted target');
        return [target];
      }
      return prompt.cards.slice(0, prompt.min);
    }
    throw new Error('Unexpected human prompt in Terra Firma target-departure fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push({ prompt: info.prompt, attempt: info.attempt });

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [terraFirmaId, decoyId],
      traps: [gravityId, compulsoryId],
      opponentMonsters: attackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261211', '1013', '1019', '1021'],
      exchange: async (message, _local, answer) => {
        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const candidates = message.type === OcgMessageType.SELECT_CARD
          ? message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`)
          : [];
        const response = await answer();
        trace.push({
          type: OcgMessageType[message.type] ?? String(message.type),
          player: message.player,
          hint: hint?.toString() ?? null,
          candidates,
          response,
        });
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const chosen = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            ? namesByCode.get(message.attacks[response.index ?? -1]?.code ?? -1) : undefined;
          battlePrompts.push({
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
            chosen,
          });
          if (chosen) attackChosen = true;
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n) {
          targetPrompts.push({ candidates, response });
        }
        return response;
      },
    });

    const returnedToExtraDeck = duel.players[0].extra.some(card => card.def.name === 'Elemental Hero Terra Firma');
    const targetStillOnField = duel.players[0].m.some(card => card?.def.name === 'Elemental Hero Terra Firma');
    const decoyStillOnField = duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon');
    const diagnostic = JSON.stringify({
      gravityActivated, attackChosen, compulsoryActivated, returnedToExtraDeck, targetStillOnField,
      decoyStillOnField, battlePrompts, targetPrompts, attacks, rejected, trace,
    });

    assert.ok(gravityActivated, 'Terra Firma Gravity must resolve during the CPU Battle Phase; ' + diagnostic);
    assert.ok(battlePrompts.some(prompt => prompt.chosen),
      'Core must first accept a real CPU attack declaration; ' + diagnostic);
    assert.ok(compulsoryActivated, 'Compulsory must chain after Core has selected the initial attack target; ' + diagnostic);
    assert.ok(returnedToExtraDeck && !targetStillOnField,
      'Elemental Hero Terra Firma is a Fusion Monster and must return to the Extra Deck when Compulsory sends it to the hand; ' + diagnostic);
    assert.ok(decoyStillOnField,
      'Blue-Eyes must remain as a decoy after the restricted target leaves; ' + diagnostic);
    assert.equal(targetPrompts.length, 1,
      'Core must not re-open a hint-549 target prompt after the original target leaves; ' + diagnostic);
    assert.ok(battlePrompts.length >= 2 && battlePrompts.slice(1).every(prompt => prompt.attackers.length === 0),
      'after the only permitted target leaves, Core must not offer the remaining attackers against Blue-Eyes; ' + diagnostic);
    assert.deepEqual(rejected, [],
      'the pinned Core must accept the attack-target departure and follow-up BattleCmd without natural RETRY; ' + diagnostic);
    console.log('[TASK002_TERRA_FIRMA_TARGET_DEPARTURE] ' + diagnostic);
  } finally {
    duel.stop();
  }
});



test('Evil Hero Malicious Fiend source departure preserves the follow-up attack without Core retry', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const maliciousFiendId = id('Evil Hero Malicious Fiend');
  const blueEyesId = id('Blue-Eyes White Dragon');
  const weakTargetId = id('Feral Imp');
  const secondWeakTargetId = id('Kuriboh');
  const compulsoryId = id('Compulsory Evacuation Device');
  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const names = ['Evil Hero Malicious Fiend', 'Blue-Eyes White Dragon', 'Feral Imp', 'Kuriboh',
    'Compulsory Evacuation Device', 'Battle Ox', 'Dark Elf'];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const maliciousFiendScript = bundle.scripts['c' + codeFor(maliciousFiendId) + '.lua'];
  const compulsoryScript = bundle.scripts['c' + codeFor(compulsoryId) + '.lua'];
  assert.ok(maliciousFiendScript?.includes('EFFECT_MUST_ATTACK')
    && maliciousFiendScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && maliciousFiendScript.includes('SetRange(LOCATION_MZONE)')
    && maliciousFiendScript.includes('Duel.IsBattlePhase()'),
  'the fixture must use the pinned official source-bound Malicious Fiend attack restriction');
  assert.ok(compulsoryScript?.includes('Duel.SendtoHand'),
    'the fixture must use the pinned official Compulsory Evacuation Device script');

  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: { attackers: string[]; chosen?: string }[] = [];
  const targetPrompts: { candidates: string[]; response: unknown; hint: string | null }[] = [];
  let firstAttacker: string | undefined;
  let remainingAttacker: string | undefined;
  const trace: { type: string; player: number; hint: string | null; candidates: string[]; response: unknown }[] = [];
  const rejected: { prompt: string; attempt: number }[] = [];
  let initialField: string[] | undefined;
  const moveEvents: string[] = [];
  let attackChosen = false;
  let compulsoryActivated = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async (prompt, currentDuel) => {
    if (prompt.t === 'main') {
      if (compulsoryActivated || currentDuel.turn > 2) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      if (attackChosen && !compulsoryActivated) {
        const compulsory = prompt.actions.find(action => action.a === 'act'
          && action.card.def.name === 'Compulsory Evacuation Device');
        if (compulsory) {
          compulsoryActivated = true;
          return compulsory;
        }
      }
      return null;
    }
    if (prompt.t === 'select') {
      if (compulsoryActivated) {
        const target = prompt.cards.find(card => card.def.name === 'Evil Hero Malicious Fiend');
        assert.ok(target, 'Compulsory must be offered the exact source monster that currently restricts attacks');
        return [target];
      }
      return prompt.cards.slice(0, prompt.min);
    }
    throw new Error('Unexpected human prompt in Malicious Fiend source-departure fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(`${event.attacker.def.name} -> ${event.target?.def.name ?? 'direct'}`);
    if (event.t === 'move') moveEvents.push(`${event.card.def.name}:${event.from}->${event.to}`);
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push({ prompt: info.prompt, attempt: info.attempt });

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [maliciousFiendId, blueEyesId, weakTargetId, secondWeakTargetId],
      traps: [compulsoryId],
      opponentMonsters: attackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261211', '1114', '149', '1039'],
      exchange: async (message, _local, answer) => {
        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const candidates = message.type === OcgMessageType.SELECT_CARD
          ? message.selects.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`)
          : [];
        if (initialField === undefined && message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          initialField = duel.players[0].m.filter(card => card !== null).map(card => card!.def.name);
        }
        const response = await answer();
        trace.push({
          type: OcgMessageType[message.type] ?? String(message.type),
          player: message.player,
          hint: hint?.toString() ?? null,
          candidates,
          response,
        });
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const chosen = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            ? namesByCode.get(message.attacks[response.index ?? -1]?.code ?? -1) : undefined;
          battlePrompts.push({
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? `code:${loc.code}`),
            chosen,
          });
          if (chosen) {
            attackChosen = true;
            if (!firstAttacker) {
              firstAttacker = chosen;
              remainingAttacker = attackerIds.map(code => namesByCode.get(codeFor(code))!)
                .find(name => name !== chosen);
            }
          }
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1
          && (candidates.includes('Evil Hero Malicious Fiend') || candidates.includes('Blue-Eyes White Dragon'))) {
          targetPrompts.push({ candidates, response, hint: hint?.toString() ?? null });
        }
        return response;
      },
    });

    const maliciousFiendInExtra = duel.players[0].extra.some(card => card.def.name === 'Evil Hero Malicious Fiend');
    const maliciousFiendOnField = duel.players[0].m.some(card => card?.def.name === 'Evil Hero Malicious Fiend');
    const blueEyesOnField = duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon');
    const weakTargetOnField = duel.players[0].m.some(card => card?.def.name === 'Feral Imp');
    const secondWeakTargetOnField = duel.players[0].m.some(card => card?.def.name === 'Kuriboh');
    const diagnostic = JSON.stringify({
      attackChosen, firstAttacker, remainingAttacker, compulsoryActivated, maliciousFiendInExtra, maliciousFiendOnField, blueEyesOnField, weakTargetOnField, secondWeakTargetOnField,
      initialField, moveEvents, battlePrompts, targetPrompts, attacks, rejected, trace,
    });

    assert.deepEqual([...(initialField ?? [])].sort(), [
      'Evil Hero Malicious Fiend', 'Blue-Eyes White Dragon', 'Feral Imp', 'Kuriboh',
    ].sort(), 'the first CPU battle prompt must begin with all four intended monsters on the field; ' + diagnostic);
    assert.ok(attackChosen, 'Core must accept an initial CPU attack declaration; ' + diagnostic);
    assert.ok(compulsoryActivated, 'Compulsory must resolve after the first attack target is chosen; ' + diagnostic);
    assert.ok(maliciousFiendInExtra && !maliciousFiendOnField,
      'the Fusion source/target must leave the Monster Zone and return to the Extra Deck; ' + diagnostic);
    assert.ok(blueEyesOnField,
      'the high-ATK unrelated decoy must remain after the restriction source leaves; ' + diagnostic);
    assert.ok(targetPrompts.some(prompt => prompt.candidates.length === 1
      && prompt.candidates[0] === 'Evil Hero Malicious Fiend'),
    'the first restricted target prompt must contain only Malicious Fiend; ' + diagnostic);
    assert.ok(attacks.some(attack => attack.endsWith('-> Evil Hero Malicious Fiend')),
      'the first CPU attack must follow the source-bound MUST_ATTACK_MONSTER restriction; ' + diagnostic);
    assert.ok(remainingAttacker && battlePrompts.some(prompt => prompt.attackers.includes(remainingAttacker!)
      && prompt.chosen === remainingAttacker),
    'after the restriction source leaves, Core must offer and CPU must choose the remaining attacker; ' + diagnostic);
    assert.ok(targetPrompts.some(prompt => prompt.candidates.includes('Blue-Eyes White Dragon')
      && prompt.candidates.includes('Feral Imp') && prompt.candidates.includes('Kuriboh')),
    'after Malicious Fiend leaves, the new target prompt must expose the remaining unrelated decoys; ' + diagnostic);
    assert.ok(remainingAttacker && attacks.some(attack => attack === `${remainingAttacker} -> Kuriboh`),
    'the remaining attacker must proceed against a second now-legal weaker decoy rather than ending the Battle Phase; ' + diagnostic);
    assert.deepEqual(rejected, [],
      'this authentic source-departure continuation is a bounded no-RETRY case, not a natural Core RETRY reproduction; ' + diagnostic);
    console.log('[TASK002_MALICIOUS_FIEND_SOURCE_DEPARTURE] ' + diagnostic);
  } finally {
    duel.stop();
  }
});


test('pinned Core handles source and restricted attacker departure in the same authentic attack chain', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const maliciousFiendId = id('Evil Hero Malicious Fiend');
  const compulsoryId = id('Compulsory Evacuation Device');
  const sakuretsuId = id('Sakuretsu Armor');
  const defenderIds = [id('Blue-Eyes White Dragon'), id('Feral Imp'), id('Kuriboh')];
  const attackerIds = [id('Battle Ox'), id('Dark Elf')];
  const maliciousFiendCode = codeFor(maliciousFiendId);
  const compulsoryCode = codeFor(compulsoryId);
  const sakuretsuCode = codeFor(sakuretsuId);
  const names = [
    'Evil Hero Malicious Fiend', 'Compulsory Evacuation Device', 'Sakuretsu Armor',
    'Blue-Eyes White Dragon', 'Feral Imp', 'Kuriboh', 'Battle Ox', 'Dark Elf',
  ];
  const namesByCode = new Map(names.map(name => [codeFor(id(name)), name]));
  const maliciousFiendScript = bundle.scripts['c' + maliciousFiendCode + '.lua'];
  const compulsoryScript = bundle.scripts['c' + compulsoryCode + '.lua'];
  const sakuretsuScript = bundle.scripts['c' + sakuretsuCode + '.lua'];
  assert.ok(maliciousFiendScript?.includes('EFFECT_MUST_ATTACK')
    && maliciousFiendScript.includes('EFFECT_MUST_ATTACK_MONSTER')
    && maliciousFiendScript.includes('SetRange(LOCATION_MZONE)')
    && maliciousFiendScript.includes('Duel.IsBattlePhase()'),
  'the fixture must use the original pinned source-bound Malicious Fiend restriction');
  assert.ok(compulsoryScript?.includes('Duel.SendtoHand'),
    'the fixture must use the original pinned Compulsory Evacuation Device script');
  assert.ok(sakuretsuScript?.includes('Duel.GetAttacker')
    && sakuretsuScript.includes('Duel.Destroy'),
  'the fixture must use the original pinned Sakuretsu Armor attack-declaration effect');

  const inertDeck = { main: Array(20).fill(id('Mirror Force')), extra: [] as string[] };
  const core = await createCore({ sync: true });
  const attacks: string[] = [];
  const battlePrompts: { attackers: string[]; chosen: string | null; targetSourceOnField: boolean }[] = [];
  const targetPrompts: string[][] = [];
  const chainPrompts: string[][] = [];
  const selectedTraps: string[] = [];
  const chainTrace: Array<{ kind: string; card: string; link: number }> = [];
  const moveEvents: Array<{ uid: number; name: string; from: string; to: string }> = [];
  const rejected: Array<{ prompt: string; attempt: number }> = [];
  let sourceUid: number | undefined;
  let attackerUid: number | undefined;
  let chosenAttacker: string | undefined;
  let attackChosen = false;
  let compulsoryActivated = false;
  let sakuretsuActivated = false;
  let compulsoryTargetSelected = false;

  const duel = new OcgDuel([inertDeck, inertDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (compulsoryActivated && sakuretsuActivated) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const actions = prompt.actions
        .filter(action => action.a === 'act')
        .map(action => action.card.def.name);
      chainPrompts.push(actions);
      if (attackChosen && !compulsoryActivated) {
        const compulsory = prompt.actions.find(action => action.a === 'act'
          && action.card.def.name === 'Compulsory Evacuation Device');
        if (compulsory) {
          compulsoryActivated = true;
          selectedTraps.push('Compulsory Evacuation Device');
          return compulsory;
        }
      }
      if (compulsoryActivated && !sakuretsuActivated) {
        const sakuretsu = prompt.actions.find(action => action.a === 'act'
          && action.card.def.name === 'Sakuretsu Armor');
        if (sakuretsu) {
          sakuretsuActivated = true;
          selectedTraps.push('Sakuretsu Armor');
          return sakuretsu;
        }
      }
      return null;
    }
    if (prompt.t === 'select') {
      if (compulsoryActivated && !compulsoryTargetSelected) {
        const source = prompt.cards.find(card => card.def.name === 'Evil Hero Malicious Fiend');
        assert.ok(source, 'Compulsory must target the exact source that forces the declared attack');
        compulsoryTargetSelected = true;
        return [source];
      }
      throw new Error('Unexpected human selection in simultaneous source/attacker departure fixture: ' + prompt.t);
    }
    throw new Error('Unexpected human prompt in simultaneous source/attacker departure fixture: ' + prompt.t);
  }, event => {
    if (event.t === 'attack') attacks.push(event.attacker.def.name + ' -> ' + (event.target?.def.name ?? 'direct'));
    if (event.t === 'move') {
      moveEvents.push({ uid: event.card.uid, name: event.card.def.name, from: event.from, to: event.to });
    }
    if (event.t === 'activate' || event.t === 'resolve') {
      chainTrace.push({ kind: event.t, card: event.card.def.name, link: event.link });
    }
  }, 8000, 0, 0, undefined, ['normal', 'hard']);
  duel.onRejected = info => rejected.push({ prompt: info.prompt, attempt: info.attempt });

  try {
    await duel.run(core, bundle, {
      hand: [],
      monsters: [maliciousFiendId, ...defenderIds],
      traps: [compulsoryId, sakuretsuId],
      opponentMonsters: attackerIds,
      opponentHand: [],
      opponentTraps: [],
      extra: [],
    }, 0, {
      seed: ['20261212', '1201', '1213', '1217'],
      exchange: async (message, _local, answer) => {
        if (sourceUid === undefined) {
          sourceUid = duel.players[0].m.find(card => card?.def.name === 'Evil Hero Malicious Fiend')?.uid;
        }
        const hint = (duel as unknown as { selectionHint?: { id: bigint } }).selectionHint?.id;
        const response = await answer();
        if (message.type === OcgMessageType.SELECT_BATTLECMD && message.player === 1) {
          const chosen = response?.type === OcgResponseType.SELECT_BATTLECMD
            && response.action === SelectBattleCMDAction.SELECT_BATTLE
            && response.index !== null
            ? namesByCode.get(message.attacks[response.index]?.code ?? -1) ?? null
            : null;
          battlePrompts.push({
            attackers: message.attacks.map(loc => namesByCode.get(loc.code) ?? ('code:' + loc.code)),
            chosen,
            targetSourceOnField: duel.players[0].m.some(card => card?.uid === sourceUid),
          });
          if (chosen && !chosenAttacker) {
            chosenAttacker = chosen;
            const chosenCard = duel.players[1].m.find(card => card?.def.name === chosen);
            attackerUid = chosenCard?.uid;
            attackChosen = true;
          }
        }
        if (message.type === OcgMessageType.SELECT_CARD && message.player === 1 && hint === 549n) {
          targetPrompts.push(message.selects.map(loc => namesByCode.get(loc.code) ?? ('code:' + loc.code)));
        }
        return response;
      },
    });

    const sourceInExtra = sourceUid !== undefined
      && duel.players[0].extra.some(card => card.uid === sourceUid);
    const sourceStillOnField = sourceUid !== undefined
      && duel.players[0].m.some(card => card?.uid === sourceUid);
    const attackerInGraveyard = attackerUid !== undefined
      && duel.players[1].gy.some(card => card.uid === attackerUid);
    const attackerStillOnField = attackerUid !== undefined
      && duel.players[1].m.some(card => card?.uid === attackerUid);
    const diagnostic = JSON.stringify({
      sourceUid, attackerUid, chosenAttacker, attackChosen,
      compulsoryActivated, sakuretsuActivated, compulsoryTargetSelected,
      sourceInExtra, sourceStillOnField, attackerInGraveyard, attackerStillOnField,
      selectedTraps, chainPrompts, chainTrace, moveEvents, battlePrompts, targetPrompts, attacks, rejected,
    });

    assert.ok(attackChosen && chosenAttacker && attackerUid !== undefined,
      'Core must first select a real attacker and its physical identity; ' + diagnostic);
    assert.ok(targetPrompts.length >= 1 && targetPrompts[0]!.length === 1
      && targetPrompts[0]![0] === 'Evil Hero Malicious Fiend',
    'the first real hint-549 target list must be restricted to Malicious Fiend; ' + diagnostic);
    assert.deepEqual(selectedTraps, ['Compulsory Evacuation Device', 'Sakuretsu Armor'],
      'both original traps must be activated in one attack-response chain, with the source bounce link first; ' + diagnostic);
    assert.ok(compulsoryTargetSelected,
      'the original Compulsory effect must select Malicious Fiend as the source target; ' + diagnostic);
    assert.ok(sourceInExtra && !sourceStillOnField,
      'Compulsory must return the exact Fusion source UID to the Extra Deck; ' + diagnostic);
    assert.ok(attackerInGraveyard && !attackerStillOnField,
      'the original Sakuretsu Armor effect must destroy the exact attacking monster UID; ' + diagnostic);
    assert.deepEqual(chainTrace.filter(item => item.kind === 'activate').map(item => item.card),
      ['Compulsory Evacuation Device', 'Sakuretsu Armor'],
      'the activation trace must show both original traps in the same chain; ' + diagnostic);
    assert.deepEqual(chainTrace.filter(item => item.kind === 'resolve').map(item => item.card),
      ['Sakuretsu Armor', 'Compulsory Evacuation Device'],
      'the chain must resolve the attacker removal before the source removal; ' + diagnostic);
    assert.ok(battlePrompts.some((prompt, index) => index > 0
      && prompt.attackers.includes('Battle Ox') && prompt.chosen === 'Battle Ox'),
    'after the source and first attacker leave in the same chain, Core must offer and CPU must select the remaining Battle Ox; ' + diagnostic);
    assert.ok(targetPrompts.some((targets, index) => index > 0
      && targets.includes('Blue-Eyes White Dragon')
      && targets.includes('Feral Imp')
      && targets.includes('Kuriboh')),
    'after the restriction source leaves, the follow-up hint-549 target prompt must expose the remaining legal targets; ' + diagnostic);
    assert.ok(attacks.includes('Battle Ox -> Feral Imp'),
    'the remaining attacker must complete its follow-up attack against a now-legal target; ' + diagnostic);
    assert.deepEqual(rejected, [],
      'the pinned Core must accept the simultaneous source/attacker departure chain without a rejected response; ' + diagnostic);
    console.log('[TASK002_SIMULTANEOUS_SOURCE_AND_ATTACKER_DEPARTURE] ' + diagnostic);
  } finally {
    duel.stop();
  }
});


test('Mind Crush ANNOUNCE_CARD applies the original compound Extra Deck monster exclusion in OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(card => card.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const mindCrushId = id('Mind Crush');
  const aquaSnakeId = id('Aqua Snake');
  const masterOfOzId = id('Master of Oz');
  const battleOxId = id('Battle Ox');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const aquaSnakeCode = codeFor(aquaSnakeId);
  const masterOfOzCode = codeFor(masterOfOzId);
  const mindCrushCode = codeFor(mindCrushId);
  const script = bundle.scripts['c' + mindCrushCode + '.lua'] ?? '';
  assert.match(script, /TYPE_EXTRA,OPCODE_ISTYPE,TYPE_MONSTER,OPCODE_ISTYPE,OPCODE_AND,OPCODE_NOT/,
    'the exact pinned Mind Crush script must use the compound Extra Deck AND Monster NOT predicate');

  const core = await createCore({ sync: true });
  const humanDeck = { main: Array(20).fill(battleOxId), extra: [] as string[] };
  const cpuDeck = { main: Array(20).fill(aquaSnakeId), extra: [masterOfOzId] };
  const rejected: string[] = [];
  let activated = false;
  let announceCards: { name: string; code: number }[] | undefined;
  let announcePlayer = -1;
  let announceOpcodes: readonly bigint[] = [];
  let announcedCode: number | undefined;
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Mind Crush');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'announce') {
      announceCards = prompt.cards;
      return aquaSnakeCode;
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'chain') return null;
    throw new Error('Unexpected Mind Crush prompt: ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [battleOxId], opponentHand: [aquaSnakeId],
      monsters: [], opponentMonsters: [], traps: [mindCrushId], extra: [],
    }, 0, {
      seed: ['20261213', '211', '223', '227'],
      exchange: async (message, _local, answer) => {
        const response = await answer();
        if (message.type === OcgMessageType.ANNOUNCE_CARD) {
          announcePlayer = message.player;
          announceOpcodes = message.opcodes;
          if (response.type === OcgResponseType.ANNOUNCE_CARD) announcedCode = response.card;
        }
        return response;
      },
    });
    assert.equal(activated, true, 'the human must activate the original Mind Crush script');
    assert.ok(announceCards, 'Mind Crush must produce a human ANNOUNCE_CARD menu');
    assert.equal(announcePlayer, 0, 'the activating player must make the Mind Crush declaration');
    assert.equal(announceOpcodes.length, 6, 'Core must send the six-word compound ANNOUNCE_CARD program');
    assert.equal(announceOpcodes[0], BigInt(OcgType.FUSION | OcgType.SYNCHRO | OcgType.XYZ | OcgType.LINK),
      'the first literal must be the pinned Core TYPE_EXTRA mask');
    assert.equal(announceOpcodes[1], OcgOpCode.ISTYPE, 'the first predicate must test the Extra Deck type mask');
    assert.equal(announceOpcodes[2], BigInt(OcgType.MONSTER), 'the second predicate must use the Monster type mask');
    assert.equal(announceOpcodes[3], OcgOpCode.ISTYPE, 'the second predicate must use the Core ISTYPE opcode');
    assert.equal(announceOpcodes[4], OcgOpCode.AND, 'Core must combine the two type predicates with AND');
    assert.equal(announceOpcodes[5], OcgOpCode.NOT, 'Core must negate the combined Extra Deck monster predicate');
    assert.ok(announceCards.some(card => card.code === aquaSnakeCode),
      'a Main Deck monster must remain a legal declaration');
    assert.ok(!announceCards.some(card => card.code === masterOfOzCode),
      'an Extra Deck monster must be excluded by the compound predicate');
    assert.equal(announcedCode, aquaSnakeCode);
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Aqua Snake'),
      'the named card in the opponent hand must be discarded by the original Mind Crush operation');
    assert.deepEqual(rejected, [], 'the valid filtered declaration must be accepted by Core without RETRY');
  } finally { duel.stop(); }
});

test('Question ANNOUNCE_CARD asks the opponent to declare a monster and CPU response is accepted by OCGCore', { timeout: 25000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const questionId = id('Question');
  const foolishBurialId = id('Foolish Burial');
  const blueEyesId = id('Blue-Eyes White Dragon');
  const potOfGreedId = id('Pot of Greed');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const blueEyesCode = codeFor(blueEyesId);
  const questionCode = codeFor(questionId);
  const script = bundle.scripts['c' + questionCode + '.lua'] ?? '';
  assert.match(script, /Duel\.AnnounceCard\(1-tp,TYPE_MONSTER\)/,
    'the exact pinned Question script must ask the opponent to announce a monster');

  const core = await createCore({ sync: true });
  const humanDeck = { main: [...Array(19).fill(blueEyesId), potOfGreedId], extra: [] as string[] };
  const cpuDeck = { main: Array(20).fill(id('Battle Ox')), extra: [] as string[] };
  const rejected: string[] = [];
  const played: string[] = [];
  let announcePlayer = -1;
  let announceOpcodes: readonly bigint[] = [];
  let announcedCode: number | undefined;
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const wanted = played.length === 0 ? 'Foolish Burial' : 'Question';
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === wanted);
      if (action) { played.push(wanted); return action; }
      return SURRENDER;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
      assert.ok(target, 'Foolish Burial must offer the original Blue-Eyes card in the Deck');
      return [target];
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected Question human prompt: ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [foolishBurialId, questionId],
      monsters: [], opponentMonsters: [], traps: [], extra: [],
    }, 0, {
      seed: ['20261213', '229', '233', '239'],
      exchange: async (message, _local, answer) => {
        const response = await answer();
        if (message.type === OcgMessageType.ANNOUNCE_CARD) {
          announcePlayer = message.player;
          announceOpcodes = message.opcodes;
          if (response.type === OcgResponseType.ANNOUNCE_CARD) announcedCode = response.card;
        }
        return response;
      },
    });
    assert.deepEqual(played, ['Foolish Burial', 'Question'],
      'the human must load the original Question card into the resolving Main Phase after Foolish Burial');
    assert.equal(announcePlayer, 1, 'Question must ask the opponent, not its activating player, to declare');
    assert.deepEqual(announceOpcodes, [BigInt(OcgType.MONSTER), OcgOpCode.ISTYPE],
      'Core must send the original TYPE_MONSTER ANNOUNCE_CARD filter');
    assert.equal(announcedCode, blueEyesCode,
      'the CPU must choose a known opponent-deck monster rather than the non-monster Pot of Greed');
    assert.ok(duel.players[0].banished.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'Question must resolve its matching declaration through the original banish branch');
    assert.deepEqual(rejected, [], 'the legal CPU monster declaration must be accepted without Core RETRY');
  } finally { duel.stop(); }
});


test('local OCGCore answer hook supplies shape-valid ANNOUNCE_CARD responses while Core retries a non-monster', { timeout: 25000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const questionId = id('Question');
  const foolishBurialId = id('Foolish Burial');
  const blueEyesId = id('Blue-Eyes White Dragon');
  const potOfGreedId = id('Pot of Greed');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const blueEyesCode = codeFor(blueEyesId);
  const potOfGreedCode = codeFor(potOfGreedId);
  const core = await createCore({ sync: true });
  const humanDeck = { main: [...Array(19).fill(blueEyesId), potOfGreedId], extra: [] as string[] };
  const cpuDeck = { main: Array(20).fill(id('Battle Ox')), extra: [] as string[] };
  const declarations: number[] = [];
  const rejected: string[] = [];
  const played: string[] = [];
  const hooks: DuelRunHooks = {
    seed: ['20261213', '241', '251', '257'],
    exchange: async (message, _local, answer) => {
      if (message.type === OcgMessageType.ANNOUNCE_CARD) {
        const response: OcgResponse = {
          type: OcgResponseType.ANNOUNCE_CARD,
          card: declarations.length === 0 ? potOfGreedCode : blueEyesCode,
        };
        assert.equal(validResponseFor(message, response), true,
          'the local test answer must have a shape-valid response even when the card is semantically invalid');
        declarations.push(response.card);
        return response;
      }
      return answer();
    },
  };
  const duel = new OcgDuel([humanDeck, cpuDeck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const wanted = played.length === 0 ? 'Foolish Burial' : 'Question';
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === wanted);
      if (action) { played.push(wanted); return action; }
      return SURRENDER;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
      assert.ok(target, 'Foolish Burial must offer Blue-Eyes White Dragon from the Deck');
      return [target];
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected Question prompt: ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [foolishBurialId, questionId], monsters: [], opponentMonsters: [], traps: [], extra: [],
    }, 0, hooks);
    assert.deepEqual(played, ['Foolish Burial', 'Question']);
    assert.deepEqual(declarations, [potOfGreedCode, blueEyesCode],
      'the first shape-valid but non-monster code is rejected by Core, then the legal monster is accepted');
    assert.deepEqual(rejected, ['ANNOUNCE_CARD#1'],
      'pinned OCGCore, not the local response-shape validator, must reject the first declaration and request a retry');
    assert.ok(duel.players[0].banished.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'Question must resolve only after the valid monster declaration');
  } finally {
    duel.stop();
  }
});
