import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasQuotedTestName, readRequiredOnlineCatalog } from '../../scripts/coverageEvidence';

test('quoted card names are reported as test-source references, not executed unit-test evidence', () => {
  assert.equal(hasQuotedTestName('Dark Magician', "const c = getCard('Dark Magician')"), true);
  assert.equal(hasQuotedTestName('Dark Magician', 'test source has no card name'), false);
});

test('missing online catalog is an explicit coverage block, never an empty substitute', () => {
  assert.throws(
    () => readRequiredOnlineCatalog('/tmp/ygoduel-missing-online-cards.json'),
    /Coverage blocked: required source file is missing: .*No substitute catalog was generated\./,
  );
});
