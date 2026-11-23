/** A small texture cache that never removes an image while a live Phaser image uses it. */
export type CardTexturePolicy = {
  lowMemory: boolean;
  parallelRequests: number;
  cacheBytes: number;
};

/** Choose conservative image-loading limits from browser-reported device capability. */
export function cardTexturePolicy(deviceMemory?: number, hardwareConcurrency?: number): CardTexturePolicy {
  const cores = hardwareConcurrency ?? 4;
  const lowMemory = deviceMemory === undefined ? cores <= 4 : deviceMemory <= 2;
  const mediumMemory = !lowMemory && (deviceMemory === undefined || deviceMemory <= 4);
  return {
    lowMemory,
    parallelRequests: lowMemory ? 2 : mediumMemory ? 3 : 6,
    // The estimate includes both the decoded RGBA canvas and a possible GPU texture copy.
    cacheBytes: (lowMemory ? 12 : mediumMemory ? 32 : 64) * 1024 * 1024,
  };
}

/**
 * Byte-bounded LRU for card textures.
 * Retained keys are pinned while at least one visible Phaser image refers to them.
 * If pinned images exceed the budget they stay alive; unpinned textures are evicted first.
 */
export class PinnedLruTextureCache {
  private readonly entries = new Map<string, { bytes: number; used: number }>();
  private readonly pins = new Map<string, number>();
  private clock = 0;
  private size = 0;

  constructor(
    readonly maxBytes: number,
    private readonly removeTexture: (key: string) => void,
  ) {
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) throw new RangeError('maxBytes must be a positive integer');
  }

  get estimatedBytes() { return this.size; }
  get entryCount() { return this.entries.size; }

  retain(key: string) {
    this.pins.set(key, (this.pins.get(key) ?? 0) + 1);
    this.touchEntry(key);
  }

  release(key: string) {
    const count = this.pins.get(key) ?? 0;
    if (count <= 1) this.pins.delete(key);
    else this.pins.set(key, count - 1);
    this.evict();
  }

  /** Register or refresh a texture after it exists in Phaser's TextureManager. */
  touch(key: string, bytes: number) {
    if (!Number.isFinite(bytes) || bytes < 0) throw new RangeError('Texture size must be finite and non-negative');
    const old = this.entries.get(key);
    if (old) this.size -= old.bytes;
    this.entries.delete(key);
    this.entries.set(key, { bytes, used: ++this.clock });
    this.size += bytes;
    this.evict();
  }

  /** Call only when the texture was removed outside this cache. */
  forget(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    this.entries.delete(key);
    this.size = Math.max(0, this.size - entry.bytes);
  }

  private touchEntry(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    this.entries.delete(key);
    this.entries.set(key, { ...entry, used: ++this.clock });
  }

  private evict() {
    while (this.size > this.maxBytes) {
      let oldestKey: string | undefined;
      let oldestUsed = Infinity;
      for (const [key, entry] of this.entries) {
        if ((this.pins.get(key) ?? 0) > 0) continue;
        if (entry.used < oldestUsed) {
          oldestKey = key;
          oldestUsed = entry.used;
        }
      }
      if (oldestKey === undefined) return;
      const entry = this.entries.get(oldestKey)!;
      this.removeTexture(oldestKey);
      this.entries.delete(oldestKey);
      this.size = Math.max(0, this.size - entry.bytes);
    }
  }
}
