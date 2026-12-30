import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const url = 'http://127.0.0.1:4182/';
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

async function waitForServer(server, output) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite preview exited early:\n' + output());
    try {
      if ((await fetch(url)).ok) return;
    } catch { /* server is starting */ }
    await delay(500);
  }
  throw new Error('Vite preview did not become ready:\n' + output());
}

async function run() {
  let serverOutput = '';
  const server = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', '4182', '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-8000); });
  server.stderr.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-8000); });

  let browser;
  try {
    await waitForServer(server, () => serverOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({ serviceWorkers: 'allow' });
    let upstreamRequests = 0;
    await context.route('https://images.ygoprodeck.com/images/cards/89631139.jpg', async route => {
      upstreamRequests++;
      await route.fulfill({ status: 200, contentType: 'image/png', body: png });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title', null, { timeout: 60000 });
    const result = await page.evaluate(() => new Promise((resolve, reject) => {
      const controller = navigator.serviceWorker.controller;
      if (!controller) return reject(new Error('Offline worker did not take control.'));
      const channel = new MessageChannel();
      const timeout = setTimeout(() => reject(new Error('Artwork cache message timed out.')), 15000);
      channel.port1.onmessage = event => {
        if (event.data?.type !== 'batch-done') return;
        clearTimeout(timeout);
        resolve(event.data);
      };
      controller.postMessage({
        type: 'PROVISION_CARD_ARTWORK_BATCH',
        items: [{ type: 'full', passcode: '89631139' }],
      }, [channel.port2]);
    }));

    assert.equal(result.saved, 1, 'service worker should cache the opaque image response');
    assert.equal(result.failed.length, 0);
    assert.equal(upstreamRequests, 1, 'only the explicitly requested artwork URL may reach the image host');

    const onlineImage = await page.evaluate(async () => {
      const image = new Image();
      image.src = '/cards/full/89631139.jpg';
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    });
    assert.deepEqual(onlineImage, { width: 1, height: 1 });

    const cacheStatus = await page.evaluate(async () => {
      const cache = await caches.open('ygo-duel-card-art-v1');
      const keys = await cache.keys();
      return keys.map(request => new URL(request.url).pathname);
    });
    assert.deepEqual(cacheStatus, ['/cards/full/89631139.jpg']);

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title', null, { timeout: 60000 });
    const offlineImage = await page.evaluate(async () => {
      const image = new Image();
      image.src = '/cards/full/89631139.jpg';
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    });
    assert.deepEqual(offlineImage, { width: 1, height: 1 });
    assert.equal(upstreamRequests, 1, 'offline image load must not contact the image host');
    assert.deepEqual(pageErrors, []);

    console.log(JSON.stringify({
      status: 'PASS',
      scenarios: [
        'explicit user-initiated no-CORS image fetch',
        'opaque response cached under same-origin card path',
        'same-origin image rendering from the separate artwork cache',
        'offline reload and image decode without a network request',
      ],
      upstreamRequests,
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
