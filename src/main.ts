import './polyfills';
import './app/app.css';
import { go } from './app/dom';
import { mountBackdrop } from './app/backdrop';
import { loadCardTexts } from './i18n/cards';
import { reloadForUpdate } from './staleBuild';
import { initMonitoring } from './monitoring';
import { restoreReturnHash } from './app/returnHash';
import { prepareOfflineRuntime } from './app/offlineRuntime';

// The card-style selector was retired: clean its persisted preference from older installations.
try { localStorage.removeItem('arcana-duel.card-style'); } catch { /* storage unavailable */ }
document.documentElement.classList.remove('anime-cards');

initMonitoring();
mountBackdrop();
if (import.meta.env.VITE_OFFLINE_ONLY !== 'true') {
  void import('./app/music').then(({ mountMusic }) => mountMusic()).catch((error) => {
    console.warn('Optional background music module could not be loaded.', error);
  });
}

// Vite reports a code file from an older deploy that is gone: reload once to pick up the current one.
window.addEventListener('vite:preloadError', (event) => { if (reloadForUpdate()) event.preventDefault(); });

// Local-only production builds install and verify their complete same-origin asset cache before exposing the menu.
async function boot() {
  let stage = 'preparing offline resources';
  try {
    await prepareOfflineRuntime();
    stage = 'restoring navigation';
    restoreReturnHash();
    stage = 'loading card language';
    await Promise.race([loadCardTexts(), new Promise((resolve) => setTimeout(resolve, 6000))]);
    stage = 'opening the main screen';
    await (location.hash.startsWith('#duel=') || location.hash === '#lobby'
      ? go('Multiplayer')
      : location.hash.startsWith('#deck=')
        ? go('DeckEditor', { importCode: location.hash })
        : go('Title'));
    document.dispatchEvent(new Event('duel-origins:ready'));
  } catch (error) {
    console.error('YGO Duel Origins startup failed during ' + stage, error);
    document.dispatchEvent(new CustomEvent('duel-origins:boot-error', {
      detail: { stage, message: error instanceof Error ? error.message : String(error) },
    }));
  }
}
void boot();
