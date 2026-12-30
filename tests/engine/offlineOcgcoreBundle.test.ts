import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyLocalOcgcoreBundle } from '../../scripts/offlineOcgcoreBundle.mjs';

test('the local OCGCore duel runtime is complete, pinned and byte-verified', () => {
  const bundle = verifyLocalOcgcoreBundle();
  assert.equal(bundle.ok, true, bundle.reason);
  assert.ok(bundle.cards >= 1000);
  assert.ok(bundle.scripts > 1);
  assert.ok(bundle.bytes > 0);
  assert.match(bundle.sha256, /^[a-f0-9]{64}$/);
  assert.match(bundle.sourceFingerprint, /^[a-f0-9]{64}$/);
});
