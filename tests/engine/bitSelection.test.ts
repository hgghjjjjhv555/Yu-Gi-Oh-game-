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

test('bit selection accepts BigInt race flags only when explicitly enabled', () => {
  assert.equal(validUniqueBitSelection([1n], 1, 3n, Number.MAX_SAFE_INTEGER, true), true);
  assert.equal(validUniqueBitSelection([2n], 1, 3n, Number.MAX_SAFE_INTEGER, true), true);
  assert.equal(validUniqueBitSelection([1n, 2n], 2, 3n, Number.MAX_SAFE_INTEGER, true), true);
  assert.equal(validUniqueBitSelection([0x80000000n], 1, 0x80000000n, Number.MAX_SAFE_INTEGER, true), true);
  assert.equal(validUniqueBitSelection([1n << 40n], 1, 1n << 40n, Number.MAX_SAFE_INTEGER, true), true);
  assert.equal(validUniqueBitSelection([1n], 1, 3n, Number.MAX_SAFE_INTEGER), false);
});

test('BigInt flags share duplicate, compound, availability, and bound checks', () => {
  assert.equal(validUniqueBitSelection([1n, 1n], 2, 1n, Number.MAX_SAFE_INTEGER, true), false);
  assert.equal(validUniqueBitSelection([1, 1n], 2, 1n, Number.MAX_SAFE_INTEGER, true), false);
  assert.equal(validUniqueBitSelection([3n], 1, 3n, Number.MAX_SAFE_INTEGER, true), false);
  assert.equal(validUniqueBitSelection([4n], 1, 3n, Number.MAX_SAFE_INTEGER, true), false);
  assert.equal(validUniqueBitSelection([0n], 1, 1n, Number.MAX_SAFE_INTEGER, true), false);
  assert.equal(validUniqueBitSelection([-1n], 1, 1n, Number.MAX_SAFE_INTEGER, true), false);
  assert.equal(validUniqueBitSelection([1n << 63n], 1, 1n << 63n, Number.MAX_SAFE_INTEGER, true), true);
  assert.equal(validUniqueBitSelection([1n << 64n], 1, 1n << 64n, Number.MAX_SAFE_INTEGER, true), false);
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
