import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardHologramUrl } from '../../src/ui/animeCard';
import { fieldArtworkSources, fieldArtworkUrl } from '../../src/ui/fieldArtworkCatalog';
import {
  CARD_ARTWORK_CACHE_NAME,
  cardArtworkBudget,
  cardArtworkCacheUsage,
  cardArtworkPackUsage,
  cardArtworkPackTotalLimit,
  cardArtworkPackCoverage,
  clearCardArtworkCache,
  getCardArtworkBlob,
  downloadNextCardArtworkBatch,
  hasCardArtwork,
  CARD_ARTWORK_PACK_CACHE_NAME,
  CARD_ARTWORK_PACK_MAX_BYTES,
  CARD_ARTWORK_PACK_MAX_ENTRIES,
  CARD_HOLOGRAM_CACHE_NAME,
} from '../../src/ui/cardArtworkCache';

class MemoryCache {
  private entries = new Map<string, Response>();
  async match(request: Request | string): Promise<Response | undefined> {
    const key = request instanceof Request ? request.url : request;
    return this.entries.get(key)?.clone();
  }
  async put(request: Request | string, response: Response): Promise<void> {
    const key = request instanceof Request ? request.url : request;
    this.entries.set(key, response.clone());
  }
  async delete(request: Request | string): Promise<boolean> {
    const key = request instanceof Request ? request.url : request;
    return this.entries.delete(key);
  }
  async keys(): Promise<Request[]> {
    return [...this.entries.keys()].map(url => new Request(url));
  }
  clear() { this.entries.clear(); }
}

class MemoryCacheStorage {
  private readonly caches = new Map<string, MemoryCache>();
  async open(name: string): Promise<Cache> {
    let cache = this.caches.get(name);
    if (!cache) { cache = new MemoryCache(); this.caches.set(name, cache); }
    return cache as unknown as Cache;
  }
  async delete(name: string): Promise<boolean> { return this.caches.delete(name); }
  async has(name: string): Promise<boolean> { return this.caches.has(name); }
  async keys(): Promise<string[]> { return [...this.caches.keys()]; }
  async match(): Promise<Response | undefined> { return undefined; }
}

class QuotaMemoryCache extends MemoryCache {
  constructor(private readonly maxBytes: number, private readonly maxEntries: number) { super(); }
  async seed(request: Request, response: Response): Promise<void> {
    await super.put(request, response);
  }
  override async put(request: Request | string, response: Response): Promise<void> {
    const keys = await this.keys();
    let currentBytes = 0;
    for (const key of keys) {
      const cached = await this.match(key);
      if (cached) currentBytes += (await cached.blob()).size;
    }
    const existing = await this.match(request);
    const existingBytes = existing ? (await existing.blob()).size : 0;
    const incomingBytes = (await response.clone().blob()).size;
    const nextEntries = keys.length + (existing ? 0 : 1);
    const nextBytes = currentBytes - existingBytes + incomingBytes;
    if (nextEntries > this.maxEntries || nextBytes > this.maxBytes) {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    }
    await super.put(request, response);
  }
}

class QuotaMemoryCacheStorage {
  readonly cache = new QuotaMemoryCache(4, 1);
  async open(_name: string): Promise<Cache> { return this.cache as unknown as Cache; }
}

const imageResponse = (value: string) => new Response(new Blob([value], { type: 'image/jpeg' }), {
  status: 200,
  headers: { 'content-type': 'image/jpeg' },
});

test('full-pack byte budget remains stable when a saved pack is resumed', () => {
  const mib = 1024 * 1024;
  const firstEstimate = cardArtworkPackTotalLimit(512 * mib, 200 * mib, 80 * mib);
  const resumedEstimate = cardArtworkPackTotalLimit(512 * mib, 220 * mib, 100 * mib);
  assert.equal(firstEstimate, 328 * mib);
  assert.equal(resumedEstimate, firstEstimate,
    'existing pack bytes must be added back because storage usage already includes them');
});

test('full-pack byte budget follows storage quota rather than device RAM and keeps a hard ceiling', () => {
  const mib = 1024 * 1024;
  assert.equal(cardArtworkPackTotalLimit(4 * 1024 * mib, 0, 0), 1024 * mib);
  assert.equal(cardArtworkPackTotalLimit(0, 0, 0), 128 * mib);
});

