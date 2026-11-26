import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyLuaCoverage } from '../../scripts/cardManifestHelpers';

test('Lua coverage distinguishes exact scripts from unverified name-only candidates', () => {
  assert.equal(classifyLuaCoverage({
    bundleAvailable: false, exactCdbMatch: false, nameOnlyCdbMatch: false,
    exactScriptPresent: false, typeFlags: null,
  }), 'bundle_not_generated');

  assert.equal(classifyLuaCoverage({
    bundleAvailable: true, exactCdbMatch: true, nameOnlyCdbMatch: false,
    exactScriptPresent: true, typeFlags: 0x21,
  }), 'script_present');

  assert.equal(classifyLuaCoverage({
    bundleAvailable: true, exactCdbMatch: true, nameOnlyCdbMatch: false,
    exactScriptPresent: false, typeFlags: 0x11,
  }), 'normal_monster_no_script_required');

  assert.equal(classifyLuaCoverage({
    bundleAvailable: true, exactCdbMatch: true, nameOnlyCdbMatch: false,
    exactScriptPresent: false, typeFlags: 0x4011, isToken: true,
  }), 'token_no_script_required');

  assert.equal(classifyLuaCoverage({
    bundleAvailable: true, exactCdbMatch: true, nameOnlyCdbMatch: false,
    exactScriptPresent: false, typeFlags: 0x21,
  }), 'script_missing_review');

  assert.equal(classifyLuaCoverage({
    bundleAvailable: true, exactCdbMatch: false, nameOnlyCdbMatch: true,
    exactScriptPresent: true, typeFlags: null,
  }), 'name_only_candidate_unverified');

  assert.equal(classifyLuaCoverage({
    bundleAvailable: true, exactCdbMatch: false, nameOnlyCdbMatch: false,
    exactScriptPresent: false, typeFlags: null,
  }), 'cdb_missing');
});

import { evidenceNames, fuzzCardCounts, isArabicCardMap, isManifestDuelBundle } from '../../scripts/cardManifestHelpers';

test('manifest bundle guard validates required row fields and string-valued maps', () => {
  const valid = { cards: [{ id: '89631139', name: 'Test Card', type: '17', atk: '1900' }], scripts: { 'c89631139.lua': '-- effect' }, systemStrings: { '1': 'Draw' } };
  assert.equal(isManifestDuelBundle(valid), true);
  assert.equal(isManifestDuelBundle({ ...valid, cards: [{ id: '1', name: 'Card', type: 17 }] }), false);
  assert.equal(isManifestDuelBundle({ ...valid, cards: [{ id: '1', type: '17' }] }), false);
  assert.equal(isManifestDuelBundle({ ...valid, scripts: { 'card.lua': 42 } }), false);
  assert.equal(isManifestDuelBundle({ ...valid, systemStrings: ['bad'] }), false);
});

test('Arabic translation guard requires a pair of strings per passcode', () => {
  assert.equal(isArabicCardMap({ '10000': ['اسم', 'وصف'] }), true);
  assert.equal(isArabicCardMap({ '10000': ['اسم', 42] }), false);
  assert.equal(isArabicCardMap({ '10000': ['اسم'] }), false);
});

test('coverage evidence accepts supported shapes without coercing malformed values', () => {
  assert.deepEqual([...(evidenceNames(['Alpha', 'Beta']) ?? [])], ['Alpha', 'Beta']);
  assert.deepEqual([...(evidenceNames({ cards: [{ name: 'Alpha' }, 'Beta'] }) ?? [])], ['Alpha', 'Beta']);
  assert.deepEqual([...(evidenceNames({ names: ['Alpha'] }) ?? [])], ['Alpha']);
  assert.equal(evidenceNames({ cards: [{ code: 7 }] }), null);
  assert.equal(evidenceNames({ names: [7] }), null);
});

test('OCGCore fuzz card counts retain only non-negative safe integer counts', () => {
  assert.deepEqual(fuzzCardCounts({ observed_card_counts: { '123': 4 } }), { '123': 4 });
  assert.throws(() => fuzzCardCounts({ observed_card_counts: { '456': -1 } }), /non-negative safe integers/);
  assert.throws(() => fuzzCardCounts({ observed_card_counts: ['bad'] }), /must be an object/);
  assert.deepEqual(fuzzCardCounts(null), {});
});