import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OPPONENTS, STARTERS, countDeckKind, loadDecks, saveDecks, sortDeckIds, validateDeck } from '../../src/data/decks';
import { CARD_MAP as ENGINE_CARD_MAP, getCard, getToken } from '../../src/data/cards';
import { CARD_ID_ALIAS_TO_CANONICAL, CARD_MAP as OCG_CARD_MAP, NO_DUEL_DATA, cardIdentityKey, copyLimit, DECK_EDITOR_HIDDEN_CARD_IDS, getCard as getOcgCard } from '../../src/ocgcore/catalog';
import { YGO_CATALOG } from '../../src/data/ygoCatalog';
import { PREVIOUS_PREMADE } from '../../src/data/premadeDecks';

test('official non-game ticket cards stay outside the playable runtime catalog', () => {
  const source = YGO_CATALOG.find(card => card.name === "Glory of the King's Hand");
  assert.ok(source, 'the historical source catalog should retain the non-game card');
  const id = `ygo_${source.code}`;
  assert.equal(ENGINE_CARD_MAP[id], undefined);
  assert.equal(OCG_CARD_MAP[id], undefined);
  assert.ok(validateDeck({ main: [id], extra: [] }, { enforceBanlist: false })
    .some(error => error.includes('Unknown card')));
});

test('runtime cards without pinned OCGCore data remain blocked from duel decks', () => {
  const expectedIds = [
    'ygo_105925', 'ygo_105929', 'ygo_106533', 'ygo_106534',
    'ygo_106958', 'ygo_106959', 'ygo_107374', 'ygo_107375',
  ];
  assert.deepEqual([...NO_DUEL_DATA].sort(), expectedIds);
  for (const id of expectedIds) {
    assert.ok(OCG_CARD_MAP[id], `${id} must remain in the reference catalog`);
    const errors = validateDeck({ main: [id], extra: [] }, { enforceBanlist: false });
    assert.ok(errors.some(error => error.includes('cannot be used in duels')),
      `${id} must be rejected because its pinned OCGCore card data is unavailable`);
  }
});

test('premade decks are distinct, legal, and match their opponents', () => {
  assert.equal(OPPONENTS.some(opponent => opponent.id === 'gravekeeper'), false);
  assert.equal(STARTERS['Gravekeeper'], undefined);
  assert.equal(Object.keys(STARTERS).length, OPPONENTS.length);
  assert.equal(new Set(OPPONENTS.map(opponent => JSON.stringify(opponent.deck))).size, OPPONENTS.length);
  assert.ok(new Set(OPPONENTS.map(opponent => opponent.deck.main.length)).size >= 4);
  for (const opponent of OPPONENTS) {
    assert.deepEqual(validateDeck(opponent.deck, { enforceBanlist: false }), [], opponent.name);
    assert.deepEqual(STARTERS[opponent.name], opponent.deck);
  }
  assert.equal(STARTERS['Seto Kaiba'].main.some(id => getCard(id).name === 'Baby Dragon'), false);
  assert.ok(STARTERS['Joey Wheeler'].main.some(id => getCard(id).name === 'Baby Dragon'));
  for (const name of ['Jaden Yuki', 'Jaden Yuki - Neo Space']) {
    const deck = STARTERS[name];
    assert.ok(deck.main.some(id => getCard(id).name === 'Elemental Hero Neos'), name);
    assert.ok(deck.main.some(id => getCard(id).name === 'Neo-Spacian Aqua Dolphin'), name);
    assert.ok(deck.extra.some(id => getCard(id).name === 'Elemental Hero Aqua Neos'), name);
  }
});

test('the removed Gravekeeper deck is deleted from saved decks', () => {
  const values = new Map<string, string>([
    ['arcana-duel.ygo.decks.premade-v2', JSON.stringify({ Gravekeeper: { main: [], extra: [] }, Custom: { main: [], extra: [] } })],
    ['arcana-duel.ygo.starters-seen.premade-v2', JSON.stringify(Object.keys(STARTERS))],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } } });
  try {
    const decks = loadDecks();
    assert.equal(decks['Gravekeeper'], undefined);
    assert.ok(decks['Custom']);
    assert.equal(JSON.parse(values.get('arcana-duel.ygo.decks.premade-v2')!)['Gravekeeper'], undefined);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});


