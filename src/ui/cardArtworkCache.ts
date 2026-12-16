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
const SIZE_HEADER = 'x-ygo-card-art-size';
const USED_HEADER = 'x-ygo-card-art-used';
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
};

const inflight = new Map<string, Promise<Blob | null>>();

function online(options: CardArtworkOptions): boolean {
  if (options.isOnline) return options.isOnline();
  return typeof navigator === 'undefined' || navigator.onLine;
}

function defaultBudget(): CardArtworkBudget {
  const device: { deviceMemory?: number; hardwareConcurrency?: number } = typeof navigator === 'undefined' ? {} : navigator as Navigator & { deviceMemory?: number };
  return cardArtworkBudget(device.deviceMemory, device.hardwareConcurrency);
}

function cacheableImage(response: Response, blob: Blob): boolean {
  if (!response.ok || response.type === 'opaque' || blob.size < 1 || blob.size > MAX_CACHEABLE_IMAGE_BYTES) return false;
  const type = (blob.type || response.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  return type === '' || type.startsWith('image/');
}

function storedResponse(blob: Blob, used = Date.now()): Response {
  const headers = new Headers({
    'content-type': blob.type || 'image/jpeg',
    [SIZE_HEADER]: String(blob.size),
    [USED_HEADER]: String(used),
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

async function readOrFetch(source: string, options: CardArtworkOptions): Promise<Blob | null> {
  const cacheStorage = options.cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
  let cache: Cache | undefined;
  if (cacheStorage) {
    try {
      cache = await cacheStorage.open(options.cacheName ?? CARD_ARTWORK_CACHE_NAME);
      const request = new Request(source, { mode: 'cors', credentials: 'omit' });
      const cached = await cache.match(request);
      if (cached) {
        const blob = await cached.blob();
        if (blob.size > 0) {
          await touch(cache, request, blob);
          return blob;
        }
        await cache.delete(request);
      }
      if (!online(options)) return null;
      return await fetchAndStore(source, request, cache, options);
    } catch {
      // Cache Storage may be disabled or full. Continue with a normal online fetch when possible.
      if (!online(options)) return null;
    }
  } else if (!online(options)) {
    return null;
  }

  return fetchAndStore(source, new Request(source, { mode: 'cors', credentials: 'omit' }), cache, options);
}

async function fetchAndStore(source: string, request: Request, cache: Cache | undefined, options: CardArtworkOptions): Promise<Blob | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const fetcher = options.fetcher ?? fetch;
    const response = await fetcher(source, { mode: 'cors', credentials: 'omit', signal: controller.signal });
    if (!response.ok || response.type === 'opaque') return null;
    const blob = await response.blob();
    if (!cacheableImage(response, blob)) return null;
    if (cache && blob.size <= (options.maxBytes ?? defaultBudget().maxBytes)) {
      try {
        await cache.put(request, storedResponse(blob));
        await evict(cache, options.maxBytes ?? defaultBudget().maxBytes, options.maxEntries ?? defaultBudget().maxEntries);
      } catch { /* A full cache only disables persistence; the image can still be used for this view. */ }
    }
    return blob;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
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
export async function cardArtworkCacheUsage(cacheStorage?: CacheStorage): Promise<{ entries: number; bytes: number }> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    if (!storage) return { entries: 0, bytes: 0 };
    const cache = await storage.open(CARD_ARTWORK_CACHE_NAME);
    const requests = await cache.keys();
    let bytes = 0;
    for (const request of requests) {
      const response = await cache.match(request);
      if (response) bytes += Number(response.headers.get(SIZE_HEADER)) || Number(response.headers.get('content-length')) || 0;
    }
    return { entries: requests.length, bytes };
  } catch { return { entries: 0, bytes: 0 }; }
}

/** Explicit user-controlled cleanup; the app never clears the browser's other caches. */
export async function clearCardArtworkCache(cacheStorage?: CacheStorage): Promise<boolean> {
  try {
    const storage = cacheStorage ?? (typeof caches === 'undefined' ? undefined : caches);
    return storage ? await storage.delete(CARD_ARTWORK_CACHE_NAME) : false;
  } catch { return false; }
}
