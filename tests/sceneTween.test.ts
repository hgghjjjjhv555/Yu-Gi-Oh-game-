import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneTween } from '../src/ui/sceneTween';

class Events {
  listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  once(name: string, fn: (...args: unknown[]) => void) {
    const set = this.listeners.get(name) ?? new Set();
    set.add(fn);
    this.listeners.set(name, set);
  }
  off(name: string, fn: (...args: unknown[]) => void) { this.listeners.get(name)?.delete(fn); }
  emit(name: string) {
    const handlers = [...(this.listeners.get(name) ?? [])];
    this.listeners.delete(name);
    for (const fn of handlers) fn();
  }
  count(name: string) { return this.listeners.get(name)?.size ?? 0; }
}

function makeScene() {
  const events = new Events();
  let timerCallback!: () => void;
  let timerRemoved = false;
  const scene = {
    events,
    time: {
      delayedCall: (_ms: number, callback: () => void) => {
        timerCallback = callback;
        return { remove: () => { timerRemoved = true; } };
      },
    },
  };
  return {
    scene,
    events,
    fireTimer: () => timerCallback(),
    timerWasRemoved: () => timerRemoved,
  };
}

function makeTween(finish: () => void) {
  let stopped = false;
  let removed = false;
  return {
    complete: finish,
    stop: () => { stopped = true; finish(); },
    remove: () => { removed = true; },
    wasStopped: () => stopped,
    wasRemoved: () => removed,
  };
}

test('sceneTween clears its fallback timer when the tween completes', async () => {
  const mock = makeScene();
  let tween!: ReturnType<typeof makeTween>;
  const promise = sceneTween(mock.scene as never, finish => (tween = makeTween(finish)) as never, 500);
  tween.complete();
  await promise;
  assert.equal(mock.timerWasRemoved(), true);
  assert.equal(mock.events.count('shutdown'), 0);
  assert.equal(mock.events.count('destroy'), 0);
  assert.equal(tween.wasStopped(), false);
});

test('sceneTween cancels and removes its tween when the scene shuts down', async () => {
  const mock = makeScene();
  let tween!: ReturnType<typeof makeTween>;
  const promise = sceneTween(mock.scene as never, finish => (tween = makeTween(finish)) as never, 500);
  mock.events.emit('shutdown');
  await promise;
  assert.equal(tween.wasStopped(), true);
  assert.equal(tween.wasRemoved(), true);
  assert.equal(mock.timerWasRemoved(), true);
  assert.equal(mock.events.count('shutdown'), 0);
  assert.equal(mock.events.count('destroy'), 0);
});

test('sceneTween cancels and removes its tween when the scene is destroyed', async () => {
  const mock = makeScene();
  let tween!: ReturnType<typeof makeTween>;
  const promise = sceneTween(mock.scene as never, finish => (tween = makeTween(finish)) as never, 500);
  mock.events.emit('destroy');
  await promise;
  assert.equal(tween.wasStopped(), true);
  assert.equal(tween.wasRemoved(), true);
  assert.equal(mock.timerWasRemoved(), true);
  assert.equal(mock.events.count('shutdown'), 0);
  assert.equal(mock.events.count('destroy'), 0);
});

test('sceneTween stops a tween when its safety timeout wins', async () => {
  const mock = makeScene();
  let tween!: ReturnType<typeof makeTween>;
  const promise = sceneTween(mock.scene as never, finish => (tween = makeTween(finish)) as never, 500);
  mock.fireTimer();
  await promise;
  assert.equal(tween.wasStopped(), true);
  assert.equal(tween.wasRemoved(), true);
  assert.equal(mock.timerWasRemoved(), true);
  tween.complete(); // A late completion is harmless.
  assert.equal(mock.events.count('shutdown'), 0);
});

test('sceneTween also settles when a tween is stopped externally', async () => {
  const mock = makeScene();
  let tween!: ReturnType<typeof makeTween>;
  const promise = sceneTween(mock.scene as never, finish => (tween = makeTween(finish)) as never, 500);
  tween.stop();
  await promise;
  assert.equal(mock.timerWasRemoved(), true);
  assert.equal(mock.events.count('shutdown'), 0);
  assert.equal(mock.events.count('destroy'), 0);
});

test('sceneTween cancels a running tween when its AbortSignal fires', async () => {
  const mock = makeScene();
  const controller = new AbortController();
  let tween!: ReturnType<typeof makeTween>;
  const promise = sceneTween(mock.scene as never, finish => (tween = makeTween(finish)) as never, 500, controller.signal);
  controller.abort();
  await promise;
  assert.equal(tween.wasStopped(), true);
  assert.equal(tween.wasRemoved(), true);
  assert.equal(mock.timerWasRemoved(), true);
  assert.equal(mock.events.count('shutdown'), 0);
  assert.equal(mock.events.count('destroy'), 0);
});

test('sceneTween obeys an already-aborted signal without creating a tween', async () => {
  const mock = makeScene();
  const controller = new AbortController();
  controller.abort();
  let created = false;
  await sceneTween(mock.scene as never, finish => { created = true; return makeTween(finish) as never; }, 500, controller.signal);
  assert.equal(created, false);
  assert.equal(mock.timerWasRemoved(), false);
  assert.equal(mock.events.count('shutdown'), 0);
});