test('card artwork cache budgets stay conservative on low-memory phones', () => {
  assert.deepEqual(cardArtworkBudget(2), { maxBytes: 64 * 1024 * 1024, maxEntries: 300 });
  assert.deepEqual(cardArtworkBudget(4), { maxBytes: 128 * 1024 * 1024, maxEntries: 600 });
  assert.deepEqual(cardArtworkBudget(8), { maxBytes: 192 * 1024 * 1024, maxEntries: 900 });
  assert.deepEqual(cardArtworkBudget(undefined), { maxBytes: 128 * 1024 * 1024, maxEntries: 600 });
  assert.deepEqual(cardArtworkBudget(undefined, 4), { maxBytes: 64 * 1024 * 1024, maxEntries: 300 });
});

test('the first online card-art request is persisted and can be read after going offline', async () => {
  const storage = new MemoryCacheStorage();
  let online = true;
  let fetches = 0;
  const options = {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => online,
    fetcher: async () => { fetches++; return imageResponse('card-artwork'); },
  };
  const source = 'https://images.example/cards/89631139.jpg';
  const onlineBlob = await getCardArtworkBlob(source, options);
  assert.equal(await onlineBlob?.text(), 'card-artwork');
  assert.equal(fetches, 1);

  online = false;
  const offlineBlob = await getCardArtworkBlob(source, options);
  assert.equal(await offlineBlob?.text(), 'card-artwork');
  assert.equal(fetches, 1, 'an offline cache hit must not call fetch');
  assert.deepEqual(await cardArtworkCacheUsage(storage as unknown as CacheStorage), { entries: 1, bytes: 12 });
});



test('bundled card artwork remains fetchable and cacheable with the browser offline', async () => {
  const storage = new MemoryCacheStorage();
  const source = 'https://localhost/card-artwork/cards/89631139.webp';
  let fetches = 0;
  const blob = await getCardArtworkBlob(source, {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => false,
    fetcher: async input => {
      fetches++;
      assert.equal(String(input), source);
      return imageResponse('bundled-card-art');
    },
  });
  assert.equal(await blob?.text(), 'bundled-card-art');
  assert.equal(fetches, 1, 'the bundled same-origin file can be read without internet');
  const cached = await getCardArtworkBlob(source, {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => false,
    fetcher: async () => { throw new Error('a cached bundled image must not fetch again'); },
  });
  assert.equal(await cached?.text(), 'bundled-card-art');
  assert.equal(fetches, 1);
});

test('card artwork cache evicts old entries when its entry budget is reached', async () => {
  const storage = new MemoryCacheStorage();
  let tick = 100;
  const originalNow = Date.now;
  Date.now = () => ++tick;
  try {
    const options = {
      cacheStorage: storage as unknown as CacheStorage,
      isOnline: () => true,
      maxBytes: 1024,
      maxEntries: 1,
      fetcher: async (input: RequestInfo | URL) => imageResponse(String(input).endsWith('/first.jpg') ? 'first' : 'second'),
    };
    await getCardArtworkBlob('https://images.example/first.jpg', options);
    await getCardArtworkBlob('https://images.example/second.jpg', options);
    assert.deepEqual(await cardArtworkCacheUsage(storage as unknown as CacheStorage), { entries: 1, bytes: 6 });

    const offline = { ...options, isOnline: () => false, fetcher: async () => { throw new Error('must not fetch'); } };
    assert.equal(await getCardArtworkBlob('https://images.example/first.jpg', offline), null);
    assert.equal(await (await getCardArtworkBlob('https://images.example/second.jpg', offline))?.text(), 'second');
  } finally {
    Date.now = originalNow;
  }
});

