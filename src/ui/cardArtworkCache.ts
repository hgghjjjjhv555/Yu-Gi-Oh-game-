/**
 * Persistent, quota-bounded cache for card artwork.
 *
 * Card faces are fetched only when the player actually views them. Cache Storage keeps the
 * original image bytes across reloads; the decoded Phaser/DOM textures have a separate memory
 * budget. On an offline launch a cached face is served locally, otherwise the local card back is
 * left in place without attempting a network request.
 */

export type CardArtworkBudget = { maxBytes: number; maxEntries: number };

export function cardArtworkBudget(deviceMemory?: number, hardwareConcurrency?: number): CardArtworkBudget {
  if ((deviceMemory !== undefined && Number.isFinite(deviceMemory) && deviceMemory <= 2)
      || (deviceMemory === undefined && hardwareConcurrency !== undefined && hardwareConcurrency <= 4)) {
    return { maxBytes: 64 * 1024 * 1024, maxEntries: 300 };
  }
  if (deviceMemory === undefined || Number.isFinite(deviceMemory) && deviceMemory <= 4) {
    return { maxBytes: 128 * 1024 * 1024, maxEntries: 600 };
  }
  return { maxBytes: 192 * 1024 * 1024, maxEntries: 900 };
}

export const CARD_ARTWORK_CACHE_NAME = 'ygo-card-art-v1';
export const CARD_ARTWORK_PACK_CACHE_NAME = 'ygo-card-art-pack-v1';
export const CARD_HOLOGRAM_CACHE_NAME = 'ygo-card-hologram-v1';
const SIZE_HEADER = 'x-ygo-card-art-size';
const USED_HEADER = 'x-ygo-card-art-used';
const DECODED_HEADER = 'x-ygo-card-art-decoded';
const DEFAULT_TIMEOUT_MS = 12_000;
const MAX_CACHEABLE_IMAGE_BYTES = 4 * 1024 * 1024;

export type CardArtworkOptions = {
  cacheName?: string;
  maxBytes?: number;
  maxEntries?: number;
  timeoutMs?: number;
  isOnline?: () => boolean;
  cacheStorage?: CacheStorage;
  fetcher?: typeof fetch;
  signal?: AbortSignal;
  persist?: boolean;
};

const inflight = new Map<string, Promise<Blob | null>>();

function online(options: CardArtworkOptions): boolean {
  if (options.isOnline) return options.isOnline();
  return typeof navigator === 'undefined' || navigator.onLine;
}

/** Bundled same-origin artwork is part of the installed app and remains readable without internet. */
function isBundledArtworkSource(source: string): boolean {
  const fallback = typeof location === 'undefined' ? 'https://localhost/' : location.href;
  try {
    const url = new URL(source, fallback);
    const appBase = new URL(import.meta.env?.BASE_URL ?? '/', fallback);
    const prefix = `${appBase.pathname.replace(/\/?$/, '/')}card-artwork/`;
    return url.origin === appBase.origin && url.pathname.startsWith(prefix);
  } catch {
    return false;
  }
}

function defaultBudget(): CardArtworkBudget {
  const device: { deviceMemory?: number; hardwareConcurrency?: number } = typeof navigator === 'undefined' ? {} : navigator as Navigator & { deviceMemory?: number };
  return cardArtworkBudget(device.deviceMemory, device.hardwareConcurrency);
}

