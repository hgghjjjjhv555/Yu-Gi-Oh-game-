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
const externalOfflineRequests = new Map();
let offlinePhase = false;
page.on('pageerror', error => pageErrors.push(error.message));
page.on('request', request => {
  if (!offlinePhase) return;
  const url = new URL(request.url());
  if (url.origin !== new URL(baseUrl).origin) {
    // Do not retain query strings: only host/path/resource-type is needed for dependency inventory.
    const key = `${url.origin}${url.pathname}`;
    externalOfflineRequests.set(key, { origin: url.origin, path: url.pathname, type: request.resourceType() });
  }
});
page.on('requestfailed', request => {
  const url = new URL(request.url());
  // blob:/data: URLs are in-memory resources, not first-party network dependencies.
  // Chromium may report a blob as ERR_ABORTED when its object URL is revoked after
  // the image has loaded; keep the offline network assertion scoped to HTTP(S).
  const ignoredApiPath = ['/api', '/auth', '/turn'].some(prefix =>
    url.pathname === prefix || url.pathname.startsWith(prefix + '/'));
  if ((url.protocol === 'http:' || url.protocol === 'https:')
      && url.origin === new URL(baseUrl).origin && !ignoredApiPath) {
    firstPartyFailures.push({ url: request.url(), error: request.failure()?.errorText ?? 'unknown' });
  }
});

await page.addInitScript(() => {
  // Exercise the optional hologram path during the offline duel; it must not request remote art.
  localStorage.setItem('arcana-duel.holograms', '1');
  window.__YGO_DUEL_ACCEPTANCE__ = true;
  window.__ygoDuelActions = { ready: false, runtimeReady: false, events: [] };
  document.addEventListener('duel-origins:ready', () => { window.__ygoDuelActions.ready = true; });
  document.addEventListener('duel-origins:ocgcore-ready', () => { window.__ygoDuelActions.runtimeReady = true; });
  document.addEventListener('duel-origins:acceptance', event => window.__ygoDuelActions.events.push(event.detail));
});

