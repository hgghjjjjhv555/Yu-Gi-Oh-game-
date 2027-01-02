import type { Difficulty } from '../engine/ai';

export interface CpuDifficultyProfile {
  scoreNoise: number;
  /** Minimum accepted action score in the script-engine AIController Main Phase. */
  mainActionThreshold: number;
  /** Minimum accepted chain score in the script-engine AIController. */
  chainThreshold: number;
  chainDeclineChance: number;
  counterTrapReserveThreshold: number;
  /** Extra penalty for spending a Counter Trap on a low-value chain in AIController. */
  counterTrapPenalty: number;
  /** Minimum trigger-effect score accepted by AIController's trigger yes/no path. */
  triggerThreshold: number;
  extraTributeCost: number;
  blindAttackProbePenalty: number;
  ocgChainMinimumScore: number;
  /** Maximum attack-sequence depth explored from the current OCGCore battle prompt. */
  attackDepth: number;
  /** Branch cap per node in the deterministic battle planner. */
  attackCandidateBudget: number;
  /** Maximum subset-search nodes when ranking a legal OCGCore card selection. */
  selectionSearchBudget: number;
  /** Maximum legal subsets retained for the difficulty's near-optimal selection window. */
  selectionCandidateBudget: number;
  /** Easy/Normal may choose only from this fraction of the legal score range below the best choice. */
  selectionSlack: number;
  positionWeight: number;
  resourceWeight: number;
  threatWeight: number;
  synergyWeight: number;
  riskWeight: number;
  futureWeight: number;
  opponentModelWeight: number;
}

const CPU_DIFFICULTY_PROFILES: Record<Difficulty, CpuDifficultyProfile> = {
  easy: {
    // A competent baseline opponent: shorter search and a small near-best window, never deliberate missed responses.
    scoreNoise: 0.75, mainActionThreshold: 50, chainThreshold: 100, chainDeclineChance: 0,
    counterTrapReserveThreshold: 0, counterTrapPenalty: 0, triggerThreshold: 0,
    extraTributeCost: 0, blindAttackProbePenalty: 0.05, ocgChainMinimumScore: 0,
    attackDepth: 1, attackCandidateBudget: 4,
    selectionSearchBudget: 1500, selectionCandidateBudget: 48, selectionSlack: 0.08,
    positionWeight: 0.4, resourceWeight: 0.35, threatWeight: 0.4, synergyWeight: 0.35, riskWeight: 0.5, futureWeight: 0.2, opponentModelWeight: 0.2,
  },
  normal: {
    // Mid-level play adds medium look-ahead, more reliable resource accounting and deck-plan continuity.
    scoreNoise: 0.5, mainActionThreshold: 50, chainThreshold: 300, chainDeclineChance: 0,
    counterTrapReserveThreshold: 500, counterTrapPenalty: 150, triggerThreshold: 50,
    extraTributeCost: 0.1, blindAttackProbePenalty: 0.15, ocgChainMinimumScore: 10,
    attackDepth: 3, attackCandidateBudget: 8,
    selectionSearchBudget: 3500, selectionCandidateBudget: 96, selectionSlack: 0.04,
    positionWeight: 0.65, resourceWeight: 0.55, threatWeight: 0.75, synergyWeight: 0.7, riskWeight: 0.8, futureWeight: 0.55, opponentModelWeight: 0.5,
  },
  hard: {
    // Strong play: no ranking noise, deep attack sequencing, explicit threat and future-resource weighting.
    scoreNoise: 0, mainActionThreshold: 50, chainThreshold: 500, chainDeclineChance: 0,
    counterTrapReserveThreshold: 1200, counterTrapPenalty: 400, triggerThreshold: 150,
    extraTributeCost: 0.15, blindAttackProbePenalty: 0.45, ocgChainMinimumScore: 20,
    attackDepth: 5, attackCandidateBudget: 14,
    selectionSearchBudget: 7000, selectionCandidateBudget: 192, selectionSlack: 0.01,
    positionWeight: 0.95, resourceWeight: 0.85, threatWeight: 1.05, synergyWeight: 0.95, riskWeight: 1.05, futureWeight: 0.95, opponentModelWeight: 0.75,
  },
  expert: {
    // Expert spends the largest bounded search budget and strongly values multi-action continuity and risk control.
    scoreNoise: 0, mainActionThreshold: 50, chainThreshold: 500, chainDeclineChance: 0,
    counterTrapReserveThreshold: 1200, counterTrapPenalty: 400, triggerThreshold: 150,
    extraTributeCost: 0.25, blindAttackProbePenalty: 0.8, ocgChainMinimumScore: 20,
    attackDepth: 7, attackCandidateBudget: 20,
    selectionSearchBudget: 12000, selectionCandidateBudget: 256, selectionSlack: 0,
    positionWeight: 1.35, resourceWeight: 1.25, threatWeight: 1.45, synergyWeight: 1.3, riskWeight: 1.35, futureWeight: 1.4, opponentModelWeight: 1.2,
  },
};

