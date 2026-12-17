import assert from 'node:assert/strict';
import test from 'node:test';
import { duelMenuMode, fitCardToZone } from '../../src/ui/duelPresentation';
const card = (kind: 'monster' | 'spell' | 'trap', zone: string, faceUp = true) => ({ kind, zone, faceUp });
test('contextual menus follow the current OCGCore action set', () => {
  assert.equal(duelMenuMode(card('monster', 'hand'), [{ a: 'summon' }, { a: 'mset' }]), 'summon');
  assert.equal(duelMenuMode(card('monster', 'hand'), [{ a: 'summon', tributes: 1 }, { a: 'mset', tributes: 1 }]), 'tribute');
  assert.equal(duelMenuMode(card('monster', 'hand'), [{ a: 'mset' }]), 'set');
  assert.equal(duelMenuMode(card('monster', 'extra'), [{ a: 'ss' }]), 'extra');
  assert.equal(duelMenuMode(card('monster', 'mzone'), [{ a: 'pos' }]), 'position');
  assert.equal(duelMenuMode(card('monster', 'mzone'), [{ a: 'attack', target: 10 }, { a: 'pos' }]), 'attack');
  assert.equal(duelMenuMode(card('spell', 'hand'), [{ a: 'act' }, { a: 'sset' }]), 'spell');
  assert.equal(duelMenuMode(card('trap', 'hand'), [{ a: 'act' }, { a: 'sset' }]), 'trap');
  assert.equal(duelMenuMode(card('spell', 'szone', false), [{ a: 'act' }]), 'activation');
  assert.equal(duelMenuMode(card('spell', 'hand'), [{ a: 'sset' }]), 'set');
  assert.equal(duelMenuMode(card('monster', 'hand'), []), 'details');
  assert.equal(duelMenuMode(card('monster', 'hand'), [{ a: 'phase' }]), 'details');
});
test('projected card geometry preserves the real ratio for Attack and Defense', () => {
  const atk = fitCardToZone(97, 98, 300, 438, 0.25);
  assert.ok(atk > 0 && atk < 1); assert.ok(300 * 0.25 * atk <= 97 * 0.94); assert.ok(438 * 0.25 * atk <= 98 * 0.94);
  const def = fitCardToZone(97, 98, 438, 300, 0.25);
  assert.ok(def > 0 && def < 1); assert.ok(438 * 0.25 * def <= 97 * 0.94); assert.ok(300 * 0.25 * def <= 98 * 0.94);
});
