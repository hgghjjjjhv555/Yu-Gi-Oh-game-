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

test('bit selection accepts BigInt OcgRace flags only when explicitly enabled', () => {
  const maxRace = 0x80000000n; // OcgRace.GALAXY in the pinned wrapper
  assert.equal(validUniqueBitSelection([1n], 1, 3n, maxRace, true), true);
  assert.equal(validUniqueBitSelection([2n], 1, 3n, maxRace, true), true);
  assert.equal(validUniqueBitSelection([1n, 2n], 2, 3n, maxRace, true), true);
  assert.equal(validUniqueBitSelection([maxRace], 1, maxRace, maxRace, true), true);
  assert.equal(validUniqueBitSelection([1n], 1, 3n, maxRace), false);
});

test('BigInt race flags share duplicate, compound, availability, and enum-bound checks', () => {
  const maxRace = 0x80000000n;
  assert.equal(validUniqueBitSelection([1n, 1n], 2, 1n, maxRace, true), false);
  assert.equal(validUniqueBitSelection([1, 1n], 2, 1n, maxRace, true), false);
  assert.equal(validUniqueBitSelection([3n], 1, 3n, maxRace, true), false);
  assert.equal(validUniqueBitSelection([4n], 1, 3n, maxRace, true), false);
  assert.equal(validUniqueBitSelection([0n], 1, 1n, maxRace, true), false);
  assert.equal(validUniqueBitSelection([-1n], 1, 1n, maxRace, true), false);
  assert.equal(validUniqueBitSelection([maxRace], 1, maxRace, maxRace, true, false), true);
  assert.equal(validUniqueBitSelection([1], 1, maxRace, maxRace, true, false), false);
  assert.equal(validUniqueBitSelection([1n << 32n], 1, 1n << 32n, maxRace, true, false), false);
  assert.equal(validUniqueBitSelection([1n << 64n], 1, 1n << 64n, maxRace, true, false), false);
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
