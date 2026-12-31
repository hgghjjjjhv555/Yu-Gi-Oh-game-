/**
 * Pinned OCGCore SelectSum semantics for 32-bit packed card values.
 * The low 16 bits are always a contribution (including zero); the high 16 bits
 * are an alternative only when non-zero. Exact-sum candidate order matters.
 */
export interface PackedSelectSumCard { amount: number }

function unpack(value: number): { low: number; high: number } | undefined {
  // libgroup.cpp rejects a raw sum_param of zero before emitting SELECT_SUM.
  if (!Number.isSafeInteger(value) || value <= 0 || value > 0xffffffff) return undefined;
  const packed = value >>> 0;
  // sum_param is stored as uint32_t, but playerop.cpp reads its high half as int32_t.
  // Preserve that signed interpretation: a high half with bit 15 set is not positive.
  return { low: packed & 0xffff, high: packed >> 16 };
}

export function selectSumAlternatives(value: number): number[] {
  const packed = unpack(value);
  if (!packed) return [];
  return packed.high > 0 ? [packed.low, packed.high] : [packed.low];
}

/** Port of playerop.cpp select_sum_check1 for one exact response order. */
export function canReachExactSelectSum(cards: readonly PackedSelectSumCard[], target: number): boolean {
  if (!Number.isSafeInteger(target) || target <= 0 || cards.length === 0) return false;
  const values = cards.map(card => unpack(card.amount));
  if (values.some(value => value === undefined)) return false;
  const packed = values as { low: number; high: number }[];
  const last = packed.length - 1;
  const memo = new Map<string, boolean>();
  const visit = (index: number, remaining: number): boolean => {
    if (remaining === 0 || index > last) return false;
    const key = index + ':' + remaining;
    const cached = memo.get(key);
    if (cached !== undefined) return cached;
    const value = packed[index]!;
    const valid = index === last
      ? remaining === value.low || remaining === value.high
      : (remaining > value.low && visit(index + 1, remaining - value.low))
        || (value.high > 0 && remaining > value.high && visit(index + 1, remaining - value.high));
    memo.set(key, valid);
    return valid;
  };
  return visit(0, target);
}

/** Port of playerop.cpp SelectSum's max==0 / SelectWithSumGreater feasibility bounds. */
export function canReachGreaterSelectSum(cards: readonly PackedSelectSumCard[], target: number): boolean {
  if (!Number.isSafeInteger(target) || target <= 0 || cards.length === 0) return false;
  let minimumTotal = 0;
  let maximumTotal = 0;
  let smallestMinimum = 0x7fffffff;
  for (const card of cards) {
    const value = unpack(card.amount);
    if (!value) return false;
    const minimum = value.high !== 0 && value.high < value.low ? value.high : value.low;
    const maximum = Math.max(value.low, value.high);
    minimumTotal += minimum;
    maximumTotal += maximum;
    if (minimum < smallestMinimum) smallestMinimum = minimum;
  }
  return maximumTotal >= target && minimumTotal - smallestMinimum < target;
}

/**
 * Find a response order accepted by Core. Mandatory cards keep their Core order; only the
 * player's optional cards can be permuted. Search is memoized and bounded to fail closed.
 */
export function orderExactSelectSumIndices(
  mandatory: readonly PackedSelectSumCard[],
  selectable: readonly PackedSelectSumCard[],
  indices: readonly number[],
  target: number,
): number[] | undefined {
  if (!Number.isSafeInteger(target) || target <= 0 || !Array.isArray(indices)) return undefined;
  const seen = new Set<number>();
  for (const index of indices) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= selectable.length || seen.has(index)) return undefined;
    seen.add(index);
  }
  const required = mandatory.map(card => unpack(card.amount));
  const optional = indices.map(index => unpack(selectable[index]!.amount));
  if (required.some(value => value === undefined) || optional.some(value => value === undefined)) return undefined;
  const fixed = required as { low: number; high: number }[];
  const choices = optional as { low: number; high: number }[];
  const memo = new Map<string, number[] | null>();
  let visited = 0;
  const visit = (fixedIndex: number, used: bigint, optionalLeft: number, remaining: number): number[] | undefined => {
    if (remaining <= 0 || ++visited > 100000) return undefined;
    const cardsLeft = fixed.length - fixedIndex + optionalLeft;
    if (cardsLeft <= 0) return undefined;
    const key = fixedIndex + ':' + used.toString() + ':' + remaining;
    if (memo.has(key)) return memo.get(key) ?? undefined;
    const last = cardsLeft === 1;
    const contributions = (value: { low: number; high: number }) =>
      value.high > 0 ? [value.low, value.high] : [value.low];

    if (fixedIndex < fixed.length) {
      for (const amount of contributions(fixed[fixedIndex]!)) {
        if (last) {
          if (remaining === amount) { memo.set(key, []); return []; }
        } else if (remaining > amount) {
          const tail = visit(fixedIndex + 1, used, optionalLeft, remaining - amount);
          if (tail) { memo.set(key, tail); return tail; }
        }
      }
    } else {
      for (let index = 0; index < choices.length; index++) {
        const bit = 1n << BigInt(index);
        if ((used & bit) !== 0n) continue;
        for (const amount of contributions(choices[index]!)) {
          if (last) {
            if (remaining === amount) {
              const order = [indices[index]!];
              memo.set(key, order);
              return order;
            }
          } else if (remaining > amount) {
            const tail = visit(fixedIndex, used | bit, optionalLeft - 1, remaining - amount);
            if (tail) {
              const order = [indices[index]!, ...tail];
              memo.set(key, order);
              return order;
            }
          }
        }
      }
    }
    memo.set(key, null);
    return undefined;
  };
  return visit(0, 0n, choices.length, target);
}

export function validSelectSumCombination(
  mandatory: readonly PackedSelectSumCard[],
  selectable: readonly PackedSelectSumCard[],
  indices: readonly number[],
  target: number,
  greater: boolean,
): boolean {
  if (!Array.isArray(indices)) return false;
  const seen = new Set<number>();
  for (const index of indices) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= selectable.length || seen.has(index)) return false;
    seen.add(index);
  }
  const cards = [...mandatory, ...indices.map(index => selectable[index]!)];
  return greater
    ? canReachGreaterSelectSum(cards, target)
    : orderExactSelectSumIndices(mandatory, selectable, indices, target) !== undefined;
}

export function orderedSelectSumResponseIndices(
  mandatory: readonly PackedSelectSumCard[],
  selectable: readonly PackedSelectSumCard[],
  indices: readonly number[],
  target: number,
  greater: boolean,
): number[] {
  if (greater) return [...indices];
  return orderExactSelectSumIndices(mandatory, selectable, indices, target) ?? [...indices];
}
