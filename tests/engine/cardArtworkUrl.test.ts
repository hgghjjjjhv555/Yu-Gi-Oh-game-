import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_BASE, CROPPED_BASE, cardArtworkUrl } from '../../src/ui/animeCard';

test('official card artwork uses the same canonical resized URL in all renderers', () => {
  const expectedSize = CARD_BASE.includes('wsrv.nl') ? '&w=320&output=webp' : '';
  assert.equal(cardArtworkUrl('89631139'), `${CARD_BASE}89631139.jpg${expectedSize}`);
});

test('Anime artwork uses its cropped endpoint and the shared WebP cache URL', () => {
  const expectedSize = CARD_BASE.includes('wsrv.nl') ? '&w=420&output=webp' : '';
  assert.equal(cardArtworkUrl('89631139', true), `${CROPPED_BASE}89631139.jpg${expectedSize}`);
  assert.notEqual(cardArtworkUrl('89631139'), cardArtworkUrl('89631139', true));
});
