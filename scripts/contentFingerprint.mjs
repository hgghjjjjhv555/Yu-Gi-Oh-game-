import { createHash } from 'node:crypto';
import { closeSync, openSync, readSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';

/** A deterministic, content-based build fingerprint. File mtimes are deliberately ignored. */
export function contentFingerprint(files, context = '') {
  const hash = createHash('sha256');
  hash.update(`context\0${context}\0`);
  const unique = [...new Set(files.map(file => resolve(file)))].sort();
  for (const file of unique) {
    hash.update(relative(process.cwd(), file).replaceAll('\\', '/'));
    hash.update('\0');
    hash.update(String(statSync(file).size));
    hash.update('\0');
    // Stream large generated/database files through a fixed buffer instead of allocating a second
    // full-size copy merely to calculate the cache key.
    const descriptor = openSync(file, 'r');
    const buffer = Buffer.allocUnsafe(64 * 1024);
    try {
      for (;;) {
        const bytesRead = readSync(descriptor, buffer, 0, buffer.length, null);
        if (bytesRead === 0) break;
        hash.update(buffer.subarray(0, bytesRead));
      }
    } finally {
      closeSync(descriptor);
    }
    hash.update('\0');
  }
  return hash.digest('hex');
}
