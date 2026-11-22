import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fieldZoneOptions, selectedFieldPlaceIndices } from '../../src/ocgcore/fieldPlacement';

test('field placement keeps source indexes while filtering unsupported places', () => {
  const places = [
    { player: 0, sequence: 0, location: 'mzone' },
    { player: 1, sequence: 5, location: 'mzone' }, // this board has no Extra Monster Zone
    { player: 1, sequence: 5, location: 'szone' }, // Field Spell zone
    { player: 9, sequence: 1, location: 'mzone' },
    { player: 0, sequence: -1, location: 'szone' },
    { player: 1, sequence: 4, location: 'szone' },
  ];
  const options = fieldZoneOptions(places, player => player === 0 ? 0 : 1,
    place => place.location === 'mzone' ? 'mzone' : place.sequence === 5 ? 'fzone' : 'szone');
  assert.deepEqual(options, [
    { index: 0, side: 0, zone: 'mzone', slot: 0 },
    { index: 2, side: 1, zone: 'fzone', slot: 5 },
    { index: 5, side: 1, zone: 'szone', slot: 4 },
  ]);
  assert.deepEqual(selectedFieldPlaceIndices([2, 0], 2, options), [5, 0]);
});

test('field selection rejects duplicates, non-integers, and out-of-range indexes', () => {
  const options = [
    { index: 3, side: 0 as const, zone: 'mzone' as const, slot: 1 },
    { index: 7, side: 1 as const, zone: 'szone' as const, slot: 2 },
  ];
  assert.equal(selectedFieldPlaceIndices([0, 0], 2, options), null);
  assert.equal(selectedFieldPlaceIndices([0, 2], 2, options), null);
  assert.equal(selectedFieldPlaceIndices([0.5], 1, options), null);
  assert.equal(selectedFieldPlaceIndices('0', 1, options), null);
  assert.equal(selectedFieldPlaceIndices([1], 2, options), null);
});
