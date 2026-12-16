import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OcgMessageType, type OcgMessage } from 'ocgcore-wasm';
import { decision } from '../../src/ocgcore/choices';

function selectSumDecision() {
  const message = {
    type: OcgMessageType.SELECT_SUM,
    selects: [
      { code: 1001, amount: 2 },
      { code: 1002, amount: 3 },
      { code: 1003, amount: 2 },
    ],
    selects_must: [],
    amount: 4,
    min: 2,
    max: 2,
    select_max: false,
  } as unknown as OcgMessage;
  const mapped = decision(message, code => 'Card ' + code);
  assert.ok(mapped.selection, 'SELECT_SUM must map to a selectable response');
  return mapped.selection;
}

test('SELECT_SUM accepts a legal unique pair in either UI order', () => {
  const selection = selectSumDecision();
  assert.equal(selection.valid([0, 2]), true);
  assert.equal(selection.valid([2, 0]), true);
});

test('SELECT_SUM rejects duplicate indices even when their values reach the exact sum', () => {
  const selection = selectSumDecision();
  assert.equal(selection.valid([0, 0]), false);
});

test('SELECT_SUM rejects negative and out-of-range indices without dereferencing missing cards', () => {
  const selection = selectSumDecision();
  assert.equal(selection.valid([0, -1]), false);
  assert.equal(selection.valid([0, 3]), false);
});

test('SELECT_SUM rejects fractional indices and non-array input', () => {
  const selection = selectSumDecision();
  assert.equal(selection.valid([0, 1.5]), false);
  assert.equal(selection.valid(null as unknown as number[]), false);
});