function cacheableImage(response: Response, blob: Blob): boolean {
  if (!response.ok || response.type === 'opaque' || blob.size < 1 || blob.size > MAX_CACHEABLE_IMAGE_BYTES) return false;
  const type = (blob.type || response.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  return type.startsWith('image/');
}

async function decodableImage(blob: Blob): Promise<boolean> {
  // Browser acceptance and production clients must validate actual image bytes, not
  // merely trust a server-provided image/* MIME type. Node unit tests have no decoder;
  // in that environment the MIME/size checks remain the available contract.
  if (typeof createImageBitmap === 'function') {
    let bitmap: ImageBitmap | undefined;
    try {
      bitmap = await createImageBitmap(blob);
      return bitmap.width > 0 && bitmap.height > 0;
    } catch {
      return false;
    } finally {
      bitmap?.close();
    }
  }
  if (typeof Image === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const objectUrl = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = objectUrl;
      if (typeof image.decode === 'function') {
        await image.decode();
        return image.naturalWidth > 0 && image.naturalHeight > 0;
      }
      return await new Promise<boolean>(resolve => {
        image.onload = () => resolve(image.naturalWidth > 0 && image.naturalHeight > 0);
        image.onerror = () => resolve(false);
      });
    } catch {
      return false;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }
  return true;
}

function storedResponse(blob: Blob, used = Date.now()): Response {
  const headers = new Headers({
    'content-type': blob.type || 'image/jpeg',
    [SIZE_HEADER]: String(blob.size),
    [USED_HEADER]: String(used),
    [DECODED_HEADER]: '1',
  });
  return new Response(blob, { status: 200, headers });
}

async function touch(cache: Cache, request: Request, blob: Blob): Promise<void> {
  try { await cache.put(request, storedResponse(blob)); } catch { /* Quota/private-mode failures must not stop play. */ }
}

async function evict(cache: Cache, maxBytes: number, maxEntries: number): Promise<void> {
  try {
    const requests = await cache.keys();
    const rows: { request: Request; size: number; used: number }[] = [];
    for (const request of requests) {
      const response = await cache.match(request);
      if (!response) continue;
      const blob = Number(response.headers.get(SIZE_HEADER));
      const actualSize = Number.isFinite(blob) && blob >= 0 ? blob : Number(response.headers.get('content-length')) || 0;
      const used = Number(response.headers.get(USED_HEADER)) || 0;
      rows.push({ request, size: actualSize, used });
    }
    let total = rows.reduce((sum, row) => sum + row.size, 0);
    rows.sort((a, b) => a.used - b.used);
    while (rows.length > maxEntries || total > maxBytes) {
      const oldest = rows.shift();
      if (!oldest) break;
      await cache.delete(oldest.request);
      total = Math.max(0, total - oldest.size);
    }
  } catch { /* Eviction is best-effort; a browser quota error must never break the duel. */ }
}

async function makeRoomFor(cache: Cache, maxBytes: number, maxEntries: number, incomingBytes: number): Promise<void> {
  try {
    const requests = await cache.keys();
    let count = 0;
    let total = 0;
    for (const request of requests) {
      const response = await cache.match(request);
      if (!response) continue;
      count++;
      const headerSize = Number(response.headers.get(SIZE_HEADER));
      const size = Number.isFinite(headerSize) && headerSize >= 0
        ? headerSize
        : Number(response.headers.get('content-length')) || 0;
      total += size;
    }
    // Avoid evicting anything when the incoming image already fits. If it does not,
    // make room before Cache.put: browsers reject the put itself when quota is full.
    if (count + 1 <= maxEntries && total + incomingBytes <= maxBytes) return;
  } catch {
    return; // Best-effort preflight; Cache.put below remains guarded as well.
  }
  await evict(cache, Math.max(0, maxBytes - incomingBytes), Math.max(0, maxEntries - 1));
}

async function readCached(cache: Cache, request: Request): Promise<Blob | null> {
  const cached = await cache.match(request);
  if (!cached) return null;
  const blob = await cached.blob();
  if (cacheableImage(cached, blob)
      && (cached.headers.get(DECODED_HEADER) === '1' || await decodableImage(blob))) {
    // Refresh usage metadata; touch also upgrades older valid entries with the verified marker.
    await touch(cache, request, blob);
    return blob;
  }
  await cache.delete(request);
  return null;
}

async function readOrFetch(source: string, options: CardArtworkOptions): Promise<Blob | null> {
  const bundledArtwork = isBundledArtworkSource(source);
  const cacheStorage = options.cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
  const request = new Request(source, { mode: 'cors', credentials: 'omit' });
  let cache: Cache | undefined;
  if (cacheStorage) {
    // A complete user-downloaded pack is checked first. If that cache is unavailable, still
    // try the smaller progressive-view cache rather than bypassing all local images.
    if (!options.cacheName) {
      try {
        const pack = await cacheStorage.open(CARD_ARTWORK_PACK_CACHE_NAME);
        const packed = await readCached(pack, request);
        if (packed) return packed;
      } catch { /* Continue to the progressive view cache. */ }
    }
    try {
      cache = await cacheStorage.open(options.cacheName ?? CARD_ARTWORK_CACHE_NAME);
      const cached = await readCached(cache, request);
      if (cached) return cached;
      if (!online(options) && !bundledArtwork) return null;
      return await fetchAndStore(source, request, cache, options);
    } catch {
      // Cache Storage may be disabled or full. Continue with a normal online fetch when possible.
      if (!online(options) && !bundledArtwork) return null;
    }
  } else if (!online(options) && !bundledArtwork) {
    return null;
  }

  return fetchAndStore(source, request, cache, options);
}

async function fetchAndStore(source: string, request: Request, cache: Cache | undefined, options: CardArtworkOptions): Promise<Blob | null> {
  const controller = new AbortController();
  const externalAbort = () => controller.abort();
  if (options.signal?.aborted) controller.abort();
  else options.signal?.addEventListener('abort', externalAbort, { once: true });
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    if (controller.signal.aborted) return null;
    const fetcher = options.fetcher ?? fetch;
    const response = await fetcher(source, { mode: 'cors', credentials: 'omit', signal: controller.signal });
    if (!response.ok || response.type === 'opaque') return null;
    const blob = await response.blob();
    if (!cacheableImage(response, blob) || !await decodableImage(blob)) return null;
    const maxBytes = options.maxBytes ?? defaultBudget().maxBytes;
    const maxEntries = options.maxEntries ?? defaultBudget().maxEntries;
    if (options.persist !== false && cache && maxEntries > 0 && blob.size <= maxBytes) {
      try {
        await makeRoomFor(cache, maxBytes, maxEntries, blob.size);
        await cache.put(request, storedResponse(blob));
        await evict(cache, maxBytes, maxEntries);
      } catch { /* A full cache only disables persistence; the image can still be used for this view. */ }
    }
    return blob;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener('abort', externalAbort);
  }
}

