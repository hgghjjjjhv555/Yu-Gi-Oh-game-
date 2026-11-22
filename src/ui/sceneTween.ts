import type Phaser from 'phaser';

/**
 * Await a scene-owned tween without retaining a fallback timer after it completes.
 * Scene shutdown, destruction, an optional abort signal, and a timeout all cancel the tween
 * and settle the promise; a tween stopped elsewhere also settles through its onStop callback.
 */
export function sceneTween(
  scene: Pick<Phaser.Scene, 'events' | 'time'>,
  createTween: (finish: () => void) => Phaser.Tweens.Tween,
  fallbackMs: number,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer: Phaser.Time.TimerEvent | undefined;
    let tween: Phaser.Tweens.Tween | undefined;

    const cleanup = () => {
      timer?.remove(false);
      scene.events.off('shutdown', cancel);
      scene.events.off('destroy', cancel);
      signal?.removeEventListener('abort', cancel);
    };
    const finish = (stopTween = false) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (stopTween) {
        tween?.stop();
        tween?.remove();
      }
      resolve();
    };
    const cancel = () => finish(true);

    if (signal?.aborted) {
      finish(true);
      return;
    }

    scene.events.once('shutdown', cancel);
    scene.events.once('destroy', cancel);
    signal?.addEventListener('abort', cancel, { once: true });

    try {
      tween = createTween(() => finish());
      // A custom tween factory can synchronously settle (or shut down its scene).
      if (settled) {
        tween.stop();
        tween.remove();
        return;
      }
      timer = scene.time.delayedCall(Math.max(0, fallbackMs), () => finish(true));
    } catch (error) {
      if (settled) return;
      settled = true;
      cleanup();
      tween?.stop();
      tween?.remove();
      reject(error);
    }
  });
}