/** Return the shared, testable strategy profile used by both AI decisions and OCGCore response policy. */
export function cpuDifficultyProfile(difficulty: Difficulty): Readonly<CpuDifficultyProfile> {
  return CPU_DIFFICULTY_PROFILES[difficulty];
}

/** Penalize sending the strongest attacker into an unknown defender while a weaker probe is available. */
export function cpuAttackProbeScore(
  score: number,
  attackerAtk: number,
  weakestAvailableAtk: number,
  targetFaceUp: boolean,
  difficulty: Difficulty,
): number {
  if (targetFaceUp) return score;
  const penaltyScale = cpuDifficultyProfile(difficulty).blindAttackProbePenalty;
  if (!penaltyScale) return score;
  const penalty = Math.min(900, Math.max(0, attackerAtk - weakestAvailableAtk) * penaltyScale);
  return score - penalty;
}

/** Reject monster position changes unless public board facts justify the switch. */
export function cpuShouldChangePosition(
  faceUp: boolean,
  currentPosition: 'attack' | 'defense',
  attack: number,
  defense: number,
  strongestOpponentAttack: number,
  canWinVisibleBattle: boolean,
): boolean {
  if (![attack, defense, strongestOpponentAttack].every(Number.isSafeInteger)
    || attack < 0 || defense < 0 || strongestOpponentAttack < 0 || !faceUp) return false;
  if (currentPosition === 'attack') {
    return strongestOpponentAttack > attack && defense > attack;
  }
  return currentPosition === 'defense' && canWinVisibleBattle;
}

/** Add the profile's extra cost for using tribute resources in the native OCGCore path. */
export function cpuTributeScore(score: number, tributeCount: number, difficulty: Difficulty): number {
  return score - Math.max(0, tributeCount) * cpuDifficultyProfile(difficulty).extraTributeCost * 10;
}

export interface CpuChainContextFeatures {
  negatesMaterialEffect: boolean;
  negatesIncomingActivation: boolean;
  removesIncomingSource: boolean;
  incomingSourceKind: 'monster' | 'spell' | 'trap' | 'other';
  incomingSourceImpact: number;
  removesVisibleMonster: boolean;
  opponentFaceUpMonsters: number;
  strongestOpponentAttack: number;
  removesSpellTrap: boolean;
  opponentBackrowCount: number;
  drawsOrSearches: boolean;
  ownHandCount: number;
  specialSummons: boolean;
  ownFreeMonsterZones: number;
  ownLifePoints: number;
  lifePointCost: number;
}

