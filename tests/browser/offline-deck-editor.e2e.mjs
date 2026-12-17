import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const baseUrl = process.env.OFFLINE_APP_URL ?? 'http://127.0.0.1:4173/';
const userDataDir = await mkdtemp(join(tmpdir(), 'ygo-offline-deck-'));
const contextOptions = {
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  acceptDownloads: true,
  args: ['--no-sandbox'],
};
let context = await chromium.launchPersistentContext(userDataDir, { headless: true, ...contextOptions });
let page = context.pages()[0] ?? await context.newPage();
const pageErrors = [];
const firstPartyFailures = [];
const externalRequests = new Set();
let offlinePhase = false;

function monitorPage(target) {
  target.on('pageerror', error => pageErrors.push(error.message));
  target.on('request', request => {
    if (!offlinePhase) return;
    const url = new URL(request.url());
    if (url.origin !== new URL(baseUrl).origin) externalRequests.add(url.origin + url.pathname);
  });
  target.on('requestfailed', request => {
    const url = new URL(request.url());
    if (url.origin === new URL(baseUrl).origin && !/^\/(api|auth|turn)(\/|$)/.test(url.pathname)) {
      firstPartyFailures.push({ url: request.url(), error: request.failure()?.errorText ?? 'unknown' });
    }
  });
}
async function installReadyMarker(target) {
  await target.addInitScript(() => {
    window.__ygoDeckOffline = { ready: false };
    document.addEventListener('duel-origins:ready', () => { window.__ygoDeckOffline.ready = true; });
  });
}
monitorPage(page);
await installReadyMarker(page);

async function waitFor(condition, message, timeout = 60000, argument = null) {
  await page.waitForFunction(condition, argument, { timeout }).catch(async error => {
    const state = await page.evaluate(() => ({
      screen: document.body.dataset.screen,
      ready: window.__ygoDeckOffline?.ready,
      dialogs: [...document.querySelectorAll('dialog[open]')].map(dialog => dialog.innerText),
      selected: localStorage.getItem('arcana-duel.ygo.selected.premade-v2'),
    }));
    throw new Error(message + ': ' + JSON.stringify(state) + '. ' + error.message);
  });
}

async function openDeckEditor() {
  await page.locator('[data-go="DeckEditor"]').click();
  await waitFor(() => document.body.dataset.screen === 'DeckEditor', 'Deck Editor did not open offline');
  await page.locator('[data-act="pick"] [data-name]').waitFor({ state: 'visible' });
}

async function submitName(name) {
  const dialog = page.locator('dialog[open]');
  await dialog.locator('input').fill(name);
  await dialog.locator('button.primary').click();
  await dialog.waitFor({ state: 'detached' });
}

async function waitForArtworkDownloadOutcome(timeout = 300000) {
  await page.waitForFunction(() => {
    const status = document.querySelector('[data-artwork-status]')?.textContent ?? '';
    return /saved/i.test(status) || /complete/i.test(status);
  }, null, { timeout });
}

async function stopArtworkDownload() {
  const stop = page.locator('[data-stop-artwork]');
  if (await stop.isVisible().catch(() => false)) await stop.click();
  await page.waitForFunction(() => {
    const button = document.querySelector('[data-stop-artwork]');
    return !button || button.hidden;
  }, null, { timeout: 60000 });
}

