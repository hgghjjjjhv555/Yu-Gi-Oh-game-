import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LruCache } from '../../src/app/lruCache';

test('LRU cache refreshes recency on get and evicts the least recently used entry', () => {
  const cache = new LruCache<string, string>(2, 100, value => value.length);
  cache.set('a', 'aa').set('b', 'bb');
  assert.equal(cache.get('a'), 'aa');
  cache.set('c', 'cc');
  assert.equal(cache.has('a'), true);
  assert.equal(cache.has('b'), false);
  assert.equal(cache.has('c'), true);
});

test('LRU cache respects the value-size budget and accounts for replacement/deletion', () => {
  const cache = new LruCache<string, string>(10, 5, value => value.length);
  cache.set('a', '123').set('b', '45');
  assert.equal(cache.estimatedSize, 5);
  cache.set('a', 'x');
  assert.equal(cache.estimatedSize, 3);
  assert.equal(cache.get('b'), '45');
  cache.set('c', '1234');
  assert.equal(cache.has('a'), false);
  assert.equal(cache.has('b'), false);
  assert.equal(cache.estimatedSize, 4);
});

test('LRU cache does not replace useful entries with one oversized value', () => {
  const cache = new LruCache<string, string>(4, 4, value => value.length);
  cache.set('kept', 'good').set('large', 'too-large');
  assert.equal(cache.get('kept'), 'good');
  assert.equal(cache.has('large'), false);
});
