/** Small bounded least-recently-used cache with an approximate value-size budget. */
export class LruCache<K, V> {
  private readonly entries = new Map<K, { value: V; size: number }>();
  private usedSize = 0;

  constructor(
    private readonly maxEntries: number,
    private readonly maxSize: number,
    private readonly sizeOf: (value: V) => number,
  ) {
    if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) throw new RangeError('maxEntries must be a positive integer');
    if (!Number.isFinite(maxSize) || maxSize <= 0) throw new RangeError('maxSize must be positive');
  }

  get size() { return this.entries.size; }
  get estimatedSize() { return this.usedSize; }

  get(key: K): V | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.value;
  }

  has(key: K): boolean {
    const entry = this.entries.get(key);
    if (!entry) return false;
    this.entries.delete(key);
    this.entries.set(key, entry);
    return true;
  }

  set(key: K, value: V): this {
    const size = this.sizeOf(value);
    if (!Number.isFinite(size) || size < 0) throw new RangeError('Cache value size must be finite and non-negative');
    // Do not evict an existing useful value (or other entries) for one oversized replacement.
    if (size > this.maxSize) return this;
    this.delete(key);
    this.entries.set(key, { value, size });
    this.usedSize += size;
    while (this.entries.size > this.maxEntries || this.usedSize > this.maxSize) {
      const oldest = this.entries.keys().next();
      if (oldest.done) break;
      this.delete(oldest.value);
    }
    return this;
  }

  delete(key: K): boolean {
    const entry = this.entries.get(key);
    if (!entry) return false;
    this.entries.delete(key);
    this.usedSize = Math.max(0, this.usedSize - entry.size);
    return true;
  }

  clear() {
    this.entries.clear();
    this.usedSize = 0;
  }
}
