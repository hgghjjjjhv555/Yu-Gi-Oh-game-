import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dismissDialog } from '../../src/app/dialogLifecycle';

test('an open dialog is closed, not removed, so its close listener can resolve waiters', () => {
  let closed = 0, removed = 0;
  const dialog = {
    open: true,
    close() { closed++; this.open = false; },
    remove() { removed++; },
  };
  dismissDialog(dialog);
  assert.equal(closed, 1);
  assert.equal(removed, 0);
});

test('a dialog that is already closed can be removed directly', () => {
  let removed = 0;
  const dialog = { open: false, close() { throw new Error('must not close'); }, remove() { removed++; } };
  dismissDialog(dialog);
  assert.equal(removed, 1);
});
