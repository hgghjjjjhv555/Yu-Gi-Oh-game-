import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { resolve } from 'node:path';

const restoreScript = resolve(process.cwd(), 'scripts/restore-private-card-pack.mjs');

test('private card pack restore fails closed without explicit local artifact and RSA private key', () => {
  const result = spawnSync(process.execPath, [restoreScript], {
    cwd: process.cwd(),
    env: { ...process.env },
    encoding: 'utf8',
    timeout: 10_000,
  });
  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.match(result.stderr, /--pack-dir/);
  assert.match(result.stderr, /--private-key/);
  assert.doesNotMatch(result.stderr, /https?:\/\//i);
  assert.doesNotMatch(result.stderr, /fetch\(/i);
});