/** Contextual chain value uses only the incoming public link, visible opposing board and the CPU's own resources. */
export function cpuChainContextBonus(
  features: CpuChainContextFeatures,
  difficulty: Difficulty,
): number {
  const numeric = [
    features.opponentFaceUpMonsters, features.strongestOpponentAttack, features.opponentBackrowCount,
    features.ownHandCount, features.ownFreeMonsterZones, features.ownLifePoints, features.lifePointCost,
    features.incomingSourceImpact,
  ];
  if (!numeric.every(Number.isFinite)) return 0;
  const profile = cpuDifficultyProfile(difficulty);
  const faceUpMonsters = Math.max(0, Math.floor(features.opponentFaceUpMonsters));
  const strongestAttack = Math.max(0, features.strongestOpponentAttack);
  const backrow = Math.max(0, Math.floor(features.opponentBackrowCount));
  const hand = Math.max(0, Math.floor(features.ownHandCount));
  const freeZones = Math.max(0, Math.floor(features.ownFreeMonsterZones));
  let score = 0;

  if (features.negatesMaterialEffect) score += 18 * profile.threatWeight;
  const incomingImpact = Math.max(0, Math.min(60, features.incomingSourceImpact));
  if (features.negatesIncomingActivation && incomingImpact > 0) {
    score += (10 + Math.min(24, incomingImpact * 0.45)) * profile.threatWeight;
  }
  if (features.removesIncomingSource && incomingImpact > 0
    && (features.incomingSourceKind === 'spell' || features.incomingSourceKind === 'trap')) {
    score += (8 + Math.min(18, incomingImpact * 0.35)) * profile.threatWeight;
  }
  if (features.removesVisibleMonster && faceUpMonsters > 0) {
    score += Math.min(20, 6 + Math.min(4, faceUpMonsters) * 3 + Math.min(4000, strongestAttack) / 500)
      * profile.threatWeight;
  }
  if (features.removesSpellTrap && backrow > 0) {
    score += Math.min(14, 4 + Math.min(5, backrow) * 2) * profile.threatWeight;
  }
  if (features.drawsOrSearches) {
    score += (hand <= 2 ? 9 : hand >= 5 ? -4 : 2) * profile.resourceWeight;
  }
  if (features.specialSummons) {
    score += (freeZones > 0 ? Math.min(12, freeZones * 4) : -12) * profile.synergyWeight;
  }
  if (shouldPreserveLifePointsForCost(
    Math.max(0, Math.floor(features.ownLifePoints)),
    Math.max(0, Math.floor(features.lifePointCost)),
  )) score -= 30 * profile.riskWeight;
  return score;
}

/** Reject weak optional chains at higher levels while leaving forced Core responses untouched. */
export function cpuShouldConsiderChain(score: number, difficulty: Difficulty): boolean {
  return score >= cpuDifficultyProfile(difficulty).ocgChainMinimumScore;
}

export interface CpuSelectionVisibility {
  sameController: boolean;
  location: 'deck' | 'hand' | 'field' | 'grave' | 'banished' | 'extra' | 'other';
  faceUp: boolean;
  opponentHandRevealed: boolean;
  publicDeckTop: boolean;
}

/** Never score a candidate from hidden identity; use only the controller's cards or public/revealed information. */
export function cpuCanInspectSelectionCardIdentity(visibility: CpuSelectionVisibility): boolean {
  if (visibility.location === 'deck') return visibility.publicDeckTop;
  if (visibility.sameController) return true;
  if (visibility.location === 'grave' || visibility.faceUp) return true;
  return visibility.location === 'hand' && visibility.opponentHandRevealed;
}

export interface ScoredCpuChoice<T> { score: number; value: T }

/** The local player is not a CPU; watch mode has two CPU-controlled seats with independent levels. */
export function duelCpuDifficulties(level: Difficulty, watch?: readonly [Difficulty, Difficulty]): readonly [Difficulty, Difficulty] {
  return watch ? [watch[0], watch[1]] : ['normal', level];
}
export interface CpuSelection<T> {
  labels: readonly unknown[];
  valid(indices: number[]): boolean;
  response(indices: number[]): T;
  ordered?: boolean;
  /** Optional legal-subset bounds; they narrow search but never replace the Core-backed validator. */
  minSize?: number;
  maxSize?: number;
  /** Higher scores mean a better use of the supplied cards/resources. */
  candidateScore?: (index: number) => number;
  /** Optional whole-combination value (e.g. material efficiency or tribute overpayment). */
  score?: (indices: readonly number[]) => number;
}

/** Difficulty noise changes ranking only; the chosen response is always from the supplied legal choices. */
export function cpuScore(score: number, difficulty: Difficulty, random: () => number): number {
  const amplitude = cpuDifficultyProfile(difficulty).scoreNoise;
  if (!amplitude) return score;
  const sample = random();
  const bounded = Number.isFinite(sample) ? Math.max(0, Math.min(1, sample)) : 0.5;
  return score + (bounded * 2 - 1) * amplitude;
}

