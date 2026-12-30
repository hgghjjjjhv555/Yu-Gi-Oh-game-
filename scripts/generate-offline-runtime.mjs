import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const indexPath = resolve(dist, 'index.html');
const index = await readFile(indexPath, 'utf8');
const csp = "default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://images.ygoprodeck.com; font-src 'self' data:; connect-src 'self' https://images.ygoprodeck.com; worker-src 'self' blob:; frame-src 'self'; media-src 'self' blob:; manifest-src 'self'";
if (index.includes('Content-Security-Policy')) throw new Error('Unexpected existing Content-Security-Policy in offline app index.');
if (!index.includes('</head>')) throw new Error('Could not find </head> in the production index.');
await writeFile(indexPath, index.replace('</head>', '  <meta http-equiv="Content-Security-Policy" content="' + csp + '">\n</head>'));

async function walk(directory) {
  const entries = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) entries.push(...await walk(path));
    else if (entry.isFile() && !entry.name.endsWith('.map') && entry.name !== 'offline-sw.js') {
      const metadata = await stat(path);
      entries.push({
        path: relative(dist, path).split(sep).join('/'),
        size: metadata.size,
        modified: Math.trunc(metadata.mtimeMs),
      });
    }
  }
  return entries;
}

const entries = (await walk(dist)).sort((a, b) => a.path.localeCompare(b.path));
if (!entries.some(entry => entry.path === 'index.html')) throw new Error('Offline runtime generation requires dist/index.html.');
const digest = createHash('sha256').update(JSON.stringify(entries)).update('offline-runtime-v3').digest('hex').slice(0, 16);
const cacheName = 'ygo-duel-offline-' + digest;
const urls = [...new Set(['/', '/index.html', ...entries.map(entry =>
  '/' + entry.path.split('/').map(encodeURIComponent).join('/'))])];
const totalBytes = entries.reduce((sum, entry) => sum + entry.size, 0);

