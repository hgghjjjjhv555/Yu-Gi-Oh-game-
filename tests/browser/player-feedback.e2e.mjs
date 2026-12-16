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

    const result = await page.evaluate(async () => {
      const scene = window.__duelScene;
      const captureVisibleText = () => scene.children.list
        .filter(object => object.type === 'Text' && object.active)
        .map(object => String(object.text));
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

      const rpsPromise = scene.onDuelEvent({
        t: 'rpsResult', players: [0, 1], choices: [1, 3],
      });
      await wait(70);
      const rpsText = captureVisibleText();
      if (!rpsText.some(value => value.includes('YOU WIN') && value.includes('ROCK') && value.includes('SCISSORS'))) {
        throw new Error('RPS result banner did not render the local win and both choices: ' + JSON.stringify(rpsText));
      }
      await pageScreenshotReady();
      await rpsPromise;

      const beforeWrongPlayer = captureVisibleText().length;
      await scene.onDuelEvent({
        t: 'playerHint', player: 1, descriptionId: 91001n,
        text: 'Opponent-only hint', active: true,
      });
      if (captureVisibleText().length !== beforeWrongPlayer) {
        throw new Error('A hint addressed to the opponent was displayed to the local player.');
      }

      const hintPromise = scene.onDuelEvent({
        t: 'playerHint', player: 0, descriptionId: 91001n,
        text: 'Cannot Special Summon monsters.', active: true,
      });
      await wait(70);
      const hintText = captureVisibleText();
      if (!hintText.some(value => value.includes('HINT: CANNOT SPECIAL SUMMON MONSTERS.'))) {
        throw new Error('The addressed player hint did not render: ' + JSON.stringify(hintText));
      }
      await hintPromise;

      const removePromise = scene.onDuelEvent({
        t: 'playerHint', player: 0, descriptionId: 91001n,
        text: 'Cannot Special Summon monsters.', active: false,
      });
      await wait(70);
      const removeText = captureVisibleText();
      if (!removeText.some(value => value.includes('HINT ENDED: CANNOT SPECIAL SUMMON MONSTERS.'))) {
        throw new Error('The PLAYER_HINT removal message did not render: ' + JSON.stringify(removeText));
      }
      await removePromise;

      if (window.__browserErrors.length) throw new Error('Browser runtime errors: ' + window.__browserErrors.join('; '));
      return {
        viewport: [window.innerWidth, window.innerHeight],
        rpsText,
        hintText,
        removeText,
        wrongPlayerSuppressed: true,
        browserErrors: window.__browserErrors,
      };

      function pageScreenshotReady() { return Promise.resolve(); }
    });

    await page.screenshot({ path: outputDir + '/' + profile.name + '.png', fullPage: true });
    assert.deepEqual(pageErrors, [], profile.name + ' browser page errors');
    assert.equal(result.wrongPlayerSuppressed, true);
    assert.deepEqual(result.browserErrors, []);
    console.log(JSON.stringify({ profile: profile.name, ...result }));
    await context.close();
  }
} finally {
  await browser.close();
}
