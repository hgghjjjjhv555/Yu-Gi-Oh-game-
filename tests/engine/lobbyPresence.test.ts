import test from 'node:test';
import assert from 'node:assert/strict';
import { allowPresence } from '../../src/multiplayer/lobbyPresence';

test('an unknown presence at peer capacity is rejected without allocating a rate entry', () => {
  const peers = new Map([['peer-a', {}], ['peer-b', {}]]);
  const rate = new Map<string, number>();

  assert.equal(allowPresence('overflow-peer', peers, rate, 10_000, 2, 2_000), false);
  assert.equal(rate.size, 0);
});

test('a known peer can refresh presence at capacity, subject to its rate limit', () => {
  const peers = new Map([['peer-a', {}], ['peer-b', {}]]);
  const rate = new Map<string, number>();

  assert.equal(allowPresence('peer-a', peers, rate, 10_000, 2, 2_000), true);
  assert.equal(rate.get('peer-a:presence'), 10_000);
  assert.equal(allowPresence('peer-a', peers, rate, 11_000, 2, 2_000), false);
  assert.equal(rate.size, 1);
  assert.equal(allowPresence('peer-a', peers, rate, 12_000, 2, 2_000), true);
  assert.equal(rate.get('peer-a:presence'), 12_000);
});

test('new peers are admitted and rate-limited while there is capacity', () => {
  const peers = new Map([['peer-a', {}]]);
  const rate = new Map<string, number>();

  assert.equal(allowPresence('peer-b', peers, rate, 10_000, 2, 2_000), true);
  assert.equal(rate.get('peer-b:presence'), 10_000);
});
