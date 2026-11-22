import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OcgMessageType, OcgResponseType } from 'ocgcore-wasm';
import { decision } from '../../src/ocgcore/choices';

test('SELECT_CARD choice metadata preserves offered-card indexes and bounds', () => {
  const message = {
    type: OcgMessageType.SELECT_CARD,
    player: 0,
    selects: [{ code: 100, release_param: 1 }, { code: 200, release_param: 1 }],
    min: 1,
    max: 1,
    can_cancel: true,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.deepEqual(prompt.selection?.labels, ['100', '200']);
  assert.equal(prompt.selection?.valid([0]), true);
  assert.equal(prompt.selection?.valid([1]), true);
  assert.equal(prompt.selection?.valid([]), false);
  assert.equal(prompt.selection?.valid([0, 1]), false);
  assert.deepEqual(prompt.selection?.response([1]), { type: OcgResponseType.SELECT_CARD, indicies: [1] });
  assert.deepEqual(prompt.choices[0]?.response, { type: OcgResponseType.SELECT_CARD, indicies: null });
});

test('SELECT_UNSELECT_CARD choice indexes distinguish selectable and removable cards', () => {
  const message = {
    type: OcgMessageType.SELECT_UNSELECT_CARD,
    player: 0,
    select_cards: [{ code: 100, release_param: 1 }],
    unselect_cards: [{ code: 200, release_param: 1 }],
    can_finish: true,
    can_cancel: false,
  } as Parameters<typeof decision>[0];
  const prompt = decision(message, code => String(code));
  assert.deepEqual(prompt.choices.map(choice => choice.response), [
    { type: OcgResponseType.SELECT_UNSELECT_CARD, index: 0 },
    { type: OcgResponseType.SELECT_UNSELECT_CARD, index: 1 },
    { type: OcgResponseType.SELECT_UNSELECT_CARD, index: null },
  ]);
});
