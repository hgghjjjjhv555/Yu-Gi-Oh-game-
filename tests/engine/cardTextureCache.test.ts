import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardTexturePolicy, PinnedLruTextureCache } from '../../src/ui/cardTextureCache';

test('2 GB devices use conservative card texture loading and cache limits', () => {
  const policy = cardTexturePolicy(2, 8);
  assert.equal(policy.lowMemory, true);
  assert.equal(policy.parallelRequests, 2);
  assert.equal(policy.cacheBytes, 12 * 1024 * 1024);
});

test('device policy falls back conservatively when deviceMemory is unavailable', () => {
  assert.equal(cardTexturePolicy(undefined, 4).lowMemory, true);
  assert.equal(cardTexturePolicy(undefined, 8).lowMemory, false);
});

test('pinned textures survive pressure while the least-recently-used unpinned texture is evicted', () => {
  const removed: string[] = [];
  const cache = new PinnedLruTextureCache(10, key => removed.push(key));
  cache.touch('field', 4);
  cache.touch('graveyard', 4);
  cache.retain('field');
  cache.touch('hand', 4);
  assert.deepEqual(removed, ['graveyard']);
  assert.equal(cache.estimatedBytes, 8);
  cache.release('field');
  cache.touch('next', 6);
  assert.deepEqual(removed, ['graveyard', 'field']);
  assert.equal(cache.estimatedBytes, 10);
});

test('multiple live images pin one texture until the final image releases it', () => {
  const removed: string[] = [];
  const cache = new PinnedLruTextureCache(4, key => removed.push(key));
  cache.retain('shared');
  cache.retain('shared');
  cache.touch('shared', 6);
  cache.release('shared');
  assert.deepEqual(removed, []);
  cache.release('shared');
  assert.deepEqual(removed, ['shared']);
  assert.equal(cache.estimatedBytes, 0);
});

test('textures over budget remain while pinned and are evicted when released', () => {
  const removed: string[] = [];
  const cache = new PinnedLruTextureCache(5, key => removed.push(key));
  cache.retain('active');
  cache.touch('active', 9);
  assert.equal(cache.estimatedBytes, 9);
  assert.deepEqual(removed, []);
  cache.release('active');
  assert.equal(cache.estimatedBytes, 0);
  assert.deepEqual(removed, ['active']);
});