export function chooseScoredCpuChoice<T>(
  choices: readonly ScoredCpuChoice<T>[], difficulty: Difficulty, random: () => number,
): T | undefined {
  let best: ScoredCpuChoice<T> | undefined;
  let bestScore = -Infinity;
  for (const choice of choices) {
    const score = cpuScore(choice.score, difficulty, random);
    if (score > bestScore) { best = choice; bestScore = score; }
  }
  return best?.value;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  for (let index = items.length - 1; index > 0; index--) {
    const sample = random();
    const bounded = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999999, sample)) : 0.5;
    const swap = Math.floor(bounded * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return items;
}

/**
 * Rank only subsets accepted by the OCGCore-backed validator. All difficulties remain competent:
 * Easy can vary within a narrow near-best band, while higher levels inspect more combinations and
 * progressively tighten that band. Ordered prompts keep their existing permutation path.
 */
export function chooseCpuSelection<T>(
  selection: CpuSelection<T>, difficulty: Difficulty, random: () => number,
): T | undefined {
  const count = selection.labels.length;
  const profile = cpuDifficultyProfile(difficulty);
  if (selection.ordered) {
    // No candidate score means there is no evidence for reordering; preserve Core's stable order.
    const ordered = Array.from({ length: count }, (_, index) => index);
    if (selection.valid(ordered)) return selection.response(ordered);
    const fallback = Array.from({ length: count }, (_, index) => index);
    return selection.valid(fallback) ? selection.response(fallback) : undefined;
  }

  const hasScoring = !!selection.score || !!selection.candidateScore;
  if (!hasScoring) {
    // Keep conservative legacy behavior for prompts that do not yet carry enough public facts to rank safely.
    if (difficulty !== 'easy') {
      for (let size = 0; size <= count; size++) {
        const indices = Array.from({ length: size }, (_, index) => index);
        if (selection.valid(indices)) return selection.response(indices);
      }
      return undefined;
    }

    let attempts = 0;
    const maxAttempts = 10_000;
    for (let size = 0; size <= count && attempts < maxAttempts; size++) {
      const traversal = shuffle(Array.from({ length: count }, (_, index) => index), random);
      const candidates: number[][] = [];
      const selected: number[] = [];
      const visit = (start: number) => {
        if (++attempts > maxAttempts || candidates.length >= 64) return;
        if (selected.length === size) {
          const candidate = [...selected].sort((a, b) => a - b);
          if (selection.valid(candidate)) candidates.push(candidate);
          return;
        }
        const remaining = size - selected.length;
        for (let index = start; index <= traversal.length - remaining && attempts < maxAttempts && candidates.length < 64; index++) {
          selected.push(traversal[index]!);
          visit(index + 1);
          selected.pop();
        }
      };
      visit(0);
      if (candidates.length) {
        const sample = random();
        const bounded = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999999, sample)) : 0.5;
        return selection.response(candidates[Math.floor(bounded * candidates.length)]!);
      }
    }
    return undefined;
  }

  const minSize = Math.max(0, Math.min(count, selection.minSize ?? 0));
  const maxSize = Math.max(minSize, Math.min(count, selection.maxSize ?? count));
  const searchOrder = Array.from({ length: count }, (_, index) => index).sort((a, b) => {
    const aScore = selection.candidateScore?.(a) ?? 0;
    const bScore = selection.candidateScore?.(b) ?? 0;
    const safeA = Number.isFinite(aScore) ? aScore : -Infinity;
    const safeB = Number.isFinite(bScore) ? bScore : -Infinity;
    return safeB - safeA || a - b;
  });
  const candidates: { indices: number[]; score: number }[] = [];
  const selected: number[] = [];
  let visited = 0;
  const maxVisited = profile.selectionSearchBudget;
  const maxCandidates = profile.selectionCandidateBudget;
  const evaluate = (indices: number[]) => {
    const score = selection.score
      ? selection.score(indices)
      : indices.reduce((sum, index) => sum + (selection.candidateScore?.(index) ?? 0), 0);
    if (!Number.isFinite(score)) return;
    const item = { indices, score };
    if (candidates.length < maxCandidates) {
      candidates.push(item);
      return;
    }
    let worst = 0;
    for (let index = 1; index < candidates.length; index++) {
      if (candidates[index]!.score < candidates[worst]!.score) worst = index;
    }
    if (score > candidates[worst]!.score) candidates[worst] = item;
  };
  const visit = (start: number) => {
    if (++visited > maxVisited) return;
    if (selected.length >= minSize) {
      const indices = [...selected].sort((a, b) => a - b);
      if (selection.valid(indices)) evaluate(indices);
    }
    if (selected.length >= maxSize || visited >= maxVisited) return;
    const remaining = minSize - selected.length;
    for (let index = start; index <= searchOrder.length - Math.max(1, remaining); index++) {
      if (visited >= maxVisited) break;
      selected.push(searchOrder[index]!);
      visit(index + 1);
      selected.pop();
    }
  };
  visit(0);
  if (!candidates.length) return undefined;

  let bestScore = -Infinity;
  let worstScore = Infinity;
  for (const candidate of candidates) {
    bestScore = Math.max(bestScore, candidate.score);
    worstScore = Math.min(worstScore, candidate.score);
  }
  const tolerance = Math.max(0, bestScore - worstScore) * profile.selectionSlack;
  const nearBest = candidates
    .filter(candidate => candidate.score >= bestScore - tolerance)
    .sort((a, b) => b.score - a.score || a.indices.length - b.indices.length
      || a.indices.join(',').localeCompare(b.indices.join(',')));
  if (difficulty === 'easy' || difficulty === 'normal') {
    const sample = random();
    const bounded = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999999, sample)) : 0.5;
    return selection.response(nearBest[Math.floor(bounded * nearBest.length)]!.indices);
  }
  return selection.response(nearBest[0]!.indices);
}