/** Get an image from persistent storage first, then fetch and persist it when online. */
export function getCardArtworkBlob(source: string, options: CardArtworkOptions = {}): Promise<Blob | null> {
  if (!source) return Promise.resolve(null);
  try {
    const url = new URL(source, typeof location === 'undefined' ? 'https://localhost/' : location.href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return Promise.resolve(null);
  } catch { return Promise.resolve(null); }
  const existing = inflight.get(source);
  if (existing) return existing;
  const pending = readOrFetch(source, options).finally(() => {
    if (inflight.get(source) === pending) inflight.delete(source);
  });
  inflight.set(source, pending);
  return pending;
}

/** Current persistent artwork-cache usage, suitable for a Settings/status screen. */
export async function hasCardArtwork(source: string, cacheName = CARD_ARTWORK_CACHE_NAME, cacheStorage?: CacheStorage): Promise<boolean> {
  return (await checkCachedArtwork(source, cacheName, cacheStorage)) === 'valid';
}

/** A present Cache Storage key is reusable only when its body is a bounded image response. */
async function checkCachedArtwork(source: string, cacheName: string, cacheStorage?: CacheStorage): Promise<'valid' | 'missing' | 'invalid'> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return 'missing';
    const cache = await storage.open(cacheName);
    const request = new Request(source, { mode: 'cors', credentials: 'omit' });
    const response = await cache.match(request);
    if (!response) return 'missing';
    const blob = await response.clone().blob();
    if (cacheableImage(response, blob)
        && (response.headers.get(DECODED_HEADER) === '1' || await decodableImage(blob))) {
      if (response.headers.get(DECODED_HEADER) !== '1') await touch(cache, request, blob);
      return 'valid';
    }
    await cache.delete(request);
    return 'invalid';
  } catch { return 'missing'; }
}

export async function cardArtworkCacheUsage(cacheStorage?: CacheStorage): Promise<{ entries: number; bytes: number }> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return { entries: 0, bytes: 0 };
    const names = [CARD_ARTWORK_CACHE_NAME, CARD_ARTWORK_PACK_CACHE_NAME, CARD_HOLOGRAM_CACHE_NAME];
    const seen = new Set<string>();
    let bytes = 0;
    for (const name of names) {
      const cache = await storage.open(name);
      for (const request of await cache.keys()) {
        if (seen.has(request.url)) continue;
        seen.add(request.url);
        const response = await cache.match(request);
        if (response) bytes += Number(response.headers.get(SIZE_HEADER)) || Number(response.headers.get('content-length')) || 0;
      }
    }
    return { entries: seen.size, bytes };
  } catch { return { entries: 0, bytes: 0 }; }
}

export const CARD_ARTWORK_PACK_MAX_BYTES = 1024 * 1024 * 1024;
export const CARD_ARTWORK_PACK_MAX_ENTRIES = 8000;

/** Compute a stable total pack limit. Cache Storage usage already includes the existing pack,
 * so add those bytes back before comparing against the pack's total size on a later resume.
 * Compressed disk storage is governed by browser quota, not device RAM. */
