import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OcgLocation, OcgMessageType, OcgPosition, OcgType } from 'ocgcore-wasm';
import { OcgDuel } from '../../src/ocgcore/duel';
import type { Card, Player, Prompt, UIEvent } from '../../src/engine/duel';
import type { DatabaseRow } from '../../src/ocgcore/data';
import { projectionAttachSession, projectionCard, projectionCardCode, projectionCardCount, projectionDefinition, projectionHasCard, projectionPut, projectionReadSessionField, projectionSession, projectionSetAsk, projectionSetCardCode, projectionSetChainFlag, projectionSetChainLink, projectionSetDefinition, projectionSetEmitter, projectionChainFlags, projectionSetEngineFirst, projectionSolvingCard, projectionSync, projectionUpdate } from '../helpers/ocgcoreProjectionAccess';

const tokenRow: DatabaseRow = {
  id: '1920', alias: '0', setcode: '0', type: String(OcgType.MONSTER | OcgType.NORMAL | OcgType.TOKEN),
  level: '1', attribute: '1', race: '2048', atk: '100', def: '100', name: 'Insect Monster Token', desc: '',
};
const normalRow: DatabaseRow = {
  ...tokenRow, id: '1504', type: String(OcgType.MONSTER | OcgType.NORMAL), name: 'Earthbound Spirit',
};
const shuffleRows: DatabaseRow[] = [900001, 900002, 900003].map((id, index) => ({
  ...normalRow, id: String(id), name: `Shuffle Fixture ${index + 1}`,
}));

function player(side: 0 | 1): Player {
  return {
    side, name: side === 0 ? 'You' : 'Opponent', lp: 8000, deck: [], extra: [], hand: [], m: Array(5).fill(null),
    s: Array(5).fill(null), f: null, gy: [], banished: [], normalDone: false, extraDone: 0, bonusSummons: 0,
    shieldTurn: -1, noAttackTurn: -1,
  };
}

function adapter(rows: DatabaseRow[] = [tokenRow]) {
  const duel = new OcgDuel([{ main: [], extra: [] }, { main: [], extra: [] }], ['You', 'Opponent'], null, async () => {});
  Object.assign(duel, {
    nextId: 1, ids: new Map<number, Card>(), cardCodes: new WeakMap<Card, number>(), pendingSetShuffles: new Map<number, unknown>(),
    pendingSummons: new Map<number, unknown>(), lastSummon: null, summonAttempts: 0,
    engineFirst: 0, revealAll: false,
    players: [player(0), player(1)],
    chain: new Map<number, Card>(), disabledChainLinks: new Set<number>(), negatedChainLinks: new Set<number>(), chainTargets: [], logLines: [], emit: async () => {}, stopped: false,
    destroyed: new Set<number>(), delayedMaterials: new Map<number, Card[]>(), materials: [],
    session: { rows: new Map(rows.map(row => [Number(row.id), row])), moveReason: () => 0 },
  });
  return duel;
}

test('projection adapter setup rejects invalid orientation and malformed native sessions', () => {
  const duel = adapter();
  projectionSetEngineFirst(duel, 0);
  assert.equal(Reflect.get(duel, 'engineFirst'), 0);
  assert.throws(() => projectionSetEngineFirst(duel, 2), /side must be 0 or 1/);

  const originalSession = Reflect.get(duel, 'session');
  assert.throws(() => projectionAttachSession(duel, {
    rows: new Map(), moveReason: () => 0,
  }), /valid native OCGCore session/);
  assert.equal(Reflect.get(duel, 'session'), originalSession,
    'a malformed session must not replace the existing projection fixture');
});

test('projection session fixture rejects malformed field and card-query snapshots', () => {
  const duel = adapter();
  const session = projectionSession(duel);
  session.field = () => ({ players: [{ deck_size: -1 }, { deck_size: 0 }] });
  assert.throws(() => session.field(), /two valid player deck sizes/);

  Reflect.set(session, 'cards', () => 'not a card-row array');
  assert.throws(() => session.cards(0, OcgLocation.MZONE), /must return an array/);

  const malformedRows: unknown[][] = [
    [{ code: 'not-a-passcode' }],
    [{ position: 'face-up' }],
    [{ attack: Number.NaN }],
    [{ owner: -1 }],
    [{ isPublic: 1 }],
    [{ counters: { 1: -1 } }],
    [{ equipCard: { controller: 2, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK } }],
    [{ targetCards: [{ controller: 0, location: OcgLocation.MZONE, sequence: -1, position: OcgPosition.FACEUP_ATTACK }] }],
    [{ equipCard: { controller: 0, location: OcgLocation.MZONE, sequence: 0 } }],
    [{ targetCards: {} }],
  ];
  for (const rows of malformedRows) {
    Reflect.set(duel, 'session', {
      rows: new Map(),
      moveReason: () => 0,
      cards: () => rows,
    });
    assert.throws(() => projectionSession(duel).cards(0, OcgLocation.MZONE),
      /invalid (?:row|code|position|attack|owner|isPublic|counters|equipCard|targetCards)/);
  }
});

test('projection session audit reads and validates the native session card query', () => {
  const duel = adapter();
  const calls: { controller: number; location: number }[] = [];
  Reflect.set(duel, 'session', {
    rows: new Map(),
    moveReason: () => 0,
    cards: (controller: 0 | 1, location: OcgLocation) => {
      calls.push({ controller, location });
      return [];
    },
  });

  const session = projectionSession(duel);
  assert.deepEqual(session.cards(0, OcgLocation.MZONE), []);
  assert.deepEqual(calls, [{ controller: 0, location: OcgLocation.MZONE }]);

  const malformed = adapter();
  Reflect.set(malformed, 'session', {
    rows: new Map(),
    moveReason: () => 0,
    cards: () => 'not a card-row array',
  });
  assert.throws(() => projectionSession(malformed).cards(0, OcgLocation.MZONE),
    /Projection card query must return an array/);
});

test('projection collection access rejects malformed UID indexes and card-code inputs', () => {
  const duel = adapter();
  const card = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 1920));
  // card() registers its result in the live UID index; reset the fixture index to test absence.
  Reflect.set(duel, 'ids', new Map<number, Card>());

  assert.equal(projectionHasCard(duel, card.uid), false);
  assert.equal(projectionCardCount(duel), 0);
  assert.throws(() => projectionSetCardCode(duel, card, 0), /positive safe passcode/);
  assert.throws(() => projectionHasCard(duel, -1), /positive safe integer/);

  Reflect.set(duel, 'ids', new Map([[card.uid, { uid: card.uid + 1 }]]));
  assert.throws(() => projectionHasCard(duel, card.uid), /invalid UID\/card entry/);
  assert.throws(() => projectionCardCount(duel), /invalid UID\/card entry/);

  Reflect.set(duel, 'cardCodes', new Map());
  assert.throws(() => projectionSetCardCode(duel, card, 900001), /not a WeakMap/);
});

