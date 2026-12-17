import { createHash } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { cardArtworkPackSources } from '../src/ui/cardArtworkCatalog.ts';

const baseUrl = process.env.ARTWORK_PACK_BASE_URL ?? 'http://127.0.0.1:4173';
const sources = cardArtworkPackSources().map(source => {
  const url = new URL(source);
  // Node's catalog uses a deterministic localhost origin; bind bundled paths to this Vite run.
  return url.origin === 'https://localhost' ? new URL(url.pathname, baseUrl).href : source;
});
const expectedCount = 3187;
if (sources.length !== expectedCount) {
  throw new Error(`Artwork manifest changed: expected ${expectedCount} unique sources, found ${sources.length}.`);
}

const artifactRoot = resolve('artifacts');
const imageRoot = resolve(artifactRoot, 'card-artwork');
await rm(artifactRoot, { recursive: true, force: true });
await mkdir(imageRoot, { recursive: true });

const browser = await chromium.launch({ headless: true });
let finalCoverage = { entries: 0, total: sources.length, missing: sources.length, bytes: 0 };
let totalFailed = 0;
let capacityReached = false;
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(120000);
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    window.__cardArtworkPackApi = await import('/src/ui/cardArtworkCache.ts');
    localStorage.setItem('arcana-duel.card-art-pack-cursor-v1', '0');
    localStorage.removeItem('arcana-duel.card-art-pack-last-request-v1');
    try { await navigator.storage?.persist?.(); } catch { /* runner storage persistence is optional */ }
  });

  const maxBytes = 1024 * 1024 * 1024;
  const maxEntries = 8000;
  for (let pass = 1; pass <= 4; pass++) {
    if (pass > 1) {
      await page.evaluate(() => localStorage.setItem('arcana-duel.card-art-pack-cursor-v1', '0'));
      process.stdout.write(`Retry pass ${pass}: resuming only catalog entries still missing.\\n`);
    }
    let previousEntries = -1;
    while (true) {
      const result = await page.evaluate(async ({ sources, maxBytes, maxEntries }) => {
        const api = window.__cardArtworkPackApi;
        const batch = await api.downloadNextCardArtworkBatch(sources, {
          batchSize: 20,
          intervalMs: 1000,
          maxBytes,
          maxEntries,
        });
        const coverage = await api.cardArtworkPackCoverage(sources);
        return { batch, coverage };
      }, { sources, maxBytes, maxEntries });
      finalCoverage = result.coverage;
      totalFailed += result.batch.failed;
      capacityReached ||= result.batch.capacityReached;
      process.stdout.write(JSON.stringify({
        pass,
        processed: result.batch.processed,
        saved: result.batch.saved,
        failed: result.batch.failed,
        cached: result.batch.cached,
        coverage: result.coverage,
        capacityReached: result.batch.capacityReached,
      }) + '\n');

      if (finalCoverage.missing === 0 || result.batch.capacityReached || result.batch.stopped) break;
      if (result.batch.saved === 0 && finalCoverage.entries <= previousEntries) break;
      previousEntries = finalCoverage.entries;
    }
    if (finalCoverage.missing === 0 || capacityReached) break;
  }

  finalCoverage = await page.evaluate(sources => window.__cardArtworkPackApi.cardArtworkPackCoverage(sources), sources);
  const cacheUrls = await page.evaluate(async () => {
    const cache = await caches.open('ygo-card-art-pack-v1');
    return (await cache.keys()).map(request => request.url);
  });
  const expected = new Set(sources);
  const exportUrls = cacheUrls.filter(url => expected.has(url));
  const manifestFiles = [];
  for (let offset = 0; offset < exportUrls.length; offset += 12) {
    const batchUrls = exportUrls.slice(offset, offset + 12);
    const items = await page.evaluate(async urls => {
      const cache = await caches.open('ygo-card-art-pack-v1');
      const rows = [];
      for (const url of urls) {
        const response = await cache.match(new Request(url, { mode: 'cors', credentials: 'omit' }));
        if (!response?.ok) continue;
        const blob = await response.blob();
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let binary = '';
        for (let index = 0; index < bytes.length; index += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(index, Math.min(index + 0x8000, bytes.length)));
        }
        rows.push({ url, contentType: blob.type || response.headers.get('content-type') || '', base64: btoa(binary) });
      }
      return rows;
    }, batchUrls);

    for (const item of items) {
      const bytes = Buffer.from(item.base64, 'base64');
      const parsed = new URL(item.url);
      const original = parsed.searchParams.get('url') ?? item.url;
      const match = original.match(/\/card-artwork\/(cards|field)\/(\d+)\.(?:webp|jpg)(?:$|[?&])/);
      const category = match ? match[1] : 'other';
      const passcode = match?.[2] ?? createHash('sha1').update(item.url).digest('hex');
      const ext = item.contentType.includes('webp') ? 'webp'
        : item.contentType.includes('png') ? 'png'
        : item.contentType.includes('jpeg') ? 'jpg' : 'bin';
      const relativePath = `${category}/${passcode}.${ext}`;
      const absolutePath = resolve(imageRoot, relativePath);
      await mkdir(dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, bytes);
      manifestFiles.push({
        source: item.url,
        path: `card-artwork/${relativePath}`,
        contentType: item.contentType,
        bytes: bytes.byteLength,
        sha256: createHash('sha256').update(bytes).digest('hex'),
      });
    }
    process.stdout.write(`Exported ${Math.min(offset + batchUrls.length, exportUrls.length)}/${exportUrls.length} cached files.\\n`);
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    sourceCount: sources.length,
    verifiedEntries: finalCoverage.entries,
    missingEntries: finalCoverage.missing,
    verifiedBytes: finalCoverage.bytes,
    totalFailedRequests: totalFailed,
    capacityReached,
    files: manifestFiles,
    missingSources: sources.filter(source => !manifestFiles.some(file => file.source === source)),
  };
  await writeFile(resolve(imageRoot, 'manifest.json'), JSON.stringify(manifest, null, 2));
  await writeFile(resolve(artifactRoot, 'card-artwork-pack-manifest.json'), JSON.stringify(manifest, null, 2));
  execFileSync('zip', ['-0', '-q', '-r', resolve(artifactRoot, 'card-artwork-pack.zip'), 'card-artwork'], { cwd: artifactRoot });
  const summary = {
    sourceCount: sources.length,
    verifiedEntries: finalCoverage.entries,
    missingEntries: finalCoverage.missing,
    verifiedBytes: finalCoverage.bytes,
    exportedFiles: manifestFiles.length,
    exportedBytes: manifestFiles.reduce((sum, file) => sum + file.bytes, 0),
    totalFailedRequests: totalFailed,
    capacityReached,
    archive: 'artifacts/card-artwork-pack.zip',
  };
  await writeFile(resolve(artifactRoot, 'summary.json'), JSON.stringify(summary, null, 2));
  process.stdout.write(JSON.stringify(summary) + '\n');
  if (finalCoverage.missing > 0 || manifestFiles.length !== finalCoverage.entries) process.exitCode = 1;
} finally {
  await browser.close();
}
