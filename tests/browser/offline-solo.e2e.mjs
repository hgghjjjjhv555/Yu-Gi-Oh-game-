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
const externalOfflineRequests = new Set();
let offlinePhase = false;

page.on('pageerror', error => pageErrors.push(error.message));
page.on('request', request => {
  if (!offlinePhase) return;
  const url = new URL(request.url());
  if (url.origin !== new URL(baseUrl).origin) externalOfflineRequests.add(url.origin + url.pathname);
});
page.on('requestfailed', request => {
  const url = new URL(request.url());
  if (url.origin === new URL(baseUrl).origin && !/^\/(api|auth|turn)(\/|$)/.test(url.pathname)) {
    firstPartyFailures.push({ url: request.url(), error: request.failure()?.errorText ?? 'unknown' });
  }
});

await page.addInitScript(() => {
  window.__YGO_DUEL_ACCEPTANCE__ = true;
  window.__ygoOfflineSolo = { ready: false, runtimeReady: false, events: [] };
  document.addEventListener('duel-origins:ready', () => { window.__ygoOfflineSolo.ready = true; });
  document.addEventListener('duel-origins:ocgcore-ready', () => { window.__ygoOfflineSolo.runtimeReady = true; });
  document.addEventListener('duel-origins:acceptance', event => {
    window.__ygoOfflineSolo.events.push(event.detail);
  });
});

async function waitFor(condition, message, timeout = 90000) {
  await page.waitForFunction(condition, null, { timeout }).catch(async error => {
    const diagnostic = await diagnostics();
    throw new Error(message + '. ' + JSON.stringify(diagnostic) + '. ' + error.message);
  });
}

async function diagnostics() {
  return page.evaluate(() => ({
    url: location.href,
    screen: document.body.dataset.screen ?? null,
    ready: window.__ygoOfflineSolo?.ready === true,
    runtimeReady: window.__ygoOfflineSolo?.runtimeReady === true,
    events: (window.__ygoOfflineSolo?.events ?? []).slice(-12),
    canvas: [...document.querySelectorAll('canvas')].map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }),
  }));
}

async function clickWorld(x, y) {
  const canvas = page.locator('canvas').first();
  const bounds = await canvas.boundingBox();
  assert.ok(bounds, 'The actual Phaser duel canvas must be visible.');
  await page.mouse.click(bounds.x + (x / 1280) * bounds.width, bounds.y + (y / 720) * bounds.height);
}

async function resolveRealZonePrompt(zonePrompt, afterIndex) {
  assert.ok(zonePrompt && Array.isArray(zonePrompt.zones) && zonePrompt.zones.length >= zonePrompt.count,
    'The real OCGCore zone prompt did not expose enough legal zones: ' + JSON.stringify(zonePrompt));
  assert.ok(zonePrompt.confirm && Number.isFinite(zonePrompt.confirm.x) && Number.isFinite(zonePrompt.confirm.y),
    'The real OCGCore zone prompt did not expose its Confirm control.');
  const chosen = zonePrompt.zones.slice(0, zonePrompt.count);
  for (const zone of chosen) await clickWorld(zone.x, zone.y);
  await clickWorld(zonePrompt.confirm.x, zonePrompt.confirm.y);
  await page.waitForFunction(({ afterIndex }) => window.__ygoOfflineSolo.events
    .slice(afterIndex + 1).some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'zones'),
  { afterIndex }, { timeout: 30000 }).catch(async error => {
    throw new Error('The real OCGCore zone selection did not resolve after choosing legal displayed zones: '
      + JSON.stringify({ zonePrompt, diagnostics: await diagnostics() }) + '. ' + error.message);
  });
}

async function resolveRealOptionPrompt(optionPrompt, afterIndex) {
  assert.ok(optionPrompt && Array.isArray(optionPrompt.options) && optionPrompt.options.length > 0,
    'The real OCGCore option prompt did not expose its rendered legal choices: ' + JSON.stringify(optionPrompt));
  const selected = optionPrompt.options[0];
  assert.ok(Number.isFinite(selected.x) && Number.isFinite(selected.y),
    'The real Phaser option button did not expose a clickable position: ' + JSON.stringify(optionPrompt));
  // Select the first legal choice by clicking the actual Phaser button, never by answering OCGCore directly.
  await clickWorld(selected.x, selected.y);
  await page.waitForFunction(({ afterIndex }) => window.__ygoOfflineSolo.events
    .slice(afterIndex + 1).some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'option'),
  { afterIndex }, { timeout: 30000 }).catch(async error => {
    throw new Error('The actual Phaser option button did not resolve the real OCGCore choice: '
      + JSON.stringify({ optionPrompt, diagnostics: await diagnostics() }) + '. ' + error.message);
  });
}