export function cardArtworkPackTotalLimit(quotaBytes: number, usageBytes: number, existingPackBytes: number, fallbackLimit = 128 * 1024 * 1024): number {
  if (!(quotaBytes > 0)) return Math.min(CARD_ARTWORK_PACK_MAX_BYTES, fallbackLimit);
  const reserve = Math.max(64 * 1024 * 1024, quotaBytes * 0.12);
  const remaining = Math.max(0, quotaBytes - Math.max(0, usageBytes) - reserve);
  return Math.min(CARD_ARTWORK_PACK_MAX_BYTES, remaining + Math.max(0, existingPackBytes));
}

/** Estimate a safe user-approved catalog-pack budget, leaving room for the app and other browser data. */
export async function cardArtworkPackBudget(): Promise<{ maxBytes: number; maxEntries: number; availableBytes: number; quotaBytes: number }> {
  let quotaBytes = 0, usageBytes = 0, availableBytes = 128 * 1024 * 1024;
  try {
    const estimate = await navigator.storage?.estimate();
    quotaBytes = estimate?.quota ?? 0;
    usageBytes = estimate?.usage ?? 0;
    if (quotaBytes > 0) {
      const reserve = Math.max(64 * 1024 * 1024, quotaBytes * 0.12);
      availableBytes = Math.max(0, quotaBytes - usageBytes - reserve);
    }
  } catch { /* Older browsers use a conservative fallback budget. */ }
  const existingPack = await cardArtworkPackUsage();
  const maxBytes = cardArtworkPackTotalLimit(quotaBytes, usageBytes, existingPack.bytes);
  return {
    maxBytes,
    maxEntries: CARD_ARTWORK_PACK_MAX_ENTRIES,
    availableBytes,
    quotaBytes,
  };
}

export type CardArtworkBatchProgress = {
  total: number;
  processed: number;
  saved: number;
  failed: number;
  cached: number;
  stopped: boolean;
  capacityReached: boolean;
};

export type CardArtworkBatchOptions = {
  batchSize?: number;
  intervalMs?: number;
  maxBytes: number;
  maxEntries: number;
  signal?: AbortSignal;
  isOnline?: () => boolean;
  cacheStorage?: CacheStorage;
  fetcher?: typeof fetch;
  progressStorage?: Pick<Storage, 'getItem' | 'setItem'>;
  onProgress?: (progress: CardArtworkBatchProgress) => void;
};

/** Download the next small batch into a separate full-catalog cache. Existing files are skipped on every resume. */
const CARD_ARTWORK_PACK_CURSOR_KEY = 'arcana-duel.card-art-pack-cursor-v1';
const CARD_ARTWORK_PACK_LAST_REQUEST_KEY = 'arcana-duel.card-art-pack-last-request-v1';

function readPackCursor(total: number, storage?: Pick<Storage, 'getItem' | 'setItem'>): number {
  try {
    const target = storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
    const value = Number(target?.getItem(CARD_ARTWORK_PACK_CURSOR_KEY));
    return Number.isSafeInteger(value) && value >= 0 && value < total ? value : 0;
  } catch { return 0; }
}

function writePackCursor(index: number, storage?: Pick<Storage, 'getItem' | 'setItem'>): void {
  try {
    const target = storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
    target?.setItem(CARD_ARTWORK_PACK_CURSOR_KEY, String(index));
  } catch { /* Cache entries remain the source of truth if progress storage is unavailable. */ }
}