/**
 * Estimates the immediate battle pressure of an available Fusion target. Power Bond doubles the
 * summoned monster's ATK; multi-attack effects count both attacks. Cards with Fusion-Material-scaled
 * ATK are evaluated against the number of currently available materials rather than their printed 0.
 */
export function cpuFusionTargetScore(
  card: { atk?: number; text: string }, powerBond: boolean, availableMaterials: number,
): number {
  const materials = Math.max(1, availableMaterials);
  const text = card.text;
  const variableFormula = text.match(/(\d{1,4})\s*(?:times|×|x)\s*(?:the )?number of Fusion Material/i);
  const perMaterialGain = text.match(/(\d{1,4})\s+ATK(?:\s+and\s+DEF)?\s+for each Fusion Material/i);
  const variableAtk = variableFormula ? Number(variableFormula[1]) * materials : 0;
  const incrementalAtk = perMaterialGain ? Number(perMaterialGain[1]) * materials : 0;
  const atk = Math.max(0, card.atk ?? 0, variableAtk, incrementalAtk);
  const poweredAtk = atk * (powerBond ? 2 : 1);
  const attacksPerBattle = /second attack|attack twice|two attacks/i.test(text) ? 2 : 1;
  return poweredAtk * attacksPerBattle;
}
 
/**
 * Chimeratech Overdragon gains 800 ATK and one additional opponent-monster attack per Fusion Material.
 * Under Power Bond, each additional material also adds 800 LP of End Phase damage. Take the next material
 * only when it unlocks another distinct attack and leaves the CPU above its conservative LP floor.
 */
export function shouldAddOverdragonMaterial(
  selectedMaterials: number, remainingCandidates: number, opposingMonsters: number, lifePoints: number,
  powerBond: boolean, minimumRemainingLifePoints = 1000,
): boolean {
  const values = [selectedMaterials, remainingCandidates, opposingMonsters, lifePoints, minimumRemainingLifePoints];
  if (!values.every(Number.isSafeInteger) || selectedMaterials < 0 || remainingCandidates <= 0
    || opposingMonsters < 0 || lifePoints < 0 || minimumRemainingLifePoints < 0) return false;
  const nextMaterials = selectedMaterials + 1;
  if (opposingMonsters < nextMaterials) return false;
  const projectedPowerBondDamage = powerBond ? 800 * nextMaterials : 0;
  return lifePoints - projectedPowerBondDamage > minimumRemainingLifePoints;
}

 
/**
 * Time Wizard destroys the opposing field on a correct coin call, but destroys its controller's field
 * and inflicts half that field's ATK as LP damage on a wrong call. With a 50/50 result, preserve the
 * once-per-turn effect unless the visible opposing ATK is greater than 1.5 times our own ATK:
 * expected opposing value (0.5x) must exceed expected own board loss plus LP damage (0.75x).
 */
