import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_BASE, cardArtworkUrl, animeCards, cardBackUrl } from '../../src/ui/animeCard';

test('official card artwork resolves to the bundled same-origin WebP asset', () => {
  assert.equal(CARD_BASE, '/card-artwork/cards/');
  assert.equal(cardArtworkUrl('89631139'), 'https://localhost/card-artwork/cards/89631139.webp');
});

test('the application exposes only the official card presentation', () => {
  assert.equal(animeCards(), false);
  assert.equal(cardBackUrl(), '/ui/card-back.png');
});
