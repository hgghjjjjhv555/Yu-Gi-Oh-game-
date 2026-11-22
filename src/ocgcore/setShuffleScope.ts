/**
 * SHUFFLE_SET_CARD identifies the field slots that participated in the shuffle.
 * We use only controller/location/sequence to scope reconciliation; never use
 * the payload to infer which hidden physical card occupies a destination slot.
 */
export interface SetShufflePosition {
  controller: number;
  location: number;
  sequence: number;
}

export interface SetShufflePair {
  from: SetShufflePosition;
  to: SetShufflePosition;
}

export interface SetShuffleScope {
  /** Invalid or incomplete payload: conservatively reconcile the whole location. */
  all: boolean;
  /** Affected sequence indexes for controller 0 and 1, respectively. */
  sequences: [number[], number[]];
}

/** Build a safe scope from the decoded OCGCore SHUFFLE_SET_CARD payload. */
export function createSetShuffleScope(
  location: number,
  pairs: readonly SetShufflePair[] | null | undefined,
  mzone: number,
  szone: number,
): SetShuffleScope {
  const empty: [number[], number[]] = [[], []];
  if ((location !== mzone && location !== szone) || !Array.isArray(pairs) || pairs.length === 0) {
    return { all: true, sequences: empty };
  }

  const slotCount = location === mzone ? 5 : 6;
  const affected: [Set<number>, Set<number>] = [new Set(), new Set()];
  for (const pair of pairs) {
    if (!pair || !pair.from || !pair.to) return { all: true, sequences: empty };
    for (const position of [pair.from, pair.to]) {
      if (!Number.isInteger(position.controller) || (position.controller !== 0 && position.controller !== 1)
        || !Number.isInteger(position.location) || !Number.isInteger(position.sequence)) {
        return { all: true, sequences: empty };
      }
      if (position.location !== location) continue;
      if (position.sequence < 0 || position.sequence >= slotCount) {
        return { all: true, sequences: empty };
      }
      affected[position.controller].add(position.sequence);
    }
  }

  // A payload that names no slot in this location cannot safely narrow the repair.
  if (affected[0].size === 0 && affected[1].size === 0) return { all: true, sequences: empty };
  return { all: false, sequences: [Array.from(affected[0]).sort((a, b) => a - b), Array.from(affected[1]).sort((a, b) => a - b)] };
}

/** Merge multiple shuffle messages that arrive before the same authoritative sync. */
export function mergeSetShuffleScopes(first: SetShuffleScope, second: SetShuffleScope): SetShuffleScope {
  if (first.all || second.all) return { all: true, sequences: [[], []] };
  return {
    all: false,
    sequences: [
      Array.from(new Set([...first.sequences[0], ...second.sequences[0]])).sort((a, b) => a - b),
      Array.from(new Set([...first.sequences[1], ...second.sequences[1]])).sort((a, b) => a - b),
    ],
  };
}
