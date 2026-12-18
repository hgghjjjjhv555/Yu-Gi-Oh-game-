import assert from 'node:assert/strict';
import { test } from 'node:test';
import createCore from 'ocgcore-wasm';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { CARDS, NO_DUEL_DATA, copyLimit } from '../../src/ocgcore/catalog';
import { STARTERS, validateDeck } from '../../src/data/decks';
import type { DeckList } from '../../src/engine/duel';
import type { Bundle } from '../../src/ocgcore/data';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));

const cardId = (name: string): string => {
  const card = CARDS.find(candidate => candidate.name === name);
  assert.ok(card, `Card catalog must contain ${name}`);
  assert.ok(!NO_DUEL_DATA.has(card.id), `${name} must have native duel-engine data`);
  return card.id;
};

test('The Flute of Summoning Dragon summons Blue-Eyes when Lord of D. is face-up', { timeout: 15000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const lord = cardId('Lord of D.');
  const flute = cardId('The Flute of Summoning Dragon');
  const blueEyes = cardId('Blue-Eyes White Dragon');
  const deck: DeckList = structuredClone(STARTERS['Seto Kaiba']);
  assert.deepEqual(validateDeck(deck), [], 'the duel fixture starts from a legal current starter');

  const core = await createCore({ sync: true });
  let activated = false;
  let selectedBlueEyes = false;

  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (activated) return SURRENDER;
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'The Flute of Summoning Dragon');
      if (!action) return SURRENDER;
      activated = true;
      return action;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
      assert.ok(target, 'Blue-Eyes must be offered as a legal Dragon in hand');
      selectedBlueEyes = true;
      return [target];
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'position') return 'atk';
    throw new Error(`Unexpected prompt ${prompt.t}`);
  }, () => {}, 8000, 0, 0);

  try {
    await duel.run(core, readBundle(), {
      hand: [flute, blueEyes],
      monsters: [lord],
      opponentMonsters: [],
      traps: [],
      extra: [],
    }, 0, { seed: ['20261216', '0', '0', '0'], exchange: async (_message, _local, answer) => answer() });

    assert.ok(activated, 'the Flute activation must be offered while Lord of D. is face-up');
    assert.ok(selectedBlueEyes, 'the Flute must offer the Dragon from hand');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Lord of D.'));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'),
      'Blue-Eyes must be Special Summoned to the field');
  } finally {
    duel.stop();
  }
});

test('Monster Reborn is Limited to one copy and remains accepted by the deck editor', () => {
  const monsterReborn = cardId('Monster Reborn');
  assert.equal(copyLimit(CARDS.find(card => card.id === monsterReborn)!), 1);

  const starter = STARTERS['Seto Kaiba'];
  assert.ok(starter, 'Seto Kaiba starter deck must exist');
  assert.equal(starter.main.filter(id => id === monsterReborn).length, 1);
  assert.deepEqual(validateDeck(starter), [], 'one Monster Reborn copy must be legal in a current starter');

  const duplicateMain = [...starter.main];
  const replacementIndex = duplicateMain.findIndex(id => id !== monsterReborn);
  assert.notEqual(replacementIndex, -1);
  duplicateMain.splice(replacementIndex, 1);
  duplicateMain.push(monsterReborn);
  assert.equal(duplicateMain.length, starter.main.length, 'the duplicate-copy fixture preserves deck size');

  const duplicateErrors = validateDeck({ main: duplicateMain, extra: [...starter.extra] });
  assert.ok(duplicateErrors.some(error => /Monster Reborn/i.test(error)),
    'the deck editor must reject a second Monster Reborn copy independently of deck-size rules');
});
