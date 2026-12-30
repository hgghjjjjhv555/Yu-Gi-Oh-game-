import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const scene = readFileSync('src/scenes/DuelScene.ts', 'utf8');
const duel = readFileSync('src/ocgcore/duel.ts', 'utf8');
const main = readFileSync('src/main.ts', 'utf8');

test('the shipped Phaser Duel scene has no multiplayer, account, chat, analytics or remote avatar imports', () => {
  for (const token of ['../multiplayer/', '../monitoring', 'discordAvatar', 'avatarCanvasURL', 'api.country.is', 'cdn.discordapp.com', 'wsrv.nl', 'api.klipy.com', 'mountDuelChat', 'reportOnline']) {
    assert.equal(scene.includes(token), false, 'unexpected online dependency: ' + token);
  }
});

test('OCGCore duel execution accepts only a local CPU/human answer path', () => {
  for (const token of ['DuelNetwork', 'network.exchange', 'network.seed', 'revealAll']) assert.equal(duel.includes(token), false, token);
  assert.equal(duel.includes('hooks?.exchange ? await hooks.exchange(prompt, human, reply) : await reply()'), true,
    'the optional hook only wraps the local answer function for deterministic tests');
});

test('application boot does not mount analytics, online routing or streamed music', () => {
  for (const token of ['initMonitoring', 'restoreReturnHash', 'mountMusic', "go('Multiplayer')"]) assert.equal(main.includes(token), false, token);
});
