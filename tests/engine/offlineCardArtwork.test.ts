import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getOfflineArtworkInventory } from '../../src/app/offlineCardArtwork';

test('offline artwork inventory includes the full canonical local card and field-mat set', () => {
  const inventory = getOfflineArtworkInventory();
  const full = inventory.filter(item => item.type === 'full');
  const cropped = inventory.filter(item => item.type === 'cropped');

  assert.equal(full.length, 3190);
  assert.equal(cropped.length, 36);
  assert.equal(new Set(full.map(item => item.passcode)).size, 3190);
  assert.equal(new Set(cropped.map(item => item.passcode)).size, 36);
  assert.ok(inventory.every(item => /^\d{1,10}$/.test(item.passcode)));
  assert.ok(inventory.every(item => item.type === 'full' || item.type === 'cropped'));
});