export function shouldPreserveTimeWizard(ownFieldAtk: number, opposingFieldAtk: number): boolean {
  if (![ownFieldAtk, opposingFieldAtk].every(value => Number.isSafeInteger(value) && value >= 0)) return true;
  return opposingFieldAtk <= ownFieldAtk * 1.5;
}


/** Preserve a conservative LP floor when an optional activation has an explicit LP cost. */
export function shouldPreserveLifePointsForCost(
  lifePoints: number, cost: number, minimumRemainingLifePoints = 1000,
): boolean {
  if (![lifePoints, cost, minimumRemainingLifePoints].every(Number.isSafeInteger)
    || lifePoints < 0 || cost < 0 || minimumRemainingLifePoints < 0) return true;
  return cost > 0 && lifePoints - cost <= minimumRemainingLifePoints;
}

/** Parse a card's explicit LP payment cost without coupling text parsing to a live duel. */
export function cpuLifePointCost(text: string, lifePoints: number): number {
  if (typeof text !== 'string') return 0;
  if (/pay half your LP/i.test(text)) {
    return Number.isSafeInteger(lifePoints) && lifePoints >= 0 ? Math.ceil(lifePoints / 2) : 0;
  }
  const fixedCost = /\bpay\s+(\d{1,5})\s+LP\b/i.exec(text)?.[1];
  return fixedCost === undefined ? 0 : Number(fixedCost);
}


/** Resolves the selected effect-card index without retaining a previous prompt's card. */
export function selectedCpuEffect<T>(index: number | null, candidates: readonly T[]): T | undefined {
  if (index === null || !Number.isInteger(index) || index < 0 || index >= candidates.length) return undefined;
  return candidates[index];
}

/** Monster quick/trigger effects are valid chain candidates only in relevant opponent response windows. */
/** Book of Moon-style position changes can neutralize a face-up threat without removing it. */
export function isThreatNeutralizer(card: { text: string }): boolean {
  return /change\b.{0,80}\bface-down defense position/i.test(card.text);
}

/** Allows a non-negating chain response only when it removes or neutralizes a real opponent threat. */
export function shouldCpuChainOnOpponentEffect(
  card: { kind: string; stype?: string; text: string },
  side: number,
  lastController: number,
  strongestOpponentMonster: number,
): boolean {
  if (lastController === side) return false;
  if (card.stype === 'counter' || /negate/i.test(card.text)) return true;
  const removesThreat = /destroy|banish|return\b.{0,50}\b(?:hand|deck)|send\b.{0,50}\b(?:graveyard|hand)|take control|change control/i.test(card.text) || isThreatNeutralizer(card);
  return removesThreat && strongestOpponentMonster >= 1800;
}

export function isCpuMonsterResponse(
  card: { kind: string; text: string }, window: 'attack' | 'summon' | 'end',
): boolean {
  if (card.kind !== 'monster') return false;
  const text = card.text.toLowerCase();
  if (window === 'attack') return /\b(battle|attack|damage step|damage calculation|battle damage)\b/.test(text);
  if (window === 'summon') return /\bsummon(?:ed|ing)?\b/.test(text)
    && /negat|destroy|banish|remove|return|prevent/.test(text);
  return /\bend phase\b/.test(text);
}



/**
 * True only when the active CPU card text explicitly describes a Summon procedure
 * together with its materials/tributes. SELECT_UNSELECT_CARD alone does not identify
 * why cards are being chosen, so unclassified prompts must keep the Core default order.
 */
export function isCpuMaterialSelectionEffect(effectText: string | undefined): boolean {
  if (!effectText) return false;
  const summons = /\b(?:fusion|ritual|synchro|xyz|link)\s+summon\b/i;
  const materials = /\b(?:fusion|ritual|synchro|xyz|link)\s+materials?\b|\busing\b.{0,120}\bmonsters?\b|\btribut(?:e|es|ed|ing)\b/i;
  return summons.test(effectText) && materials.test(effectText);
}