test('projection native field and card-code readers reject malformed session and index data', () => {
  const absent = adapter();
  Reflect.set(absent, 'session', undefined);
  assert.equal(projectionReadSessionField(absent), undefined,
    'the field reader must preserve the absent-session state');

  const valid = adapter();
  Reflect.set(valid, 'session', {
    rows: new Map(),
    field: () => ({ players: [{ deck_size: 2 }, { deck_size: 5 }] }),
  });
  assert.deepEqual(projectionReadSessionField(valid), {
    players: [{ deck_size: 2 }, { deck_size: 5 }],
  });

  const malformedField = adapter();
  Reflect.set(malformedField, 'session', {
    rows: new Map(),
    field: () => ({ players: [{ deck_size: -1 }, { deck_size: 0 }] }),
  });
  assert.throws(() => projectionReadSessionField(malformedField), /two valid player deck sizes/);

  const arrayPlayer = Object.assign([], { deck_size: 0 });
  const arraySnapshot = Object.assign([], {
    players: [{ deck_size: 0 }, { deck_size: 0 }],
  });
  const malformedSnapshots: unknown[] = [
    { players: [] },
    { players: [{ deck_size: 0 }] },
    { players: [{ deck_size: 0 }, { deck_size: 0 }, { deck_size: 0 }] },
    { players: [{ deck_size: 0 }, arrayPlayer] },
    { players: [{ deck_size: 0 }, { deck_size: 1.5 }] },
    { players: [{ deck_size: 0 }, { deck_size: Number.MAX_SAFE_INTEGER + 1 }] },
    { players: [{ deck_size: 0 }, { deck_size: '1' }] },
    arraySnapshot,
  ];
  for (const snapshot of malformedSnapshots) {
    const malformed = adapter();
    Reflect.set(malformed, 'session', { rows: new Map(), field: () => snapshot });
    assert.throws(() => projectionReadSessionField(malformed), /two valid player deck sizes/);
  }

  const missingReader = adapter();
  assert.throws(() => projectionReadSessionField(missingReader), /field reader is not callable/);

  const duel = adapter();
  const card = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 1920));
  assert.equal(projectionCardCode(duel, card), 1920,
    'the Card fixture registers its initial visible passcode');
  Reflect.set(duel, 'cardCodes', new WeakMap<Card, number>());
  assert.equal(projectionCardCode(duel, card), undefined,
    'an empty WeakMap represents a card without a visible passcode');
  projectionSetCardCode(duel, card, 1920);
  assert.equal(projectionCardCode(duel, card), 1920);

  const invalidCodes = new WeakMap<Card, number>();
  invalidCodes.set(card, 0);
  Reflect.set(duel, 'cardCodes', invalidCodes);
  assert.throws(() => projectionCardCode(duel, card), /invalid passcode/);

  Reflect.set(duel, 'cardCodes', new Map());
  assert.throws(() => projectionCardCode(duel, card), /not a WeakMap/);
});

test('projection chain access rejects malformed maps, flags, solving cards and ask callbacks', () => {
  const duel = adapter();
  const card = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1920));

  Reflect.set(duel, 'chain', new Map([[0, card]]));
  assert.throws(() => projectionSetChainLink(duel, 1, card), /invalid link\/card entry/);

  Reflect.set(duel, 'chain', new Map<number, Card>());
  assert.throws(() => projectionSetChainLink(duel, 0, card), /positive safe integer/);

  Reflect.set(duel, 'disabledChainLinks', new Set([-1]));
  assert.throws(() => projectionSetChainFlag(duel, 'disabledChainLinks', 1, true), /positive safe integer/);
  assert.throws(() => projectionChainFlags(duel, 'disabledChainLinks'), /positive safe integer/);

  Reflect.set(duel, 'solving', { uid: 0 });
  assert.throws(() => projectionSolvingCard(duel), /valid projected card/);
  assert.throws(() => Reflect.apply(projectionSetAsk, undefined, [duel, null]), /must be callable/);
});

test('OCG database token type is preserved in both CardDef and Card projection', () => {
  const duel = adapter();
  const def = projectionDefinition(duel, 1920);
  assert.equal(def.token, true);
  const card = projectionCard(duel, 0, 'hand', def);
  assert.equal(card.def.token, true);
  assert.equal(card.token, true);
});

test('normal monster projection does not inherit token status', () => {
  const duel = adapter([normalRow]);
  const def = projectionDefinition(duel, 1504);
  assert.notEqual(def.token, true);
  const card = projectionCard(duel, 0, 'hand', def);
  assert.equal(card.token, false);
});

test('authoritative field snapshot keeps token metadata when reconciling an occupied monster slot', () => {
  const duel = adapter();
  const session = projectionSession(duel);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.MZONE
    ? [{ code: 1920, position: OcgPosition.FACEUP_ATTACK, attack: 100, defense: 100, owner: 0, isPublic: true }]
    : [];

  projectionSync(duel);
  const projected = duel.players[0].m[0];
  assert.ok(projected);
  assert.equal(projected.def.name, 'Insect Monster Token');
  assert.equal(projected.def.token, true);
  assert.equal(projected.token, true);
  assert.equal(projected.zone, 'mzone');
  assert.equal(projected.slot, 0);
});

test('changing projected identity also updates the Card token marker', () => {
  const duel = adapter([tokenRow, normalRow]);
  const card = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1920));
  assert.equal(card.token, true);
  projectionSetDefinition(duel, card, projectionDefinition(duel, 1504));
  assert.equal(card.def.token, false);
  assert.equal(card.token, false);
});


test('DRAW updates token identity through the shared definition setter', async () => {
  const duel = adapter([tokenRow, normalRow]);
  const previousCard = projectionCard(duel, 0, 'deck', projectionDefinition(duel, 1504));
  duel.players[0].deck.push(previousCard);
  duel.log = () => {};

  await projectionUpdate(duel, { type: OcgMessageType.DRAW, player: 0,
    drawn: [{ code: 1920, position: OcgPosition.FACEUP_ATTACK }] });

  assert.equal(duel.players[0].hand[0], previousCard);
  assert.equal(previousCard.def.id, 'ocg_1920');
  assert.equal(previousCard.def.token, true);
  assert.equal(previousCard.token, true);
  assert.equal(previousCard.ctrl, 0);
});

test('DRAW keeps an opponent private draw hidden even when the message includes its code', async () => {
  const duel = adapter([tokenRow]);
  const previousCard = projectionCard(duel, 1, 'deck', projectionDefinition(duel, 1920));
  duel.players[1].deck.push(previousCard);
  duel.log = () => {};

  await projectionUpdate(duel, { type: OcgMessageType.DRAW, player: 1,
    drawn: [{ code: 1920, position: OcgPosition.FACEDOWN_DEFENSE }] });

  assert.equal(duel.players[1].hand[0], previousCard);
  assert.equal(previousCard.def.name, 'Face-down card');
  assert.notEqual(previousCard.def.token, true);
  assert.equal(previousCard.token, false);
});

test('MOVE followed by POS_CHANGE updates the same card UID at its destination in message order', async () => {
  const duel = adapter([tokenRow, normalRow]);
  const card = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  card.ctrl = 1;
  card.slot = 0;
  duel.players[1].m[0] = card;
  duel.log = () => {};
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 1920,
    from: { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    to: { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEUP_ATTACK }, reason: 0 });
  await projectionUpdate(duel, { type: OcgMessageType.POS_CHANGE, controller: 0, location: OcgLocation.MZONE,
    sequence: 1, position: OcgPosition.FACEUP_DEFENSE, prev_position: OcgPosition.FACEUP_ATTACK, code: 1920 });

  assert.equal(duel.players[1].m[0], null);
  assert.equal(duel.players[0].m[1], card);
  assert.equal(card.uid, 1);
  assert.equal(card.ctrl, 0);
  assert.equal(card.pos, 'def');
  assert.equal(card.def.token, true);
  assert.equal(card.token, true);
});

test('UPDATE_DATA and UPDATE_CARD remain payload-free markers reconciled by the following field sync', async () => {
  const duel = adapter([tokenRow, normalRow]);
  const session = projectionSession(duel);
  const row = { code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 1500, defense: 1200, owner: 0, isPublic: true };
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.MZONE ? [row] : [];
  const card = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  duel.players[0].m[0] = card;

  row.code = 1920;
  await projectionUpdate(duel, { type: OcgMessageType.UPDATE_DATA });
  await projectionUpdate(duel, { type: OcgMessageType.UPDATE_CARD });
  assert.equal(card.token, false, 'type-only markers must not invent a card payload');

  projectionSync(duel);
  assert.equal(card.def.id, 'ocg_1920');
  assert.equal(card.def.token, true);
  assert.equal(card.token, true);
});


