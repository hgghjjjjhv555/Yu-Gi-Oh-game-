/** A single bounded browser image request used by the Phaser card-art loader. */
export interface CardImageElement {
  crossOrigin: string | null;
  onload: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  src: string;
  removeAttribute(name: string): void;
}

export type CardImageLoadStatus = 'loaded' | 'error' | 'timeout';

/**
 * Resolve every terminal path exactly once. The caller owns decoding/texture creation;
 * this helper only owns the remote image element and its timeout.
 */
export function waitForCardImage(
  image: CardImageElement,
  source: string,
  timeoutMs: number,
): Promise<CardImageLoadStatus> {
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1) {
    throw new RangeError('timeoutMs must be a positive integer');
  }
  return new Promise(resolve => {
    let settled = false;
    const finish = (status: CardImageLoadStatus) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      image.onload = null;
      image.onerror = null;
      resolve(status);
    };
    const timeout = setTimeout(() => {
      finish('timeout');
      image.removeAttribute('src');
    }, timeoutMs);

    image.crossOrigin = 'anonymous';
    image.onload = (_event: Event) => finish('loaded');
    image.onerror = (_event: Event) => finish('error');
    try {
      image.src = source;
    } catch {
      finish('error');
    }
  });
}

/** Prevent a late load from mutating a destroyed image or a sprite reassigned to another card. */
export function isCurrentCardImage(
  image: { active: boolean; getData(key: string): unknown },
  cardId: string,
): boolean {
  return image.active && image.getData('cardId') === cardId;
}

/** Hide a preview only after releasing the face-texture pin it previously owned. */
export function clearCardImagePreview(
  image: { setData(key: string, value: unknown): unknown; setTexture(key: string): unknown },
  release: () => void,
  backTexture: string,
): void {
  release();
  image.setData('cardId', null);
  image.setTexture(backTexture);
}
