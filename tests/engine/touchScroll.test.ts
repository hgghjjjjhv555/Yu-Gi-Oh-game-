import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindSceneScopedCleanup, bindTouchScrollToZone, TouchScrollGesture } from '../../src/ui/touchScroll';

test('touch scroll ignores taps until vertical movement passes the slop', () => {
  const gesture = new TouchScrollGesture(16);
  assert.equal(gesture.start(1, 10, 10, true), true);
  assert.equal(gesture.move(1, 12, 20), null);
  assert.equal(gesture.isDragging(1), false);
  assert.equal(gesture.move(1, 12, 30), 20);
  assert.equal(gesture.isDragging(1), true);
  assert.equal(gesture.move(1, 13, 42), 12);
  assert.equal(gesture.end(1), true);
  assert.equal(gesture.isDragging(1), false);
});

test('touch scroll rejects horizontal gestures and ignores other pointer ids', () => {
  const gesture = new TouchScrollGesture(16);
  assert.equal(gesture.start(2, 0, 0, true), true);
  assert.equal(gesture.move(99, 0, 30), null);
  assert.equal(gesture.move(2, 30, 2), null);
  assert.equal(gesture.move(2, 30, 60), null);
  assert.equal(gesture.isDragging(2), false);
  assert.equal(gesture.end(2), true);
});

test('touch scroll ignores mouse pointers and cancels cleanly', () => {
  const gesture = new TouchScrollGesture(16);
  assert.equal(gesture.start(3, 0, 0, false), false);
  assert.equal(gesture.start(4, 0, 0, true), true);
  assert.equal(gesture.cancel(3), false);
  assert.equal(gesture.cancel(4), true);
  assert.equal(gesture.move(4, 0, 40), null);
});

test('touch scroll releases only its own pointer and can recover after cancellation', () => {
  const gesture = new TouchScrollGesture(16, 1.15);
  assert.equal(gesture.start(7, 20, 20, true), true);
  assert.equal(gesture.move(7, 20, 42), 22);
  assert.equal(gesture.end(8), false);
  assert.equal(gesture.isDragging(7), true);
  assert.equal(gesture.cancel(7), true);
  assert.equal(gesture.isDragging(), false);
  assert.equal(gesture.start(8, 30, 30, true), true);
  assert.equal(gesture.move(8, 30, 55), 25);
  assert.equal(gesture.end(8), true);
  assert.equal(gesture.isDragging(), false);
});

class TestEvents {
  private listeners = new Map<string, Set<(...args: any[]) => void>>();
  on(event: string, listener: (...args: any[]) => void) {
    const listeners = this.listeners.get(event) ?? new Set();
    listeners.add(listener);
    this.listeners.set(event, listeners);
    return this;
  }
  off(event: string, listener: (...args: any[]) => void) {
    this.listeners.get(event)?.delete(listener);
    return this;
  }
  once(event: string, listener: (...args: any[]) => void) {
    const once = (...args: any[]) => { this.off(event, once); listener(...args); };
    return this.on(event, once);
  }
  emit(event: string, ...args: any[]) {
    for (const listener of [...(this.listeners.get(event) ?? [])]) listener(...args);
  }
  count(event: string) { return this.listeners.get(event)?.size ?? 0; }
}

