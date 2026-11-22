/** Deterministic SHA-256 over sorted file contents and build context. */
export function contentFingerprint(files: readonly string[], context?: string): string;