test('a custom non-empty deck named Gravekeeper is not deleted during legacy migration', () => {
  const custom = { main: ['ygo_1', 'ygo_2'], extra: [] };
  const values = new Map<string, string>([
    ['arcana-duel.ygo.decks.premade-v2', JSON.stringify({ Gravekeeper: custom, Custom: { main: ['ygo_3'], extra: [] } })],
    ['arcana-duel.ygo.starters-seen.premade-v2', JSON.stringify(Object.keys(STARTERS))],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  } });
  try {
    assert.deepEqual(loadDecks()['Gravekeeper'], custom);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('an untouched previous Jaden deck upgrades to include Neos', () => {
  const old = PREVIOUS_PREMADE.filter(opponent => opponent.id === 'jaden').at(-1)!;
  const values = new Map<string, string>([
    ['arcana-duel.ygo.decks.premade-v2', JSON.stringify({ 'Jaden Yuki': old.deck })],
    ['arcana-duel.ygo.starters-seen.premade-v2', JSON.stringify(PREVIOUS_PREMADE.map(opponent => opponent.name))],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } } });
  try {
    assert.deepEqual(loadDecks()['Jaden Yuki'], STARTERS['Jaden Yuki']);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('only untouched previous premades are upgraded, while custom edits remain', () => {
  const oldYugi = PREVIOUS_PREMADE.find(opponent => opponent.id === 'yugi')!.deck;
  const oldKaiba = structuredClone(PREVIOUS_PREMADE.find(opponent => opponent.id === 'kaiba')!.deck);
  oldKaiba.main.pop();
  const values = new Map<string, string>([
    ['arcana-duel.ygo.decks.premade-v2', JSON.stringify({ 'Yugi Muto': oldYugi, 'Seto Kaiba': oldKaiba })],
    ['arcana-duel.ygo.starters-seen.premade-v2', JSON.stringify(PREVIOUS_PREMADE.map(opponent => opponent.name))],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } } });
  try {
    const decks = loadDecks();
    assert.deepEqual(decks['Yugi Muto'], STARTERS['Yugi Muto']);
    assert.deepEqual(decks['Seto Kaiba'], oldKaiba);
    assert.deepEqual(decks['Chazz Princeton'], STARTERS['Chazz Princeton']);
    assert.equal(decks['Joey Wheeler'], undefined);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('premade reset leaves legacy saved decks intact and saves subsequent edits', () => {
  const values = new Map<string, string>([['arcana-duel.ygo.decks', '{"Old Deck":{"main":[],"extra":[]} }']]);
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  try {
    const decks = loadDecks();
    assert.ok(decks['Seto Kaiba']);
    assert.equal(decks['Old Deck'], undefined);
    delete decks['Seto Kaiba'];
    assert.equal(saveDecks(decks), true);
    assert.equal(loadDecks()['Seto Kaiba'], undefined);
    assert.ok(values.get('arcana-duel.ygo.decks')?.includes('Old Deck'));
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});


test('a corrupt seen marker or malformed saved deck does not discard valid custom decks', () => {
  const values = new Map<string, string>([
    ['arcana-duel.ygo.decks.premade-v2', JSON.stringify({
      'My Deck': { main: ['ygo_1'], extra: [] },
      'Broken Deck': { main: null, extra: [] },
    })],
    ['arcana-duel.ygo.starters-seen.premade-v2', JSON.stringify('not-an-array')],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  } });
  try {
    const decks = loadDecks();
    assert.deepEqual(decks['My Deck'], { main: ['ygo_1'], extra: [] });
    assert.equal(decks['Broken Deck'], undefined);
    assert.ok(decks['Yugi Muto']);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('saveDecks reports quota and storage failures instead of claiming success', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => null,
    setItem: () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); },
  } });
  try {
    assert.equal(saveDecks({ 'Test Deck': { main: [], extra: [] } }), false);
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('an untouched starter from before the banlist is replaced with the legal one; an edited one is kept', () => {
  const old = PREVIOUS_PREMADE.filter(opponent => opponent.name === 'Yugi Muto').at(-1)!;
  assert.ok(PREVIOUS_PREMADE.some(opponent => opponent.name === 'Yugi Muto'
    && JSON.stringify(opponent.deck) === JSON.stringify(old.deck)), 'the saved deck is a recognised historical Yugi snapshot');
  assert.notDeepEqual(old.deck, STARTERS['Yugi Muto'], 'the historical snapshot predates the current starter');
  const edited = { main: [...old.deck.main.slice(1), old.deck.main[0], old.deck.main[0]].slice(0, 41), extra: old.deck.extra };
  const values = new Map<string, string>([
    ['arcana-duel.ygo.decks.premade-v2', JSON.stringify({ 'Yugi Muto': old.deck, 'Seto Kaiba': edited })],
    ['arcana-duel.ygo.starters-seen.premade-v2', JSON.stringify(Object.keys(STARTERS))],
  ]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } } });
  try {
    const decks = loadDecks();
    assert.deepEqual(decks['Yugi Muto'], STARTERS['Yugi Muto']);
    assert.deepEqual(validateDeck(decks['Yugi Muto']), []);
    assert.deepEqual(decks['Seto Kaiba'], edited, "a player's own changes are never overwritten");
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});


test('card and token catalog maps do not expose inherited prototype properties', () => {
  assert.equal(Object.getPrototypeOf(ENGINE_CARD_MAP), null);
  assert.equal(Object.getPrototypeOf(OCG_CARD_MAP), null);
  for (const id of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    assert.equal(ENGINE_CARD_MAP[id], undefined, `engine catalog leaked ${id}`);
    assert.equal(OCG_CARD_MAP[id], undefined, `OCG catalog leaked ${id}`);
    assert.throws(() => getCard(id), /Unknown card/);
    assert.throws(() => getOcgCard(id), /Unknown card/);
    assert.throws(() => getToken(id), /Unknown token/);
  }
  assert.ok(getCard(STARTERS['Yugi Muto'].main[0]));
  assert.ok(getOcgCard(STARTERS['Yugi Muto'].main[0]));
});

test('starter migration marker is not committed when deck persistence fails', () => {
  const key = 'arcana-duel.ygo.decks.premade-v2';
  const seenKey = 'arcana-duel.ygo.starters-seen.premade-v2';
  const initial = { 'Yugi Muto': STARTERS['Yugi Muto'] };
  const values = new Map<string, string>([[key, JSON.stringify(initial)]]);
  let rejectDeckWrite = true;
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (name: string) => values.get(name) ?? null,
    setItem: (name: string, value: string) => {
      if (name === key && rejectDeckWrite) throw new DOMException('Quota exceeded', 'QuotaExceededError');
      values.set(name, value);
    },
  } });
  try {
    const first = loadDecks();
    assert.ok(first['Seto Kaiba'], 'the in-memory migration can still be used in this session');
    assert.equal(values.get(seenKey), undefined, 'a failed deck write must not commit the seen marker');
    assert.equal(JSON.parse(values.get(key)!)['Seto Kaiba'], undefined, 'failed storage keeps its old deck data');

    rejectDeckWrite = false;
    const second = loadDecks();
    assert.ok(second['Seto Kaiba'], 'the next launch retries and restores missing starters');
    assert.ok(JSON.parse(values.get(key)!)['Seto Kaiba'], 'the successful retry persists the starter deck');
    assert.ok(JSON.parse(values.get(seenKey)!).includes('Seto Kaiba'), 'the marker is written after the decks');
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('unknown saved card IDs remain repairable and do not break deck sorting or counts', () => {
  const unknown = 'missing_card_id';
  const known = STARTERS['Yugi Muto'].main[0];
  const deck = { main: [unknown, known], extra: [] };
  assert.deepEqual(sortDeckIds(deck.main), [known, unknown]);
  assert.equal(countDeckKind(deck.main, getCard(known).kind), 1);
  assert.ok(validateDeck(deck).some(error => error.includes('Unknown card')));

  const key = 'arcana-duel.ygo.decks.premade-v2';
  const values = new Map<string, string>([[key, JSON.stringify({ 'Old Deck': deck })]]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (name: string) => values.get(name) ?? null,
    setItem: (name: string, value: string) => { values.set(name, value); },
  } });
  try {
    const loaded = loadDecks();
    assert.deepEqual(loaded['Old Deck'], deck, 'loading must not silently discard an unrecognized entry');
    assert.equal(saveDecks(loaded), true);
    assert.deepEqual(loadDecks()['Old Deck'], deck, 'saving and reloading preserves the entry until the player removes it');
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});


test('legacy catalog aliases keep saved IDs but share canonical physical identity', () => {
  for (const [alias, canonical] of Object.entries(CARD_ID_ALIAS_TO_CANONICAL)) {
    assert.equal(cardIdentityKey(alias), cardIdentityKey(canonical), `${alias} and ${canonical} must share one OCGCore identity`);
    assert.ok(DECK_EDITOR_HIDDEN_CARD_IDS.has(alias), `${alias} must not appear as a duplicate Deck Editor entry`);
    assert.equal(getOcgCard(alias).id, alias, 'existing saved IDs remain valid and unchanged');
    assert.equal(getOcgCard(canonical).id, canonical, 'canonical IDs remain unchanged');
  }
});

test('deck validation counts legacy aliases and canonical IDs as one physical card', () => {
  const alias = 'ygo_720', canonical = 'ygo_104727';
  const original = STARTERS['Yugi Muto'];
  const withoutRitual = original.main.filter(id => cardIdentityKey(id) !== cardIdentityKey(alias));
  const threeCopies = { main: [...withoutRitual, alias, canonical, alias], extra: [...original.extra] };
  assert.deepEqual(validateDeck(threeCopies, { enforceBanlist: false }), [],
    'three copies split across old and canonical IDs remain legal');
  const fourCopies = { main: [...withoutRitual, alias, canonical, alias, canonical], extra: [...original.extra] };
  assert.ok(validateDeck(fourCopies, { enforceBanlist: false }).some(error => error.includes('copies (limit 3)')),
    'four IDs for one passcode must breach the shared copy limit');
});

test('a passcode alias inherits the strictest per-card limit in its identity group', () => {
  const alias = OCG_CARD_MAP['ygo_720'];
  const previous = alias.limit;
  alias.limit = 1;
  try {
    assert.equal(copyLimit(OCG_CARD_MAP['ygo_104727'], false), 1);
  } finally {
    if (previous === undefined) delete alias.limit;
    else alias.limit = previous;
  }
});

