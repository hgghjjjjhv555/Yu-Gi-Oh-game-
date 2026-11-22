import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectionOptions } from '../../src/ocgcore/selectionOptions';

test('ordered card selections show the actual chosen sequence', () => {
  assert.deepEqual(selectionOptions(['A', 'B', 'C'], [2, 0], true), ['2. ✓ A', 'B', '1. ✓ C']);
});

test('removing a selected card renumbers the remaining order', () => {
  assert.deepEqual(selectionOptions(['A', 'B', 'C'], [1], true), ['A', '1. ✓ B', 'C']);
});

test('ordinary multi-selection keeps simple check marks', () => {
  assert.deepEqual(selectionOptions(['A', 'B'], [1], false), ['A', '✓ B']);
});