const worker = [
  "'use strict';",
  "const CACHE_NAME = " + JSON.stringify(cacheName) + ";",
  "const CACHE_PREFIX = 'ygo-duel-offline-';",
  "const ART_CACHE_NAME = 'ygo-duel-card-art-v1';",
  "const ART_RATE_DELAY_MS = 300;",
  "const PRECACHE_URLS = " + JSON.stringify(urls) + ";",
  "const PRECACHE_BYTES = " + totalBytes + ";",
  "async function notifyProgress(completed, total) {",
  "  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });",
  "  for (const client of clients) client.postMessage({ type: 'OFFLINE_PRECACHE_PROGRESS', completed, total, bytes: PRECACHE_BYTES });",
  "}",
  "async function notifyPrecacheError(message) {",
  "  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });",
  "  for (const client of clients) client.postMessage({ type: 'OFFLINE_PRECACHE_ERROR', message });",
  "}",
  "const delay = ms => new Promise(resolve => setTimeout(resolve, ms));",
  "async function artworkCacheCounts() {",
  "  const cache = await caches.open(ART_CACHE_NAME);",
  "  const keys = await cache.keys();",
  "  let full = 0; let cropped = 0;",
  "  for (const request of keys) {",
  "    const path = new URL(request.url).pathname;",
  "    if (/^\\/cards\\/full\\/\\d{1,10}\\.jpg$/.test(path)) full++;",
  "    else if (/^\\/cards\\/cropped\\/\\d{1,10}\\.jpg$/.test(path)) cropped++;",
  "  }",
  "  return { full, cropped, total: full + cropped };",
  "}",
  "async function cacheArtworkBatch(items, port) {",
  "  const cache = await caches.open(ART_CACHE_NAME);",
  "  let completed = 0; let saved = 0; let skipped = 0;",
  "  let quotaExceeded = false;",
  "  const failed = [];",
  "  for (const item of Array.isArray(items) ? items.slice(0, 20) : []) {",
  "    const type = item && item.type;",
  "    const passcode = String(item && item.passcode || '');",
  "    if ((type !== 'full' && type !== 'cropped') || !/^\\d{1,10}$/.test(passcode) || Number(passcode) <= 0) {",
  "      failed.push({ type: type === 'cropped' ? 'cropped' : 'full', passcode, error: 'Invalid artwork inventory entry.' });",
  "      completed++;",
  "      port.postMessage({ type: 'progress', completed, saved, skipped, failed, passcode });",
  "      continue;",
  "    }",
  "    const localPath = '/cards/' + (type === 'full' ? 'full' : 'cropped') + '/' + passcode + '.jpg';",
  "    const localRequest = new Request(new URL(localPath, self.location.origin).href, { method: 'GET' });",
  "    if (await cache.match(localRequest, { ignoreVary: true })) {",
  "      skipped++; completed++;",
  "      port.postMessage({ type: 'progress', completed, saved, skipped, failed, passcode });",
  "      continue;",
  "    }",
  "    try {",
  "      // The user explicitly started this setup. One image every 300 ms avoids hammering the image host.",
  "      await delay(ART_RATE_DELAY_MS);",
  "      const folder = type === 'full' ? 'cards' : 'cards_cropped';",
  "      const upstream = 'https://images.ygoprodeck.com/images/' + folder + '/' + passcode + '.jpg';",
  "      const response = await fetch(upstream, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' });",
  "      if (response.type !== 'opaque' && !response.ok) throw new Error('Image host returned HTTP ' + response.status);",
  "      await cache.put(localRequest, response.clone());",
  "      saved++;",
  "    } catch (error) {",
  "      failed.push({ type, passcode, error: error instanceof Error ? error.message : String(error) });",
  "      if (error && error.name === 'QuotaExceededError') {",
  "        quotaExceeded = true;",
  "        port.postMessage({ type: 'progress', completed, saved, skipped, failed, passcode });",
  "        break;",
  "      }",
  "    }",
  "    completed++;",
  "    port.postMessage({ type: 'progress', completed, saved, skipped, failed, passcode });",
  "  }",
  "  port.postMessage({ type: 'batch-done', completed, saved, skipped, failed, quotaExceeded });",
  "}",
  "self.addEventListener('install', event => {",
  "  event.waitUntil((async () => {",
  "    const cache = await caches.open(CACHE_NAME);",
  "    try {",
  "      const batchSize = 12;",
  "      for (let index = 0; index < PRECACHE_URLS.length; index += batchSize) {",
  "        const batch = PRECACHE_URLS.slice(index, index + batchSize);",
  "        await cache.addAll(batch.map(url => new Request(url, { cache: 'reload' })));",
  "        await notifyProgress(Math.min(index + batch.length, PRECACHE_URLS.length), PRECACHE_URLS.length);",
  "      }",
  "    } catch (error) {",
  "      await notifyPrecacheError(error instanceof Error ? error.message : String(error));",
  "      await caches.delete(CACHE_NAME);",
  "      throw error;",
  "    }",
  "    await self.skipWaiting();",
  "  })());",
  "});",
  "self.addEventListener('activate', event => {",
  "  event.waitUntil((async () => {",
  "    const names = await caches.keys();",
  "    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));",
  "    await self.clients.claim();",
  "  })());",
  "});",
  "self.addEventListener('fetch', event => {",
  "  const request = event.request;",
  "  const url = new URL(request.url);",
  "  if (url.origin !== self.location.origin) {",
  "    event.respondWith(Promise.resolve(new Response('', { status: 504, statusText: 'Offline-only external request blocked' })));",
  "    return;",
  "  }",
  "  if (request.method !== 'GET') {",
  "    event.respondWith(Promise.resolve(new Response('', { status: 503, statusText: 'Offline-only request blocked' })));",
  "    return;",
  "  }",
  "  event.respondWith((async () => {",
  "    const cache = await caches.open(CACHE_NAME);",
  "    const cached = await cache.match(request, { ignoreVary: true });",
  "    if (cached) return cached;",
  "    // Card art is stored in a separate persistent cache so it survives app-shell updates.",
  "    const artworkCache = await caches.open(ART_CACHE_NAME);",
  "    const artwork = await artworkCache.match(request, { ignoreVary: true });",
  "    if (artwork) return artwork;",
  "    if (request.mode === 'navigate') {",
  "      return await cache.match('/', { ignoreVary: true }) || await cache.match('/index.html', { ignoreVary: true }) || new Response('Offline app shell is missing from the installed package.', { status: 504, headers: { 'Cache-Control': 'no-store', 'X-Offline-Cache': 'shell-miss' } });",
  "    }",
  "    // A cache miss is a packaging error: never hide it with a same-origin network request.",
  "    return new Response('Offline-only resource is not present in the installed package: ' + url.pathname, { status: 504, headers: { 'Cache-Control': 'no-store', 'X-Offline-Cache': 'miss', 'X-Offline-Resource': url.pathname } });",
  "  })());",
  "});",
  "self.addEventListener('message', event => {",
  "  if (event.data && event.data.type === 'GET_CARD_ARTWORK_STATUS' && event.ports && event.ports[0]) {",
  "    event.waitUntil((async () => {",
  "      const counts = await artworkCacheCounts();",
  "      event.ports[0].postMessage(counts);",
  "    })());",
  "  }",
  "  if (event.data && event.data.type === 'PROVISION_CARD_ARTWORK_BATCH' && event.ports && event.ports[0]) {",
  "    // Only this explicit message can trigger the allowlisted cross-origin download; normal runtime requests stay local-only.",
  "    event.waitUntil(cacheArtworkBatch(event.data.items, event.ports[0]).catch(error => {",
  "      try { event.ports[0].postMessage({ type: 'batch-error', error: error instanceof Error ? error.message : String(error) }); } catch {}",
  "    }));",
  "  }",
  "  if (event.data && event.data.type === 'GET_OFFLINE_CACHE_STATUS' && event.ports && event.ports[0]) {",
  "    event.waitUntil((async () => {",
  "      const cache = await caches.open(CACHE_NAME);",
  "      const requests = await cache.keys();",
  "      const cachedUrls = new Set(requests.map(request => request.url));",
  "      const expectedUrls = PRECACHE_URLS.map(path => new URL(path, self.location.origin).href);",
  "      const missingUrls = expectedUrls.filter(path => !cachedUrls.has(path));",
  "      event.ports[0].postMessage({ cacheName: CACHE_NAME, precacheCount: PRECACHE_URLS.length, precacheBytes: PRECACHE_BYTES, cachedCount: requests.length, missingUrls });",
  "    })());",
  "  }",
  "});",
].join('\n') + '\n';
await writeFile(resolve(dist, 'offline-sw.js'), worker);
console.log(JSON.stringify({ cacheName, files: entries.length, urls: urls.length, bytes: totalBytes, csp: true }));
