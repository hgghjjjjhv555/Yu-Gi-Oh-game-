import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneWait, SceneWaitCancelledError } from '../src/ui/sceneWait';

class Events {
  listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  on(name: string, fn: (...args: unknown[]) => void) {
    const set = this.listeners.get(name) ?? new Set();
    set.add(fn);
    this.listeners.set(name, set);
  }
  off(name: string, fn: (...args: unknown[]) => void) { this.listeners.get(name)?.delete(fn); }
  emit(name: string) { for (const fn of [...(this.listeners.get(name) ?? [])]) fn(); }
}

function makeScene() {
  const events = new Events();
  let callback!: () => void;
  let removed = false;
  const scene = {
    events,
    time: {
      delayedCall: (_ms: number, cb: () => void) => {
        callback = cb;
        return { remove: () => { removed = true; } };
      },
    },
  };
  return { scene, events, fireTimer: () => callback(), wasRemoved: () => removed };
}

const listenerCount = (events: Events, name: string) => events.listeners.get(name)?.size ?? 0;

test('sceneWait resolves on timer and removes lifecycle listeners', async () => {
  const mock = makeScene();
  const promise = sceneWait(mock.scene as never, 10);
  mock.fireTimer();
  await promise;
  assert.equal(mock.wasRemoved(), true);
  assert.equal(listenerCount(mock.events, 'shutdown'), 0);
  assert.equal(listenerCount(mock.events, 'destroy'), 0);
});

test('sceneWait rejects on shutdown and cancels its timer', async () => {
  const mock = makeScene();
  const promise = sceneWait(mock.scene as never, 1000);
  mock.events.emit('shutdown');
  await assert.rejects(promise, SceneWaitCancelledError);
  assert.equal(mock.wasRemoved(), true);
  mock.fireTimer(); // A late callback must be harmless.
  assert.equal(listenerCount(mock.events, 'shutdown'), 0);
  assert.equal(listenerCount(mock.events, 'destroy'), 0);
});

test('sceneWait rejects on destroy and removes listeners', async () => {
  const mock = makeScene();
  const promise = sceneWait(mock.scene as never, 1000);
  mock.events.emit('destroy');
  await assert.rejects(promise, SceneWaitCancelledError);
  assert.equal(mock.wasRemoved(), true);
  assert.equal(listenerCount(mock.events, 'shutdown'), 0);
  assert.equal(listenerCount(mock.events, 'destroy'), 0);
});

test('sceneWait can cancel a losing timeout after another task finishes', async () => {
  const mock = makeScene();
  const controller = new AbortController();
  const promise = sceneWait(mock.scene as never, 6000, controller.signal);
  controller.abort();
  await assert.rejects(promise, SceneWaitCancelledError);
  assert.equal(mock.wasRemoved(), true);
  assert.equal(listenerCount(mock.events, 'shutdown'), 0);
  assert.equal(listenerCount(mock.events, 'destroy'), 0);
});
