import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ocgcoreWasmIdentity } from '../../scripts/ocgcoreRuntimeIdentity.mjs';

const integrity = 'sha512-example-integrity-token';

test('duel bundle identity includes the exact locked OCGCore WASM version and integrity', () => {
  assert.equal(ocgcoreWasmIdentity({
    packages: { 'node_modules/ocgcore-wasm': { version: '0.1.6', integrity } },
  }), `0.1.6:${integrity}`);
});

test('duel bundle identity rejects an unlocked or incomplete OCGCore runtime', () => {
  assert.throws(() => ocgcoreWasmIdentity({ packages: {} }), /does not pin ocgcore-wasm/);
  assert.throws(() => ocgcoreWasmIdentity({ packages: { 'node_modules/ocgcore-wasm': { version: '0.1.6' } } }), /version and integrity/);
});

test('duel bundle identity rejects malformed lockfile structures', () => {
  assert.throws(() => ocgcoreWasmIdentity(null), /must contain an object/);
  assert.throws(() => ocgcoreWasmIdentity({}), /no package records/);
});
