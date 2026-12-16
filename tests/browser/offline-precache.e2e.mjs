import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.OFFLINE_APP_URL ?? 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext();
const page = await context.newPage();
const pageErrors = [];

page.on('pageerror', error => pageErrors.push(error.message));
await page.addInitScript(() => {
  window.__ygoOfflineBooted = false;
  window.__ygoOcgcoreReady = false;
  document.addEventListener('duel-origins:ready', () => { window.__ygoOfflineBooted = true; }, { once: true });
  document.addEventListener('duel-origins:ocgcore-ready', () => { window.__ygoOcgcoreReady = true; }, { once: true });
});

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__ygoOfflineBooted === true, { timeout: 30000 });
  await page.waitForFunction(() => !!navigator.serviceWorker && !!navigator.serviceWorker.controller, { timeout: 45000 });

  const online = await page.evaluate(async () => {
    const scriptUrl = navigator.serviceWorker.controller?.scriptURL;
    if (!scriptUrl) throw new Error('The app page is not controlled by the offline service worker.');
    const manifestUrl = new URL('offline-precache.json', scriptUrl);
    const response = await fetch(manifestUrl);
    if (!response.ok) throw new Error('Offline precache manifest is unavailable.');
    const manifest = await response.json();
    const cacheName = (await caches.keys()).find(name => name.startsWith('ygo-offline-core-'));
    if (!cacheName) throw new Error('The offline core cache was not created.');
    const cache = await caches.open(cacheName);
    const missing = [];
    for (const path of manifest.files) {
      const cached = await cache.match(new URL(path, scriptUrl).href);
      if (!cached) missing.push(path);
    }
    return {
      version: manifest.version,
      count: manifest.files.length,
      bytes: manifest.bytes,
      missing,
      hasWasm: manifest.files.some(path => path.endsWith('.wasm')),
      hasDuelData: manifest.files.includes('ocgcore/duel.json.gz'),
      hasRevision: manifest.files.includes('ocgcore/duel.revision'),
    };
  });

  assert.equal(online.missing.length, 0, 'Every file in the offline manifest must be present in the core cache.');
  assert.ok(online.hasWasm, 'The OCGCore WASM must be cached.');
  assert.ok(online.hasDuelData, 'The trimmed OCGCore duel data must be cached.');
  assert.ok(online.hasRevision, 'The local duel revision must be cached.');

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__ygoOfflineBooted === true, { timeout: 30000 });
  // The title screen warms the real runtime. This event fires only after WASM instantiation and bundle parsing.
  await page.waitForFunction(() => window.__ygoOcgcoreReady === true, { timeout: 60000 });

  const offline = await page.evaluate(async () => {
    const scriptUrl = navigator.serviceWorker.controller?.scriptURL;
    if (!scriptUrl) throw new Error('The offline service worker did not control the reloaded page.');
    const manifest = await (await fetch(new URL('offline-precache.json', scriptUrl))).json();
    const failed = [];
    for (const path of manifest.files) {
      try {
        const response = await fetch(new URL(path, scriptUrl));
        if (!response.ok) failed.push(path + ' (HTTP ' + response.status + ')');
      } catch {
        failed.push(path + ' (network error)');
      }
    }
    const duel = await fetch(new URL('ocgcore/duel.json.gz', scriptUrl));
    const revision = await fetch(new URL('ocgcore/duel.revision', scriptUrl));
    return { failed, duelOk: duel.ok, revisionOk: revision.ok };
  });

  assert.deepEqual(offline.failed, [], 'All precached resources must remain fetchable with the browser offline.');
  assert.ok(offline.duelOk && offline.revisionOk, 'The OCGCore data bundle and revision must load offline.');
  assert.deepEqual(pageErrors, [], 'The app must boot without uncaught browser errors while offline.');

  process.stdout.write(JSON.stringify({
    status: 'PASS',
    cachedFiles: online.count,
    cachedMiB: Number((online.bytes / 1048576).toFixed(2)),
    offlineBoot: 'PASS',
    ocgcoreRuntime: 'PASS',
    duelData: 'PASS',
    wasm: 'PASS',
    browserErrors: pageErrors,
  }) + '\n');
} finally {
  await context.close();
  await browser.close();
}
