import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseUrl = process.env.PLAYER_FEEDBACK_URL ?? 'http://127.0.0.1:5173/tests/browser/player-feedback.html';
const outputDir = process.env.PLAYER_FEEDBACK_ARTIFACTS ?? 'test-results/player-feedback';
await mkdir(outputDir, { recursive: true });

async function waitForServer() {
  let lastError;
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
      lastError = new Error('Vite returned HTTP ' + response.status);
    } catch (error) { lastError = error; }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error('Vite did not become ready: ' + String(lastError));
}

await waitForServer();
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  for (const profile of [
    { name: 'desktop', viewport: { width: 1280, height: 800 }, hasTouch: false },
    { name: 'mobile', viewport: { width: 390, height: 844 }, hasTouch: true },
  ]) {
    const context = await browser.newContext({
      viewport: profile.viewport,
      deviceScaleFactor: 1,
      isMobile: profile.hasTouch,
      hasTouch: profile.hasTouch,
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__duelSceneReady === true, { timeout: 15000 });

    await page.evaluate(() => {
      window.__rpsPromise = window.__duelScene.onDuelEvent({
        t: 'rpsResult', players: [0, 1], choices: [1, 3],
      });
    });
    await page.waitForFunction(() => window.__duelScene.children.list.some(object =>
      object.type === 'Text' && object.active && object.alpha > 0.1 &&
      String(object.text).includes('YOU WIN') && String(object.text).includes('SCISSORS')));
    const rpsText = await page.evaluate(() => window.__duelScene.children.list
      .filter(object => object.type === 'Text' && object.active).map(object => String(object.text)));
    assert.ok(rpsText.some(value => value.includes('YOU WIN') && value.includes('ROCK') && value.includes('SCISSORS') && value.includes('\n')),
      profile.name + ': RPS banner must show local result, both choices, and a real line break');
    await page.screenshot({ path: outputDir + '/' + profile.name + '-rps.png', fullPage: true });
    await page.evaluate(async () => await window.__rpsPromise);

    const beforeWrongPlayer = await page.evaluate(() => window.__duelScene.children.list
      .filter(object => object.type === 'Text' && object.active).length);
    await page.evaluate(async () => await window.__duelScene.onDuelEvent({
      t: 'playerHint', player: 1, descriptionId: 91001n,
      text: 'Opponent-only hint', active: true,
    }));
    const afterWrongPlayer = await page.evaluate(() => window.__duelScene.children.list
      .filter(object => object.type === 'Text' && object.active).length);
    assert.equal(afterWrongPlayer, beforeWrongPlayer, profile.name + ': opponent-only hint must stay hidden');

    await page.evaluate(() => {
      window.__hintPromise = window.__duelScene.onDuelEvent({
        t: 'playerHint', player: 0, descriptionId: 91001n,
        text: 'Cannot Special Summon monsters.', active: true,
      });
    });
    await page.waitForFunction(() => window.__duelScene.children.list.some(object =>
      object.type === 'Text' && object.active && object.alpha > 0.1 &&
      String(object.text).includes('HINT: CANNOT SPECIAL SUMMON MONSTERS.')));
    const hintText = await page.evaluate(() => window.__duelScene.children.list
      .filter(object => object.type === 'Text' && object.active).map(object => String(object.text)));
    assert.ok(hintText.some(value => value.includes('HINT: CANNOT SPECIAL SUMMON MONSTERS.')),
      profile.name + ': addressed player hint must render');
    await page.screenshot({ path: outputDir + '/' + profile.name + '-hint.png', fullPage: true });
    await page.evaluate(async () => await window.__hintPromise);

    await page.evaluate(() => {
      window.__removePromise = window.__duelScene.onDuelEvent({
        t: 'playerHint', player: 0, descriptionId: 91001n,
        text: 'Cannot Special Summon monsters.', active: false,
      });
    });
    await page.waitForFunction(() => window.__duelScene.children.list.some(object =>
      object.type === 'Text' && object.active && object.alpha > 0.1 &&
      String(object.text).includes('HINT ENDED: CANNOT SPECIAL SUMMON MONSTERS.')));
    const removeText = await page.evaluate(() => window.__duelScene.children.list
      .filter(object => object.type === 'Text' && object.active).map(object => String(object.text)));
    assert.ok(removeText.some(value => value.includes('HINT ENDED: CANNOT SPECIAL SUMMON MONSTERS.')),
      profile.name + ': PLAYER_HINT removal must render');
    await page.evaluate(async () => await window.__removePromise);

    const browserErrors = await page.evaluate(() => window.__browserErrors);
    assert.deepEqual(pageErrors, [], profile.name + ' browser page errors');
    assert.deepEqual(browserErrors, [], profile.name + ' window errors');
    console.log(JSON.stringify({
      profile: profile.name, viewport: profile.viewport,
      rps: 'PASS', addressedHint: 'PASS', opponentHintSuppression: 'PASS',
      hintRemoval: 'PASS', browserErrors,
    }));
    await context.close();
  }
} finally {
  await browser.close();
}
