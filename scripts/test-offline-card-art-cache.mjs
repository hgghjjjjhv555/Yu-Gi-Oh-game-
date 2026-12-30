import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const appUrl = 'http://127.0.0.1:4182/';
const appPort = 4182;
const mockPort = 4183;
const workerPath = resolve(root, 'dist/offline-sw.js');
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
const png = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzyiiivMP7zP/Z',
  'base64',
);

async function waitForServer(server, url, output) {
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
  let upstreamRequests = 0;
  const upstream = createServer((request, response) => {
    upstreamRequests++;
    if (request.url !== '/images/cards/89631139.jpg') {
      response.writeHead(404);
      response.end();
      return;
    }
    response.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' });
    response.end(png);
  });
  await new Promise((resolve, reject) => {
    upstream.once('error', reject);
    upstream.listen(mockPort, '127.0.0.1', resolve);
  });

  // Redirect only the generated Service Worker test build to a local cross-origin mock.
  // It remains a real no-CORS request, so Chromium returns an opaque response just as it does for the image CDN.
  const worker = await readFile(workerPath, 'utf8');
  const expectedBase = 'https://images.ygoprodeck.com/images/';
  if (!worker.includes(expectedBase)) throw new Error('Generated service worker has no expected image origin.');
  await writeFile(workerPath, worker.replaceAll(expectedBase, `http://127.0.0.1:${mockPort}/images/`));

  let viteOutput = '';
  const server = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', String(appPort), '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { viteOutput = (viteOutput + chunk.toString()).slice(-8000); });
  server.stderr.on('data', chunk => { viteOutput = (viteOutput + chunk.toString()).slice(-8000); });

  let browser;
  try {
    await waitForServer(server, appUrl, () => viteOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({ serviceWorkers: 'allow' });
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title', null, { timeout: 60000 });

    const result = await page.evaluate(() => new Promise((resolve, reject) => {
      const controller = navigator.serviceWorker.controller;
      if (!controller) return reject(new Error('Offline worker did not take control.'));
      const channel = new MessageChannel();
      const timeout = setTimeout(() => reject(new Error('Artwork cache message timed out.')), 15000);
      channel.port1.onmessage = event => {
        if (event.data?.type === 'batch-error') {
          clearTimeout(timeout);
          reject(new Error(event.data.error || 'Artwork cache batch failed.'));
          return;
        }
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
    assert.equal(upstreamRequests, 1, 'only one explicitly requested artwork URL should be fetched');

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
    assert.equal(upstreamRequests, 1, 'offline image load must not contact the external host');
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
    await new Promise(resolve => upstream.close(resolve));
  }
}

run().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