test('zone-bound touch scrolling continues after pointerout and ends on outside release or normalized touch cancellation', () => {
  const zone = new TestEvents();
  const input = new TestEvents();
  const deltas: number[] = [];
  const sceneEvents = new TestEvents();
  bindTouchScrollToZone(zone, input, sceneEvents, (delta) => deltas.push(delta));

  zone.emit('pointerdown', { id: 1, worldX: 10, worldY: 10, wasTouch: true });
  input.emit('pointermove', { id: 1, worldX: 11, worldY: 20, wasTouch: true });
  assert.deepEqual(deltas, []);
  input.emit('pointermove', { id: 1, worldX: 12, worldY: 35, wasTouch: true });
  zone.emit('pointerout', { id: 1, worldX: 12, worldY: 35, wasTouch: true });
  input.emit('pointermove', { id: 1, worldX: 12, worldY: 30, wasTouch: true });
  assert.deepEqual(deltas, [25, -5]);
  input.emit('pointerupoutside', { id: 1, worldX: 12, worldY: 30, wasTouch: true });
  input.emit('pointermove', { id: 1, worldX: 12, worldY: 50, wasTouch: true });
  assert.deepEqual(deltas, [25, -5]);

  zone.emit('pointerdown', { id: 2, worldX: 20, worldY: 20, wasTouch: true });
  input.emit('pointermove', { id: 2, worldX: 20, worldY: 45, wasTouch: true });
  // Phaser dispatches a normalized pointer-up for DOM touchcancel and marks the Pointer as canceled.
  input.emit('pointerup', { id: 2, worldX: 20, worldY: 45, wasTouch: true, wasCanceled: true });
  input.emit('pointermove', { id: 2, worldX: 20, worldY: 70, wasTouch: true });
  assert.deepEqual(deltas, [25, -5, 25]);
  sceneEvents.emit('shutdown');
});

test('zone-bound touch scrolling removes scene listeners on shutdown and zone destruction', () => {
  const zone = new TestEvents();
  const input = new TestEvents();
  let scrolls = 0;
  const sceneEvents = new TestEvents();
  bindTouchScrollToZone(zone, input, sceneEvents, () => { scrolls++; });
  assert.equal(zone.count('pointerdown'), 1);
  assert.equal(input.count('pointermove'), 1);
  assert.equal(input.count('pointercancel'), 0);
  assert.equal(sceneEvents.count('shutdown'), 1);
  sceneEvents.emit('shutdown');
  assert.equal(zone.count('pointerdown'), 0);
  assert.equal(zone.count('destroy'), 0);
  assert.equal(input.count('pointermove'), 0);
  zone.emit('pointerdown', { id: 3, worldX: 0, worldY: 0, wasTouch: true });
  input.emit('pointermove', { id: 3, worldX: 0, worldY: 30, wasTouch: true });
  assert.equal(scrolls, 0);

  const nextZone = new TestEvents();
  const nextInput = new TestEvents();
  const nextSceneEvents = new TestEvents();
  bindTouchScrollToZone(nextZone, nextInput, nextSceneEvents, () => { scrolls++; });
  assert.equal(nextSceneEvents.count('shutdown'), 1);
  nextZone.emit('destroy');
  assert.equal(nextZone.count('pointerdown'), 0);
  assert.equal(nextZone.count('destroy'), 0);
  assert.equal(nextInput.count('pointermove'), 0);
  assert.equal(nextSceneEvents.count('shutdown'), 0);
});


test('scene-scoped cleanup unregisters from the other lifecycle when either owner or scene ends first', () => {
  const owner = new TestEvents();
  const sceneEvents = new TestEvents();
  let cleanups = 0;
  const dispose = bindSceneScopedCleanup(sceneEvents, () => { cleanups++; }, owner);
  assert.equal(owner.count('destroy'), 1);
  assert.equal(sceneEvents.count('shutdown'), 1);
  owner.emit('destroy');
  assert.equal(cleanups, 1);
  assert.equal(owner.count('destroy'), 0);
  assert.equal(sceneEvents.count('shutdown'), 0);
  sceneEvents.emit('shutdown');
  assert.equal(cleanups, 1);
  dispose();
  assert.equal(cleanups, 1);

  const secondOwner = new TestEvents();
  const secondScene = new TestEvents();
  bindSceneScopedCleanup(secondScene, () => { cleanups++; }, secondOwner);
  secondScene.emit('shutdown');
  assert.equal(cleanups, 2);
  assert.equal(secondOwner.count('destroy'), 0);
  assert.equal(secondScene.count('shutdown'), 0);
  secondOwner.emit('destroy');
  assert.equal(cleanups, 2);
});
