import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { duelEngineUnavailableMessage } from '../../src/ocgcore/errors';

/**
 * Run the real build-preparation entry point in an isolated workspace with no generated cache
 * and no local source overrides. The explicit offline mode must stop before invoking git fetch
 * or fetch(), rather than silently attempting to reach Project Ignis/GitHub.
 */
test('OCGCORE_OFFLINE fails closed when the generated cache and local source trees are missing', () => {
  const workspace = mkdtempSync(join(tmpdir(), 'ygo-ocgcore-offline-'));
  const scripts = join(workspace, 'scripts');
  try {
    mkdirSync(scripts, { recursive: true });
    mkdirSync(join(workspace, 'assets', 'ocgcore'), { recursive: true });
    for (const name of ['prepare-ocgcore.mjs', 'contentFingerprint.mjs', 'stampedOutput.mjs']) {
      copyFileSync(join(process.cwd(), 'scripts', name), join(scripts, name));
    }

    const env = { ...process.env, OCGCORE_OFFLINE: 'true' };
    delete env.OCG_SCRIPTS_DIR;
    delete env.OCG_DATABASE_DIR;
    delete env.OCG_LOCALE_DIR;
    const result = spawnSync(process.execPath, [join(scripts, 'prepare-ocgcore.mjs')], {
      cwd: workspace,
      env,
      encoding: 'utf8',
      timeout: 10_000,
    });

    assert.equal(result.status, 1, result.stderr || result.stdout);
    assert.match(result.stderr, /OCGCORE_OFFLINE=true/);
    assert.match(result.stderr, /OCG_SCRIPTS_DIR/);
    assert.match(result.stderr, /OCG_DATABASE_DIR/);
    assert.match(result.stderr, /OCG_LOCALE_DIR/);
    assert.match(result.stderr, /no network fallback was attempted/i);
    assert.doesNotMatch(result.stderr, /Could not download|git fetch|ENETUNREACH|ETIMEDOUT/i);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});


test('offline duel-engine failures identify missing local package resources instead of asking for internet', () => {
  assert.match(duelEngineUnavailableMessage(true), /local duel engine package is incomplete/i);
  assert.match(duelEngineUnavailableMessage(true), /WASM/i);
  assert.match(duelEngineUnavailableMessage(false), /internet connection/i);
});