/**
 * Select the least costly candidate in an OCGCore SELECT_UNSELECT_CARD group.
 * Costs are supplied by the duel adapter: positive consumes our resource, negative consumes an opponent resource.
 * Only indexes in the current Core-offered select_cards list are considered; ties preserve Core order.
 */
export function chooseCpuUnselectGroupIndex(opportunityCosts: readonly number[]): number | undefined {
  let bestIndex: number | undefined;
  let bestCost = Infinity;
  for (let index = 0; index < opportunityCosts.length; index++) {
    const cost = opportunityCosts[index]!;
    if (!Number.isFinite(cost)) continue;
    if (cost < bestCost) {
      bestCost = cost;
      bestIndex = index;
    }
  }
  return bestIndex;
}

export interface CpuBattleTargetState {
  faceUp: boolean;
  position: 'attack' | 'defense';
  attack: number;
  defense: number;
  battleImmune?: boolean;
}

/** Use only known face-up text and explicit rule metadata for battle immunity. */
export function cpuCardIsBattleIndestructible(card: { text?: string; rules?: readonly string[] }): boolean {
  return card.rules?.includes('battleImmune') === true
    || /cannot be destroyed by battle/i.test(card.text ?? '');
}

/** A face-up target leaves the field only when its known battle value can be beaten and it is destructible. */
export function cpuBattleTargetWillBeDestroyed(attackerAtk: number, target: CpuBattleTargetState): boolean {
  if (!target.faceUp || target.battleImmune || !Number.isFinite(attackerAtk) || attackerAtk <= 0) return false;
  const opposing = target.position === 'attack' ? target.attack : target.defense;
  if (!Number.isFinite(opposing) || opposing < 0) return false;
  return target.position === 'attack' ? attackerAtk >= opposing : attackerAtk > opposing;
}

/** Rank battle results without awarding a fake removal bonus against an indestructible monster. */
export function cpuBattleOutcomeScore(
  attackerAtk: number,
  target: CpuBattleTargetState,
  attackerPierces = false,
): number {
  if (!target.faceUp) return attackerAtk - 1499;
  const opposing = target.position === 'attack' ? target.attack : target.defense;
  if (!Number.isFinite(opposing) || opposing < 0) return -1;
  if (attackerAtk < opposing) return attackerAtk - opposing;
  if (attackerAtk === opposing && (target.position === 'defense' || attackerAtk === 0)) return 0;

  const destroyed = cpuBattleTargetWillBeDestroyed(attackerAtk, target);
  if (!destroyed) {
    // An equal-ATK clash destroys our attacker while the indestructible target survives.
    if (attackerAtk === opposing && target.position === 'attack') return -1000;
    if (target.position === 'attack') return attackerAtk - opposing;
    return attackerPierces ? attackerAtk - opposing : 0;
  }
  return attackerAtk === opposing
    ? attackerAtk >= 1800 ? 300 : 0
    : 2000 + opposing + (target.position === 'attack' ? attackerAtk - opposing : 0);
}

export interface CpuBattleTargetOption {
  /** Index in the exact SELECT_CARD target list returned by OCGCore. */
  index: number;
  /** Stable duel-local identity of the physical target card. */
  targetUid: number;
  /** Immediate battle utility, used only when the sequence planner's target is unavailable. */
  score: number;
}

/**
 * Preserve the target chosen by the multi-attack planner while it remains among Core's legal candidates.
 * If Core changes the legal target list, fall back to the highest-scoring offered target; never invent one.
 */
export function chooseCpuBattleTarget(
  options: readonly CpuBattleTargetOption[],
  plannedTargetUid?: number,
): CpuBattleTargetOption | undefined {
  const legal = options.filter(option => Number.isInteger(option.index) && option.index >= 0
    && Number.isSafeInteger(option.targetUid) && option.targetUid >= 0 && Number.isFinite(option.score));
  if (plannedTargetUid !== undefined && Number.isSafeInteger(plannedTargetUid)) {
    const planned = legal.find(option => option.targetUid === plannedTargetUid);
    if (planned) return planned;
  }
  return legal.reduce<CpuBattleTargetOption | undefined>((best, option) => {
    if (!best || option.score > best.score || (option.score === best.score && option.index < best.index)) return option;
    return best;
  }, undefined);
}

