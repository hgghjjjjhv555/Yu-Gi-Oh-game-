import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARDS } from '../../src/ocgcore/catalog';
import { cardImagePasscode } from '../../src/data/cardImages';
import { cardArtworkUrl } from '../../src/ui/animeCard';
import { cardArtworkSources } from '../../src/ui/cardArtworkCatalog';

test('local artwork source catalog covers every unique passcode-backed playable card', () => {
  const passcodes = CARDS
    .map(card => cardImagePasscode(card.id))
    .filter((passcode): passcode is string => !!passcode);
  const sources = cardArtworkSources();
  assert.equal(sources.length, 3151,
    'review the local artwork pack manifest when the playable catalog changes');
  assert.equal(new Set(sources).size, sources.length);
  assert.deepEqual(sources, [...new Set(passcodes.map(cardArtworkUrl))]);
  assert.ok(sources.every(source => /^https:\/\//.test(source) && source.endsWith('&w=320&output=webp')));
});