test('authoritative field snapshot reconciles counters and clears stale values', () => {
  const duel = adapter();
  const session = projectionSession(duel);
  const row = { code: 1920, position: OcgPosition.FACEUP_ATTACK, attack: 100, defense: 100,
    owner: 0, isPublic: true, counters: { 1: 3, 7: 0 } };
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.MZONE ? [row] : [];

  const card = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1920));
  card.data.ctr = { 1: 99, 2: 4 };
  duel.players[0].m[0] = card;
  projectionSync(duel);
  assert.deepEqual(card.data.ctr, { 1: 3 });

  row.counters = {};
  projectionSync(duel);
  assert.equal(card.data.ctr, undefined);
});


test('authoritative snapshot reconciles equip and target references across both players', () => {
  const duel = adapter([normalRow]);
  const session = projectionSession(duel);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => {
    if (controller === 0 && location === OcgLocation.MZONE) return [{
      code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 1500, defense: 1200, owner: 0, isPublic: true,
      targetCards: [{ controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }],
    }];
    if (controller === 0 && location === OcgLocation.SZONE) return [{
      code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 1500, defense: 1200, owner: 0, isPublic: true,
      equipCard: { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    }];
    if (controller === 1 && location === OcgLocation.MZONE) return [{
      code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 1500, defense: 1200, owner: 1, isPublic: true,
    }];
    return [];
  };

  projectionSync(duel);
  const source = duel.players[0].m[0];
  const equip = duel.players[0].s[0];
  const target = duel.players[1].m[0];
  assert.ok(source && equip && target);
  assert.deepEqual(source.targetedCards, [target.uid]);
  assert.equal(equip.equipTo, target.uid);
  assert.equal(duel.equippedTo(equip), target);
});

test('authoritative snapshot clears stale equip and target references', () => {
  const duel = adapter([normalRow]);
  const session = projectionSession(duel);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  let linked = true;
  session.cards = (controller: 0 | 1, location: number) => {
    if (controller === 0 && location === OcgLocation.MZONE) return [{
      code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 1500, defense: 1200, owner: 0, isPublic: true,
      targetCards: linked ? [{ controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }] : [],
    }];
    if (controller === 0 && location === OcgLocation.SZONE) return [{
      code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 0, defense: 0, owner: 0, isPublic: true,
      equipCard: linked ? { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK } : null,
    }];
    if (controller === 1 && location === OcgLocation.MZONE) return [{
      code: 1504, position: OcgPosition.FACEUP_ATTACK, attack: 1500, defense: 1200, owner: 1, isPublic: true,
    }];
    return [];
  };

  projectionSync(duel);
  const source = duel.players[0].m[0]!;
  const equip = duel.players[0].s[0]!;
  assert.ok(source.targetedCards?.length);
  assert.ok(equip.equipTo);

  linked = false;
  projectionSync(duel);
  assert.equal(source.targetedCards, undefined);
  assert.equal(equip.equipTo, undefined);
});


function loc(controller: 0 | 1, sequence: number) {
  return { controller, location: OcgLocation.MZONE, sequence, position: OcgPosition.FACEUP_ATTACK };
}

test('CARD_TARGET adds a directed persistent relation and ignores duplicate target announcements', async () => {
  const duel = adapter([normalRow]);
  const source = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const target = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  duel.players[0].m[0] = source;
  duel.players[1].m[0] = target;
  await projectionUpdate(duel, { type: OcgMessageType.CARD_TARGET, card: loc(0, 0), target: loc(1, 0) });
  await projectionUpdate(duel, { type: OcgMessageType.CARD_TARGET, card: loc(0, 0), target: loc(1, 0) });
  assert.deepEqual(source.targetedCards, [target.uid]);
  assert.equal(target.targetedCards, undefined);
});

test('CANCEL_TARGET removes one persistent relation and clears the empty collection', async () => {
  const duel = adapter([normalRow]);
  const source = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const target = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  duel.players[0].m[0] = source;
  duel.players[1].m[0] = target;
  source.targetedCards = [target.uid, 999];
  await projectionUpdate(duel, { type: OcgMessageType.CANCEL_TARGET, card: loc(0, 0), target: loc(1, 0) });
  assert.deepEqual(source.targetedCards, [999]);
  source.targetedCards = [target.uid];
  await projectionUpdate(duel, { type: OcgMessageType.CANCEL_TARGET, card: loc(0, 0), target: loc(1, 0) });
  assert.equal(source.targetedCards, undefined);
});

test('BECOME_TARGET replaces the transient chain target list without mutating persistent targets', async () => {
  const duel = adapter([normalRow]);
  const source = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const target = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const emitted: UIEvent[] = [];
  duel.players[0].m[0] = source;
  duel.players[1].m[0] = target;
  source.targetedCards = [source.uid];
  projectionSetEmitter(duel, async event => { emitted.push(event); });
  await projectionUpdate(duel, { type: OcgMessageType.BECOME_TARGET, cards: [loc(1, 0), loc(1, 0)] });
  assert.deepEqual(duel.chainTargets, [target.uid]);
  assert.deepEqual(source.targetedCards, [source.uid]);
  const targetEvent = emitted.at(-1);
  assert.ok(targetEvent && targetEvent.t === 'chainTargets');
  assert.deepEqual(targetEvent.cards.map(card => card.uid), [target.uid]);
});

test('WIN clears transient chain targets when terminal Core output preempts CHAIN_END', async () => {
  const duel = adapter([normalRow]);
  const target = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const emitted: UIEvent[] = [];
  duel.chainTargets = [target.uid];
  projectionSetEmitter(duel, async event => { emitted.push(event); });

  await projectionUpdate(duel, { type: OcgMessageType.WIN, player: 1, reason: 0 });

  assert.deepEqual(duel.chainTargets, [], 'a terminal WIN must not leave an active chain-target highlight');
  const clearEvent = emitted.at(-1);
  assert.ok(clearEvent && clearEvent.t === 'chainTargets');
  assert.deepEqual(clearEvent.cards, []);
});

test('CHAIN_END clears transient chain targets and emits a visual clear event', async () => {
  const duel = adapter([normalRow]);
  const target = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const emitted: UIEvent[] = [];
  duel.chainTargets = [target.uid];
  projectionSetChainFlag(duel, 'disabledChainLinks', 1, true);
  projectionSetChainFlag(duel, 'negatedChainLinks', 2, true);
  projectionSetEmitter(duel, async event => { emitted.push(event); });
  await projectionUpdate(duel, { type: OcgMessageType.CHAIN_END });
  assert.deepEqual(duel.chainTargets, []);
  assert.deepEqual(projectionChainFlags(duel, 'disabledChainLinks'), [], 'CHAIN_END must clear disabled-link state');
  assert.deepEqual(projectionChainFlags(duel, 'negatedChainLinks'), [], 'CHAIN_END must clear activation-negated-link state');
  const clearEvent = emitted.at(-1);
  assert.ok(clearEvent && clearEvent.t === 'chainTargets');
  assert.deepEqual(clearEvent.cards, []);
});


test('CHAIN_NEGATED is retained until CHAIN_SOLVED and emits exactly one final result', async () => {
  const duel = adapter([normalRow]);
  const first = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const second = projectionCard(duel, 1, 'szone', projectionDefinition(duel, 1504));
  const emitted: UIEvent[] = [];
  projectionSetChainLink(duel, 1, first);
  projectionSetChainLink(duel, 2, second);
  projectionSetEmitter(duel, async event => { emitted.push(event); });

  await projectionUpdate(duel, { type: OcgMessageType.CHAIN_SOLVING, chain_size: 2 });
  await projectionUpdate(duel, { type: OcgMessageType.CHAIN_NEGATED, chain_size: 1 });
  assert.equal(projectionSolvingCard(duel), second,
    'the counter-effect link remains the active resolving link when it negates an earlier link');
  assert.equal(emitted.filter(event => event.t === 'resolve').length, 0,
    'CHAIN_NEGATED is an early marker, not the negated link completion event');
  assert.deepEqual(projectionChainFlags(duel, 'negatedChainLinks'), [1]);

  await projectionUpdate(duel, { type: OcgMessageType.CHAIN_SOLVED, chain_size: 2 });
  await projectionUpdate(duel, { type: OcgMessageType.CHAIN_SOLVING, chain_size: 1 });
  await projectionUpdate(duel, { type: OcgMessageType.CHAIN_SOLVED, chain_size: 1 });

  const results = emitted.filter(event => event.t === 'resolve');
  assert.deepEqual(results.map(event => [event.card.uid, event.link, event.negated, event.disabled]), [
    [second.uid, 2, false, false],
    [first.uid, 1, true, false],
  ]);
  assert.deepEqual(projectionChainFlags(duel, 'negatedChainLinks'), [], 'the negation marker is consumed exactly once');
});

test('BE_CHAIN_TARGET is a marker and does not fabricate or alter target relations', async () => {
  const duel = adapter([normalRow]);
  const target = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  duel.chainTargets = [target.uid];
  target.targetedCards = [target.uid];
  await projectionUpdate(duel, { type: OcgMessageType.BE_CHAIN_TARGET });
  assert.deepEqual(duel.chainTargets, [target.uid]);
  assert.deepEqual(target.targetedCards, [target.uid]);
});

test('CHAINING clears the previous chain-link target overlay before announcing activation', async () => {
  const duel = adapter([normalRow]);
  const source = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const priorTarget = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const emitted: UIEvent[] = [];
  duel.players[0].m[0] = source;
  duel.players[1].m[0] = priorTarget;
  duel.chainTargets = [priorTarget.uid];
  projectionSetEmitter(duel, async event => { emitted.push(event); });
  duel.log = () => {};
  await projectionUpdate(duel, { type: OcgMessageType.CHAINING, ...loc(0, 0), code: 1504, chain_size: 2 });
  assert.deepEqual(duel.chainTargets, []);
  assert.equal(emitted[0]?.t, 'chainTargets');
  assert.equal(emitted[0]?.cards.length, 0);
  assert.equal(emitted.at(-1)?.t, 'activate');
});

test('MOVE leaving a location clears incoming/outgoing card targets and equip links', async () => {
  const duel = adapter([normalRow]);
  const moved = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const target = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const source = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const equip = projectionCard(duel, 0, 'szone', projectionDefinition(duel, 1504));
  Object.assign(moved, { ctrl: 1, slot: 0, targetedCards: [target.uid] });
  Object.assign(source, { targetedCards: [moved.uid, target.uid] });
  equip.equipTo = moved.uid;
  duel.players[1].m[0] = moved;
  duel.players[0].m[0] = target;
  duel.players[0].m[1] = source;
  duel.players[0].s[0] = equip;
  duel.log = () => {};
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 1504,
    from: { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    to: { controller: 1, location: OcgLocation.GRAVE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, reason: 0 });

  assert.equal(moved.zone, 'gy');
  assert.equal(moved.targetedCards, undefined);
  assert.equal(moved.equipTo, undefined);
  assert.deepEqual(source.targetedCards, [target.uid]);
  assert.equal(equip.equipTo, undefined);
});

test('MOVE changing control within MZONE preserves card-target relationships', async () => {
  const duel = adapter([normalRow]);
  const moved = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const source = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const equip = projectionCard(duel, 1, 'szone', projectionDefinition(duel, 1504));
  Object.assign(moved, { ctrl: 1, slot: 0, targetedCards: [source.uid] });
  source.targetedCards = [moved.uid];
  equip.equipTo = moved.uid;
  duel.players[1].m[0] = moved;
  duel.players[0].m[0] = source;
  duel.players[1].s[0] = equip;
  duel.log = () => {};
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 1504,
    from: { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    to: { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEUP_ATTACK }, reason: 0 });

  assert.equal(moved.ctrl, 0);
  assert.equal(duel.players[0].m[1], moved);
  assert.deepEqual(moved.targetedCards, [source.uid]);
  assert.deepEqual(source.targetedCards, [moved.uid]);
  assert.equal(equip.equipTo, moved.uid);
});

