import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const appUrl = 'http://127.0.0.1:4182/';
const appOrigin = new URL(appUrl).origin;
const appPort = 4182;
const workerPath = resolve(root, 'dist/offline-sw.js');
async function countJpg(folder) {
  try { return (await readdir(resolve(root, folder))).filter(name => /^\\d{1,10}\\.jpg$/i.test(name)).length; }
  catch { return 0; }
}
const fullCardCount = await countJpg('assets/cards/full');
const fieldCropCount = await countJpg('assets/cards/cropped');
if ((fullCardCount || fieldCropCount) && (fullCardCount !== 3190 || fieldCropCount !== 36)) {
  throw new Error('Offline image acceptance found a partial local artwork pack: full=' + fullCardCount + ', cropped=' + fieldCropCount);
}
const cardArtworkComplete = fullCardCount === 3190 && fieldCropCount === 36;
const vite = resolve(root, 'node_modules/vite/bin/vite.js');

async function waitForServer(server, output) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite preview exited early:\n' + output());
    try { if ((await fetch(appUrl)).ok) return; } catch { /* server is starting */ }
    await delay(500);
  }
  throw new Error('Vite preview did not become ready:\n' + output());
}

async function run() {
  const worker = await readFile(workerPath, 'utf8');
  assert.equal(worker.includes('https://'), false, 'offline Service Worker must contain no external HTTPS URL');
  assert.equal(worker.includes('http://'), false, 'offline Service Worker must contain no external HTTP URL');
  assert.doesNotMatch(worker, /ygoprodeck|PROVISION_CARD_ARTWORK_BATCH|GET_CARD_ARTWORK_STATUS/i,
    'offline Service Worker must not expose any card-art network downloader');

  let previewOutput = '';
  const server = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', String(appPort), '--strictPort'], {
    cwd: root, env: { ...process.env, CI: '1' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { previewOutput = (previewOutput + chunk.toString()).slice(-8000); });
  server.stderr.on('data', chunk => { previewOutput = (previewOutput + chunk.toString()).slice(-8000); });

  let browser;
  const externalRequests = [];
  const pageErrors = [];
  try {
    await waitForServer(server, () => previewOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({ serviceWorkers: 'allow' });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== appOrigin) { externalRequests.push(url.href); return route.abort(); }
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title');
    const appState = await page.evaluate(async (includeArtwork) => {
      const controller = navigator.serviceWorker.controller;
      if (!controller) throw new Error('Offline service worker did not control the app.');
      const status = await new Promise((resolve, reject) => {
        const channel = new MessageChannel();
        const timeout = setTimeout(() => reject(new Error('Offline cache status timed out.')), 10000);
        channel.port1.onmessage = event => {
          clearTimeout(timeout); channel.port1.close(); resolve(event.data);
        };
        controller.postMessage({ type: 'GET_OFFLINE_CACHE_STATUS' }, [channel.port2]);
      });
      const images = [];
      if (includeArtwork) {
        for (const path of ['/cards/full/89631139.jpg', '/cards/cropped/48179391.jpg']) {
          const response = await fetch(path, { cache: 'no-store' });
          if (!response.ok) throw new Error('Local cached image failed: ' + path + ' HTTP ' + response.status);
          const bytes = new Uint8Array(await response.arrayBuffer());
          images.push({ path, status: response.status, contentType: response.headers.get('content-type'), bytes: bytes.length, signature: Array.from(bytes.slice(0, 3)) });
        }
      }
      return { screen: document.body.dataset.screen, offlineCache: document.documentElement.dataset.offlineCache, status, images };
    }, cardArtworkComplete);
    assert.equal(appState.screen, 'Title');
    assert.equal(appState.offlineCache, 'ready');
    assert.deepEqual(appState.status.missingUrls, []);
    if (cardArtworkComplete) {
      assert.ok(appState.status.precacheCount >= 3226, 'offline cache must include the complete local artwork pack');
      assert.ok(appState.status.precacheBytes >= 462106508, 'offline cache bytes must include the verified artwork pack');
      assert.equal(appState.images.length, 2);
      for (const image of appState.images) {
        assert.equal(image.status, 200);
        assert.match(image.contentType ?? '', /image\\/jpeg/i);
        assert.ok(image.bytes > 5000);
        assert.deepEqual(image.signature, [255, 216, 255]);
      }
    } else {
      assert.equal(appState.images.length, 0, 'an image-free build must not request absent card-art paths');
    }

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title');
    assert.equal(await page.locator('#app').count(), 1);
    const offlineImages = cardArtworkComplete ? await page.evaluate(async () => Promise.all(['/cards/full/89631139.jpg', '/cards/cropped/48179391.jpg'].map(async path => {
      const response = await fetch(path, { cache: 'no-store' });
      const bytes = new Uint8Array(await response.arrayBuffer());
      return { path, status: response.status, signature: Array.from(bytes.slice(0, 3)), bytes: bytes.length };
    }))) : [];
    for (const image of offlineImages) {
      assert.equal(image.status, 200, 'local image must remain readable after offline reload: ' + image.path);
      assert.deepEqual(image.signature, [255, 216, 255]);
      assert.ok(image.bytes > 5000);
    }
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(externalRequests, [], 'offline-only runtime must not request any external URL');

    console.log(JSON.stringify({
      status: 'PASS',
      scenarios: [
        'offline Service Worker contains no card-art network path',
        'complete same-origin app resources are present in Cache Storage',
        'title screen opens with all external requests blocked',
        ...(cardArtworkComplete ? ['known full card face and Field Mat crop load from Cache Storage', 'both images remain readable after network is disabled and the app is reloaded'] : ['local procedural/back-art fallbacks work without probing absent card-image files']),
        'offline reload remains operational without external requests',
      ],
      cachedFiles: appState.status.cachedCount,
      cachedBytes: appState.status.precacheBytes,
      cardArtwork: { complete: cardArtworkComplete, full: fullCardCount, cropped: fieldCropCount },
      verifiedLocalImages: appState.images,
      externalRequests: externalRequests.length,
      pageErrors,
    }, null, 2));
  } finally {
    await browser?.close();
    server.kill('SIGTERM');
  }
}
run().catch(error => { console.error(error instanceof Error ? error.stack ?? error.message : String(error)); process.exitCode = 1; });