function readLastPackRequest(storage?: Pick<Storage, 'getItem' | 'setItem'>): number {
  try {
    const target = storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
    const value = Number(target?.getItem(CARD_ARTWORK_PACK_LAST_REQUEST_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch { return 0; }
}

function writeLastPackRequest(value: number, storage?: Pick<Storage, 'getItem' | 'setItem'>): void {
  try {
    const target = storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
    target?.setItem(CARD_ARTWORK_PACK_LAST_REQUEST_KEY, String(value));
  } catch { /* The in-session timer still enforces the delay if local storage is unavailable. */ }
}

/** Download the next small batch into a separate full-catalog cache. Existing files are skipped on every resume. */
export async function downloadNextCardArtworkBatch(sources: Iterable<string>, options: CardArtworkBatchOptions): Promise<CardArtworkBatchProgress> {
  const unique = [...new Set([...sources].filter((source): source is string => typeof source === 'string' && source.length > 0))];
  const batchSize = Math.max(1, Math.min(100, Math.floor(options.batchSize ?? 20)));
  const intervalMs = Math.max(1000, options.intervalMs ?? 1000); // one request/second, deliberately conservative
  const signal = options.signal;
  const cacheStorage = options.cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
  const progressStorage = options.progressStorage;
  const result: CardArtworkBatchProgress = { total: unique.length, processed: 0, saved: 0, failed: 0, cached: 0, stopped: false, capacityReached: false };
  if (!unique.length) return result;
  let cursor = readPackCursor(unique.length, progressStorage);
  let newEntries = 0;
  let attempts = 0;
  let lastNetworkAt = readLastPackRequest(progressStorage);
  const progress = () => options.onProgress?.({ ...result });
  let packUsage = await cardArtworkPackUsage(cacheStorage);
  const sleep = async (ms: number) => {
    if (ms <= 0 || signal?.aborted) return;
    await new Promise<void>(resolve => {
      const finish = () => { clearTimeout(timer); signal?.removeEventListener('abort', finish); resolve(); };
      const timer = setTimeout(finish, ms);
      signal?.addEventListener('abort', finish, { once: true });
    });
  };

  // Walk from the persisted cursor so repeated batches do not retry the same failed early entries forever.
  for (let scanned = 0; scanned < unique.length; scanned++) {
    if (signal?.aborted || !(options.isOnline?.() ?? online({ signal }))) { result.stopped = true; break; }
    const source = unique[cursor];
    const packCacheStatus = await checkCachedArtwork(source, CARD_ARTWORK_PACK_CACHE_NAME, cacheStorage);
    if (packCacheStatus === 'valid') {
      result.cached++;
      result.processed++;
      cursor = (cursor + 1) % unique.length;
      writePackCursor(cursor, progressStorage);
      progress();
      continue;
    }
    // If an invalid entry was removed, refresh usage before checking the cap; otherwise
    // its stale bytes/slot would still block the replacement we just made room for.
    if (packCacheStatus === 'invalid') packUsage = await cardArtworkPackUsage(cacheStorage);

    // Never download an extra image if the selected storage budget is already full.
    if (packUsage.entries >= options.maxEntries || packUsage.bytes >= options.maxBytes) {
      result.capacityReached = true;
      result.stopped = true;
      break;
    }

    attempts++;
    const existsInViewCache = (await checkCachedArtwork(source, CARD_ARTWORK_CACHE_NAME, cacheStorage)) === 'valid';
    const bundledArtwork = isBundledArtworkSource(source);
    if (!existsInViewCache && !bundledArtwork && lastNetworkAt > 0) await sleep(Math.max(0, intervalMs - (Date.now() - lastNetworkAt)));
    if (signal?.aborted) { result.stopped = true; break; }
    if (!existsInViewCache && !bundledArtwork) {
      lastNetworkAt = Date.now();
      writeLastPackRequest(lastNetworkAt, progressStorage);
    }

    let blob: Blob | null = null;
    if (existsInViewCache && cacheStorage) {
      const view = await cacheStorage.open(CARD_ARTWORK_CACHE_NAME);
      const cached = await view.match(new Request(source, { mode: 'cors', credentials: 'omit' }));
      if (cached) blob = await cached.blob();
    }
    if (!blob) {
      blob = await getCardArtworkBlob(source, {
        cacheName: CARD_ARTWORK_PACK_CACHE_NAME,
        persist: false,
        signal,
        isOnline: options.isOnline,
        cacheStorage,
        fetcher: options.fetcher,
      });
    }
    if (!blob) {
      if (signal?.aborted) { result.stopped = true; break; }
      result.failed++;
      result.processed++;
      cursor = (cursor + 1) % unique.length;
      writePackCursor(cursor, progressStorage);
      progress();
      if (!(options.isOnline?.() ?? online({ signal }))) { result.stopped = true; break; }
      if (attempts >= batchSize) break;
      continue;
    }

    if (packUsage.entries >= options.maxEntries || packUsage.bytes + blob.size > options.maxBytes) {
      result.capacityReached = true;
      result.stopped = true;
      progress();
      break; // Keep the cursor on this image so it can be retried after storage is freed.
    }

    try {
      if (!cacheStorage) throw new Error('Cache Storage is unavailable.');
      const cache = await cacheStorage.open(CARD_ARTWORK_PACK_CACHE_NAME);
      const request = new Request(source, { mode: 'cors', credentials: 'omit' });
      await cache.put(request, storedResponse(blob));
      if (await cache.match(request)) {
        result.saved++;
        newEntries++;
        packUsage = { entries: packUsage.entries + 1, bytes: packUsage.bytes + blob.size };
      } else {
        result.failed++;
        result.stopped = true;
        break;
      }
    } catch {
      result.failed++;
      result.capacityReached = true;
      result.stopped = true;
      break;
    }

    result.processed++;
    cursor = (cursor + 1) % unique.length;
    writePackCursor(cursor, progressStorage);
    progress();
    if (attempts >= batchSize || newEntries >= batchSize) break;
  }
  if (signal?.aborted) result.stopped = true;
  progress();
  return result;
}

/** Current full-pack cache usage, excluding the smaller progressive-view cache. */
export async function cardArtworkPackUsage(cacheStorage?: CacheStorage): Promise<{ entries: number; bytes: number }> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return { entries: 0, bytes: 0 };
    const cache = await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
    const requests = await cache.keys();
    let bytes = 0;
    for (const request of requests) {
      const response = await cache.match(request);
      if (response) bytes += Number(response.headers.get(SIZE_HEADER)) || Number(response.headers.get('content-length')) || 0;
    }
    return { entries: requests.length, bytes };
  } catch { return { entries: 0, bytes: 0 }; }
}

/** Count only the current catalog's expected artwork URLs; stale/obsolete cache entries must not fake a complete pack. */
export async function cardArtworkPackCoverage(sources: Iterable<string>, cacheStorage?: CacheStorage): Promise<{ entries: number; total: number; missing: number; bytes: number }> {
  const expected = [...new Set([...sources].filter((source): source is string => typeof source === 'string' && source.length > 0))];
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return { entries: 0, total: expected.length, missing: expected.length, bytes: 0 };
    const cache = await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
    const stored = new Set((await cache.keys()).map(request => request.url));
    let entries = 0;
    let bytes = 0;
    for (const source of expected) {
      const url = new URL(source, typeof location === 'undefined' ? 'https://localhost/' : location.href).href;
      if (!stored.has(url)) continue;
      if (await checkCachedArtwork(url, CARD_ARTWORK_PACK_CACHE_NAME, storage) !== 'valid') continue;
      const response = await cache.match(new Request(url, { mode: 'cors', credentials: 'omit' }));
      if (!response || !response.ok) continue;
      const contentType = (response.headers.get('content-type') ?? '').split(';', 1)[0].trim().toLowerCase();
      if (!contentType.startsWith('image/')) continue;
      const sizeHeader = response.headers.get(SIZE_HEADER);
      const contentLength = response.headers.get('content-length');
      const size = sizeHeader !== null ? Number(sizeHeader)
        : contentLength !== null ? Number(contentLength)
        : (await response.clone().blob()).size;
      if (!Number.isFinite(size) || size < 1 || size > MAX_CACHEABLE_IMAGE_BYTES) continue;
      entries++;
      bytes += size;
    }
    return { entries, total: expected.length, missing: Math.max(0, expected.length - entries), bytes };
  } catch {
    return { entries: 0, total: expected.length, missing: expected.length, bytes: 0 };
  }
}

