import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LONG_PRESS_MOVE_SLOP, shouldKeepLongPress } from '../../src/ui/longPress';

test('long press tolerates minor stationary finger jitter', () => {
  assert.equal(shouldKeepLongPress(10, 10, 16, 16), true);
  assert.equal(shouldKeepLongPress(10, 10, 10 + LONG_PRESS_MOVE_SLOP, 10), true);
});

test('long press is canceled after meaningful movement in any direction', () => {
  assert.equal(shouldKeepLongPress(10, 10, 21, 10), false);
  assert.equal(shouldKeepLongPress(10, 10, 10, 22), false);
  assert.equal(shouldKeepLongPress(10, 10, 18, 18), false);
});

test('long press movement threshold can be tuned by caller', () => {
  assert.equal(shouldKeepLongPress(0, 0, 12, 0, 12), true);
  assert.equal(shouldKeepLongPress(0, 0, 13, 0, 12), false);
});
