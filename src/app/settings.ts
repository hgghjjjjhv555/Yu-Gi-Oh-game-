// Saved preferences (chain prompts, speed, effects) and the volume control, shared by the title screen and the duel menu.
import { t } from '../i18n';
import { sfx } from '../ui/sfx';
import { animeCards, setAnimeCards, CARD_BASE, CROPPED_BASE } from '../ui/animeCard';
import { cardArtworkCacheUsage, cardArtworkPackBudget, cardArtworkPackUsage, clearCardArtworkCache, downloadNextCardArtworkBatch } from '../ui/cardArtworkCache';
import { coarsePointer, esc, html } from './dom';

const read = (key: string) => { try { return localStorage.getItem(`arcana-duel.${key}`); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(`arcana-duel.${key}`, value); } catch { /* storage unavailable */ } };

export const prefs = {
  get chainAlways() { return read('chain') === 'always'; },
  set chainAlways(on: boolean) { write('chain', on ? 'always' : 'auto'); },
  get fast() { return read('fast') === '1'; },
  set fast(on: boolean) { write('fast', on ? '1' : '0'); },
  /** Fewer, shorter effects: the default on touch screens. */
  get reduced() { const saved = read('reduced-effects'); return saved === null ? coarsePointer() : saved === '1'; },
  set reduced(on: boolean) { write('reduced-effects', on ? '1' : '0'); },
};

/** Volume slider and mute toggle. */
export function volumeControls() {
  const root = html(`<div class="flex flex-col gap-2">
    <div class="flex items-center justify-between text-sm"><span>${esc(t('Game volume'))}</span><b class="text-brass-txt" data-pct></b></div>
    <div class="flex items-center gap-3"><input type="range" min="0" max="100" class="volume min-w-0 flex-1" aria-label="${esc(t('Game volume'))}">
    <button class="mp-btn small w-24" data-mute></button></div></div>`);
  const input = root.querySelector('input')!, mute = root.querySelector<HTMLButtonElement>('[data-mute]')!;
  const refresh = () => {
    const value = Math.round(sfx.volume * 100);
    input.value = String(value);
    input.style.setProperty('--v', `${value}%`);
    root.querySelector('[data-pct]')!.textContent = `${value}%`;
    mute.textContent = sfx.muted ? t('Unmute') : t('Mute');
    mute.classList.toggle('on', sfx.muted);
  };
  input.oninput = () => { sfx.setVolume(Number(input.value) / 100); if (sfx.muted && sfx.volume > 0) sfx.setMuted(false); refresh(); };
  mute.onclick = () => { sfx.setMuted(!sfx.muted); refresh(); };
  refresh();
  return root;
}