test('moving an Equip Spell out of SZONE clears its own equip target', async () => {
  const duel = adapter([normalRow]);
  const target = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const equip = projectionCard(duel, 0, 'szone', projectionDefinition(duel, 1504));
  target.slot = 0;
  equip.slot = 0;
  equip.equipTo = target.uid;
  duel.players[0].m[0] = target;
  duel.players[0].s[0] = equip;
  duel.log = () => {};
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 1504,
    from: { controller: 0, location: OcgLocation.SZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    to: { controller: 0, location: OcgLocation.GRAVE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, reason: 0 });

  assert.equal(equip.zone, 'gy');
  assert.equal(equip.equipTo, undefined);
});

test('turning a card face-down clears persistent targets and equip links in both directions', async () => {
  const duel = adapter([normalRow]);
  const card = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 1504));
  const source = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  const equip = projectionCard(duel, 1, 'szone', projectionDefinition(duel, 1504));
  card.slot = 0;
  source.targetedCards = [card.uid];
  card.targetedCards = [source.uid];
  equip.equipTo = card.uid;
  duel.players[0].m[0] = card;
  duel.players[1].m[0] = source;
  duel.players[1].s[0] = equip;
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, { type: OcgMessageType.POS_CHANGE, controller: 0, location: OcgLocation.MZONE,
    sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE, code: 1504 });

  assert.equal(card.faceUp, false);
  assert.equal(card.targetedCards, undefined);
  assert.equal(source.targetedCards, undefined);
  assert.equal(equip.equipTo, undefined);
});

test('authoritative snapshot preserves occupied facedown slots when the core hides code as zero', () => {
  const duel = adapter([normalRow]);
  const session = projectionSession(duel);
  const row = { code: 0, position: OcgPosition.FACEDOWN_DEFENSE, attack: 0, defense: 0, owner: 1, isPublic: false };
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 1 && location === OcgLocation.MZONE ? [row] : [];

  const existing = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 1504));
  existing.ctrl = 1;
  existing.slot = 0;
  existing.faceUp = true;
  duel.players[1].m[0] = existing;
  projectionSync(duel);

  assert.equal(duel.players[1].m[0], existing, 'occupied slot must not be deleted because its code is hidden');
  assert.equal(existing.uid, 1, 'hidden card keeps stable UID through sync');
  assert.equal(existing.def.name, 'Face-down card');
  assert.equal(existing.faceUp, false);
  assert.equal(existing.zone, 'mzone');
});