test('a full Cache Storage quota evicts an older card before persisting the newly viewed card', async () => {
  const storage = new QuotaMemoryCacheStorage();
  const oldSource = 'https://images.example/cards/old.jpg';
  const newSource = 'https://images.example/cards/new.jpg';
  await storage.cache.seed(new Request(oldSource), new Response(new Blob(['old!'], { type: 'image/jpeg' }), {
    status: 200,
    headers: {
      'content-type': 'image/jpeg',
      'x-ygo-card-art-size': '4',
      'x-ygo-card-art-used': '1',
    },
  }));

  const blob = await getCardArtworkBlob(newSource, {
    cacheName: CARD_ARTWORK_CACHE_NAME,
    cacheStorage: storage as unknown as CacheStorage,
    maxBytes: 4,
    maxEntries: 1,
    isOnline: () => true,
    fetcher: async () => imageResponse('new!'),
  });
  assert.equal(await blob?.text(), 'new!');
  assert.equal(await hasCardArtwork(oldSource, CARD_ARTWORK_CACHE_NAME, storage as unknown as CacheStorage), false,
    'the least-recently-used image must be evicted before the quota-limited put');
  assert.equal(await hasCardArtwork(newSource, CARD_ARTWORK_CACHE_NAME, storage as unknown as CacheStorage), true,
    'the newly viewed image must persist after making room');
});

test('concurrent views of the same card share one network request', async () => {
  const storage = new MemoryCacheStorage();
  let fetches = 0;
  let resolveFetch!: (response: Response) => void;
  const pendingResponse = new Promise<Response>(resolve => { resolveFetch = resolve; });
  const options = {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => { fetches++; return pendingResponse; },
  };
  const source = 'https://images.example/cards/shared.jpg';
  const first = getCardArtworkBlob(source, options);
  const second = getCardArtworkBlob(source, options);
  resolveFetch(imageResponse('shared'));
  assert.deepEqual(await Promise.all([first.then(blob => blob?.text()), second.then(blob => blob?.text())]), ['shared', 'shared']);
  assert.equal(fetches, 1);
});

test('an offline cache miss and a non-image response never become cached artwork', async () => {
  const storage = new MemoryCacheStorage();
  const offline = await getCardArtworkBlob('https://images.example/missing.jpg', {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => false,
    fetcher: async () => { throw new Error('offline fetch'); },
  });
  assert.equal(offline, null);

  const invalid = await getCardArtworkBlob('https://images.example/html.jpg', {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => new Response('<html>not an image</html>', {
      status: 200, headers: { 'content-type': 'text/html' },
    }),
  });
  assert.equal(invalid, null);
  assert.deepEqual(await cardArtworkCacheUsage(storage as unknown as CacheStorage), { entries: 0, bytes: 0 });
});

test('bundled field-art catalog is unique and points at local same-origin files', () => {
  const sources = fieldArtworkSources();
  assert.ok(sources.length >= 10);
  assert.equal(new Set(sources).size, sources.length);
  assert.ok(sources.every(source => new URL(source).pathname.startsWith('/card-artwork/field/')));
  assert.equal(fieldArtworkUrl('47355498'), 'https://localhost/card-artwork/field/47355498.jpg');
});

test('cropped field artwork is stored in the full pack and readable offline', async () => {
  const storage = new MemoryCacheStorage();
  const source = fieldArtworkUrl('47355498');
  const onlineBlob = await getCardArtworkBlob(source, {
    cacheName: CARD_ARTWORK_PACK_CACHE_NAME,
    maxBytes: CARD_ARTWORK_PACK_MAX_BYTES,
    maxEntries: CARD_ARTWORK_PACK_MAX_ENTRIES,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => imageResponse('field-art-pixels'),
  });
  assert.equal(onlineBlob?.size, 16);
  assert.equal((await cardArtworkPackUsage(storage as unknown as CacheStorage)).entries, 1);
  const offlineBlob = await getCardArtworkBlob(source, {
    cacheName: CARD_ARTWORK_PACK_CACHE_NAME,
    maxBytes: CARD_ARTWORK_PACK_MAX_BYTES,
    maxEntries: CARD_ARTWORK_PACK_MAX_ENTRIES,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => false,
    fetcher: async () => { throw new Error('offline field-art pack hit must not fetch'); },
  });
  assert.equal(offlineBlob?.size, 16);
});

