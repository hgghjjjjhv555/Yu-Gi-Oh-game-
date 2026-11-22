import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('multiplayer documentation matches lobby timing, peer cap and subscription window', () => {
  const source = fs.readFileSync('src/multiplayer/lobby.ts', 'utf8');
  const docs = fs.readFileSync('docs/MULTIPLAYER.md', 'utf8');
  const constants = source.match(/const HEARTBEAT_MS\s*=\s*(\d+),\s*EXPIRE_MS\s*=\s*(\d+),\s*MAX_AGE_S\s*=\s*(\d+),\s*MAX_PEERS\s*=\s*(\d+)/);
  assert.ok(constants, 'presence constants remain grouped and documented');
  const [, heartbeatMs, expireMs, maxAgeSeconds, maxPeers] = constants!;
  assert.match(docs, new RegExp(`every ${Number(heartbeatMs) / 1000} s`));
  assert.match(docs, new RegExp(`drop off after ${Number(expireMs) / 1000} s`));
  assert.ok(docs.includes(`accepts up to ${maxPeers} peers`));
  assert.ok(docs.includes(`events older than ${maxAgeSeconds} s are ignored`));
});
