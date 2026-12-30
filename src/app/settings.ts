// Saved preferences (chain prompts, speed, effects) and the volume control, shared by the title screen and the duel menu.
import { t } from '../i18n';
import { sfx } from '../ui/sfx';
import { coarsePointer, esc, html } from './dom';
import { getOfflineArtworkInventory, getOfflineArtworkStatus, provisionOfflineArtwork } from './offlineCardArtwork';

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
  ];
  const root = html('<div class="grid gap-2"></div>');
  for (const [off, on, get, set] of rows) {
    const button = html<HTMLButtonElement>('<button class="mp-btn w-full"></button>');
    const refresh = () => { button.textContent = get() ? on : off; };
    button.onclick = () => { set(!get()); refresh(); };
    refresh();
    root.append(button);
  }
  return root;
}

/** One-time, player-controlled download of card faces to the persistent offline service-worker cache. */
export function offlineArtworkControls() {
  const inventory = getOfflineArtworkInventory();
  const expectedFull = inventory.filter(item => item.type === 'full').length;
  const expectedCropped = inventory.filter(item => item.type === 'cropped').length;
  const total = inventory.length;
  const root = html<HTMLDivElement>(`<section class="grid gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
    <div class="grid gap-1">
      <b class="text-sm text-brass-txt">${esc(t('Offline card images'))}</b>
      <p class="text-xs leading-relaxed text-dim">${esc(t('Download {count} card and field images (about 462 MB) once to this device. Use Wi-Fi and keep this screen open. Afterward, Solo can show the images without Internet.', { count: total.toLocaleString() }))}</p>
    </div>
    <progress class="h-2 w-full overflow-hidden rounded-full" data-progress max="${total}" value="0"></progress>
    <p class="text-xs text-dim" data-status aria-live="polite">${esc(t('Checking saved images…'))}</p>
    <button class="mp-btn primary w-full" data-download>${esc(t('Download images to this device'))}</button>
  </section>`);
  const progress = root.querySelector<HTMLProgressElement>('[data-progress]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const button = root.querySelector<HTMLButtonElement>('[data-download]')!;
  let busy = false;

  const refresh = async () => {
    try {
      const saved = await getOfflineArtworkStatus();
      const done = saved.full + saved.cropped;
      progress.value = Math.min(total, done);
      status.textContent = t('Saved: {full}/{fullTotal} card faces · {cropped}/{croppedTotal} field images.', {
        full: saved.full, fullTotal: expectedFull, cropped: saved.cropped, croppedTotal: expectedCropped,
      });
      button.textContent = done >= total
        ? t('Check offline image storage')
        : t('Download or resume image download');
      if (done >= total) status.textContent = t('All card images are saved on this device. You can now play Solo offline.');
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error);
    }
  };

  button.onclick = async () => {
    if (busy) return;
    if (!navigator.onLine) {
      status.textContent = t('Connect to the Internet once to download the card images.');
      return;
    }
    const confirmed = window.confirm(t('Download up to {count} images (about 462 MB) to this device? Use Wi-Fi. Images are downloaded once and saved locally.', { count: total.toLocaleString() }));
    if (!confirmed) return;

    busy = true;
    button.disabled = true;
    button.textContent = t('Downloading… keep this screen open');
    status.textContent = t('Preparing local image storage…');
    try {
      await navigator.storage?.persist?.();
      const estimate = await navigator.storage?.estimate?.();
      const remaining = (estimate?.quota ?? 0) - (estimate?.usage ?? 0);
      if (estimate?.quota && remaining > 0 && remaining < 500 * 1024 * 1024) {
        const enough = window.confirm(t('This browser reports less than 500 MB of free site storage. Continue anyway? Some images may not fit.'));
        if (!enough) return;
      }
      const result = await provisionOfflineArtwork(update => {
        progress.value = Math.min(total, update.completed);
        status.textContent = t('Downloading and saving: {done}/{total}. Saved {saved}; errors {failed}.', {
          done: update.completed, total: update.total, saved: update.saved, failed: update.failed,
        });
      });
      const done = result.status.full + result.status.cropped;
      progress.value = Math.min(total, done);
      if (result.failed.length === 0 && result.status.full >= expectedFull && result.status.cropped >= expectedCropped) {
        status.textContent = t('All card images are saved on this device. You can now play Solo offline.');
        button.textContent = t('Check offline image storage');
      } else {
        status.textContent = t('Saved {done} of {total}. {failed} images need retry. Keep Internet on and press resume.', {
          done, total, failed: result.failed.length,
        });
        button.textContent = t('Resume missing images');
      }
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error);
      button.textContent = t('Retry image download');
    } finally {
      busy = false;
      button.disabled = false;
      await refresh();
    }
  };

  void refresh();
  return root;
}
