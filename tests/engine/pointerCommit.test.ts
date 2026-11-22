import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPointerReleaseValid } from '../../src/ui/pointerCommit';

test('normal pointer releases may commit', () => {
  assert.equal(isPointerReleaseValid({}), true);
  assert.equal(isPointerReleaseValid({ wasCanceled: false }), true);
});

test('browser-canceled touch releases never commit', () => {
  assert.equal(isPointerReleaseValid({ wasCanceled: true }), false);
});
