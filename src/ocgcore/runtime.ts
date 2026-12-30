import createCore from 'ocgcore-wasm';
import wasmUrl from 'ocgcore-wasm/lib/ocgcore.sync.wasm?url';
import type { Bundle } from './data';
import { parseBundle } from './bundle';
import { isStaleBuild, reloadForUpdate } from '../staleBuild';
import { fetchAndReadWithTimeout, fetchWithTimeout } from '../fetchWithTimeout';
import { t } from '../i18n';

/** This browser is too old for the duel engine; not a bug to report. */
export class OldBrowserError extends Error {
  constructor() { super(t('This browser is too old to run duels. Update it, or play in a recent Chrome, Firefox, Edge or Safari.')); }
}

/** The engine or its data could not be downloaded (offline, or a dropped connection): not a bug to report. */
export class DownloadError extends Error {
  constructor() {
    super(import.meta.env.VITE_OFFLINE_ONLY === 'true'
      ? t('The local duel engine package is incomplete. Restore the local OCGCore WASM and card-data files, then rebuild the offline app.')
      : t("Couldn't download the duel engine. Check your internet connection and try again."));
    this.name = 'DownloadError';
  }
}

const WASM_FAILED = /fetching of the wasm failed|Failed to fetch|NetworkError|Load failed|network error/i;
const createEngine = () => createCore({ sync: true, locateFile: () => wasmUrl });
// Android's AAPT packaging turns duel.json.gz into a plain duel.json asset.
// The Android build flag selects the APK's real path; parseBundle accepts both plain JSON and gzip.
const duelBundleFile = import.meta.env.VITE_ANDROID_APK === 'true' ? 'duel.json' : 'duel.json.gz';
/** The engine, downloaded once more after a short pause when the first try fails on the network. */
async function loadCore(): Promise<Awaited<ReturnType<typeof createEngine>>> {
  try { return await createEngine(); } catch (error) {
    if (!WASM_FAILED.test(String(error))) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    try { return await createEngine(); } catch (again) {
      if (!WASM_FAILED.test(String(again))) throw again;
      // the file is missing when the page is from an older deploy; anything else is the network
      const status = await fetchWithTimeout(wasmUrl, { method: 'HEAD', cache: 'no-store' }, 5000).then((r) => r.status, () => 0);
      throw status === 404 ? new Error('Unable to preload the duel engine from an older deploy') : new DownloadError();
    }
  }
}
let runtime: Promise<[Awaited<ReturnType<typeof loadCore>>, Bundle]> | undefined;
let ready = false;
/** Download progress of the card data, 0 to 1 (the engine itself is small next to it). */
let loaded = 0;
const listeners = new Set<(fraction: number) => void>();
const report = (fraction: number) => { loaded = fraction; listeners.forEach((listener) => listener(fraction)); };

/** Is the duel engine loaded? */
export const runtimeReady = () => ready;
/** Hear download progress (0 to 1) until the engine is ready; returns a function that stops listening. */
export function onRuntimeProgress(listener: (fraction: number) => void) {
  listeners.add(listener);
  listener(ready ? 1 : loaded);
  return () => listeners.delete(listener);
}

/** Read a response body, reporting progress against Content-Length when the server sends it. */
async function download(response: Response) {
  const total = Number(response.headers.get('content-length')) || 0;
  if (!response.body || !total) return response.arrayBuffer();
  const reader = response.body.getReader();
  // Allocate the expected body once instead of retaining every network chunk and then copying them all.
  // Grow only if a server sends an inaccurate Content-Length; trim only if it sends fewer bytes than promised.
  let bytes = new Uint8Array(total);
  let received = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      const required = received + value.byteLength;
      if (required > bytes.byteLength) {
        const capacity = Math.max(required, Math.max(1024, bytes.byteLength * 2));
        const expanded = new Uint8Array(capacity);
        expanded.set(bytes.subarray(0, received));
        bytes = expanded;
      }
      bytes.set(value, received);
      received = required;
      report(Math.min(0.95, received / total));
    }
  } finally {
    reader.releaseLock();
  }
  return received === bytes.byteLength ? bytes.buffer : bytes.slice(0, received).buffer;
}

/**
 * Load the OCGCore engine and the card data it needs (scripts/trim-ocgcore.ts keeps only this game's cards).
 * Safe to call early and often: the title screen starts it in the background so duels open without waiting.
 */
export function loadRuntime() {
  runtime ??= Promise.all([loadCore(), fetchAndReadWithTimeout(
    `${import.meta.env.BASE_URL}ocgcore/${duelBundleFile}`, {}, 90000,
    async response => {
      if (!response.ok) { await response.body?.cancel(); return null; }
      return download(response);
    },
  ).catch(() => { throw new DownloadError(); }).then(({ response, value }) => {
    if (!response.ok) throw new Error(`Could not load OCGCore card data (HTTP ${response.status}).`);
    if (!value) throw new DownloadError();
    return parseBundle(value);
  })]).then((result) => { ready = true; report(1); return result; })
    .catch(error => {
      runtime = undefined;
      report(0);
      // the page is from an older deploy: reload to get the current engine files
      if (isStaleBuild(error) && reloadForUpdate()) return new Promise<never>(() => {});
      // the engine needs WebAssembly exceptions (Chrome 95, Safari 15.2)
      if (/CompileError/.test(String(error))) throw new OldBrowserError();
      throw error;
    });
  return runtime;
}