async function resolveRealSelectPrompt(selectPrompt, afterIndex) {
  assert.ok(selectPrompt && Array.isArray(selectPrompt.cards),
    'The real OCGCore selection prompt did not expose its rendered legal cards: ' + JSON.stringify(selectPrompt));
  const required = Math.max(0, Number(selectPrompt.min) || 0);
  assert.ok(selectPrompt.cards.length >= required,
    'The visible selection page does not contain enough cards for the real minimum: ' + JSON.stringify(selectPrompt));
  if (selectPrompt.single) {
    const card = selectPrompt.cards.find(item => item.visible) ?? selectPrompt.cards[0];
    assert.ok(card && Number.isFinite(card.x) && Number.isFinite(card.y),
      'The real single-card selection did not expose a clickable card position.');
    await clickWorld(card.x, card.y);
  } else {
    for (const card of selectPrompt.cards.slice(0, required)) {
      await clickWorld(card.x, card.y);
    }
    if (selectPrompt.confirmVisible) {
      assert.equal(selectPrompt.confirmEnabled, true,
        'The selected real Core candidates should make the visible Confirm control legal.');
      await clickWorld(selectPrompt.confirm.x, selectPrompt.confirm.y);
    }
  }
  await page.waitForFunction(({ afterIndex }) => window.__ygoOfflineSolo.events
    .slice(afterIndex + 1).some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'select'),
  { afterIndex }, { timeout: 30000 }).catch(async error => {
    throw new Error('The actual Phaser card-selection UI did not resolve the real OCGCore prompt: '
      + JSON.stringify({ selectPrompt, diagnostics: await diagnostics() }) + '. ' + error.message);
  });
}