async function waitFor(condition, message, timeout = 90000, argument = null) {
  await page.waitForFunction(condition, argument, { timeout }).catch(async error => {
    const state = await diagnostics();
    throw new Error(message + ': ' + JSON.stringify(state) + '. ' + error.message);
  });
}
async function diagnostics() {
  const state = await page.evaluate(() => ({
    screen: document.body.dataset.screen,
    ready: window.__ygoDuelActions?.ready,
    runtimeReady: window.__ygoDuelActions?.runtimeReady,
    events: window.__ygoDuelActions?.events.slice(-24),
  }));
  return { ...state, externalOfflineRequests: [...externalOfflineRequests.values()] };
}
async function clickWorld(x, y) {
  const canvas = page.locator('canvas').first();
  const bounds = await canvas.boundingBox();
  assert.ok(bounds, 'The real Phaser duel canvas must remain visible.');
  await page.mouse.click(bounds.x + (x / 1280) * bounds.width, bounds.y + (y / 720) * bounds.height);
}
async function declinePendingOptionalChain() {
  const pending = await page.evaluate(() => {
    const events = window.__ygoDuelActions.events;
    let chainIndex = -1;
    let responseIndex = -1;
    events.forEach((event, index) => {
      if (event.kind === 'dialog-prompt' && event.title === 'Chain?') chainIndex = index;
      if (event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN') responseIndex = index;
    });
    return chainIndex > responseIndex ? { chainIndex, chain: events[chainIndex] } : null;
  });
  if (!pending) return null;
  const decline = pending.chain.buttons.find(button => button.label === 'No');
  assert.ok(decline, 'A real optional Chain? window must expose its No response for this deterministic fixture.');
  await clickWorld(decline.x, decline.y);
  await page.waitForFunction(({ chainIndex }) => window.__ygoDuelActions.events.slice(chainIndex + 1)
    .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
  { chainIndex: pending.chainIndex }, { timeout: 30000 });
  return pending.chainIndex;
}

async function waitForNextPlayerMainPhase(currentTurn, afterEventCount) {
  let cursor = afterEventCount;
  while (true) {
    const result = await page.waitForFunction(({ cursor, currentTurn }) => {
      const events = window.__ygoDuelActions.events;
      let chainIndex = -1;
      let responseIndex = -1;
      events.forEach((event, index) => {
        if (index >= cursor && event.kind === 'dialog-prompt' && event.title === 'Chain?') chainIndex = index;
        if (event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN') responseIndex = index;
      });
      if (chainIndex > responseIndex) return { kind: 'chain', index: chainIndex, event: events[chainIndex] };
      const nextTurn = events.find((event, index) => index >= cursor
        && event.kind === 'main-prompt' && event.phase === 'M1' && event.turn > currentTurn);
      return nextTurn ? { kind: 'main', turn: nextTurn.turn } : null;
    }, { cursor, currentTurn }, { timeout: 180000 });
    const outcome = await result.jsonValue();
    if (outcome.kind === 'main') return outcome.turn;
    const decline = outcome.event.buttons.find(button => button.label === 'No');
    assert.ok(decline, 'A real optional Chain? response during the CPU turn must expose its No button.');
    await clickWorld(decline.x, decline.y);
    await page.waitForFunction(({ chainIndex }) => window.__ygoDuelActions.events.slice(chainIndex + 1)
      .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
    { chainIndex: outcome.index }, { timeout: 30000 });
    cursor = outcome.index + 1;
  }
}

async function waitForMainPromptCountResolvingChains(targetCount, afterEventCount) {
  let cursor = afterEventCount;
  while (true) {
    const result = await page.waitForFunction(({ cursor, targetCount }) => {
      const events = window.__ygoDuelActions.events;
      let chainIndex = -1;
      let responseIndex = -1;
      events.forEach((event, index) => {
        if (index >= cursor && event.kind === 'dialog-prompt' && event.title === 'Chain?') chainIndex = index;
        if (event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN') responseIndex = index;
      });
      if (chainIndex > responseIndex) return { kind: 'chain', index: chainIndex, event: events[chainIndex] };
      const mainCount = events.filter(event => event.kind === 'main-prompt' && event.phase === 'M1').length;
      if (mainCount >= targetCount) return { kind: 'main' };
      return null;
    }, { cursor, targetCount }, { timeout: 90000 });
    const outcome = await result.jsonValue();
    if (outcome.kind === 'main') return;
    const decline = outcome.event.buttons.find(button => button.label === 'No');
    assert.ok(decline, 'An earlier optional Chain? window must expose its real No response.');
    await clickWorld(decline.x, decline.y);
    await page.waitForFunction(({ chainIndex }) => window.__ygoDuelActions.events.slice(chainIndex + 1)
      .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
    { chainIndex: outcome.index }, { timeout: 30000 });
    cursor = outcome.index + 1;
  }
}

async function waitForDrawsResolvingOptionalChains(drawsBefore, afterEventCount) {
  let cursor = afterEventCount;
  const deadline = Date.now() + 180000;
  while (Date.now() < deadline) {
    const result = await page.waitForFunction(({ cursor, drawsBefore }) => {
      const events = window.__ygoDuelActions.events;
      let chainIndex = -1;
      let responseIndex = -1;
      events.forEach((event, index) => {
        if (index >= cursor && event.kind === 'dialog-prompt' && event.title === 'Chain?') chainIndex = index;
        if (event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN') responseIndex = index;
      });
      if (chainIndex > responseIndex) return { kind: 'chain', index: chainIndex, event: events[chainIndex] };
      const draws = events.filter(event => event.kind === 'duel-event' && event.event === 'draw' && event.player === 0).length;
      if (draws >= drawsBefore + 2) return { kind: 'draws' };
      return null;
    }, { cursor, drawsBefore }, { timeout: 60000 });
    const outcome = await result.jsonValue();
    if (outcome.kind === 'draws') return;
    const decline = outcome.event.buttons.find(button => button.label === 'No');
    assert.ok(decline, 'An optional Chain? response after Pot of Greed must expose the real No control.');
    await clickWorld(decline.x, decline.y);
    await page.waitForFunction(({ chainIndex }) => window.__ygoDuelActions.events.slice(chainIndex + 1)
      .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
    { chainIndex: outcome.index }, { timeout: 30000 });
    cursor = outcome.index + 1;
  }
  throw new Error('Pot of Greed did not finish drawing two cards after resolving optional chains: '
    + JSON.stringify(await diagnostics()));
}

async function openRealCardMenu(cardName) {
  const alreadyPending = await declinePendingOptionalChain();
  const waitForMainAfterChain = async chainIndex => waitFor(({ chainIndex, cardName }) =>
    window.__ygoDuelActions.events.slice(chainIndex + 1).some(event =>
      event.kind === 'main-prompt' && event.phase === 'M1'
        && event.actions.some(action => action.card === cardName && action.type === 'summon')),
  'The player Main Phase did not resume after resolving the optional Chain? window', 90000, { chainIndex, cardName });
  if (alreadyPending !== null) {
    // A single CPU battle can open several consecutive real SELECT_CHAIN windows
    // (for example, more than one attacker/trigger). Resolve each through its UI
    // No button until the next real player Main Phase prompt is observed.
    const targetMainPromptCount = await page.evaluate(() => window.__ygoDuelActions.events
      .filter(event => event.kind === 'main-prompt' && event.phase === 'M1').length + 1);
    await waitForMainPromptCountResolvingChains(targetMainPromptCount, alreadyPending);
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    // Never reuse an older Main Phase snapshot after the CPU turn: an old prompt may
    // still show the card in hand, while the live prompt has already consumed its action.
    await waitFor(name => {
      const prompts = window.__ygoDuelActions.events
        .filter(event => event.kind === 'main-prompt' && event.phase === 'M1');
      const latest = prompts.at(-1);
      return !!latest?.actions.some(action => action.card === name && action.type === 'summon');
    }, 'The latest real Main Phase prompt does not offer the expected legal summon for ' + cardName, 90000, cardName);
    const prompt = await page.evaluate(name => window.__ygoDuelActions.events
      .filter(event => event.kind === 'main-prompt' && event.phase === 'M1').at(-1), cardName);
    const card = prompt?.hand.find(item => item.name === cardName);
    assert.ok(card && Number.isFinite(card.x) && Number.isFinite(card.y),
      cardName + ' must remain in the latest real Core-backed hand prompt.');
    const before = await page.evaluate(() => window.__ygoDuelActions.events.length);
    await clickWorld(card.x, card.y);
    let outcome = null;
    try {
      const result = await page.waitForFunction(({ before, cardName }) => {
        const events = window.__ygoDuelActions.events.slice(before);
        if (events.some(event => event.kind === 'card-menu' && event.card === cardName)) return 'menu';
        if (events.some(event => event.kind === 'dialog-prompt' && event.title === 'Chain?')) return 'chain';
        return null;
      }, { before, cardName }, { timeout: 12000 });
      outcome = await result.jsonValue();
    } catch { /* Refresh the real hand coordinates and retry below. */ }
    if (outcome === 'menu') return;
    if (outcome === 'chain') {
      const chain = await page.evaluate(({ before }) => window.__ygoDuelActions.events.slice(before)
        .filter(event => event.kind === 'dialog-prompt' && event.title === 'Chain?').at(-1), { before });
      const decline = chain?.buttons.find(button => button.label === 'No');
      assert.ok(decline, 'An earlier real optional Chain? window must expose its No response.');
      const chainIndex = await page.evaluate(({ before }) => {
        const events = window.__ygoDuelActions.events;
        let index = -1;
        events.forEach((event, i) => {
          if (i >= before && event.kind === 'dialog-prompt' && event.title === 'Chain?') index = i;
        });
        return index;
      }, { before });
      await clickWorld(decline.x, decline.y);
      await page.waitForFunction(({ chainIndex }) => window.__ygoDuelActions.events.slice(chainIndex + 1)
        .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
      { chainIndex }, { timeout: 30000 });
      await waitForMainAfterChain(chainIndex);
    }
  }
  throw new Error(cardName + ' action menu did not open after refreshing the real hand coordinates and resolving pending optional chains: '
    + JSON.stringify(await diagnostics()));
}

async function clickRealChainOption(label, afterEventCount) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const option = await page.evaluate(({ label, afterEventCount }) => {
      const events = window.__ygoDuelActions.events;
      let index = -1;
      let prompt = null;
      events.forEach((event, i) => {
        if (i >= afterEventCount && event.kind === 'dialog-prompt' && event.title === 'Chain?'
            && event.buttons.some(button => button.label.includes(label))) {
          index = i;
          prompt = event;
        }
      });
      const button = prompt?.buttons.find(item => item.label.includes(label));
      return button ? { index, button } : null;
    }, { label, afterEventCount });
    assert.ok(option, 'The current real Chain? window must expose ' + label + '.');
    const before = await page.evaluate(() => window.__ygoDuelActions.events.length);
    await clickWorld(option.button.x, option.button.y);
    try {
      await page.waitForFunction(count => window.__ygoDuelActions.events.slice(count)
        .some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'chain'),
      before, { timeout: 8000 });
      return;
    } catch {
      // Re-read the live prompt and coordinates; a transient canvas transition can
      // otherwise leave a valid real response window open without a submitted choice.
    }
  }
  throw new Error('The real Chain? option did not resolve after refreshing its coordinates: '
    + JSON.stringify(await diagnostics()));
}

async function waitForDuelEventResolvingOptionalChains(eventName, cardName, afterEventCount) {
  let cursor = afterEventCount;
  const deadline = Date.now() + 180000;
  while (Date.now() < deadline) {
    const result = await page.waitForFunction(({ cursor, eventName, cardName }) => {
      const events = window.__ygoDuelActions.events;
      if (events.some(event => event.kind === 'duel-event'
          && event.event === eventName && event.card === cardName)) return { kind: 'event' };
      let chainIndex = -1;
      let responseIndex = -1;
      events.forEach((event, index) => {
        if (index >= cursor && event.kind === 'dialog-prompt' && event.title === 'Chain?') chainIndex = index;
        if (event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN') responseIndex = index;
      });
      if (chainIndex > responseIndex) return { kind: 'chain', index: chainIndex, prompt: events[chainIndex] };
      return null;
    }, { cursor, eventName, cardName }, { timeout: 60000 });
    const outcome = await result.jsonValue();
    if (outcome.kind === 'event') return;
    const decline = outcome.prompt.buttons.find(button => button.label === 'No');
    assert.ok(decline, 'A subsequent optional Chain? window must expose its real No response.');
    await clickWorld(decline.x, decline.y);
    await page.waitForFunction(({ chainIndex }) => window.__ygoDuelActions.events.slice(chainIndex + 1)
      .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
    { chainIndex: outcome.index }, { timeout: 30000 });
    cursor = outcome.index + 1;
  }
  throw new Error('The expected ' + eventName + ' event for ' + cardName + ' did not occur after resolving optional chains: '
    + JSON.stringify(await diagnostics()));
}

async function addDebugCard(zone, name) {
  await page.locator(`[data-zone="${zone}"]`).click();
  await page.locator('[data-q]').fill(name);
  const card = page.locator(`[data-add][title="${name.replaceAll('"', '\\"')}"]`).first();
  await card.waitFor({ state: 'visible' });
  const title = await card.getAttribute('title');
  assert.equal(title, name, 'Debug card search must resolve the exact requested card.');
  await card.click();
}

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDuelActions.ready === true, 'The app did not boot online');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, { timeout: 45000 });
  // Populate the persistent card-art store by viewing one real card while online.
  await page.keyboard.press('Alt+Shift+D');
  await page.locator('[data-go="Debug"]').click();
  await waitFor(() => document.body.dataset.screen === 'Debug', 'The online card-art cache fixture did not open Debug Duel');
  await page.locator('[data-q]').fill('Dark Magician');
  const onlineArt = page.locator('[data-add][title="Dark Magician"] img[data-card-src]').first();
  await onlineArt.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-add][title="Dark Magician"] img[data-card-src]');
    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0 && img.src.startsWith('blob:');
  }, null, { timeout: 45000 });
  const artworkOnline = await page.evaluate(async () => {
    const cache = await caches.open('ygo-card-art-v1');
    const keys = await cache.keys();
    return { entries: keys.length, sampleKey: keys[0]?.url ?? null };
  });
  assert.ok(artworkOnline.entries > 0, 'Viewing a card online must persist its original artwork bytes.');

  // Return to the title screen before switching this same browser context to airplane mode.
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDuelActions.ready && document.body.dataset.screen === 'Title', 'The app did not return to Title after saving official card artwork');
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
  offlinePhase = true;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDuelActions.ready && window.__ygoDuelActions.runtimeReady
    && document.body.dataset.screen === 'Title', 'App and OCGCore must boot offline', 60000);

  // Use the app's built-in Debug Duel to build a known, real OCGCore starting position.
  await page.keyboard.press('Alt+Shift+D');
  const debugButton = page.locator('[data-go="Debug"]');
  await debugButton.waitFor({ state: 'visible' });
  await debugButton.click();
  await waitFor(() => document.body.dataset.screen === 'Debug', 'The built-in Debug Duel screen did not open');
  await page.locator('[data-q]').fill('Dark Magician');
  // Even a legacy saved Anime preference must not change the official card renderer.
  await page.evaluate(() => localStorage.setItem('arcana-duel.card-style', 'anime'));
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDuelActions.ready && document.body.dataset.screen === 'Title', 'The app did not reboot in official card style while offline');
  await page.keyboard.press('Alt+Shift+D');
  await page.locator('[data-go="Debug"]').click();
  await waitFor(() => document.body.dataset.screen === 'Debug', 'The offline official card-art fixture did not open');
  await page.locator('[data-q]').fill('Dark Magician');
  const cachedOfficialArt = page.locator('[data-add][title="Dark Magician"] img[data-card-src]').first();
  await cachedOfficialArt.waitFor({ state: 'visible' });
  assert.equal(await page.evaluate(() => localStorage.getItem('arcana-duel.card-style')), 'official',
    'Legacy Anime preference must be normalized to the official card style.');
  const officialSource = await cachedOfficialArt.getAttribute('data-card-src');
  assert.ok(officialSource?.includes('/cards/') && !officialSource.includes('/cards_cropped/'),
    `The official renderer must use full-card artwork even when a legacy Anime preference exists: ${officialSource}`);
  await waitFor(() => {
    const img = document.querySelector('[data-add][title="Dark Magician"] img[data-card-src]');
    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0 && img.src.startsWith('blob:');
  }, 'Previously viewed official full-card artwork must load from persistent storage offline', 30000);
  const artworkOffline = await page.evaluate(async () => {
    const cache = await caches.open('ygo-card-art-v1');
    return (await cache.keys()).length;
  });
  assert.ok(artworkOffline > 0, 'The offline browser must retain the persistent card-art cache.');
  await addDebugCard('hand', 'Pot of Greed');
  await addDebugCard('hand', 'Battle Ox');
  await addDebugCard('traps', 'Torrential Tribute');
  await addDebugCard('monsters', 'Mystical Elf');
  await page.locator('[data-start]').click();
  await waitFor(() => document.body.dataset.screen === 'Duel', 'The actual Duel scene did not start');
  await page.waitForSelector('canvas');

  // Debug Duel seeds OCGCore directly; regular Solo RPS is covered by offline-solo.e2e.mjs.
  // Wait for the actual Debug Duel Main Phase. No RPS overlay is part of this direct OCGCore fixture.
  await waitFor(() => window.__ygoDuelActions.events.filter(event => event.kind === 'main-prompt'
    && event.phase === 'M1' && event.actions.some(action => action.card === 'Pot of Greed' && action.type === 'act')).length >= 2,
  'Debug Duel did not expose a settled real Pot of Greed activation prompt', 120000);
  // Activate Pot of Greed through the real hand sprite and Phaser action menu.
  const main = await page.evaluate(() => window.__ygoDuelActions.events
    .filter(event => event.kind === 'main-prompt' && event.phase === 'M1'
      && event.actions.some(action => action.card === 'Pot of Greed' && action.type === 'act')).at(-1));
  assert.ok(main.spellsTraps.some(card => card?.name === 'Torrential Tribute' && card.faceUp === false),
    "Torrential Tribute must be present face-down in the player's real Spell & Trap Zone before the duel action.");
  assert.ok(main.monsters.some(card => card?.name === 'Mystical Elf'),
    'The player must control the intended monster before the Trap test.');
  assert.ok(main.hand.some(card => card.name === 'Battle Ox'),
    'Battle Ox must be in the player hand so the summon-response scenario is deterministic.');
  const drawsBeforePot = await page.evaluate(() => window.__ygoDuelActions.events
    .filter(event => event.kind === 'duel-event' && event.event === 'draw' && event.player === 0).length);
  const mainPromptCountBeforePot = await page.evaluate(() => window.__ygoDuelActions.events.filter(event => event.kind === 'main-prompt').length);
  const handCard = main.hand.find(card => card.name === 'Pot of Greed');
  assert.ok(handCard && Number.isFinite(handCard.x) && Number.isFinite(handCard.y), 'Pot of Greed must have a rendered hand position.');
  await clickWorld(handCard.x, handCard.y);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'card-menu' && event.card === 'Pot of Greed'),
    'Pot of Greed action menu did not appear');
  const menu = await page.evaluate(() => window.__ygoDuelActions.events.filter(event =>
    event.kind === 'card-menu' && event.card === 'Pot of Greed').at(-1));
  assert.equal(menu.menuMode, 'spell', 'A hand Spell with legal activation must use the Spell menu.');
  assert.ok(menu.entries.some(entry => entry.type === 'details'), 'Spell menu must include independent Details.');
  assert.ok(menu.entries.some(entry => entry.type === 'cancel'), 'Spell menu must include Cancel.');
  const activation = menu.entries.find(entry => entry.type === 'act');
  assert.ok(activation, 'The real card menu must offer the legal Spell activation.');
  const beforeActivationCount = await page.evaluate(() => window.__ygoDuelActions.events.length);
  await clickWorld(activation.x, activation.y);
  // Activating a Spell from the hand is a real OCGCore placement decision first.
  await waitFor(() => window.__ygoDuelActions.events.some(event =>
    event.kind === 'zone-prompt' || (event.kind === 'duel-event' && event.event === 'activate' && event.card === 'Pot of Greed')),
  'Pot of Greed activation did not produce a placement prompt or activation event');
  const spellPlacement = await page.evaluate(count => window.__ygoDuelActions.events.slice(count)
    .filter(event => event.kind === 'zone-prompt' && event.purpose === 'place').at(-1), beforeActivationCount);
  if (spellPlacement) {
    const legalSpellZone = spellPlacement.zones.find(zone => zone.side === 0 && zone.zone === 'szone');
    assert.ok(legalSpellZone, 'OCGCore requested Spell placement but exposed no legal local Spell & Trap Zone.');
    await clickWorld(legalSpellZone.x, legalSpellZone.y);
    await clickWorld(spellPlacement.confirm.x, spellPlacement.confirm.y);
    await page.waitForFunction(count => window.__ygoDuelActions.events.slice(count)
      .some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'zones'),
    beforeActivationCount, { timeout: 30000 }).catch(async error => {
      throw new Error('The real Spell & Trap Zone selection did not resolve: '
        + JSON.stringify({ spellPlacement, diagnostics: await diagnostics() }) + '. ' + error.message);
    });
  }
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'duel-event'
    && event.event === 'activate' && event.card === 'Pot of Greed'), 'Pot of Greed activation was not resolved');
  await waitForDrawsResolvingOptionalChains(drawsBeforePot, beforeActivationCount);

  // End the player's Main Phase with the real phase control, not a synthetic OCGCore response.
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'main-prompt'
    && event.phase === 'M1' && event.phaseActions?.some(action => action.to === 'EP')),
  'The End Phase control was not offered after the Spell resolved');
  const endPhase = await page.evaluate(() => window.__ygoDuelActions.events.filter(event =>
    event.kind === 'main-prompt' && event.phase === 'M1' && event.phaseActions?.some(action => action.to === 'EP')).at(-1)
    .phaseActions.find(action => action.to === 'EP'));
  assert.ok(Number.isFinite(endPhase.x) && Number.isFinite(endPhase.y), 'End Phase button coordinates must be available.');
  const beforeEndPhaseEvents = await page.evaluate(() => window.__ygoDuelActions.events.length);
  const currentTurn = await page.evaluate(() => window.__ygoDuelActions.events
    .filter(event => event.kind === 'main-prompt' && event.phase === 'M1').at(-1)?.turn ?? 0);
  await clickWorld(endPhase.x, endPhase.y);

  // A Main Phase prompt can be reported more than once while the same turn is refreshed.
  // Wait for the actual next turn number, resolving each real optional chain through its No button.
  const nextTurn = await waitForNextPlayerMainPhase(currentTurn, beforeEndPhaseEvents);
  assert.ok(nextTurn > currentTurn, 'The next player Main Phase must belong to a later real OCGCore turn.');

  // The player makes the actual Normal Summon from the hand. Torrential Tribute responds
  // to this real summon, avoiding any dependency on CPU strategy or random draws.
  await openRealCardMenu('Battle Ox');
  const battleOxMenu = await page.evaluate(() => window.__ygoDuelActions.events.filter(event =>
    event.kind === 'card-menu' && event.card === 'Battle Ox').at(-1));
  assert.equal(battleOxMenu.menuMode, 'summon', 'A legal Normal Summon must use the monster summon menu.');
  assert.ok(battleOxMenu.entries.some(entry => entry.type === 'details'), 'Monster menu must include independent Details.');
  assert.ok(battleOxMenu.entries.some(entry => entry.type === 'cancel'), 'Monster menu must include Cancel.');
  const normalSummon = battleOxMenu.entries.find(entry => entry.type === 'summon');
  assert.ok(normalSummon, 'Battle Ox menu must offer the real Normal Summon action.');
  const beforeSummonResponseCount = await page.evaluate(() => window.__ygoDuelActions.events.length);
  await clickWorld(normalSummon.x, normalSummon.y);
  // OCGCore first asks the player to choose a legal Monster Zone (SELECT_PLACE),
  // then asks for the monster's battle position (SELECT_POSITION).
  await waitFor(count => window.__ygoDuelActions.events.slice(count)
    .some(event => event.kind === 'zone-prompt' && event.purpose === 'place'),
  'OCGCore did not ask for a legal Battle Ox Monster Zone', 90000, beforeSummonResponseCount);
  const summonPlacement = await page.evaluate(count => window.__ygoDuelActions.events.slice(count)
    .filter(event => event.kind === 'zone-prompt' && event.purpose === 'place').at(-1), beforeSummonResponseCount);
  const legalMonsterZone = summonPlacement.zones.find(zone => zone.side === 0 && zone.zone === 'mzone');
  assert.ok(legalMonsterZone, 'OCGCore must expose a legal player Monster Zone for Battle Ox.');
  await clickWorld(legalMonsterZone.x, legalMonsterZone.y);
  await clickWorld(summonPlacement.confirm.x, summonPlacement.confirm.y);
  await page.waitForFunction(count => window.__ygoDuelActions.events.slice(count)
    .some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'zones'),
  beforeSummonResponseCount, { timeout: 30000 }).catch(async error => {
    throw new Error('The real Battle Ox Monster Zone selection did not resolve: '
      + JSON.stringify({ summonPlacement, diagnostics: await diagnostics() }) + '. ' + error.message);
  });
  await waitFor(() => window.__ygoDuelActions.events.some(event =>
    (event.kind === 'position-prompt' && event.card === 'Battle Ox')
    || (event.kind === 'duel-event' && event.event === 'summon' && event.card === 'Battle Ox')),
  'OCGCore neither requested a Battle Ox position nor resolved its real Normal Summon', 60000);
  const positionPrompt = await page.evaluate(() => window.__ygoDuelActions.events.filter(event =>
    event.kind === 'position-prompt' && event.card === 'Battle Ox').at(-1) ?? null);
  // Some legal Normal Summons use the configured/default position without a separate
  // SELECT_POSITION prompt. Only answer a position when the real Core asks for one.
  if (positionPrompt) {
    const position = positionPrompt.choices.find(choice => choice.position === 'atk');
    assert.ok(position, 'The real Normal Summon position prompt must offer Attack Position.');
    await clickWorld(position.x, position.y);
  }
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'duel-event'
    && event.event === 'summon' && event.card === 'Battle Ox'),
  'The player Battle Ox Normal Summon did not resolve', 60000);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'dialog-prompt'
    && event.title === 'Chain?' && event.buttons.some(button => button.label.includes('Torrential Tribute'))),
  'The set Torrential Tribute did not appear in the real summon response window', 60000);
  const chain = await page.evaluate(() => window.__ygoDuelActions.events.filter(event => event.kind === 'dialog-prompt'
    && event.title === 'Chain?' && event.buttons.some(button => button.label.includes('Torrential Tribute'))).at(-1));
  const trap = chain.buttons.find(button => button.label.includes('Torrential Tribute'));
  assert.ok(trap, 'The actual chain window must offer Torrential Tribute.');
  await clickRealChainOption('Torrential Tribute', beforeSummonResponseCount);
  await waitFor(() => window.__ygoDuelActions.events.some(event => event.kind === 'duel-event'
    && event.event === 'activate' && event.card === 'Torrential Tribute'),
  'Torrential Tribute was selected but its activation event was not produced', 60000);
  await waitForDuelEventResolvingOptionalChains('destroy', 'Battle Ox', beforeSummonResponseCount);

  const summary = await page.evaluate(() => ({
    events: window.__ygoDuelActions.events.filter(event => event.kind === 'duel-event')
      .filter(event => ['activate', 'draw', 'summon', 'destroy'].includes(event.event))
      .map(event => ({ event: event.event, card: event.card, attacker: event.attacker, target: event.target, player: event.player })),
    online: navigator.onLine,
  }));
  assert.deepEqual(pageErrors, [], 'Offline debug duel produced browser errors: ' + JSON.stringify(pageErrors));
  assert.deepEqual(firstPartyFailures, [], 'Offline debug duel failed first-party requests: ' + JSON.stringify(firstPartyFailures));
  assert.deepEqual([...externalOfflineRequests.values()], [],
    'Offline local-duel boot must not attempt optional third-party services: ' + JSON.stringify([...externalOfflineRequests.values()]));
  assert.equal(summary.online, false, 'The complete spell/trap interaction must remain offline.');
  assert.ok(summary.events.some(event => event.event === 'activate' && event.card === 'Pot of Greed'));
  assert.ok(summary.events.some(event => event.event === 'draw' && event.player === 0));
  assert.ok(summary.events.some(event => event.event === 'summon' && event.card === 'Battle Ox'));
  assert.ok(summary.events.some(event => event.event === 'activate' && event.card === 'Torrential Tribute'));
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
    summonedMonsterDestroyed: 'PASS',
    offlineDuel: 'PASS',
    events: summary.events,
    externalOfflineRequests: [...externalOfflineRequests.values()],
    browserErrors: pageErrors,
  }) + '\n');
} finally {
  await context.close();
  await browser.close();
}
