import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.OFFLINE_APP_URL ?? 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
});
const page = await context.newPage();
const pageErrors = [];
const firstPartyFailures = [];
page.on('pageerror', error => pageErrors.push(error.message));
page.on('requestfailed', request => {
  const url = new URL(request.url());
  if (url.origin === new URL(baseUrl).origin && !/^\/(api|auth|turn)(\/|$)/.test(url.pathname)) {
    firstPartyFailures.push({ url: request.url(), error: request.failure()?.errorText ?? 'unknown' });
  }
});

await page.addInitScript(() => {
  window.__YGO_DUEL_ACCEPTANCE__ = true;
  window.__ygoDuelActions = { ready: false, runtimeReady: false, events: [] };
  document.addEventListener('duel-origins:ready', () => { window.__ygoDuelActions.ready = true; });
  document.addEventListener('duel-origins:ocgcore-ready', () => { window.__ygoDuelActions.runtimeReady = true; });
  document.addEventListener('duel-origins:acceptance', event => window.__ygoDuelActions.events.push(event.detail));
});

async function waitFor(condition, message, timeout = 90000) {
  await page.waitForFunction(condition, null, { timeout }).catch(async error => {
    const state = await diagnostics();
    throw new Error(message + ': ' + JSON.stringify(state) + '. ' + error.message);
  });
}
async function diagnostics() {
  return page.evaluate(() => ({
    screen: document.body.dataset.screen,
    ready: window.__ygoDuelActions?.ready,
    runtimeReady: window.__ygoDuelActions?.runtimeReady,
    events: window.__ygoDuelActions?.events.slice(-24),
  }));
}
async function clickWorld(x, y) {
  const canvas = page.locator('canvas').first();
  const bounds = await canvas.boundingBox();
  assert.ok(bounds, 'The real Phaser duel canvas must remain visible.');
  await page.mouse.click(bounds.x + (x / 1280) * bounds.width, bounds.y + (y / 720) * bounds.height);
}
async function latest(kind, predicate = () => true) {
  return page.evaluate(({ kind, source }) => {
    const predicate = new Function('event', source);
    return window.__ygoDuelActions.events.filter(event => event.kind === kind && predicate(event)).at(-1) ?? null;
  }, { kind, source: predicate.toString().replace(/^\(?\s*event\s*\)?\s*=>\s*/, '').replace(/^\{([\s\S]*)\}$/, 'return ($1);') });
}
async function addDebugCard(zone, name) {
  await page.locator(`[data-zone="${zone}"]`).click();
  await page.locator('[data-q]').fill(name);
  const card = page.locator('[data-add]').filter({ hasText: name }).first();
  await card.waitFor({ state: 'visible' });
  const title = await card.getAttribute('title');
  assert.equal(title, name, 'Debug card search must resolve the exact requested card.');
  await card.click();
}

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDuelActions.ready === true, 'The app did not boot online');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, { timeout: 45000 });
  const inventory = await page.evaluate(async () => {
    const controller = navigator.serviceWorker.controller;
    const response = await fetch(new URL('offline-precache.json', controller.scriptURL));
    if (!response.ok) throw new Error('Offline precache manifest is unavailable.');
    const manifest = await response.json();
    const name = (await caches.keys()).find(key => key.startsWith('ygo-offline-core-'));
    if (!name) throw new Error('Offline app cache was not created.');
    const cache = await caches.open(name);
    const missing = [];
    for (const file of manifest.files) {
      if (!await cache.match(new URL(file, controller.scriptURL).href)) missing.push(file);
    }
    return { files: manifest.files.length, bytes: manifest.bytes, missing };
  });
  assert.deepEqual(inventory.missing, [], 'Every precached app/core resource must be present.');

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDuelActions.ready && window.__ygoDuelActions.runtimeReady
    && document.body.dataset.screen === 'Title', 'App and OCGCore must boot offline', 60000);

  // Use the app's built-in Debug Duel to build a known, real OCGCore starting position.
  await page.keyboard.press('Alt+Shift+D');
  const debugButton = page.locator('[data-go="Debug"]');
  await debugButton.waitFor({ state: 'visible' });
  await debugButton.click();
  await waitFor(() => document.body.dataset.screen === 'Debug', 'The built-in Debug Duel screen did not open');
  await addDebugCard('hand', 'Pot of Greed');
  await addDebugCard('traps', 'Mirror Force');
  await addDebugCard('opponentMonsters', 'Battle Ox');
  await page.locator('[data-start]').click();
  await waitFor(() => document.body.dataset.screen === 'Duel', 'The actual Duel scene did not start');
  await page.waitForSelector('canvas');

  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'rps' && event.stage === 'choose'),
    'Real RPS prompt did not appear');
  await clickWorld(618, 322);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'rps' && event.stage === 'result'),
    'RPS result did not appear');
  const rps = await page.evaluate(() => window.__ygoDuelActions.events.filter(event => event.kind === 'rps').at(-1));
  assert.ok(['win', 'lose'].includes(rps.result), 'RPS must return a real winner decision.');
  if (rps.result === 'win') await clickWorld(698, 482);

  // Activate Pot of Greed through the real hand sprite and Phaser action menu.
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'main-prompt'
    && event.phase === 'M1' && event.actions.some(action => action.card === 'Pot of Greed' && action.type === 'act')),
  'Player Main Phase did not expose the real Pot of Greed activation', 120000);
  const main = await page.evaluate(() => window.__ygoDuelActions.events
    .filter(event => event.kind === 'main-prompt' && event.phase === 'M1'
      && event.actions.some(action => action.card === 'Pot of Greed' && action.type === 'act')).at(-1));
  const handCard = main.hand.find(card => card.name === 'Pot of Greed');
  assert.ok(handCard && Number.isFinite(handCard.x) && Number.isFinite(handCard.y), 'Pot of Greed must have a rendered hand position.');
  await clickWorld(handCard.x, handCard.y);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'card-menu' && event.card === 'Pot of Greed'),
    'Pot of Greed action menu did not appear');
  const menu = await page.evaluate(() => window.__ygoDuelActions.events.filter(event =>
    event.kind === 'card-menu' && event.card === 'Pot of Greed').at(-1));
  const activation = menu.entries.find(entry => entry.type === 'act');
  assert.ok(activation, 'The real card menu must offer the legal Spell activation.');
  await clickWorld(activation.x, activation.y);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'duel-event'
    && event.event === 'activate' && event.card === 'Pot of Greed'), 'Pot of Greed activation was not resolved');
  await waitFor(() => window.__ygoDuelActions.events.filter(event => event.kind === 'duel-event'
    && event.event === 'draw' && event.player === 0).length >= 2,
  'Pot of Greed did not produce two real draw events');

  // End the player's Main Phase with the real phase control, not a synthetic OCGCore response.
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'main-prompt'
    && event.phase === 'M1' && event.phaseActions?.some(action => action.to === 'EP')),
  'The End Phase control was not offered after the Spell resolved');
  const endPhase = await page.evaluate(() => window.__ygoDuelActions.events.filter(event =>
    event.kind === 'main-prompt' && event.phase === 'M1' && event.phaseActions?.some(action => action.to === 'EP')).at(-1)
    .phaseActions.find(action => action.to === 'EP'));
  assert.ok(Number.isFinite(endPhase.x) && Number.isFinite(endPhase.y), 'End Phase button coordinates must be available.');
  await clickWorld(endPhase.x, endPhase.y);

  // CPU's Battle Phase opens the real chain window for the previously Set Mirror Force.
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'dialog-prompt'
    && event.title === 'Chain?' && event.buttons.some(button => button.label.includes('Mirror Force'))),
  'The set Mirror Force did not appear in the opponent attack response window', 150000);
  const chain = await page.evaluate(() => window.__ygoDuelActions.events.filter(event => event.kind === 'dialog-prompt'
    && event.title === 'Chain?' && event.buttons.some(button => button.label.includes('Mirror Force'))).at(-1));
  const trap = chain.buttons.find(button => button.label.includes('Mirror Force'));
  assert.ok(trap, 'The actual chain window must offer Mirror Force.');
  await clickWorld(trap.x, trap.y);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'duel-event'
    && event.event === 'activate' && event.card === 'Mirror Force'),
  'Mirror Force was selected but its activation event was not produced', 60000);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'duel-event'
    && event.event === 'destroy' && event.card === 'Battle Ox'),
  'Mirror Force did not destroy the attacking Battle Ox', 60000);

  const summary = await page.evaluate(() => ({
    events: window.__ygoDuelActions.events.filter(event => event.kind === 'duel-event')
      .filter(event => ['activate', 'draw', 'attack', 'destroy'].includes(event.event))
      .map(event => ({ event: event.event, card: event.card, attacker: event.attacker, target: event.target, player: event.player })),
    online: navigator.onLine,
  }));
  assert.deepEqual(pageErrors, [], 'Offline debug duel produced browser errors: ' + JSON.stringify(pageErrors));
  assert.deepEqual(firstPartyFailures, [], 'Offline debug duel failed first-party requests: ' + JSON.stringify(firstPartyFailures));
  assert.equal(summary.online, false, 'The complete spell/trap interaction must remain offline.');
  assert.ok(summary.events.some(event => event.event === 'activate' && event.card === 'Pot of Greed'));
  assert.ok(summary.events.some(event => event.event === 'draw' && event.player === 0));
  assert.ok(summary.events.some(event => event.event === 'activate' && event.card === 'Mirror Force'));
  assert.ok(summary.events.some(event => event.event === 'destroy' && event.card === 'Battle Ox'));
  process.stdout.write(JSON.stringify({
    status: 'PASS',
    cachedFiles: inventory.files,
    cachedMiB: Number((inventory.bytes / 1048576).toFixed(2)),
    offlineBoot: 'PASS',
    debugSetup: 'PASS',
    realSpellActivation: 'PASS',
    spellDrawTwo: 'PASS',
    realTrapChain: 'PASS',
    opposingMonsterDestroyed: 'PASS',
    offlineDuel: 'PASS',
    events: summary.events,
    browserErrors: pageErrors,
  }) + '\n');
} finally {
  await context.close();
  await browser.close();
}