/** Remove obsolete cropped Anime artwork from the progressive view cache only; the full pack retains intentional cropped field art. */
export async function removeLegacyCroppedCardArtwork(cacheStorage?: CacheStorage): Promise<number> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return 0;
    let removed = 0;
    for (const name of [CARD_ARTWORK_CACHE_NAME]) {
      const cache = await storage.open(name);
      for (const request of await cache.keys()) {
        if (!request.url.includes('cards_cropped')) continue;
        if (await cache.delete(request)) removed++;
      }
    }
    return removed;
  } catch { return 0; }
}

/** Explicit user-controlled cleanup; the app never clears the browser's other caches. */
export async function clearCardArtworkCache(cacheStorage?: CacheStorage): Promise<boolean> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return false;
    const [view, pack, holograms] = await Promise.all([
      storage.delete(CARD_ARTWORK_CACHE_NAME),
      storage.delete(CARD_ARTWORK_PACK_CACHE_NAME),
      storage.delete(CARD_HOLOGRAM_CACHE_NAME),
    ]);
    try {
      localStorage.removeItem(CARD_ARTWORK_PACK_CURSOR_KEY);
      localStorage.removeItem(CARD_ARTWORK_PACK_LAST_REQUEST_KEY);
    } catch { /* Storage cleanup remains best-effort. */ }
    return view || pack || holograms;
  } catch { return false; }
}
