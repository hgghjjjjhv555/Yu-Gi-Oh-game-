import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PlaybackIntent } from '../../src/app/playbackIntent';

test('a pause supersedes a play command that is still waiting for the player API', () => {
  const intents = new PlaybackIntent();
  const pendingPlay = intents.issue();
  intents.issue(); // pause
  assert.equal(intents.isCurrent(pendingPlay), false);
});

test('a newer track selection supersedes a delayed error retry', () => {
  const intents = new PlaybackIntent();
  const delayedRetry = intents.issue();
  const selectedTrack = intents.issue();
  assert.equal(intents.isCurrent(delayedRetry), false);
  assert.equal(intents.isCurrent(selectedTrack), true);
});