test('optional hologram artwork is stored separately and remains readable offline', async () => {
  const storage = new MemoryCacheStorage();
  const source = cardHologramUrl('89631139');
  assert.equal(source, 'https://wsrv.nl/?url=https%3A%2F%2Fygopro.online%2Fassets%2Fholograms%2F89631139.png');
  let requests = 0;
  const onlineBlob = await getCardArtworkBlob(source, {
    cacheName: CARD_HOLOGRAM_CACHE_NAME,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => {
      requests++;
      return new Response(new Blob(['hologram-pixels'], { type: 'image/png' }), {
        status: 200, headers: { 'content-type': 'image/png' },
      });
    },
  });
  assert.equal(onlineBlob?.type, 'image/png');
  const offlineBlob = await getCardArtworkBlob(source, {
    cacheName: CARD_HOLOGRAM_CACHE_NAME,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => false,
    fetcher: async () => { throw new Error('offline cache hit must not fetch'); },
  });
  assert.equal(offlineBlob?.size, onlineBlob?.size);
  assert.equal(requests, 1);
  assert.equal(await hasCardArtwork(source, CARD_HOLOGRAM_CACHE_NAME, storage as unknown as CacheStorage), true);
  assert.deepEqual(await cardArtworkCacheUsage(storage as unknown as CacheStorage), { entries: 1, bytes: 15 });
});

test('pack coverage counts only the current catalog URLs, not stale extra cache entries', async () => {
  const storage = new MemoryCacheStorage();
  const pack = await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
  await pack.put(new Request('https://images.example/cards/current-a.jpg'), imageResponse('current-a'));
  await pack.put(new Request('https://images.example/cards/retired-card.jpg'), imageResponse('retired'));
  await pack.put(new Request('https://images.example/cards/current-b.jpg'), new Response('<html>not artwork</html>', {
    status: 200, headers: { 'content-type': 'text/html' },
  }));
  const coverage = await cardArtworkPackCoverage([
    'https://images.example/cards/current-a.jpg',
    'https://images.example/cards/current-b.jpg',
  ], storage as unknown as CacheStorage);
  assert.deepEqual(coverage, { entries: 1, total: 2, missing: 1, bytes: 9 });
});

test('the artwork cleanup removes only its own persistent cache', async () => {
  const storage = new MemoryCacheStorage();
  await storage.open(CARD_ARTWORK_CACHE_NAME);
  await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
  await storage.open(CARD_HOLOGRAM_CACHE_NAME);
  await storage.open('other-app-cache');
  assert.equal(await clearCardArtworkCache(storage as unknown as CacheStorage), true);
  assert.equal(await storage.has(CARD_ARTWORK_CACHE_NAME), false);
  assert.equal(await storage.has(CARD_ARTWORK_PACK_CACHE_NAME), false);
  assert.equal(await storage.has(CARD_HOLOGRAM_CACHE_NAME), false);
  assert.equal(await storage.has('other-app-cache'), true);
});

test('the full card-art pack downloads in small resumable batches without repeating stored images', async () => {
  const storage = new MemoryCacheStorage();
  let fetches = 0;
  const sources = [
    'https://images.example/cards/first.jpg',
    'https://images.example/cards/second.jpg',
    'https://images.example/cards/third.jpg',
  ];
  const progress = new Map<string, string>();
  const options = {
    batchSize: 1,
    intervalMs: 1000,
    maxBytes: 1024,
    maxEntries: 10,
    cacheStorage: storage as unknown as CacheStorage,
    progressStorage: { getItem: (key: string) => progress.get(key) ?? null, setItem: (key: string, value: string) => { progress.set(key, value); } },
    isOnline: () => true,
    fetcher: async (input: RequestInfo | URL) => {
      fetches++;
      return imageResponse(String(input));
    },
  };
  const first = await downloadNextCardArtworkBatch(sources, options);
  assert.equal(first.saved, 1);
  assert.equal(first.processed, 1);
  assert.equal(fetches, 1);
  assert.equal(await hasCardArtwork(sources[0], CARD_ARTWORK_CACHE_NAME, storage as unknown as CacheStorage), false,
    'a full-pack download must not duplicate new images in the progressive view cache');
  assert.equal(await hasCardArtwork(sources[0], CARD_ARTWORK_PACK_CACHE_NAME, storage as unknown as CacheStorage), true);

  const second = await downloadNextCardArtworkBatch(sources, options);
  assert.equal(second.saved, 1);
  assert.equal(second.cached, 0, 'the saved cursor resumes at the next missing image');
  assert.equal(second.processed, 1);
  assert.equal(fetches, 2, 'resuming must not restart at the first card image');
  assert.equal(progress.get('arcana-duel.card-art-pack-cursor-v1'), '2');

  assert.equal(await hasCardArtwork(sources[0], CARD_ARTWORK_PACK_CACHE_NAME, storage as unknown as CacheStorage), true);
  assert.equal(await hasCardArtwork(sources[1], CARD_ARTWORK_PACK_CACHE_NAME, storage as unknown as CacheStorage), true);
});

