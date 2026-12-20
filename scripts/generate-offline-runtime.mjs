import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const indexPath = resolve(dist, 'index.html');
const index = await readFile(indexPath, 'utf8');
const csp = "default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; frame-src 'self'; media-src 'self' blob:; manifest-src 'self'";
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
const digest = createHash('sha256').update(JSON.stringify(entries)).update('offline-runtime-v2').digest('hex').slice(0, 16);
const cacheName = 'ygo-duel-offline-' + digest;
const urls = [...new Set(['/', '/index.html', ...entries.map(entry =>
  '/' + entry.path.split('/').map(encodeURIComponent).join('/'))])];
const totalBytes = entries.reduce((sum, entry) => sum + entry.size, 0);

const worker = [
  "'use strict';",
  "const CACHE_NAME = " + JSON.stringify(cacheName) + ";",
  "const CACHE_PREFIX = 'ygo-duel-offline-';",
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
  "    if (request.mode === 'navigate') {",
  "      return await cache.match('/', { ignoreVary: true }) || await cache.match('/index.html', { ignoreVary: true }) || new Response('Offline app shell is missing from the installed package.', { status: 504, headers: { 'Cache-Control': 'no-store', 'X-Offline-Cache': 'shell-miss' } });",
  "    }",
  "    try {",
  "      const response = await fetch(request);",
  "      if (response.ok && response.type !== 'opaque') await cache.put(request, response.clone()).catch(() => undefined);",
  "      return response;",
  "    } catch (error) {",
  "      return new Response('Offline-only resource is not present in the installed package: ' + url.pathname, { status: 504, headers: { 'Cache-Control': 'no-store', 'X-Offline-Cache': 'miss', 'X-Offline-Resource': url.pathname } });",
  "    }",
  "  })());",
  "});",
  "self.addEventListener('message', event => {",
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