test('batched MOVE messages keep card UIDs aligned across Hand, Graveyard and Banished before sync', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900002));
  const c = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900003));
  const faceUp = OcgPosition.FACEUP_ATTACK;
  projectionPut(duel, a, { controller: 0, location: OcgLocation.HAND, sequence: 0, position: faceUp }, 900001);
  projectionPut(duel, b, { controller: 0, location: OcgLocation.HAND, sequence: 1, position: faceUp }, 900002);
  projectionPut(duel, c, { controller: 0, location: OcgLocation.HAND, sequence: 2, position: faceUp }, 900003);
  duel.log = () => {};
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 900002,
    from: { controller: 0, location: OcgLocation.HAND, sequence: 1, position: faceUp },
    to: { controller: 0, location: OcgLocation.GRAVE, sequence: 0, position: faceUp }, reason: 0 });
  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 900003,
    from: { controller: 0, location: OcgLocation.HAND, sequence: 1, position: faceUp },
    to: { controller: 0, location: OcgLocation.REMOVED, sequence: 0, position: faceUp }, reason: 0 });
  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 900001,
    from: { controller: 0, location: OcgLocation.HAND, sequence: 0, position: faceUp },
    to: { controller: 0, location: OcgLocation.GRAVE, sequence: 0, position: faceUp }, reason: 0 });
  await projectionUpdate(duel, { type: OcgMessageType.MOVE, card: 900002,
    from: { controller: 0, location: OcgLocation.GRAVE, sequence: 1, position: faceUp },
    to: { controller: 0, location: OcgLocation.REMOVED, sequence: 0, position: faceUp }, reason: 0 });

  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => {
    if (controller !== 0) return [];
    if (location === OcgLocation.GRAVE) return [
      { code: 900001, position: faceUp, owner: 0, isPublic: true },
    ];
    if (location === OcgLocation.REMOVED) return [
      { code: 900002, position: faceUp, owner: 0, isPublic: true },
      { code: 900003, position: faceUp, owner: 0, isPublic: true },
    ];
    return [];
  };
  projectionSync(duel);

  assert.deepEqual(duel.players[0].hand, []);
  assert.deepEqual(duel.players[0].gy.map(card => card.uid), [a.uid]);
  assert.deepEqual(duel.players[0].banished.map(card => card.uid), [b.uid, c.uid]);
  assert.deepEqual(duel.players[0].gy.map(card => card.def.id), ['ocg_900001']);
  assert.deepEqual(duel.players[0].banished.map(card => card.def.id), ['ocg_900002', 'ocg_900003']);
});

test('SHUFFLE_HAND reorders card objects by visible passcode before snapshot sync', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900002));
  const c = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900003));
  projectionSetCardCode(duel, a, 900001);
  projectionSetCardCode(duel, b, 900002);
  projectionSetCardCode(duel, c, 900003);
  duel.players[0].hand.push(a, b, c);
  const rows = [
    { code: 900003, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900001, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900002, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
  ];
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.HAND ? rows : [];

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_HAND, player: 0, cards: [900003, 900001, 900002] });
  projectionSync(duel);

  assert.deepEqual(duel.players[0].hand.map(card => card.uid), [c.uid, a.uid, b.uid]);
  assert.deepEqual(duel.players[0].hand.map(card => card.def.id), ['ocg_900003', 'ocg_900001', 'ocg_900002']);
});

test('SHUFFLE_HAND invalidates hidden entries whose post-shuffle identities are unknown', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900002));
  const c = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900003));
  projectionSetCardCode(duel, a, 900001);
  projectionSetCardCode(duel, b, 900002);
  projectionSetCardCode(duel, c, 900003);
  duel.players[0].hand.push(a, b, c);
  const rows = [
    { code: 0, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900003, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900001, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
  ];
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.HAND ? rows : [];

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_HAND, player: 0, cards: [0, 900003, 900001] });
  projectionSync(duel);

  assert.notEqual(duel.players[0].hand[0].uid, b.uid);
  assert.equal(projectionHasCard(duel, b.uid), false);
  assert.deepEqual(duel.players[0].hand.slice(1).map(card => card.uid), [c.uid, a.uid]);
  assert.equal(duel.players[0].hand[0].def.id, '');
  assert.deepEqual(duel.players[0].hand.slice(1).map(card => card.def.id), ['ocg_900003', 'ocg_900001']);
});

test('SHUFFLE_EXTRA preserves each known card UID in the returned Extra Deck order', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'extra', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'extra', projectionDefinition(duel, 900002));
  const c = projectionCard(duel, 0, 'extra', projectionDefinition(duel, 900003));
  projectionSetCardCode(duel, a, 900001);
  projectionSetCardCode(duel, b, 900002);
  projectionSetCardCode(duel, c, 900003);
  duel.players[0].extra.push(a, b, c);
  const rows = [
    { code: 900002, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900003, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900001, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
  ];
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.EXTRA ? rows : [];

  // The high bit is the core's face-up marker; it must not become part of the passcode key.
  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_EXTRA, player: 0, cards: [0x800dbba2, 0x800dbba3, 0x800dbba1] });
  projectionSync(duel);

  assert.deepEqual(duel.players[0].extra.map(card => card.uid), [b.uid, c.uid, a.uid]);
  assert.deepEqual(duel.players[0].extra.map(card => card.def.id), ['ocg_900002', 'ocg_900003', 'ocg_900001']);
});

test('SHUFFLE_HAND invalidates duplicate passcode identities instead of assigning arbitrary UIDs', async () => {
  const duel = adapter(shuffleRows);
  const a = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900001));
  const c = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900003));
  projectionSetCardCode(duel, a, 900001);
  projectionSetCardCode(duel, b, 900001);
  projectionSetCardCode(duel, c, 900003);
  duel.players[0].hand.push(a, b, c);

  const session = projectionSession(duel);
  const rows = [900001, 900003, 900001].map(code => ({
    code, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false,
  }));
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.HAND ? rows : [];

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_HAND, player: 0, cards: [900001, 900003, 900001] });
  projectionSync(duel);

  const [first, middle, last] = duel.players[0].hand;
  assert.ok(first && middle && last);
  assert.notEqual(first.uid, a.uid);
  assert.notEqual(last.uid, b.uid);
  assert.equal(projectionHasCard(duel, a.uid), false);
  assert.equal(projectionHasCard(duel, b.uid), false);
  assert.equal(middle.uid, c.uid);
  assert.equal(new Set(duel.players[0].hand.map(card => card.uid)).size, 3);
  assert.deepEqual(duel.players[0].hand.map(card => card.def.id), ['ocg_900001', 'ocg_900003', 'ocg_900001']);
});

test('SHUFFLE_HAND with only hidden codes invalidates every unprovable prior UID', async () => {
  const duel = adapter(shuffleRows);
  const a = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900002));
  const c = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 900003));
  duel.players[0].hand.push(a, b, c);

  // player=0 is deliberate: with engineFirst=0, player=1 belongs to the other projected hand.
  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_HAND, player: 0, cards: [0, 0, 0] });

  assert.equal(duel.players[0].hand.length, 3);
  assert.equal(duel.players[0].hand.some(card => [a.uid, b.uid, c.uid].includes(card.uid)), false);
  assert.equal([a, b, c].every(card => projectionHasCard(duel, card.uid)), false);
  assert.equal(duel.players[0].hand.every(card => card.def.id === ''), true);
});


test('SHUFFLE_SET_CARD reorders visible field UIDs from the authoritative MZONE snapshot', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900002));
  projectionPut(duel, a, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE }, 900001);
  projectionPut(duel, b, { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEDOWN_DEFENSE }, 900002);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.MZONE ? [
    { code: 900002, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    { code: 900001, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
    null, null, null,
  ] : location === OcgLocation.MZONE ? [null, null, null, null, null] : location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];

  // The decoded from/to entries are deliberately not consulted; the field snapshot is the source of truth.
  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_SET_CARD, location: OcgLocation.MZONE, cards: [
    { from: { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE },
      to: { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEDOWN_DEFENSE } },
  ] });
  projectionSync(duel);

  assert.equal(duel.players[0].m[0]?.uid, b.uid);
  assert.equal(duel.players[0].m[1]?.uid, a.uid);
  assert.deepEqual(duel.players[0].m.slice(2), [null, null, null]);
  assert.equal(duel.players[0].m[0]?.def.id, 'ocg_900002');
  assert.equal(duel.players[0].m[1]?.def.id, 'ocg_900001');
});