async function reopenArtworkSettings() {
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  await page.locator('[data-settings]').click();
  await page.locator('[data-download-artwork]').waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const button = document.querySelector('[data-download-artwork]');
    return !!button && !button.disabled;
  }, null, { timeout: 60000 });
}

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDeckOffline.ready === true, 'The app did not boot online');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 45000 });
  const inventory = await page.evaluate(async () => {
    const controller = navigator.serviceWorker.controller;
    const response = await fetch(new URL('offline-precache.json', controller.scriptURL));
    if (!response.ok) throw new Error('Offline precache manifest is unavailable.');
    const manifest = await response.json();
    const cacheName = (await caches.keys()).find(name => name.startsWith('ygo-offline-core-'));
    if (!cacheName) throw new Error('Offline app cache was not created.');
    const cache = await caches.open(cacheName);
    const missing = [];
    for (const file of manifest.files) {
      if (!await cache.match(new URL(file, controller.scriptURL).href)) missing.push(file);
    }
    return { files: manifest.files.length, bytes: manifest.bytes, missing };
  });
  assert.deepEqual(inventory.missing, [], 'All app/core resources must be cached before going offline.');

  // Confirm the packaged local image directory is served by the production build before exercising the downloader.
  const bundledArtwork = await page.evaluate(async () => {
    const response = await fetch(new URL('card-artwork/manifest.json', location.href));
    if (!response.ok) throw new Error('The bundled artwork manifest is not served locally.');
    const manifest = await response.json();
    const first = manifest.files[0];
    const image = await fetch(new URL(first.path, location.href));
    const blob = await image.blob();
    return { path: first.path, status: image.status, type: blob.type, bytes: blob.size };
  });
  assert.equal(bundledArtwork.status, 200, 'A bundled card image must be served from the app origin.');
  assert.ok(bundledArtwork.type.startsWith('image/'));
  assert.ok(bundledArtwork.bytes > 0);

  // Exercise the actual Settings downloader against bundled same-origin assets, then stop after images
  // have been persisted to the separate full-pack cache.
  await page.locator('[data-settings]').click();
  await page.locator('[data-download-artwork]').click();
  await waitForArtworkDownloadOutcome();
  await stopArtworkDownload();
  const packInventoryOnline = await page.evaluate(async () => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    const keys = await cache.keys();
    let imageEntries = 0;
    let bytes = 0;
    for (const key of keys) {
      const response = await cache.match(key);
      if (!response?.ok || !(response.headers.get('content-type') ?? '').startsWith('image/')) continue;
      const blob = await response.blob();
      if (!blob.size) continue;
      imageEntries++;
      bytes += blob.size;
    }
    return { entries: keys.length, imageEntries, bytes };
  });
  assert.ok(packInventoryOnline.imageEntries > 0,
    'The user-started downloader must persist at least one non-empty real image in the full-pack cache.');

  // Corrupt the first real pack entry, rewind the actual downloader cursor, and verify
  // that the user-facing downloader repairs it from the bundled local image file.
  const seededCorruptArtwork = await page.evaluate(async () => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    const keys = await cache.keys();
    if (!keys.length) throw new Error('The real artwork downloader did not create a cache key to test repair.');
    const request = keys[0];
    await cache.put(request, new Response('<html>corrupt cached artwork</html>', {
      status: 200, headers: { 'content-type': 'text/html' },
    }));
    localStorage.setItem('arcana-duel.card-art-pack-cursor-v1', '0');
    return request.url;
  });
  await reopenArtworkSettings();
  await page.locator('[data-download-artwork]').click();
  await waitForArtworkDownloadOutcome(60000);
  const repairedArtwork = await page.evaluate(async source => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    const response = await cache.match(source);
    if (!response) return { exists: false, contentType: '', bytes: 0, decodes: false };
    const blob = await response.blob();
    let decodes = false;
    try {
      const bitmap = await createImageBitmap(blob);
      decodes = bitmap.width > 0 && bitmap.height > 0;
      bitmap.close();
    } catch { /* The assertion below reports the invalid cached body. */ }
    return {
      exists: true,
      contentType: response.headers.get('content-type') ?? '',
      bytes: blob.size,
      decodes,
    };
  }, seededCorruptArtwork);
  await stopArtworkDownload();
  assert.equal(repairedArtwork.decodes, true,
    'The real downloader must replace an invalid pre-existing Cache Storage entry with decodable artwork. '
      + JSON.stringify({ seededCorruptArtwork, repairedArtwork }));

  // A response can claim image/jpeg while containing HTML or arbitrary bytes.
  // This must also be repaired; MIME and byte count alone do not prove decodability.
  await page.evaluate(async source => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    await cache.put(source, new Response('<html>not actually a jpeg</html>', {
      status: 200, headers: { 'content-type': 'image/jpeg' },
    }));
    localStorage.setItem('arcana-duel.card-art-pack-cursor-v1', '0');
  }, seededCorruptArtwork);
  await reopenArtworkSettings();
  await page.locator('[data-download-artwork]').click();
  await page.locator('[data-stop-artwork]').waitFor({ state: 'visible' });
  await page.waitForTimeout(3500);
  const repairedMimeSpoofedArtwork = await page.evaluate(async source => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    const response = await cache.match(source);
    if (!response) return { exists: false, contentType: '', bytes: 0, decodes: false };
    const blob = await response.blob();
    let decodes = false;
    try {
      const bitmap = await createImageBitmap(blob);
      decodes = bitmap.width > 0 && bitmap.height > 0;
      bitmap.close();
    } catch { /* Report malformed image bytes through the assertion below. */ }
    return { exists: true, contentType: response.headers.get('content-type') ?? '', bytes: blob.size, decodes };
  }, seededCorruptArtwork);
  await page.locator('[data-stop-artwork]').click();
  await page.waitForFunction(() => document.querySelector('[data-stop-artwork]')?.hidden === true,
    null, { timeout: 60000 });
  assert.equal(repairedMimeSpoofedArtwork.decodes, true,
    'The downloader must repair malformed bytes even when the cached response falsely claims image/jpeg. '
      + JSON.stringify({ seededCorruptArtwork, repairedMimeSpoofedArtwork }));

  // The next local catalog URL receives a successful response with no Content-Type.
  // The downloader must reject it instead of persisting or counting it as artwork.
  // Keep only the repaired first catalog image so the next catalog request is guaranteed to be missing.
  // This remains deterministic even if the fast local pack downloader completed more than one batch.
  await page.evaluate(async source => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    for (const key of await cache.keys()) {
      if (key.url !== source) await cache.delete(key);
    }
    localStorage.setItem('arcana-duel.card-art-pack-cursor-v1', '1');
  }, seededCorruptArtwork);
  let mimeLessArtworkUrl = '';
  let mimeLessResponseContentType = 'not-observed';
  let resolveMimeLessRequest;
  let resolveMimeLessResponse;
  const mimeLessRequest = new Promise(resolve => { resolveMimeLessRequest = resolve; });
  const mimeLessResponse = new Promise(resolve => { resolveMimeLessResponse = resolve; });
  const captureMimeLessResponse = async response => {
    if (response.url() !== mimeLessArtworkUrl) return;
    const headers = await response.allHeaders();
    mimeLessResponseContentType = headers['content-type'] ?? '';
    resolveMimeLessResponse();
    page.off('response', captureMimeLessResponse);
  };
  page.on('response', captureMimeLessResponse);
  await page.route('**/card-artwork/cards/**', async route => {
    mimeLessArtworkUrl = route.request().url();
    await route.fulfill({
      status: 200,
      body: Buffer.from('<html>not an image and no content type</html>'),
      headers: { 'access-control-allow-origin': '*', 'content-type': '' },
    });
    resolveMimeLessRequest(mimeLessArtworkUrl);
  });
  await reopenArtworkSettings();
  await page.locator('[data-download-artwork]').click();
  await Promise.all([mimeLessRequest, mimeLessResponse]);
  await page.waitForTimeout(500);
  const mimeLessWasCached = await page.evaluate(async source => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    return !!(await cache.match(source));
  }, mimeLessArtworkUrl);
  await stopArtworkDownload();
  await page.unroute('**/card-artwork/cards/**');
  assert.ok(mimeLessArtworkUrl.includes('/card-artwork/cards/'), 'The downloader must request a bundled same-origin card image.');
  assert.equal(mimeLessResponseContentType, '',
    'The browser must receive the test response with no Content-Type header. '
      + JSON.stringify({ mimeLessArtworkUrl, mimeLessResponseContentType }));
  assert.equal(mimeLessWasCached, false,
    'A successful response without an image MIME type must never be stored as card artwork. '
      + JSON.stringify({ mimeLessArtworkUrl, mimeLessResponseContentType, mimeLessWasCached }));

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));

  // A generic page click (the Settings downloader) must not start remote music.
  // Once offline, even an explicit Play request must remain local and create no YouTube iframe.
  assert.equal(await page.locator('iframe[src*="youtube.com"]').count(), 0,
    'Opening Settings must not implicitly start remote music.');
  offlinePhase = true;
  await context.setOffline(true);
  await page.locator('.music-btn').click();
  await page.locator('.music-sheet [data-toggle]').click();
  await page.waitForFunction(() => ![...document.querySelectorAll('iframe')]
    .some(frame => /youtube\.com/.test(frame.src)), null, { timeout: 5000 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDeckOffline.ready === true && document.body.dataset.screen === 'Title',
    'The title screen did not restart offline');

  await openDeckEditor();
  await page.locator('[data-act="new"]').click();
  await submitName('Offline QA Deck');
  await waitFor(() => document.querySelector('[data-act="pick"] [data-name]')?.textContent?.includes('Offline QA Deck') === true,
    'The new offline deck was not selected');

  // Verify subtype filtering against real catalog Spell and Trap records while offline.
  await page.locator('[data-kind="spell"]').click();
  await page.locator('[data-filter="subtype"]').selectOption('2'); // Quick-Play
  await page.waitForFunction(() => document.querySelectorAll('[data-from="pool"]').length > 0,
    null, { timeout: 30000 });
  const quickPlayVisible = await page.locator('[data-from="pool"]').count();
  assert.ok(quickPlayVisible > 0, 'Quick-Play Spell subtype must return real catalog cards.');
  await page.locator('[data-kind="trap"]').click();
  await page.locator('[data-filter="subtype"]').selectOption('3'); // Counter
  await page.waitForFunction(() => document.querySelectorAll('[data-from="pool"]').length > 0,
    null, { timeout: 30000 });
  const counterTrapVisible = await page.locator('[data-from="pool"]').count();
  assert.ok(counterTrapVisible > 0, 'Counter Trap subtype must return real catalog cards.');
  await page.locator('[data-kind="all"]').click(); // Return to all cards before editing the deck.

  const search = page.locator('[data-q]');
  await search.fill('Dark Magician');
  const card = page.locator('[data-pool] [data-from="pool"][title="Dark Magician"]').first();
  await card.waitFor({ state: 'visible' });
  const cardId = await card.getAttribute('data-id');
  assert.ok(cardId, 'Dark Magician must resolve to a real catalog card ID in the offline card pool.');
  await card.click();
  await page.locator('[data-act="save"]').click();
  await waitFor(({ cardId }) => {
    const decks = JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}');
    return decks['Offline QA Deck']?.main?.includes(cardId) === true;
  }, 'The edited deck was not persisted to localStorage', 30000, { cardId });

  const downloadPromise = page.waitForEvent('download');
  await page.locator('[data-act="export"]').click();
  await page.locator('dialog[open] [data-i="2"]').click();
  const download = await downloadPromise;
  assert.match(download.suggestedFilename(), /\.ydk$/i, 'Deck export must produce a .ydk file.');
  const stream = await download.createReadStream();
  assert.ok(stream, 'The exported .ydk file must be readable.');
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const ydkText = Buffer.concat(chunks).toString('utf8');
  assert.match(ydkText, /^#main$/m);
  assert.match(ydkText, /^#extra$/m);
  assert.match(ydkText, /^\d{1,10}$/m, 'The exported file must contain a real card passcode.');

  await page.locator('[data-act="import"]').click();
  await page.locator('dialog[open] textarea').fill(ydkText);
  await page.locator('dialog[open] button.primary').click();
  await submitName('Imported Offline Deck');
  await waitFor(({ cardId }) => {
    const decks = JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}');
    return decks['Imported Offline Deck']?.main?.includes(cardId) === true;
  }, 'The imported .ydk deck was not persisted', 30000, { cardId });

  const beforeReload = await page.evaluate(() => ({
    online: navigator.onLine,
    selected: localStorage.getItem('arcana-duel.ygo.selected.premade-v2'),
    decks: JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}'),
  }));
  assert.equal(beforeReload.online, false);
  assert.equal(beforeReload.selected, 'Imported Offline Deck');
  assert.ok(beforeReload.decks['Offline QA Deck']);
  assert.ok(beforeReload.decks['Imported Offline Deck']);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDeckOffline.ready === true && document.body.dataset.screen === 'Title',
    'The app did not restart after offline deck persistence');
  await openDeckEditor();
  assert.equal((await page.locator('[data-act="pick"] [data-name]').textContent())?.trim(), 'Imported Offline Deck',
    'The last selected imported deck must be restored after reload.');
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}'));
  assert.ok(restored['Offline QA Deck']?.main?.length === 1);
  assert.ok(restored['Imported Offline Deck']?.main?.length === 1);
  assert.equal(await page.locator('[data-main] [data-from="main"]').count(), 1,
    'The imported card must be rendered in the restored Deck Editor.');

  assert.deepEqual(pageErrors, [], 'Offline Deck Editor produced browser errors: ' + JSON.stringify(pageErrors));
  assert.deepEqual(firstPartyFailures, [], 'Offline Deck Editor failed first-party requests: ' + JSON.stringify(firstPartyFailures));
  assert.deepEqual([...externalRequests], [], 'Offline Deck Editor attempted external requests: ' + JSON.stringify([...externalRequests]));
  assert.equal(await page.evaluate(() => navigator.onLine), false);

  // Close the real Chromium process and relaunch the same persistent profile in airplane mode.
  // This verifies that the service-worker cache and local deck data survive a process restart.
  await context.close();
  context = await chromium.launchPersistentContext(userDataDir, { headless: true, offline: true, ...contextOptions });
  page = context.pages()[0] ?? await context.newPage();
  monitorPage(page);
  await installReadyMarker(page);
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await waitFor(() => window.__ygoDeckOffline.ready === true && document.body.dataset.screen === 'Title',
    'The app did not cold-restart from its persistent offline cache');
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 45000 });
  await openDeckEditor();
  assert.equal((await page.locator('[data-act="pick"] [data-name]').textContent())?.trim(), 'Imported Offline Deck',
    'The selected imported deck must survive a full browser-process restart.');
  const afterProcessRestart = await page.evaluate(async () => {
    const pack = await caches.open('ygo-card-art-pack-v1');
    const keys = await pack.keys();
    let imageEntries = 0;
    let bytes = 0;
    for (const key of keys) {
      const response = await pack.match(key);
      if (!response?.ok || !(response.headers.get('content-type') ?? '').startsWith('image/')) continue;
      const blob = await response.blob();
      if (!blob.size) continue;
      imageEntries++;
      bytes += blob.size;
    }
    return {
      online: navigator.onLine,
      decks: JSON.parse(localStorage.getItem('arcana-duel.ygo.decks.premade-v2') ?? '{}'),
      packEntries: keys.length,
      packImageEntries: imageEntries,
      packArtworkBytes: bytes,
    };
  });
  assert.equal(afterProcessRestart.online, false);
  assert.ok(afterProcessRestart.decks['Offline QA Deck']?.main?.length === 1);
  assert.ok(afterProcessRestart.decks['Imported Offline Deck']?.main?.length === 1);
  assert.ok(afterProcessRestart.packImageEntries >= packInventoryOnline.imageEntries
    && afterProcessRestart.packArtworkBytes >= packInventoryOnline.bytes,
  'The real non-empty artwork bytes must survive the full offline browser-process restart.');
  assert.equal(await page.locator('[data-main] [data-from="main"]').count(), 1);

  process.stdout.write(JSON.stringify({
    status: 'PASS',
    cachedFiles: inventory.files,
    cachedMiB: Number((inventory.bytes / 1048576).toFixed(2)),
    offlineDeckCreateSave: 'PASS',
    realYdkExport: 'PASS',
    realYdkImport: 'PASS',
    reloadRestore: 'PASS',
    browserProcessRestartOffline: 'PASS',
    packArtworkEntries: packInventoryOnline.entries,
    packArtworkImageEntries: packInventoryOnline.imageEntries,
    packArtworkBytes: packInventoryOnline.bytes,
    packArtworkRestart: 'PASS',
    savedDecks: ['Offline QA Deck', 'Imported Offline Deck'],
    externalRequests: [...externalRequests],
    browserErrors: pageErrors,
  }) + '\n');
} finally {
  try { await context.close(); } catch { /* already closed during the persistent-profile restart */ }
  await rm(userDataDir, { recursive: true, force: true });
}
