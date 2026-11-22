import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ScopedInFlight } from '../../src/ui/scopedInFlight';

test('concurrent work is shared for the same owner and key', async () => {
  const flights = new ScopedInFlight<object, string, number>();
  const owner = {};
  let calls = 0;
  let release!: (value: number) => void;
  const create = () => { calls++; return new Promise<number>(resolve => { release = resolve; }); };
  const first = flights.run(owner, 'card:1', create);
  const second = flights.run(owner, 'card:1', create);
  assert.equal(first, second);
  await Promise.resolve();
  assert.equal(calls, 1);
  release(42);
  assert.equal(await first, 42);
});

test('the same key is loaded separately for different owners', async () => {
  const flights = new ScopedInFlight<object, string, number>();
  const firstOwner = {}, secondOwner = {};
  let calls = 0;
  const create = () => ++calls;
  const first = flights.run(firstOwner, 'card:1', create);
  const second = flights.run(secondOwner, 'card:1', create);
  assert.notEqual(first, second);
  assert.deepEqual(await Promise.all([first, second]), [1, 2]);
});

test('completed and failed work is evicted so a later request can retry', async () => {
  const flights = new ScopedInFlight<object, string, number>();
  const owner = {};
  let calls = 0;
  assert.equal(await flights.run(owner, 'card:1', () => ++calls), 1);
  assert.equal(await flights.run(owner, 'card:1', () => ++calls), 2);
  await assert.rejects(flights.run(owner, 'card:2', () => { throw new Error('failed'); }), /failed/);
  assert.equal(await flights.run(owner, 'card:2', () => ++calls), 3);
});
