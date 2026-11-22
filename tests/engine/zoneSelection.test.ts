import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shouldCommitZonePointer } from '../../src/ui/zoneSelection';

test('a browser-canceled touch never commits a zone selection', () => {
  const start = { x: 100, y: 100 };
  assert.equal(shouldCommitZonePointer(start, { x: 100, y: 100, wasTouch: true, wasCanceled: true }, true), false);
  assert.equal(shouldCommitZonePointer(start, { x: 102, y: 104, wasTouch: true, wasCanceled: true }, false), false);
});

test('a normal pointer release commits only when inside the zone or within the touch drift tolerance', () => {
  const start = { x: 100, y: 100 };
  assert.equal(shouldCommitZonePointer(start, { x: 130, y: 130, wasTouch: false }, true), true);
  assert.equal(shouldCommitZonePointer(start, { x: 130, y: 130, wasTouch: false }, false), false);
  assert.equal(shouldCommitZonePointer(start, { x: 116, y: 116, wasTouch: true }, false), true);
  assert.equal(shouldCommitZonePointer(start, { x: 130, y: 130, wasTouch: true }, false), false);
});