test('SHUFFLE_SET_CARD preserves hidden cards on the unaffected controller', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900002));
  const opponentHidden = projectionCard(duel, 1, 'mzone');
  projectionPut(duel, a, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE }, 900001);
  projectionPut(duel, b, { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEDOWN_DEFENSE }, 900002);
  projectionPut(duel, opponentHidden, { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE }, 0);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => {
    if (location !== OcgLocation.MZONE) return location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];
    if (controller === 0) return [
      { code: 900002, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
      { code: 900001, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false },
      null, null, null,
    ];
    return [
      { code: 0, position: OcgPosition.FACEDOWN_DEFENSE, owner: 1, isPublic: false },
      null, null, null, null,
    ];
  };

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_SET_CARD, location: OcgLocation.MZONE, cards: [
    { from: { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE },
      to: { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEDOWN_DEFENSE } },
    { from: { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEDOWN_DEFENSE },
      to: { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE } },
  ] });
  projectionSync(duel);

  assert.equal(duel.players[0].m[0]?.uid, b.uid);
  assert.equal(duel.players[0].m[1]?.uid, a.uid);
  assert.equal(duel.players[1].m[0]?.uid, opponentHidden.uid);
  assert.equal(duel.byUid(opponentHidden.uid), opponentHidden);
  assert.equal(opponentHidden.def.name, 'Face-down card');
});

test('SHUFFLE_SET_CARD reconciles SZONE and Field Zone slots without shifting the Field Zone index', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const spell = projectionCard(duel, 0, 'szone', projectionDefinition(duel, 900001));
  const field = projectionCard(duel, 0, 'fzone', projectionDefinition(duel, 900002));
  projectionPut(duel, spell, { controller: 0, location: OcgLocation.SZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900001);
  projectionPut(duel, field, { controller: 0, location: OcgLocation.SZONE, sequence: 5, position: OcgPosition.FACEUP_ATTACK }, 900002);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => {
    if (location !== OcgLocation.SZONE) return location === OcgLocation.MZONE ? [null, null, null, null, null] : [];
    if (controller !== 0) return [null, null, null, null, null, null];
    return [
      { code: 900002, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true },
      null, null, null, null,
      { code: 900001, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true },
    ];
  };

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_SET_CARD, location: OcgLocation.SZONE, cards: [] });
  projectionSync(duel);

  assert.equal(duel.players[0].f, spell);
  assert.equal(duel.players[0].s[0], field);
  assert.equal(spell.zone, 'fzone');
  assert.equal(field.zone, 'szone');
  assert.equal(spell.slot, 5);
  assert.equal(field.slot, 0);
});

test('SHUFFLE_SET_CARD invalidates duplicate visible passcodes instead of cross-wiring field UIDs', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const c = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900003));
  projectionPut(duel, a, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900001);
  projectionPut(duel, b, { controller: 0, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEUP_ATTACK }, 900001);
  projectionPut(duel, c, { controller: 0, location: OcgLocation.MZONE, sequence: 2, position: OcgPosition.FACEUP_ATTACK }, 900003);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.MZONE ? [
    { code: 900001, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true },
    { code: 900003, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true },
    { code: 900001, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true },
    null, null,
  ] : location === OcgLocation.MZONE ? [null, null, null, null, null] : location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_SET_CARD, location: OcgLocation.MZONE, cards: [] });
  projectionSync(duel);

  const [first, middle, last] = duel.players[0].m;
  assert.ok(first && middle && last);
  assert.notEqual(first.uid, a.uid);
  assert.notEqual(last.uid, b.uid);
  assert.equal(projectionHasCard(duel, a.uid), false);
  assert.equal(projectionHasCard(duel, b.uid), false);
  assert.equal(middle.uid, c.uid);
  assert.deepEqual([first.def.id, middle.def.id, last.def.id], ['ocg_900001', 'ocg_900003', 'ocg_900001']);
  assert.equal(new Set([first.uid, middle.uid, last.uid]).size, 3);
});

test('SHUFFLE_SET_CARD invalidates hidden field UIDs rather than guessing their permutation', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 1, 'mzone');
  const b = projectionCard(duel, 1, 'mzone');
  projectionPut(duel, a, { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE }, 0);
  projectionPut(duel, b, { controller: 1, location: OcgLocation.MZONE, sequence: 1, position: OcgPosition.FACEDOWN_DEFENSE }, 0);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 1 && location === OcgLocation.MZONE ? [
    { code: 0, position: OcgPosition.FACEDOWN_DEFENSE, owner: 1, isPublic: false },
    { code: 0, position: OcgPosition.FACEDOWN_DEFENSE, owner: 1, isPublic: false },
    null, null, null,
  ] : location === OcgLocation.MZONE ? [null, null, null, null, null] : location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];

  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_SET_CARD, location: OcgLocation.MZONE, cards: [] });
  projectionSync(duel);

  assert.ok(duel.players[1].m[0]);
  assert.ok(duel.players[1].m[1]);
  assert.notEqual(duel.players[1].m[0]?.uid, a.uid);
  assert.notEqual(duel.players[1].m[1]?.uid, b.uid);
  assert.equal(duel.byUid(a.uid), undefined);
  assert.equal(duel.byUid(b.uid), undefined);
  assert.equal(duel.players[1].m[0]?.def.name, 'Face-down card');
  assert.equal(duel.players[1].m[1]?.def.name, 'Face-down card');
});

test('SWAP moves card objects to the post-swap field locations and updates controller metadata', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 900002));
  projectionPut(duel, a, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900001);
  projectionPut(duel, b, { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900002);
  a.targetedCards = [b.uid];
  b.equipTo = a.uid;
  a.data.ctr = { 1: 2 };
  b.data.ctr = { 7: 1 };
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => {
    if (location !== OcgLocation.MZONE) return location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];
    if (controller === 0) return [
      { code: 900002, position: OcgPosition.FACEUP_ATTACK, owner: 1, isPublic: true, counters: { 7: 1 },
        equipCard: { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, targetCards: [] },
      null, null, null, null,
    ];
    return [
      { code: 900001, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true, counters: { 1: 2 },
        equipCard: null, targetCards: [{ controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }] },
      null, null, null, null,
    ];
  };

  await projectionUpdate(duel, { type: OcgMessageType.SWAP,
    // MSG_SWAP identifies each card at its original location; the authoritative snapshot below is post-swap.
    card1: { code: 900001, controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    card2: { code: 900002, controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK } });
  assert.equal(duel.players[0].m[0], b);
  assert.equal(duel.players[1].m[0], a);
  assert.equal(b.ctrl, 0);
  assert.equal(a.ctrl, 1);
  assert.equal(b.owner, 1, 'controller swap must not rewrite card ownership');
  assert.equal(a.owner, 0, 'controller swap must not rewrite card ownership');
  assert.deepEqual(a.data.ctr, { 1: 2 });
  assert.deepEqual(b.data.ctr, { 7: 1 });
  assert.equal(a.targetedCards?.[0], b.uid);
  assert.equal(b.equipTo, a.uid);

  projectionSync(duel);
  assert.equal(duel.players[0].m[0]?.uid, b.uid);
  assert.equal(duel.players[1].m[0]?.uid, a.uid);
  assert.equal(b.zone, 'mzone');
  assert.equal(b.ctrl, 0);
  assert.equal(a.ctrl, 1);
  assert.equal(b.owner, 1);
  assert.equal(a.owner, 0);
  assert.deepEqual(a.data.ctr, { 1: 2 });
  assert.deepEqual(b.data.ctr, { 7: 1 });
  assert.deepEqual(a.targetedCards, [b.uid]);
  assert.equal(b.equipTo, a.uid);
});

