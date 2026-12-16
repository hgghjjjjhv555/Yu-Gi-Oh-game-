/**
 * Register the versioned same-origin offline cache.
 * Registration is deliberately fire-and-forget: a storage quota or browser policy must not block local play.
 */
export function registerOfflineSupport() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const base = import.meta.env.BASE_URL;
  void navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(error => {
    console.warn('Offline support could not be installed; the game can still run online.', error);
  });
}
