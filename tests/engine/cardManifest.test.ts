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