test('a corrupt pack entry can be repaired when the cache is at its entry limit', async () => {
  const storage = new MemoryCacheStorage();
  const source = 'https://images.example/cards/corrupt-at-cap.jpg';
  const pack = await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
  await pack.put(new Request(source), new Response('<html>corrupt</html>', {
    status: 200, headers: { 'content-type': 'text/html' },
  }));
  let fetches = 0;
  const result = await downloadNextCardArtworkBatch([source], {
    batchSize: 1,
    maxBytes: 1024,
    maxEntries: 1,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => { fetches++; return imageResponse('repaired-image'); },
  });
  const repaired = await pack.match(new Request(source));
  assert.equal(fetches, 1, 'the invalid full-cache entry must not consume the only available slot');
  assert.equal(result.saved, 1);
  assert.equal(result.capacityReached, false);
  assert.equal(await repaired?.text(), 'repaired-image');
});

test('a failed missing image is reported after cached entries without pretending the pack advanced', async () => {
  const storage = new MemoryCacheStorage();
  const sources = [
    'https://images.example/cards/already-a.jpg',
    'https://images.example/cards/already-b.jpg',
    'https://images.example/cards/missing.jpg',
  ];
  const pack = await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
  await pack.put(new Request(sources[0]), imageResponse('cached-a'));
  await pack.put(new Request(sources[1]), imageResponse('cached-b'));
  const result = await downloadNextCardArtworkBatch(sources, {
    batchSize: 20,
    maxBytes: 1024,
    maxEntries: 10,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => new Response('not found', { status: 404 }),
  });
  assert.equal(result.saved, 0);
  assert.equal(result.cached, 2);
  assert.equal(result.failed, 1);
  assert.equal(result.processed, 3);
});

test('a full-pack download can be stopped before starting the next request', async () => {
  const storage = new MemoryCacheStorage();
  const controller = new AbortController();
  controller.abort();
  let fetches = 0;
  const result = await downloadNextCardArtworkBatch(['https://images.example/cards/stop.jpg'], {
    batchSize: 10,
    maxBytes: 1024,
    maxEntries: 10,
    signal: controller.signal,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => { fetches++; return imageResponse('never'); },
  });
  assert.equal(result.stopped, true);
  assert.equal(fetches, 0);
});

test('a full downloaded card pack is checked before the smaller view cache while offline', async () => {
  const storage = new MemoryCacheStorage();
  const source = 'https://images.example/cards/full-pack.jpg';
  const pack = await storage.open(CARD_ARTWORK_PACK_CACHE_NAME);
  await pack.put(new Request(source), imageResponse('full-pack-image'));
  let fetches = 0;
  const blob = await getCardArtworkBlob(source, {
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => false,
    fetcher: async () => { fetches++; throw new Error('offline pack hit must not fetch'); },
  });
  assert.equal(await blob?.text(), 'full-pack-image');
  assert.equal(fetches, 0);
  assert.deepEqual(await cardArtworkPackUsage(storage as unknown as CacheStorage), { entries: 1, bytes: 15 });
  assert.deepEqual(await cardArtworkCacheUsage(storage as unknown as CacheStorage), { entries: 1, bytes: 15 });
});

test('full-pack download copies an already-viewed image without another network request', async () => {
  const storage = new MemoryCacheStorage();
  const source = 'https://images.example/cards/viewed-first.jpg';
  const view = await storage.open(CARD_ARTWORK_CACHE_NAME);
  await view.put(new Request(source), imageResponse('already-viewed'));
  let fetches = 0;
  const result = await downloadNextCardArtworkBatch([source], {
    batchSize: 10,
    intervalMs: 1000,
    maxBytes: 1024,
    maxEntries: 10,
    cacheStorage: storage as unknown as CacheStorage,
    isOnline: () => true,
    fetcher: async () => { fetches++; throw new Error('already-viewed artwork should be copied locally'); },
  });
  assert.equal(result.saved, 1);
  assert.equal(fetches, 0);
  assert.equal(await hasCardArtwork(source, CARD_ARTWORK_PACK_CACHE_NAME, storage as unknown as CacheStorage), true);
});
