import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flagCode, flagEmoji } from '../../src/multiplayer/profile';

test('country flags are generated locally as Unicode regional-indicator symbols', () => {
  assert.equal(flagEmoji('US'), '🇺🇸');
  assert.equal(flagEmoji('GB'), '🇬🇧');
  assert.equal(flagEmoji('IL'), '🇵🇸');
  assert.equal(flagCode('IL'), 'PS');
  assert.equal(flagEmoji('ps'), '🇵🇸');
  assert.equal(flagEmoji('invalid'), '🏳️');
});