test('SWAP preserves already-projected card objects when the snapshot/message order is already applied', async () => {
  const duel = adapter(shuffleRows);
  const first = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const second = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 900002));
  // The projection already reflects the post-swap layout, but MSG_SWAP still carries original locations.
  projectionPut(duel, first, { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900001);
  projectionPut(duel, second, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900002);

  await projectionUpdate(duel, { type: OcgMessageType.SWAP,
    card1: { code: 900001, controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    card2: { code: 900002, controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK } });

  assert.equal(duel.players[0].m[0], second);
  assert.equal(duel.players[1].m[0], first);
  assert.equal(first.ctrl, 1);
  assert.equal(second.ctrl, 0);
});

test('SWAP invalidates ambiguous hidden identities instead of cross-wiring UIDs', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const a = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  const b = projectionCard(duel, 1, 'mzone', projectionDefinition(duel, 900002));
  projectionPut(duel, a, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE }, 900001);
  projectionPut(duel, b, { controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE }, 900002);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => {
    if (location !== OcgLocation.MZONE) return location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];
    return controller === 0
      ? [{ code: 900002, position: OcgPosition.FACEDOWN_DEFENSE, owner: 1, isPublic: false }, null, null, null, null]
      : [{ code: 900001, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false }, null, null, null, null];
  };

  await projectionUpdate(duel, { type: OcgMessageType.SWAP,
    card1: { code: 0, controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE },
    card2: { code: 0, controller: 1, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE } });
  assert.equal(duel.players[0].m[0], null);
  assert.equal(duel.players[1].m[0], null);
  assert.equal(duel.byUid(a.uid), undefined);
  assert.equal(duel.byUid(b.uid), undefined);
  projectionSync(duel);
  assert.equal(duel.players[0].m[0]?.def.id, 'ocg_900002');
  assert.equal(duel.players[1].m[0]?.def.name, 'Face-down card', 'opponent facedown identity remains private');
  assert.notEqual(duel.players[0].m[0]?.uid, a.uid);
  assert.notEqual(duel.players[1].m[0]?.uid, b.uid);
});

