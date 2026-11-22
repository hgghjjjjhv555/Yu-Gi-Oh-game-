import type Phaser from 'phaser';

/** Thrown when a scene-scoped wait is interrupted because its scene is leaving. */
export class SceneWaitCancelledError extends Error {
  constructor() {
    super('The scene closed before the wait completed.');
    this.name = 'SceneWaitCancelledError';
  }
}

/** A scene-scoped delay that settles on time, scene shutdown/destroy, or explicit cancellation. */
export function sceneWait(
  scene: Pick<Phaser.Scene, 'time' | 'events'>,
  ms: number,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer: Phaser.Time.TimerEvent | undefined;
    const cleanup = () => {
      timer?.remove(false);
      scene.events.off('shutdown', cancel);
      scene.events.off('destroy', cancel);
      signal?.removeEventListener('abort', cancel);
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const cancel = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new SceneWaitCancelledError());
    };

    if (signal?.aborted) {
      cancel();
      return;
    }
    scene.events.on('shutdown', cancel);
    scene.events.on('destroy', cancel);
    signal?.addEventListener('abort', cancel, { once: true });
    timer = scene.time.delayedCall(Math.max(0, ms), finish);
  });
}