/** Enable bounded sequence planning once at least two unrestricted Core-offered attackers are available. */
export function shouldUseCpuBattleSequencePlanner(
  availableAttackers: number,
  hasVisibleAttackRestriction: boolean,
): boolean {
  return Number.isSafeInteger(availableAttackers)
    && availableAttackers >= 2
    && hasVisibleAttackRestriction === false;
}

export interface CpuBattlePlanOption {
  /** Index in the exact SELECT_BATTLECMD attacks array returned by OCGCore. */
  attacker: number;
  /** Index in the visible opposing field, or null for a legal direct attack. */
  target: number | null;
  /** Immediate utility, already adjusted for known battle outcome and life-point pressure. */
  score: number;
  /** True only when public information predicts the target leaves the field after this attack. */
  removesTarget?: boolean;
}

/**
 * Plan an attack order over the actions OCGCore has offered. The planner never manufactures an attacker or target:
 * it only permutes supplied legal options. Each attacker is used once; a face-up target is removed from the projected
 * future board only when the caller can prove its destruction from public battle stats.
 *
 * This bounded sequence search gives Hard/Expert a real multi-action combat plan without cloning or bypassing Core.
 */
export function planCpuBattleSequence(
  options: readonly CpuBattlePlanOption[],
  difficulty: Difficulty,
): CpuBattlePlanOption[] {
  if (!options.length) return [];
  const profile = cpuDifficultyProfile(difficulty);
  const attackers = [...new Set(options.map(option => option.attacker).filter(Number.isInteger))].sort((a, b) => a - b);
  const targets = [...new Set(options.map(option => option.target).filter((value): value is number => value !== null && Number.isInteger(value)))].sort((a, b) => a - b);
  const attackerBit = new Map(attackers.map((value, index) => [value, 1n << BigInt(index)]));
  const targetBit = new Map(targets.map((value, index) => [value, 1n << BigInt(index)]));
  const bestPerAttacker = attackers.map(attacker => options
    .filter(option => option.attacker === attacker && Number.isFinite(option.score))
    .sort((a, b) => b.score - a.score)[0])
    .filter((option): option is CpuBattlePlanOption => !!option);
  const extras = options.filter(option => Number.isFinite(option.score))
    .slice().sort((a, b) => b.score - a.score);
  const candidates = [...new Map([...bestPerAttacker, ...extras].map(option =>
    [`${option.attacker}:${option.target ?? 'direct'}`, option])).values()]
    .sort((a, b) => b.score - a.score);
  const branchLimit = Math.max(bestPerAttacker.length, profile.attackCandidateBudget);
  const memo = new Map<string, { score: number; plan: CpuBattlePlanOption[] }>();

  const visit = (usedAttackers: bigint, removedTargets: bigint, depth: number): { score: number; plan: CpuBattlePlanOption[] } => {
    if (depth <= 0) return { score: 0, plan: [] };
    const key = `${usedAttackers.toString(36)}:${removedTargets.toString(36)}:${depth}`;
    const cached = memo.get(key);
    if (cached) return cached;
    const available = candidates.filter(option => {
      const aBit = attackerBit.get(option.attacker);
      if (aBit === undefined || (usedAttackers & aBit) !== 0n) return false;
      if (option.target === null) return true;
      const tBit = targetBit.get(option.target);
      return tBit !== undefined && (removedTargets & tBit) === 0n;
    }).slice(0, branchLimit);
    let best = { score: 0, plan: [] as CpuBattlePlanOption[] };
    for (const option of available) {
      const aBit = attackerBit.get(option.attacker)!;
      const tBit = option.target === null ? 0n : targetBit.get(option.target) ?? 0n;
      const nextTargets = option.removesTarget ? removedTargets | tBit : removedTargets;
      const continuation = visit(usedAttackers | aBit, nextTargets, depth - 1);
      const score = option.score + continuation.score * profile.futureWeight;
      if (score > best.score || !best.plan.length) best = { score, plan: [option, ...continuation.plan] };
    }
    memo.set(key, best);
    return best;
  };

  return visit(0n, 0n, profile.attackDepth).plan;
}
