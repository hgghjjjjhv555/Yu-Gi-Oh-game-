import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const appUrl = 'http://127.0.0.1:4185/';
const appOrigin = new URL(appUrl).origin;
const port = 4185;
const assets = resolve(root, 'dist/assets');
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
async function countJpg(folder) {
  try { return (await readdir(resolve(root, folder))).filter(name => /^\\d{1,10}\\.jpg$/i.test(name)).length; }
  catch { return 0; }
}
const fullCardCount = await countJpg('assets/cards/full');
const fieldCropCount = await countJpg('assets/cards/cropped');
if ((fullCardCount || fieldCropCount) && (fullCardCount !== 3190 || fieldCropCount !== 36)) {
  throw new Error('Android bundle has a partial local artwork pack: full=' + fullCardCount + ', cropped=' + fieldCropCount);
}
const cardArtworkComplete = fullCardCount === 3190 && fieldCropCount === 36;
const wasmName = (await readdir(assets)).find(name => name.endsWith('.wasm'));
if (!wasmName) throw new Error('Android bundled dist does not contain OCGCore WASM.');

async function waitForServer(server, output) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite preview exited early:\n' + output());
    try { if ((await fetch(appUrl)).ok) return; } catch { /* server is starting */ }
    await delay(500);
  }
  throw new Error('Android bundled preview did not become ready:\n' + output());
}

async function run() {
  let output = '';
  const server = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { output = (output + chunk.toString()).slice(-8000); });
  server.stderr.on('data', chunk => { output = (output + chunk.toString()).slice(-8000); });

  let browser;
  const externalRequests = [];
  const pageErrors = [];
  try {
    await waitForServer(server, () => output);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({ serviceWorkers: 'allow' });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== appOrigin) {
        externalRequests.push(url.href);
        return route.abort();
      }
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title');

    const result = await page.evaluate(async (wasmPath, includeArtwork) => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const cacheNames = await caches.keys();
      const bundleResponse = await fetch('/ocgcore/duel.json', { cache: 'no-store' });
      if (!bundleResponse.ok) throw new Error('Local OCGCore JSON returned HTTP ' + bundleResponse.status);
      const bundle = await bundleResponse.json();
      const wasmResponse = await fetch(wasmPath, { cache: 'no-store' });
      if (!wasmResponse.ok) throw new Error('Local OCGCore WASM returned HTTP ' + wasmResponse.status);
      const wasm = new Uint8Array(await wasmResponse.arrayBuffer());
      const wasmMagic = Array.from(wasm.slice(0, 4));
      const images = [];
      if (includeArtwork) {
        for (const path of ['/cards/full/89631139.jpg', '/cards/cropped/48179391.jpg']) {
          const response = await fetch(path, { cache: 'no-store' });
          if (!response.ok) throw new Error('Android bundled image missing: ' + path + ' HTTP ' + response.status);
          const bytes = new Uint8Array(await response.arrayBuffer());
          images.push({ path, status: response.status, contentType: response.headers.get('content-type'), bytes: bytes.length, signature: Array.from(bytes.slice(0, 3)) });
        }
      }
      return { path, status: response.status, contentType: response.headers.get('content-type'), bytes: bytes.length, signature: Array.from(bytes.slice(0, 3)) };
      }));
      return {
        screen: document.body.dataset.screen,
        offlineCache: document.documentElement.dataset.offlineCache,
        serviceWorkerRegistrations: registrations.length,
        cacheStorageNames: cacheNames,
        bundle: {
          cards: bundle.cards?.length ?? 0,
          scripts: Object.keys(bundle.scripts ?? {}).length,
          hasConstant: typeof bundle.scripts?.['constant.lua'] === 'string',
          hasUtility: typeof bundle.scripts?.['utility.lua'] === 'string',
        },
        wasm: { bytes: wasm.byteLength, magic: wasmMagic },
        images,
      };
    }, '/assets/' + wasmName, cardArtworkComplete);

    assert.equal(result.screen, 'Title');
    assert.equal(result.offlineCache, 'bundled');
    assert.equal(result.serviceWorkerRegistrations, 0, 'packaged APK path must not install a Service Worker');
    assert.deepEqual(result.cacheStorageNames, [], 'packaged APK path must not duplicate resources into Cache Storage');
    assert.ok(result.bundle.cards >= 3000);
    assert.ok(result.bundle.scripts >= 2000);
    assert.equal(result.bundle.hasConstant, true);
    assert.equal(result.bundle.hasUtility, true);
    assert.deepEqual(result.wasm.magic, [0, 97, 115, 109], 'local file must be a valid WebAssembly module');
    assert.ok(result.wasm.bytes > 100000);
    assert.equal(result.images.length, cardArtworkComplete ? 2 : 0);
    for (const image of result.images) {
      assert.equal(image.status, 200);
      assert.match(image.contentType ?? '', /image\/jpeg/i);
      assert.ok(image.bytes > 5000);
      assert.deepEqual(image.signature, [255, 216, 255]);
    }
    assert.deepEqual(externalRequests, [], 'Android bundled runtime must not request external URLs');
    assert.deepEqual(pageErrors, []);

    console.log(JSON.stringify({
      status: 'PASS',
      scenarios: [
        'Android-specific startup opens directly from packaged same-origin files',
        'Service Worker registration is skipped for the APK resource path',
        'Cache Storage is not populated or required on first launch',
        'local OCGCore JSON contains the complete trimmed card/script data',
        'local OCGCore WASM is readable and has valid WebAssembly magic bytes',
        ...(cardArtworkComplete ? ['full card face and cropped Field Mat JPEG load from bundled local Android assets'] : ['local card-art fallback path remains available when the optional artwork pack is absent']),
        'all off-origin requests are blocked and none are attempted',
      ],
      cardArtwork: { complete: cardArtworkComplete, full: fullCardCount, cropped: fieldCropCount },
      ...result,
      externalRequests: externalRequests.length,
      pageErrors,
    }, null, 2));
  } finally {
    await browser?.close();
    server.kill('SIGTERM');
  }
}

run().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