test('SWAP_GRAVE_DECK rebuilds Deck and Graveyard identities from the next core snapshot', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const oldDeckA = projectionCard(duel, 0, 'deck');
  const oldDeckB = projectionCard(duel, 0, 'deck');
  const oldGrave = projectionCard(duel, 0, 'gy', projectionDefinition(duel, 900001));
  const oldExtra = projectionCard(duel, 0, 'extra', projectionDefinition(duel, 900003));
  duel.players[0].deck.push(oldDeckA, oldDeckB);
  duel.players[0].gy.push(oldGrave);
  duel.players[0].extra.push(oldExtra);
  session.field = () => ({ players: [{ deck_size: 2 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.GRAVE
    ? [{ code: 900002, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true }]
    : controller === 0 && location === OcgLocation.EXTRA
      ? [{ code: 900003, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false }]
      : location === OcgLocation.SZONE ? [null, null, null, null, null, null] : location === OcgLocation.MZONE ? [null, null, null, null, null] : [];

  await projectionUpdate(duel, { type: OcgMessageType.SWAP_GRAVE_DECK, player: 0, deck_size: 2, returned_to_extra: [] });
  assert.deepEqual(duel.players[0].deck, []);
  assert.deepEqual(duel.players[0].gy, []);
  projectionSync(duel);

  assert.equal(duel.players[0].deck.length, 2);
  assert.notEqual(duel.players[0].deck[0].uid, oldDeckA.uid);
  assert.equal(duel.players[0].gy.length, 1);
  assert.equal(duel.players[0].gy[0].def.id, 'ocg_900002');
  assert.notEqual(duel.players[0].gy[0].uid, oldGrave.uid);
  assert.equal(duel.players[0].extra[0].uid, oldExtra.uid, 'unaffected Extra Deck keeps its existing UID');
  assert.equal(duel.byUid(oldDeckA.uid), undefined);
  assert.equal(duel.byUid(oldDeckB.uid), undefined);
  assert.equal(duel.byUid(oldGrave.uid), undefined);
});

test('SWAP_GRAVE_DECK invalidates Extra Deck UIDs when core marks cards returned there', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const oldExtra = projectionCard(duel, 0, 'extra', projectionDefinition(duel, 900001));
  duel.players[0].extra.push(oldExtra);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.EXTRA
    ? [{ code: 900002, position: OcgPosition.FACEDOWN_DEFENSE, owner: 0, isPublic: false }]
    : location === OcgLocation.SZONE ? [null, null, null, null, null, null] : location === OcgLocation.MZONE ? [null, null, null, null, null] : [];

  await projectionUpdate(duel, { type: OcgMessageType.SWAP_GRAVE_DECK, player: 0, deck_size: 0, returned_to_extra: [1] });
  assert.deepEqual(duel.players[0].extra, []);
  projectionSync(duel);

  assert.equal(duel.players[0].extra.length, 1);
  assert.equal(duel.players[0].extra[0].def.id, 'ocg_900002');
  assert.notEqual(duel.players[0].extra[0].uid, oldExtra.uid);
  assert.equal(duel.byUid(oldExtra.uid), undefined);
});

test('DECK_TOP resolves its offset to a physical placeholder and REVERSE_DECK invalidates reversal-only knowledge', async () => {
  const duel = adapter([tokenRow, normalRow]);
  const bottom = projectionCard(duel, 0, 'deck');
  const middle = projectionCard(duel, 0, 'deck');
  const top = projectionCard(duel, 0, 'deck');
  duel.players[0].deck.push(bottom, middle, top);

  await projectionUpdate(duel, {
    type: OcgMessageType.DECK_TOP, player: 0, count: 1, code: 1920, position: OcgPosition.FACEUP_DEFENSE,
  });
  assert.deepEqual(duel.players[0].deck.map(card => card.uid), [bottom.uid, middle.uid, top.uid]);
  assert.equal(middle.data.deckTopPublic, true, 'count=1 identifies the card one position below the current top');
  assert.equal(middle.data.deckTopVisibility, 'faceup');
  assert.equal(middle.def.name, 'Insect Monster Token');
  assert.equal(top.def.name, 'Face-down card');

  await projectionUpdate(duel, {
    type: OcgMessageType.DECK_TOP, player: 0, count: 0, code: 1504, position: OcgPosition.FACEDOWN_DEFENSE,
  });
  assert.equal(top.data.deckTopPublic, true);
  assert.equal(top.data.deckTopVisibility, 'reversed');
  assert.equal(top.def.name, 'Earthbound Spirit');

  await projectionUpdate(duel, { type: OcgMessageType.REVERSE_DECK });
  assert.deepEqual(duel.players[0].deck.map(card => card.uid), [top.uid, middle.uid, bottom.uid],
    'the placeholder projection must follow Core Deck order through a whole-Deck reversal');
  assert.equal(top.data.deckTopPublic, undefined, 'reversal-only disclosure expires when the Deck reversal changes');
  assert.equal(top.def.name, 'Face-down card');
  assert.equal(middle.data.deckTopPublic, true, 'an individually face-up card remains public through Deck reversal');
  assert.equal(middle.def.name, 'Insect Monster Token');
});

test('DECK_TOP with a positive offset follows the next card to the top after DRAW removes cards above it', async () => {
  const duel = adapter([tokenRow, normalRow]);
  const announced = projectionCard(duel, 0, 'deck');
  const drawn = projectionCard(duel, 0, 'deck');
  duel.players[0].deck.push(announced, drawn);
  duel.log = () => {};

  await projectionUpdate(duel, {
    type: OcgMessageType.DECK_TOP, player: 0, count: 1, code: 1920, position: OcgPosition.FACEDOWN_DEFENSE,
  });
  assert.equal(announced.data.deckTopPublic, true);
  assert.equal(announced.data.deckTopVisibility, 'reversed');

  await projectionUpdate(duel, {
    type: OcgMessageType.DRAW, player: 0, drawn: [{ code: 1504, position: OcgPosition.FACEDOWN_DEFENSE }],
  });

  assert.equal(duel.players[0].hand[0], drawn);
  assert.equal(duel.players[0].deck.at(-1), announced);
  assert.equal(announced.data.deckTopPublic, true, 'the announced physical card remains known when cards above it are drawn');
  assert.equal(announced.def.name, 'Insect Monster Token');
  assert.equal(drawn.data.deckTopPublic, undefined, 'a card loses its Deck-top marker when it leaves the Deck');
});

test('SHUFFLE_DECK and MOVE out of Deck invalidate the corresponding Deck-top identity', async () => {
  const duel = adapter([tokenRow, normalRow]);
  const shuffled = projectionCard(duel, 0, 'deck');
  duel.players[0].deck.push(shuffled);
  projectionSetEmitter(duel, async () => {});

  await projectionUpdate(duel, {
    type: OcgMessageType.DECK_TOP, player: 0, count: 0, code: 1920, position: OcgPosition.FACEUP_DEFENSE,
  });
  assert.equal(shuffled.data.deckTopPublic, true);
  await projectionUpdate(duel, { type: OcgMessageType.SHUFFLE_DECK, player: 0 });
  assert.equal(shuffled.data.deckTopPublic, undefined);
  assert.equal(shuffled.def.name, 'Face-down card');

  const moved = projectionCard(duel, 1, 'deck');
  duel.players[1].deck.push(moved);
  await projectionUpdate(duel, {
    type: OcgMessageType.DECK_TOP, player: 1, count: 0, code: 1920, position: OcgPosition.FACEUP_DEFENSE,
  });
  assert.equal(moved.data.deckTopPublic, true);
  await projectionUpdate(duel, {
    type: OcgMessageType.MOVE, card: 1920,
    from: { controller: 1, location: OcgLocation.DECK, sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE },
    to: { controller: 1, location: OcgLocation.GRAVE, sequence: 0, position: OcgPosition.FACEUP_ATTACK },
    reason: 0,
  });
  assert.equal(moved.zone, 'gy');
  assert.equal(moved.data.deckTopPublic, undefined);
  assert.equal(moved.def.name, 'Insect Monster Token', 'the Graveyard remains public after the Deck-top marker is removed');
});

test('RELOAD_FIELD remains a marker; the following snapshot performs the actual reload', async () => {
  const duel = adapter(shuffleRows);
  const session = projectionSession(duel);
  const old = projectionCard(duel, 0, 'mzone', projectionDefinition(duel, 900001));
  projectionPut(duel, old, { controller: 0, location: OcgLocation.MZONE, sequence: 0, position: OcgPosition.FACEUP_ATTACK }, 900001);
  session.field = () => ({ players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.cards = (controller: 0 | 1, location: number) => controller === 0 && location === OcgLocation.MZONE
    ? [{ code: 900002, position: OcgPosition.FACEUP_ATTACK, owner: 0, isPublic: true }, null, null, null, null]
    : location === OcgLocation.MZONE ? [null, null, null, null, null] : location === OcgLocation.SZONE ? [null, null, null, null, null, null] : [];

  await projectionUpdate(duel, { type: OcgMessageType.RELOAD_FIELD });
  assert.equal(duel.players[0].m[0]?.uid, old.uid, 'marker itself has no embedded field data');
  projectionSync(duel);
  assert.equal(duel.players[0].m[0]?.def.id, 'ocg_900002');
  assert.equal(duel.players[0].m[0]?.uid, old.uid, 'snapshot reconciles the occupied location');
});


test('REMOVE_CARDS removes multiple pile entries in descending sequence order and clears relationships', async () => {
  const duel = adapter([normalRow]);
  const cards = Array.from({ length: 4 }, () => projectionCard(duel, 0, 'hand', projectionDefinition(duel, 1504)));
  cards.forEach((card, index) => { card.slot = index; });
  duel.players[0].hand.push(...cards);
  const [first, second, third, fourth] = cards;
  first.targetedCards = [second.uid, fourth.uid];
  third.equipTo = second.uid;
  duel.chainTargets = [second.uid, fourth.uid];
  const emitted: UIEvent[] = [];
  projectionSetEmitter(duel, async event => { emitted.push(event); });

  await projectionUpdate(duel, {
    type: OcgMessageType.REMOVE_CARDS,
    cards: [
      { controller: 0, location: OcgLocation.HAND, sequence: 1, position: OcgPosition.FACEUP_ATTACK },
      { controller: 0, location: OcgLocation.HAND, sequence: 3, position: OcgPosition.FACEUP_ATTACK },
    ],
  });

  assert.deepEqual(duel.players[0].hand.map(card => card.uid), [first.uid, third.uid]);
  assert.equal(projectionHasCard(duel, second.uid), false);
  assert.equal(projectionHasCard(duel, fourth.uid), false);
  assert.equal(first.targetedCards, undefined, 'incoming target relations to removed cards are cleared');
  assert.equal(third.equipTo, undefined, 'equip relations to removed cards are cleared');
  assert.deepEqual(duel.chainTargets, []);
  const clearEvent = emitted.at(-1);
  assert.ok(clearEvent && clearEvent.t === 'chainTargets');
  assert.deepEqual(clearEvent.cards, []);
});


test('CONFIRM_EXTRATOP reveals the Extra Deck only to the addressed player', async () => {
  const duel = adapter([normalRow]);
  const shown: Prompt[] = [];
  projectionSetAsk(duel, async prompt => { shown.push(prompt); return []; });
  const revealed = {
    controller: 0, location: OcgLocation.EXTRA, sequence: 0,
    position: OcgPosition.FACEDOWN_DEFENSE, code: 1504,
  };

  await projectionUpdate(duel, { type: OcgMessageType.CONFIRM_EXTRATOP, player: 0, cards: [revealed] });

  assert.equal(shown.length, 1);
  assert.equal(shown[0].reveal, true);
  assert.equal(shown[0].cards[0].zone, 'extra');
  assert.equal(shown[0].cards[0].def.name, 'Earthbound Spirit');
  assert.equal(projectionCardCount(duel), 0, 'temporary reveal cards must not leak into the live projection');

  await projectionUpdate(duel, {
    type: OcgMessageType.CONFIRM_EXTRATOP, player: 1,
    cards: [{ ...revealed, controller: 1 }],
  });
  assert.equal(shown.length, 1, 'the opponent must not see another player\'s private Extra Deck reveal');
});


test('MISSED_EFFECT logs only cards the local player is allowed to know', async () => {
  const duel = adapter([normalRow]);
  const own = projectionCard(duel, 0, 'hand', projectionDefinition(duel, 1504));
  const hiddenOpponent = projectionCard(duel, 1, 'hand');
  duel.players[0].hand.push(own);
  duel.players[1].hand.push(hiddenOpponent);

  await projectionUpdate(duel, {
    type: OcgMessageType.MISSED_EFFECT, controller: 0, location: OcgLocation.HAND,
    sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE, code: 1504,
  });
  assert.ok(duel.logLines.some(line => line.includes('Earthbound Spirit') && line.includes('missed its timing')));

  const before = duel.logLines.length;
  await projectionUpdate(duel, {
    type: OcgMessageType.MISSED_EFFECT, controller: 1, location: OcgLocation.HAND,
    sequence: 0, position: OcgPosition.FACEDOWN_DEFENSE, code: 1504,
  });
  assert.equal(duel.logLines.length, before, 'a hidden opponent card must not be identified by the missed-effect message');
});
