import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_BASE, cardArtworkUrl, animeCards, cardBackUrl } from '../../src/ui/animeCard';

test('official card artwork uses the canonical resized full-card URL', () => {
  const expectedSize = CARD_BASE.includes('wsrv.nl') ? '&w=320&output=webp' : '';
  assert.equal(cardArtworkUrl('89631139'), `${CARD_BASE}89631139.jpg${expectedSize}`);
});

test('the application exposes only the official card presentation', () => {
  assert.equal(animeCards(), false);
  assert.equal(cardBackUrl(), '/ui/card-back.png');
});
