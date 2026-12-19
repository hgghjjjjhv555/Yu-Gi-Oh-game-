/**
 * Installs the complete same-origin package cache before exposing the offline-only menu.
 */
export async function prepareOfflineRuntime(): Promise<void> {
  if (import.meta.env.PROD !== true || import.meta.env.VITE_OFFLINE_ONLY !== 'true') return;
  if (!('serviceWorker' in navigator)) {
    throw new Error('This browser does not support the service worker required by the offline app. Open it from HTTPS or localhost in a supported browser.');
  }

  const startup = document.getElementById('startup-status');
  const showProgress = (event: MessageEvent) => {
    const data = event.data;
    if (data?.type !== 'OFFLINE_PRECACHE_PROGRESS' || !startup) return;
    const completed = Number(data.completed) || 0;
    const total = Number(data.total) || 0;
    const megabytes = Math.ceil((Number(data.bytes) || 0) / (1024 * 1024));
    startup.hidden = false;
    startup.textContent = total
      ? 'Preparing offline files: ' + completed.toLocaleString() + ' / ' + total.toLocaleString() + ' (' + megabytes + ' MB). Keep this page open until it finishes.'
      : 'Preparing the offline app. Keep this page open until it finishes.';
  };
  navigator.serviceWorker.addEventListener('message', showProgress);

  try {
    const base = new URL(import.meta.env.BASE_URL, window.location.origin);
    const script = new URL('offline-sw.js', base);
    const registration = await navigator.serviceWorker.register(script.href, {
      scope: base.pathname,
      updateViaCache: 'none',
    });
    await navigator.serviceWorker.ready;

    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => {
          navigator.serviceWorker.removeEventListener('controllerchange', changed);
          reject(new Error('The offline app cache was installed but the service worker did not take control of this page.'));
        }, 300000);
        const changed = () => {
          if (!navigator.serviceWorker.controller) return;
          window.clearTimeout(timer);
          navigator.serviceWorker.removeEventListener('controllerchange', changed);
          resolve();
        };
        navigator.serviceWorker.addEventListener('controllerchange', changed);
        changed();
      });
    }

    if (!navigator.serviceWorker.controller || !registration.active) {
      throw new Error('The offline app service worker is not active or does not control this page.');
    }

    const cacheStatus = await new Promise<{ cacheName: string; precacheCount: number; precacheBytes: number }>((resolve, reject) => {
      const channel = new MessageChannel();
      const timer = window.setTimeout(() => {
        channel.port1.close();
        reject(new Error('Could not confirm that the offline app cache is ready.'));
      }, 10000);
      channel.port1.onmessage = event => {
        window.clearTimeout(timer);
        channel.port1.close();
        resolve(event.data);
      };
      navigator.serviceWorker.controller!.postMessage({ type: 'GET_OFFLINE_CACHE_STATUS' }, [channel.port2]);
    });
    if (!cacheStatus.cacheName.startsWith('ygo-duel-offline-') || cacheStatus.precacheCount < 2) {
      throw new Error('The offline app cache manifest is incomplete.');
    }
    document.documentElement.dataset.offlineCache = 'ready';
    document.documentElement.dataset.offlineCacheFiles = String(cacheStatus.precacheCount);
  } finally {
    navigator.serviceWorker.removeEventListener('message', showProgress);
  }
}