/** On/off rows for the saved preferences. */
export function settingsRows() {
  const rows: [string, string, () => boolean, (on: boolean) => void][] = [
    [t('Chain prompts: Smart'), t('Chain prompts: Always'), () => prefs.chainAlways, (on) => { prefs.chainAlways = on; }],
    [t('Speed: Normal'), t('Speed: Fast'), () => prefs.fast, (on) => { prefs.fast = on; }],
    [t('Effects: Full'), t('Effects: Reduced'), () => prefs.reduced, (on) => { prefs.reduced = on; }],
    [t('Cards: Official'), t('Cards: Anime'), animeCards, setAnimeCards],
  ];
  const root = html('<div class="grid gap-2"></div>');
  for (const [off, on, get, set] of rows) {
    const button = html<HTMLButtonElement>('<button class="mp-btn w-full"></button>');
    const refresh = () => { button.textContent = get() ? on : off; };
    button.onclick = () => { set(!get()); refresh(); };
    refresh();
    root.append(button);
  }
  const artwork = html(`<section class="mp-panel grid gap-2 p-3">
    <p class="text-xs text-dim" data-artwork-usage></p>
    <p class="text-xs text-dim" data-pack-usage></p>
    <div class="flex flex-wrap gap-2">
      <button class="mp-btn small flex-1" data-download-artwork>${esc(t('Download all card images'))}</button>
      <button class="mp-btn small" data-stop-artwork hidden>${esc(t('Stop image download'))}</button>
    </div>
    <progress class="h-1.5 w-full" data-artwork-progress max="100" value="0" hidden></progress>
    <p class="text-xs text-dim" data-artwork-status role="status"></p>
    <button class="mp-btn small w-full" data-clear-artwork>${esc(t('Clear saved card images'))}</button>
  </section>`);
  const usage = artwork.querySelector<HTMLElement>('[data-artwork-usage]')!;
  const packUsageText = artwork.querySelector<HTMLElement>('[data-pack-usage]')!;
  const status = artwork.querySelector<HTMLElement>('[data-artwork-status]')!;
  const progress = artwork.querySelector<HTMLProgressElement>('[data-artwork-progress]')!;
  const download = artwork.querySelector<HTMLButtonElement>('[data-download-artwork]')!;
  const stop = artwork.querySelector<HTMLButtonElement>('[data-stop-artwork]')!;
  const clear = artwork.querySelector<HTMLButtonElement>('[data-clear-artwork]')!;
  let sourcesPromise: Promise<string[]> | undefined;
  const getSources = () => sourcesPromise ??= Promise.all([
    import('../ocgcore/catalog'),
    import('../data/cardImages'),
  ]).then(([catalog, images]) => [...new Set(catalog.CARDS
    .map(card => images.cardImagePasscode(card.id))
    .filter((passcode): passcode is string => !!passcode)
    .flatMap(passcode => [`${CARD_BASE}${passcode}.jpg`, `${CROPPED_BASE}${passcode}.jpg`]))]);
  let downloadController: AbortController | undefined;
  let downloadTask: Promise<{ capacityReached: boolean; stopped: boolean; failed: number }> | undefined;
  const refreshUsage = async () => {
    const [saved, pack, sources] = await Promise.all([cardArtworkCacheUsage(), cardArtworkPackUsage(), getSources()]);
    const size = `${(saved.bytes / 1048576).toFixed(1)} MiB`;
    const packSize = `${(pack.bytes / 1048576).toFixed(1)} MiB`;
    usage.textContent = t('Card images saved: {count} ({size})', { count: saved.entries, size });
    packUsageText.textContent = t('Offline card pack: {count}/{total} ({size})', { count: pack.entries, total: sources.length, size: packSize });
    progress.value = sources.length ? Math.round(pack.entries / sources.length * 100) : 0;
    download.disabled = !!downloadController || pack.entries >= sources.length;
    return pack;
  };
  download.onclick = async () => {
    if (downloadController) return;
    if (!navigator.onLine) {
      status.textContent = t('Connect to the internet to download missing images.');
      return;
    }
    const sources = await getSources();
    const budget = await cardArtworkPackBudget();
    if (budget.maxBytes < 8 * 1024 * 1024) {
      status.textContent = t('More storage is needed for the image pack.');
      return;
    }
    try { await navigator.storage?.persist?.(); } catch { /* Browser persistence is best-effort. */ }
    downloadController = new AbortController();
    download.disabled = true;
    stop.hidden = false;
    progress.hidden = false;
    status.textContent = t('Downloading card images…');
    try {
      let packCount = (await cardArtworkPackUsage()).entries;
      let totalFailed = 0;
      downloadTask = (async () => {
        let capacityReached = false;
        let stopped = false;
        while (!downloadController?.signal.aborted && packCount < sources.length) {
          const batch = await downloadNextCardArtworkBatch(sources, {
            batchSize: 20,
            intervalMs: 1000,
            maxBytes: budget.maxBytes,
            maxEntries: sources.length,
            signal: downloadController.signal,
            onProgress: state => {
              progress.value = sources.length ? Math.round((packCount + state.saved) / sources.length * 100) : 0;
              status.textContent = t('Card image batch: {saved} saved, {failed} failed.', {
                saved: state.saved,
                failed: state.failed,
              });
            },
          });
          totalFailed += batch.failed;
          packCount = Math.min(sources.length, packCount + batch.saved);
          if (batch.capacityReached) { capacityReached = true; break; }
          if (batch.stopped || downloadController?.signal.aborted) { stopped = true; break; }
          if (batch.saved === 0 && batch.cached === 0) { stopped = true; break; }
        }
        return { capacityReached, stopped: stopped || !!downloadController?.signal.aborted, failed: totalFailed };
      })();
      const result = await downloadTask;
      if (result.capacityReached) status.textContent = t('More storage is needed for the image pack.');
      else if (result.stopped && downloadController.signal.aborted) status.textContent = t('Card image download is paused; press Download all card images to resume.');
      else if (result.failed > 0 && packCount < sources.length) status.textContent = t('Card image download is paused; press Download all card images to resume.');
    } catch {
      status.textContent = t('Card image download is paused; press Download all card images to resume.');
    } finally {
      downloadController = undefined;
      downloadTask = undefined;
      stop.hidden = true;
      const pack = await refreshUsage();
      if (pack.entries >= sources.length) status.textContent = t('Card image download complete.');
      download.disabled = pack.entries >= sources.length;
    }
  };
  stop.onclick = () => downloadController?.abort();
  clear.onclick = async () => {
    clear.disabled = true;
    if (downloadController) {
      downloadController.abort();
      try { await downloadTask; } catch { /* Finish aborting before clearing the persistent image caches. */ }
    }
    const removed = await clearCardArtworkCache();
    status.textContent = removed ? t('Saved card images cleared.') : t('Saved card images could not be cleared.');
    clear.disabled = false;
    await refreshUsage();
  };
  root.append(artwork);
  void refreshUsage();
  return root;
}
