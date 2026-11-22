import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSetShuffleScope, mergeSetShuffleScopes } from '../../src/ocgcore/setShuffleScope';

const MZONE = 4;
const SZONE = 8;

const pair = (controller: 0 | 1, from: number, to: number) => ({
  from: { controller, location: MZONE, sequence: from },
  to: { controller, location: MZONE, sequence: to },
});

test('set-shuffle scope records only controllers and field slots named by from/to', () => {
  assert.deepEqual(createSetShuffleScope(MZONE, [pair(0, 1, 3)], MZONE, SZONE), {
    all: false, sequences: [[1, 3], []],
  });
});

test('set-shuffle scope is symmetric for the other controller', () => {
  assert.deepEqual(createSetShuffleScope(SZONE, [{
    from: { controller: 1, location: SZONE, sequence: 5 },
    to: { controller: 1, location: SZONE, sequence: 2 },
  }], MZONE, SZONE), { all: false, sequences: [[], [2, 5]] });
});

test('malformed, empty, and out-of-range shuffle payloads fall back to full reconciliation', () => {
  assert.equal(createSetShuffleScope(MZONE, [], MZONE, SZONE).all, true);
  assert.equal(createSetShuffleScope(MZONE, [{ ...pair(0, 0, 1), to: { controller: 0, location: MZONE, sequence: 5 } }], MZONE, SZONE).all, true);
  assert.equal(createSetShuffleScope(MZONE, [{ from: null as never, to: pair(0, 0, 1).to }], MZONE, SZONE).all, true);
});

test('multiple shuffle messages merge affected slots without dropping prior scope', () => {
  const first = createSetShuffleScope(MZONE, [pair(0, 0, 1)], MZONE, SZONE);
  const second = createSetShuffleScope(MZONE, [pair(1, 2, 4)], MZONE, SZONE);
  assert.deepEqual(mergeSetShuffleScopes(first, second), { all: false, sequences: [[0, 1], [2, 4]] });
  assert.equal(mergeSetShuffleScopes(first, { all: true, sequences: [[], []] }).all, true);
});
