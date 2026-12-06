const MAX_U64 = (1n << 64n) - 1n;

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
  allowBigInt = false,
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

  const seen = new Set<bigint>();
  for (const bit of value) {
    let flag: bigint;
    if (typeof bit === 'bigint') {
      if (!allowBigInt || bit < 1n || bit > maximum) return false;
      flag = bit;
    } else {
      if (typeof bit !== 'number' || !Number.isSafeInteger(bit) || bit < 1 || bit > maxBit) return false;
      flag = BigInt(bit);
    }
    if ((flag & (flag - 1n)) !== 0n || (availableMask & flag) !== flag || seen.has(flag)) return false;
    seen.add(flag);
  }
  return true;
}
