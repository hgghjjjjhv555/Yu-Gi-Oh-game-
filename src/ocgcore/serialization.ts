/** Deterministic JSON encoding for local OCGCore prompt diagnostics and BigInt values. */
export function encode(value: unknown): string {
  return JSON.stringify(value, (_, item) => typeof item === 'bigint' ? { $bigint: String(item) } : item);
}

/** Stable synchronous 64-bit prompt fingerprint used by fuzz and lifecycle diagnostics. */
export function fingerprint(value: unknown): string {
  const text = encode(value);
  let a = 2166136261, b = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 2246822519);
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

/** Decode only canonical BigInt wrappers; reject oversized or malformed fuzz/diagnostic packets. */
export function decode(value: string): unknown {
  if (value.length > 32768) throw new Error('Message too large.');
  return JSON.parse(value, (_, item) => item && typeof item === 'object' && Object.keys(item).length === 1
    && typeof item.$bigint === 'string' && /^-?\\d{1,24}$/.test(item.$bigint) ? BigInt(item.$bigint) : item);
}
