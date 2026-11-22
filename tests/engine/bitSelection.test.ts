import assert from 'node:assert/strict';
import test from 'node:test';
import { validUniqueBitSelection } from '../../src/multiplayer/bitSelection';

test('bit selection accepts ordinary distinct flags within the available mask', () => {
  assert.equal(validUniqueBitSelection([1, 4], 2, 5, 64), true);
  assert.equal(validUniqueBitSelection([2, 8], 2, 10, 64), true);
});

test('bit selection accepts OCGCore Galaxy race above the signed 32-bit boundary', () => {
  const galaxy = 2 ** 31;
  assert.equal(validUniqueBitSelection([galaxy], 1, galaxy, Number.MAX_SAFE_INTEGER), true);
  assert.equal(validUniqueBitSelection([galaxy, 1], 2, galaxy + 1, Number.MAX_SAFE_INTEGER), true);
});

test('bit selection handles BigInt masks without Number coercion', () => {
  const highFlag = 2 ** 40;
  assert.equal(validUniqueBitSelection([highFlag], 1, 1n << 40n, Number.MAX_SAFE_INTEGER), true);
});

test('bit selection rejects duplicates, compound flags, unavailable flags, and invalid masks', () => {
  assert.equal(validUniqueBitSelection([1, 1], 2, 1, 64), false);
  assert.equal(validUniqueBitSelection([3], 1, 3, 64), false);
  assert.equal(validUniqueBitSelection([2], 1, 1, 64), false);
  assert.equal(validUniqueBitSelection([2 ** 31], 1, 2 ** 31, 0x7fffffff), false);
  assert.equal(validUniqueBitSelection([1], 1, -1, 64), false);
  assert.equal(validUniqueBitSelection([1], 1, Number.MAX_SAFE_INTEGER + 1, 64), false);
  assert.equal(validUniqueBitSelection([1], 2, 1, 64), false);
});