async function waitForMainPromptCountResolvingChains(targetCount, afterEventCount) {
  let cursor = afterEventCount;
  const deadline = Date.now() + 180000;
  while (Date.now() < deadline) {
    const result = await page.waitForFunction(({ cursor, targetCount }) => {
      const events = window.__ygoOfflineSolo.events;
      let chainIndex = -1;
      let responseIndex = -1;
      let zoneIndex = -1;
      let selectIndex = -1;
      let optionIndex = -1;
      events.forEach((event, index) => {
        if (index >= cursor && event.kind === 'dialog-prompt' && event.title === 'Chain?') chainIndex = index;
        if (index >= cursor && event.kind === 'zone-prompt') zoneIndex = index;
        if (index >= cursor && event.kind === 'select-prompt') selectIndex = index;
        if (index >= cursor && event.kind === 'option-prompt') optionIndex = index;
        if (event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN') responseIndex = index;
      });
      if (zoneIndex >= cursor) return { kind: 'zones', index: zoneIndex, event: events[zoneIndex] };
      if (selectIndex >= cursor) return { kind: 'select', index: selectIndex, event: events[selectIndex] };
      if (optionIndex >= cursor) return { kind: 'option', index: optionIndex, event: events[optionIndex] };
      if (chainIndex > responseIndex) return { kind: 'chain', index: chainIndex, event: events[chainIndex] };
      const mainCount = events.filter(event => event.kind === 'main-prompt' && event.phase === 'M1').length;
      if (mainCount >= targetCount) return { kind: 'main' };
      return null;
    }, { cursor, targetCount }, { timeout: 60000 }).catch(async error => {
      throw new Error('The next real player Main Phase did not arrive while resolving real CPU prompts: '
        + JSON.stringify(await diagnostics()) + '. ' + error.message);
    });
    const outcome = await result.jsonValue();
    if (outcome.kind === 'main') return;
    if (outcome.kind === 'zones') {
      await resolveRealZonePrompt(outcome.event, outcome.index);
      cursor = outcome.index + 1;
      continue;
    }
    if (outcome.kind === 'select') {
      await resolveRealSelectPrompt(outcome.event, outcome.index);
      cursor = outcome.index + 1;
      continue;
    }
    if (outcome.kind === 'option') {
      await resolveRealOptionPrompt(outcome.event, outcome.index);
      cursor = outcome.index + 1;
      continue;
    }
    const decline = outcome.event.buttons.find(button => button.label === 'No');
    assert.ok(decline, 'An optional CPU Chain? prompt must expose its real No response.');
    await clickWorld(decline.x, decline.y);
    await page.waitForFunction(({ chainIndex }) => window.__ygoOfflineSolo.events.slice(chainIndex + 1)
      .some(event => event.kind === 'ocgcore-response-submitted' && event.promptType === 'SELECT_CHAIN'),
    { chainIndex: outcome.index }, { timeout: 30000 });
    cursor = outcome.index + 1;
  }
  throw new Error('The expected player Main Phase did not arrive after bounded CPU turns: '
    + JSON.stringify(await diagnostics()));
}

async function waitForMainPromptAfterAction({ count, uid, zone, cardName }, timeout = 90000) {
  const deadline = Date.now() + timeout;
  let cursor = count;
  while (Date.now() < deadline) {
    const state = await page.evaluate(({ count, cursor, uid, zone, cardName }) => {
      const events = window.__ygoOfflineSolo.events;
      const relevant = events.slice(count);
      const latest = relevant.filter(event => event.kind === 'main-prompt').at(-1);
      const chain = events.slice(cursor).filter(event => event.kind === 'dialog-prompt' && event.title === 'Chain?').at(-1);
      const zonePrompt = events.slice(cursor).map((event, index) => ({ event, index: index + cursor }))
        .filter(item => item.event.kind === 'zone-prompt').at(-1);
      const selectPrompt = events.slice(cursor).map((event, index) => ({ event, index: index + cursor }))
        .filter(item => item.event.kind === 'select-prompt').at(-1);
      const optionPrompt = events.slice(cursor).map((event, index) => ({ event, index: index + cursor }))
        .filter(item => item.event.kind === 'option-prompt').at(-1);
      const complete = !!latest && !latest.hand.some(card => card.uid === uid)
        && (zone !== 'mzone' || latest.monsters?.some(monster => monster?.name === cardName));
      return { latest, chain, zonePrompt, selectPrompt, optionPrompt, complete, cursor: events.length };
    }, { count, cursor, uid, zone, cardName });
    // Resolve actual Core zone-selection and optional Chain? prompts before accepting the board snapshot.
    if (state.zonePrompt) {
      await resolveRealZonePrompt(state.zonePrompt.event, state.zonePrompt.index);
      cursor = state.zonePrompt.index + 1;
      continue;
    }
    if (state.selectPrompt) {
      await resolveRealSelectPrompt(state.selectPrompt.event, state.selectPrompt.index);
      cursor = state.selectPrompt.index + 1;
      continue;
    }
    if (state.optionPrompt) {
      await resolveRealOptionPrompt(state.optionPrompt.event, state.optionPrompt.index);
      cursor = state.optionPrompt.index + 1;
      continue;
    }
    if (state.chain) {
      const decline = state.chain.buttons.find(button => button.label === 'No');
      assert.ok(decline, 'An optional Chain? prompt must expose its real No response.');
      cursor = state.cursor;
      await clickWorld(decline.x, decline.y);
      await page.waitForTimeout(100);
      continue;
    }
    if (state.complete) return state.latest;
    await page.waitForTimeout(100);
  }
  throw new Error('The duel did not return to a reconciled Main Phase after the field action: '
    + JSON.stringify({ count, uid, zone, cardName, diagnostics: await diagnostics() }));
}

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoOfflineSolo?.ready === true, 'The app did not boot online');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, { timeout: 45000 });

  const inventory = await page.evaluate(async () => {
    const controller = navigator.serviceWorker.controller;
    if (!controller) throw new Error('The offline service worker does not control the app.');
    const manifestResponse = await fetch(new URL('offline-precache.json', controller.scriptURL));
    if (!manifestResponse.ok) throw new Error('The offline precache manifest cannot be loaded.');
    const manifest = await manifestResponse.json();
    const cacheName = (await caches.keys()).find(name => name.startsWith('ygo-offline-core-'));
    if (!cacheName) throw new Error('The offline core cache does not exist.');
    const cache = await caches.open(cacheName);
    const missing = [];
    for (const path of manifest.files) {
      if (!await cache.match(new URL(path, controller.scriptURL).href)) missing.push(path);
    }
    return { count: manifest.files.length, bytes: manifest.bytes, missing };
  });
  assert.equal(inventory.missing.length, 0,
    'Every required offline file must be cached: ' + inventory.missing.join(', '));

  // The same browser context remains offline for every step of the real Solo duel.
  await context.setOffline(true);
  offlinePhase = true;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoOfflineSolo?.ready === true
    && window.__ygoOfflineSolo?.runtimeReady === true
    && document.body.dataset.screen === 'Title',
  'The title screen and actual OCGCore runtime did not restart offline', 60000);

  await page.locator('[data-go="Setup"]').click();
  await waitFor(() => document.body.dataset.screen === 'Setup', 'The real Solo setup route did not open offline');
  const begin = page.getByRole('button', { name: /Begin Duel/i });
  await begin.waitFor({ state: 'visible' });
  assert.equal(await begin.isEnabled(), true, 'The starter deck and CPU opponent must be valid.');
  await begin.click();
  await waitFor(() => document.body.dataset.screen === 'Duel', 'The real Phaser Duel route did not open offline');
  await page.waitForSelector('canvas', { timeout: 30000 });

  await waitFor(() => window.__ygoOfflineSolo.events.some(event => event.kind === 'rps' && event.stage === 'choose'),
    'The real Rock/Paper/Scissors first-player prompt did not appear');
  // Click the actual Rock control in the Phaser canvas at its real 1280x720 world position.
  await clickWorld(618, 322);
  await waitFor(() => window.__ygoOfflineSolo.events.some(event => event.kind === 'rps' && event.stage === 'result'),
    'The real Rock/Paper/Scissors result was not produced');

  const rps = await page.evaluate(() => window.__ygoOfflineSolo.events.filter(event => event.kind === 'rps').at(-1));
  assert.ok(rps.result === 'win' || rps.result === 'lose', 'Unexpected RPS result: ' + JSON.stringify(rps));
  if (rps.result === 'win') {
    // A real player choice is required after winning RPS; choose Go first on the Phaser board.
    await clickWorld(698, 482);
  }
  // If the player loses, the actual CPU policy takes the first turn. No synthetic response is injected.
  await waitFor(() => window.__ygoOfflineSolo.events.some(event => event.kind === 'main-prompt'),
    'The real OCGCore player Main Phase prompt did not appear', 120000);

  const prompt = await page.evaluate(() => window.__ygoOfflineSolo.events.filter(event => event.kind === 'main-prompt').at(-1));
  assert.equal(prompt.phase, "M1", "The acceptance flow must reach the player Main Phase 1.");
  // Choose a legal no-tribute action so the test verifies one real move without introducing a
  // separate tribute-selection prompt that would need another human decision.
  const candidate = prompt.actions.find(action => action.type === 'summon' && action.tributes === 0)
    ?? prompt.actions.find(action => action.type === 'mset' && action.tributes === 0)
    ?? prompt.actions.find(action => action.type === 'sset');
  assert.ok(candidate,
    'The real Main Phase prompt offered no legal no-tribute Summon/Set or Spell/Trap Set action: '
      + JSON.stringify(prompt));
  const expectedZone = candidate.type === 'sset' ? 'szone' : 'mzone';
  const handCard = prompt.hand.find(card => card.uid === candidate.uid);
  assert.ok(handCard && Number.isFinite(handCard.x) && Number.isFinite(handCard.y),
    'Could not locate the selected legal card in the rendered hand: '
      + JSON.stringify({ candidate, hand: prompt.hand }));

  const beforeMenuCount = await page.evaluate(() => window.__ygoOfflineSolo.events.length);
  await clickWorld(handCard.x, handCard.y);
  await page.waitForFunction(({ count, cardName }) => window.__ygoOfflineSolo.events.slice(count)
    .some(event => event.kind === 'card-menu' && event.card === cardName),
  { count: beforeMenuCount, cardName: candidate.card }, { timeout: 30000 });
  // Read the menu geometry emitted by the live UI; select by the legal action returned by OCGCore.
  const menu = await page.evaluate(cardName => window.__ygoOfflineSolo.events
    .filter(event => event.kind === 'card-menu' && event.card === cardName).at(-1), candidate.card);
  const selected = menu?.entries?.find(entry => entry.type === candidate.type);
  assert.ok(selected, 'The UI did not render the legal ' + candidate.type + ' action: ' + JSON.stringify(menu));

  const beforeBoardCount = await page.evaluate(() => window.__ygoOfflineSolo.events.length);
  await clickWorld(selected.x, selected.y);
  await page.waitForFunction(({ count, cardName, actionType }) => window.__ygoOfflineSolo.events.slice(count).some(event =>
    event.kind === 'menu-action-selected' && event.card === cardName && event.type === actionType),
  { count: beforeBoardCount, cardName: candidate.card, actionType: candidate.type }, { timeout: 15000 })
    .catch(async error => {
      throw new Error('The Phaser action-menu button did not receive the click. '
        + JSON.stringify({ candidate, selected, diagnostics: await diagnostics() }) + '. ' + error.message);
    });
  // OCGCore can ask for a Monster Zone before asking for the battle position.
  // These are separate real player decisions, so exercise each Phaser control in order.
  await page.waitForFunction(({ count }) => window.__ygoOfflineSolo.events.slice(count).some(event =>
    event.kind === 'zone-prompt' || event.kind === 'position-prompt' || event.kind === 'field-action'),
  { count: beforeBoardCount }, { timeout: 60000 }).catch(async error => {
    throw new Error('The selected OCGCore action did not produce a field-zone, position, or field event. '
      + JSON.stringify({ candidate, selected, diagnostics: await diagnostics() }) + '. ' + error.message);
  });
  const zonePrompt = await page.evaluate(count => window.__ygoOfflineSolo.events.slice(count)
    .filter(event => event.kind === 'zone-prompt' && event.purpose === 'place').at(-1), beforeBoardCount);
  if (zonePrompt) {
    const legalZone = zonePrompt.zones.find(zone => zone.side === 0 && zone.zone === expectedZone);
    assert.ok(legalZone, 'OCGCore requested placement but exposed no legal local Monster Zone.');
    await clickWorld(legalZone.x, legalZone.y);
    await clickWorld(zonePrompt.confirm.x, zonePrompt.confirm.y);
    await page.waitForFunction(count => window.__ygoOfflineSolo.events.slice(count)
      .some(event => event.kind === 'prompt-choice-resolved' && event.promptType === 'zones'),
    beforeBoardCount, { timeout: 30000 }).catch(async error => {
      throw new Error('The real field-zone confirmation did not resolve. '
        + JSON.stringify({ zonePrompt, diagnostics: await diagnostics() }) + '. ' + error.message);
    });
    await page.waitForFunction(({ count, cardName }) => window.__ygoOfflineSolo.events.slice(count).some(event =>
      (event.kind === 'position-prompt' && event.card === cardName)
        || (event.kind === 'field-action' && event.card === cardName)),
    { count: beforeBoardCount, cardName: candidate.card }, { timeout: 60000 }).catch(async error => {
      throw new Error('OCGCore did not continue after the confirmed Monster Zone choice. '
        + JSON.stringify({ zonePrompt, diagnostics: await diagnostics() }) + '. ' + error.message);
    });
  }
  // Normal Summon may then require Attack or Defense; click the real Attack control.
  const needsPosition = await page.evaluate(({ count, cardName }) => window.__ygoOfflineSolo.events.slice(count)
    .some(event => event.kind === 'position-prompt' && event.card === cardName),
  { count: beforeBoardCount, cardName: candidate.card });
  if (needsPosition) {
    const positionPrompt = await page.evaluate(({ count, cardName }) => window.__ygoOfflineSolo.events.slice(count)
      .filter(event => event.kind === 'position-prompt' && event.card === cardName).at(-1),
    { count: beforeBoardCount, cardName: candidate.card });
    const attackPosition = positionPrompt.choices.find(choice => choice.position === 'atk');
    assert.ok(attackPosition, 'The real position prompt did not expose the Attack Position button.');
    await clickWorld(attackPosition.x, attackPosition.y);
  }
  const expectedFaceUp = candidate.type === 'summon';
  console.log('Offline Solo selected action', JSON.stringify({ candidate, expectedZone, expectedFaceUp }));
  await page.waitForFunction(({ count, cardName, zone, faceUp }) => window.__ygoOfflineSolo.events.slice(count).some(event =>
    event.kind === 'field-action' && event.card === cardName && event.zone === zone && event.faceUp === faceUp),
  { count: beforeBoardCount, cardName: candidate.card, zone: expectedZone, faceUp: expectedFaceUp },
  { timeout: 60000 }).catch(async error => {
    throw new Error('The selected card never reached the expected field state: '
      + JSON.stringify({ candidate, expectedZone, diagnostics: await diagnostics() }) + '. ' + error.message);
  });
  const finalPrompt = await waitForMainPromptAfterAction({
    count: beforeBoardCount, uid: candidate.uid, zone: expectedZone, cardName: candidate.card,
  });
  if (expectedZone === 'mzone') {
    assert.ok(finalPrompt?.monsters?.some(monster => monster?.name === candidate.card),
      'The final OCGCore board snapshot does not contain ' + candidate.card + '.');
  } else {
    assert.ok(!finalPrompt?.hand?.some(card => card.uid === candidate.uid),
      'The Set Spell/Trap must leave the player hand after OCGCore confirms placement.');
  }

  // Continue through two complete CPU turns using real End Phase controls. Any optional
  // Chain? prompts are answered with the actual No button before waiting for the next
  // player Main Phase; no Core messages or turn state are injected.
  const mainPhaseSnapshots = [finalPrompt];
  for (let cycle = 0; cycle < 2; cycle++) {
    const currentCount = await page.evaluate(() => window.__ygoOfflineSolo.events
      .filter(event => event.kind === 'main-prompt' && event.phase === 'M1').length);
    const beforeTurnEvents = await page.evaluate(() => window.__ygoOfflineSolo.events.length);
    const currentPrompt = mainPhaseSnapshots.at(-1);
    const endPhase = currentPrompt.phaseActions?.find(action => action.to === 'EP');
    assert.ok(endPhase && Number.isFinite(endPhase.x) && Number.isFinite(endPhase.y),
      'The real Main Phase prompt must expose an End Phase control for the next turn cycle.');
    await clickWorld(endPhase.x, endPhase.y);
    await waitForMainPromptCountResolvingChains(currentCount + 1, beforeTurnEvents);
    const nextPrompt = await page.evaluate(() => window.__ygoOfflineSolo.events
      .filter(event => event.kind === 'main-prompt' && event.phase === 'M1').at(-1));
    assert.ok(nextPrompt, 'The next real OCGCore Main Phase snapshot is missing.');
    mainPhaseSnapshots.push(nextPrompt);
  }

  const stillOffline = await page.evaluate(() => navigator.onLine === false);
  assert.equal(stillOffline, true, 'The browser must still report offline after the completed Solo move.');

  const summary = {
    status: 'PASS',
    cachedFiles: inventory.count,
    cachedMiB: Number((inventory.bytes / 1048576).toFixed(2)),
    offlineBoot: 'PASS',
    ocgcoreRuntime: 'PASS',
    soloSetup: 'PASS',
    realRps: 'PASS',
    playerMainPhase: 'PASS',
    legalAction: candidate.type,
    card: candidate.card,
    fieldProjection: 'PASS',
    multiTurnMainPhases: mainPhaseSnapshots.length,
    cpuTurnCycles: mainPhaseSnapshots.length - 1,
    stillOffline,
    externalOfflineRequests: [...externalOfflineRequests],
    browserErrors: pageErrors,
    failedFirstPartyRequests: firstPartyFailures,
  };
  assert.deepEqual(pageErrors, [], 'The offline Solo route produced uncaught browser errors: ' + JSON.stringify(pageErrors));
  assert.deepEqual(firstPartyFailures, [],
    'First-party app resources failed while offline: ' + JSON.stringify(firstPartyFailures));
  assert.deepEqual([...externalOfflineRequests], [],
    'The multi-turn offline Solo duel attempted external requests: ' + JSON.stringify([...externalOfflineRequests]));
  assert.ok(mainPhaseSnapshots.length >= 3, 'The offline Solo duel must complete at least two CPU turn cycles.');
  process.stdout.write(JSON.stringify(summary) + '\n');
} finally {
  await context.close();
  await browser.close();
}
