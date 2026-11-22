/**
 * Validate a response containing distinct one-bit flags that must all be
 * present in an engine-provided bit mask.
 *
 * Keep the arithmetic in BigInt: JavaScript's Number bitwise operators coerce
 * operands to signed 32-bit integers, while OCGCore race flags include values
 * at and above 0x80000000.
 */
export function validUniqueBitSelection(
  value: unknown,
  count: number,
  available: unknown,
  maxBit: number,
): boolean {
  if (!Array.isArray(value) || !Number.isSafeInteger(count) || count < 0 || value.length !== count) return false;
  if (!Number.isSafeInteger(maxBit) || maxBit < 1) return false;

  let availableMask: bigint;
  if (typeof available === 'bigint') {
    if (available < 0n) return false;
    availableMask = available;
  } else {
    if (typeof available !== 'number' || !Number.isSafeInteger(available) || available < 0) return false;
    availableMask = BigInt(available);
  }

  const seen = new Set<number>();
  for (const bit of value) {
    if (typeof bit !== 'number' || !Number.isSafeInteger(bit) || bit < 1 || bit > maxBit) return false;
    const flag = BigInt(bit);
    if ((flag & (flag - 1n)) !== 0n || (availableMask & flag) !== flag || seen.has(bit)) return false;
    seen.add(bit);
  }
  return true;
}
