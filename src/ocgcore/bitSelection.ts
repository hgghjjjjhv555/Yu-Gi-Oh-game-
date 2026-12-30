/** Validate distinct one-bit flags against an engine-provided mask using BigInt-safe arithmetic. */
export function validUniqueBitSelection(value: unknown, count: number, available: unknown, maxBit: number | bigint,
  allowBigInt = false, allowNumber = true): boolean {
  if (!Array.isArray(value) || !Number.isSafeInteger(count) || count < 0 || value.length !== count) return false;
  let maximum: bigint;
  if (typeof maxBit === 'bigint') { if (maxBit < 1n) return false; maximum = maxBit; }
  else { if (!Number.isSafeInteger(maxBit) || maxBit < 1) return false; maximum = BigInt(maxBit); }
  let availableMask: bigint;
  if (typeof available === 'bigint') { if (available < 0n) return false; availableMask = available; }
  else { if (typeof available !== 'number' || !Number.isSafeInteger(available) || available < 0) return false; availableMask = BigInt(available); }
  const seen = new Set<bigint>();
  for (const bit of value) {
    let flag: bigint;
    if (typeof bit === 'bigint') { if (!allowBigInt || bit < 1n || bit > maximum) return false; flag = bit; }
    else { if (!allowNumber || typeof bit !== 'number' || !Number.isSafeInteger(bit) || bit < 1) return false; flag = BigInt(bit); if (flag > maximum) return false; }
    if ((flag & (flag - 1n)) !== 0n || (availableMask & flag) !== flag || seen.has(flag)) return false;
    seen.add(flag);
  }
  return true;
}
