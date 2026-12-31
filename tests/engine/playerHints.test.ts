import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyPlayerHint } from '../../src/ui/playerHints';

test('PLAYER_HINT state preserves full 64-bit IDs and keeps simultaneous hints independent', () => {
  const first = 9_007_199_254_741_117n;
  const second = 18_446_744_073_709_551_001n;
  let state = new Map<string, string>();
  state = applyPlayerHint(state, { descriptionId: first, text: 'Cannot Special Summon', active: true }, 'Effect hint active.');
  state = applyPlayerHint(state, { descriptionId: second, text: 'Cannot attack', active: true }, 'Effect hint active.');
  assert.deepEqual([...state.entries()], [
    [first.toString(), 'Cannot Special Summon'],
    [second.toString(), 'Cannot attack'],
  ]);
  state = applyPlayerHint(state, { descriptionId: first, active: false }, 'Effect hint active.');
  assert.deepEqual([...state.entries()], [[second.toString(), 'Cannot attack']]);
});

test('PLAYER_HINT add with an unavailable description stays visible until its matching remove arrives', () => {
  const id = 9_007_199_254_741_119n;
  let state = new Map<string, string>();
  state = applyPlayerHint(state, { descriptionId: id, active: true }, 'An effect hint is active.');
  assert.equal(state.get(id.toString()), 'An effect hint is active.');
  state = applyPlayerHint(state, { descriptionId: id, active: false }, 'An effect hint is active.');
  assert.equal(state.has(id.toString()), false);
});

test('PLAYER_HINT removal is idempotent and does not clear unrelated descriptions', () => {
  const a = 9_007_199_254_741_121n;
  const b = 9_007_199_254_741_123n;
  const state = new Map([[a.toString(), 'A'], [b.toString(), 'B']]);
  const once = applyPlayerHint(state, { descriptionId: a, active: false }, 'fallback');
  const twice = applyPlayerHint(once, { descriptionId: a, active: false }, 'fallback');
  assert.deepEqual([...twice.entries()], [[b.toString(), 'B']]);
  assert.deepEqual([...state.entries()], [[a.toString(), 'A'], [b.toString(), 'B']], 'input state is not mutated');
});
