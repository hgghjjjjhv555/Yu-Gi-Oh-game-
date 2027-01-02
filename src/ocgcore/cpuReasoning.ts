import type { Difficulty } from '../engine/ai';
import { cpuDifficultyProfile } from './cpuPolicy';

export type CpuObservedAction = 'attack' | 'summon' | 'chain';

/** Only actions and card identities already revealed by public OCGCore messages are recorded. */
export interface CpuOpponentObservation {
  action: CpuObservedAction;
  removal?: boolean;
  publicCardName?: string;
}

export interface CpuOpponentModel {
  /** Bounded, in-memory public history for this duel only. */
  recent: readonly CpuOpponentObservation[];
}

export interface CpuOpponentForecast {
  aggression: number;
  interaction: number;
  removal: number;
  confidence: number;
  observations: number;
  knownPublicCards: readonly string[];
}

export function createCpuOpponentModel(): CpuOpponentModel {
  return { recent: [] };
}

/** Immutable rolling memory. The 24-observation window adapts to current play and does not persist across duels. */
export function observeCpuOpponentAction(
  model: CpuOpponentModel,
  observation: CpuOpponentObservation,
): CpuOpponentModel {
  const safeName = observation.publicCardName?.trim().slice(0, 96);
  const next: CpuOpponentObservation = {
    action: observation.action,
    removal: observation.action === 'chain' && observation.removal === true,
    ...(safeName ? { publicCardName: safeName } : {}),
  };
  return { recent: [...model.recent, next].slice(-24) };
}

/**
 * Estimate tendencies, not hidden cards. Beta-smoothed rates avoid extreme predictions from one event;
 * confidence grows with observations and the only card names retained are those OCGCore made public.
 */
export function forecastCpuOpponent(model: CpuOpponentModel): CpuOpponentForecast {
  const recent = model.recent;
  const observations = recent.length;
  const attacks = recent.filter(item => item.action === 'attack').length;
  const chains = recent.filter(item => item.action === 'chain').length;
  const removals = recent.filter(item => item.action === 'chain' && item.removal).length;
  const denominator = observations + 2;
  const knownPublicCards = [...new Set(recent.map(item => item.publicCardName).filter((name): name is string => !!name))].slice(-12);
  return {
    aggression: (attacks + 1) / denominator,
    interaction: (chains + 1) / denominator,
    removal: (removals + 0.5) / (chains + 1),
    confidence: Math.min(1, observations / 8),
    observations,
    knownPublicCards,
  };
}

export interface CpuDeckCard {
  name: string;
  text: string;
  kind?: string;
  stype?: string;
  mtype?: string;
}

export interface CpuDeckProfile {
  cards: number;
  fusion: number;
  ritual: number;
  graveyard: number;
  burn: number;
  control: number;
  draw: number;
  swarm: number;
  equip: number;
  exodia: boolean;
}

const countMatching = (cards: readonly CpuDeckCard[], pattern: RegExp) =>
  cards.filter(card => pattern.test(card.name) || pattern.test(card.text)).length;

/**
 * A soft deck fingerprint. It only changes preferences; OCGCore still provides and validates every legal response.
 * This is derived from the CPU's own list only, so it never leaks the opponent's hidden cards.
 */
export function buildCpuDeckProfile(cards: readonly CpuDeckCard[]): CpuDeckProfile {
  return {
    cards: cards.length,
    fusion: cards.filter(card => card.mtype === 'fusion').length
      + countMatching(cards, /fusion summon|polymerization|fusion material/i),
    ritual: cards.filter(card => card.mtype === 'ritual' || card.stype === 'ritual').length
      + countMatching(cards, /ritual summon|ritual monster/i),
    graveyard: countMatching(cards, /graveyard|\bGY\b|banish.*from your graveyard/i),
    burn: countMatching(cards, /inflict .* damage|damage to your opponent/i),
    control: countMatching(cards, /negate|destroy .* card|banish .* card|take control|return .* hand/i),
    draw: countMatching(cards, /draw [a-z0-9]+ cards?|add .* from your deck to your hand/i),
    swarm: countMatching(cards, /special summon .* from your (?:hand|deck|graveyard)/i),
    equip: countMatching(cards, /equip .* monster|equip card/i),
    exodia: cards.some(card => /Exodia the Forbidden One|Left Arm of the Forbidden One|Right Arm of the Forbidden One|Left Leg of the Forbidden One|Right Leg of the Forbidden One|Exodia Necross/i.test(card.name)),
  };
}

/**
 * Reserve the strongest attacker as a follow-up when public history suggests the opponent often removes
 * attackers and the visible board contains facedown backrow. This is a risk estimate, not a guess at card identity:
 * only the public set-card count and the opponent's revealed removal behaviour are used.
 * Lethal direct attacks and equal-strength attackers are never penalized.
 */
export function scoreCpuOpponentBackrowProbe(
  score: number,
  attackerAtk: number,
  weakestAvailableAtk: number,
  facedownBackrowCount: number,
  forecast: CpuOpponentForecast,
  difficulty: Difficulty,
): number {
  if (![score, attackerAtk, weakestAvailableAtk, facedownBackrowCount].every(Number.isFinite)
    || score >= 1_000_000 || facedownBackrowCount <= 0 || attackerAtk <= weakestAvailableAtk) return score;
  const profile = cpuDifficultyProfile(difficulty);
  const confidence = Math.max(0, Math.min(1, forecast.confidence));
  const removalRate = Math.max(0, Math.min(1, forecast.removal));
  const exposure = Math.min(2, Math.floor(facedownBackrowCount)) / 2;
  const attackerPremium = attackerAtk - weakestAvailableAtk;
  const penalty = Math.min(1200,
    attackerPremium * exposure * confidence * removalRate * profile.opponentModelWeight * 1.8);
  return score - penalty;
}

export interface CpuPositionFeatures {
  ownMonsters: number;
  opposingMonsters: number;
  ownAttack: number;
  opposingAttack: number;
  ownHand: number;
  opposingHand: number;
  ownBackrow: number;
  opposingBackrow: number;
  ownLifePoints: number;
  opposingLifePoints: number;
  ownGraveyard: number;
  opposingGraveyard: number;
}

export interface CpuActionFactors {
  immediate: number;
  position?: number;
  resources?: number;
  threat?: number;
  synergy?: number;
  risk?: number;
  future?: number;
  /** Signed public-opponent tendency adjustment; never derives from hidden cards. */
  opponent?: number;
}

/**
 * Scores a legal Core-offered action through separate strategic dimensions instead of adding large random noise
 * to one immediate score. Lower difficulties use fewer dimensions; higher difficulties care more about continuity.
 */
export function scoreCpuAction(
  factors: CpuActionFactors,
  difficulty: Difficulty,
): number {
  const profile = cpuDifficultyProfile(difficulty);
  return factors.immediate
    + (factors.position ?? 0) * profile.positionWeight
    + (factors.resources ?? 0) * profile.resourceWeight
    + (factors.threat ?? 0) * profile.threatWeight
    + (factors.synergy ?? 0) * profile.synergyWeight
    - Math.max(0, factors.risk ?? 0) * profile.riskWeight
    + (factors.future ?? 0) * profile.futureWeight
    + (factors.opponent ?? 0) * profile.opponentModelWeight;
}

/** Return a small, explainable synergy bonus for a play that advances the CPU's own deck plan. */
export function scoreCpuDeckSynergy(
  card: CpuDeckCard,
  deck: CpuDeckProfile,
  position: Pick<CpuPositionFeatures, 'ownHand' | 'opposingMonsters' | 'ownGraveyard' | 'opposingLifePoints' | 'ownLifePoints'>,
): number {
  const text = card.text;
  let score = 0;
  if (/fusion summon/i.test(text) && deck.fusion >= 2) score += 10 + Math.min(6, deck.fusion);
  if (/ritual summon/i.test(text) && deck.ritual >= 2) score += 10 + Math.min(6, deck.ritual);
  if (/from your graveyard|\bGY\b/i.test(text) && deck.graveyard >= 3 && position.ownGraveyard > 0) score += 7;
  if (/draw [a-z0-9]+ cards?|add .* from your deck to your hand/i.test(text)) {
    score += position.ownHand <= 2 ? 8 : position.ownHand >= 5 ? -4 : 2;
  }
  if (/special summon/i.test(text) && deck.swarm >= 2) score += 5;
  if (/inflict .* damage/i.test(text) && deck.burn >= 3) {
    score += position.opposingLifePoints <= 2500 ? 8 : 4;
  }
  if (/negate|destroy .* card|banish .* card/i.test(text) && deck.control >= 3 && position.opposingMonsters > 0) score += 5;
  if (/equip/i.test(text) && deck.equip >= 2) score += 3;
  if (deck.exodia && /draw|add .* to your hand|search/i.test(text) && position.ownHand < 5) score += 10;
  if (position.ownLifePoints <= 1500 && /pay \d+ LP|pay half your LP/i.test(text)) score -= 20;
  return Math.max(-20, Math.min(24, score));
}



export type CpuSummonKind = 'normal' | 'special';

export interface CpuSummonTriggerContext {
  ownHand: number;
  freeMonsterZones: number;
  opposingMonsters: number;
  ownLifePoints: number;
}

/**
 * Value a known on-summon effect before committing the summon resource.
 * This is a text-derived preference, not a prediction of effect resolution: Core still decides legality,
 * and only the CPU's candidate card plus public board counts are used.
 */
export function scoreCpuSummonTrigger(
  card: CpuDeckCard,
  summonKind: CpuSummonKind,
  context: CpuSummonTriggerContext,
): number {
  const values = [context.ownHand, context.freeMonsterZones, context.opposingMonsters, context.ownLifePoints];
  if (!values.every(Number.isSafeInteger) || values.some(value => value < 0)) return 0;

  const text = card.text;
  const trigger = /\b(?:if|when)\s+this card is\s+((?:(?:normal|special)(?:\s+or\s+(?:normal|special))?\s+)?summoned)\b/i.exec(text)
    ?? /\b(?:if|when)\s+you\s+(normal|special)\s+summon\s+this card\b/i.exec(text);
  if (!trigger) return 0;
  const triggerKind = (trigger[1] ?? '').toLowerCase();
  const normalOnly = /\bnormal\b/.test(triggerKind) && !/\bspecial\b/.test(triggerKind);
  const specialOnly = /\bspecial\b/.test(triggerKind) && !/\bnormal\b/.test(triggerKind);
  if ((normalOnly && summonKind !== 'normal') || (specialOnly && summonKind !== 'special')) return 0;

  let score = 0;
  if (/\bdraw\s+\d+\s+cards?\b|\badd .{1,120} from your deck to your hand\b|\bsearch your deck\b/i.test(text)) {
    score += context.ownHand <= 2 ? 10 : context.ownHand <= 4 ? 7 : 3;
  }
  if (/\bspecial summon .{1,140} from your (?:deck|hand|graveyard|gy|extra deck)\b/i.test(text)) {
    score += context.freeMonsterZones > 0 ? 8 : 1;
  }
  if (/\b(?:destroy|banish|negate|take control of|return .{1,100} to the hand)\b/i.test(text)) {
    score += context.opposingMonsters > 0 ? 7 : 2;
  }
  if (/\bsend .{1,120} from your deck to the graveyard\b|\bsend .{1,120} to your graveyard\b|\bsend .{1,120} to the gy\b/i.test(text)) {
    score += 3;
  }
  if (context.ownLifePoints <= 1500 && /\bpay (?:\d+|half) (?:your )?lp\b/i.test(text)) score -= 6;
  return Math.max(0, Math.min(24, score));
}

/** Current visible position only. Unknown opponent hand/facedown identities are never estimated as facts. */
export function evaluateCpuPosition(position: CpuPositionFeatures): number {
  const attackBalance = Math.max(-6000, Math.min(6000, position.ownAttack - position.opposingAttack));
  const boardBalance = (position.ownMonsters - position.opposingMonsters) * 350;
  const backrowBalance = (position.ownBackrow - position.opposingBackrow) * 120;
  const handBalance = (position.ownHand - position.opposingHand) * 180;
  const lifeBalance = (position.ownLifePoints - position.opposingLifePoints) / 20;
  const graveyardValue = (position.ownGraveyard - position.opposingGraveyard) * 25;
  return attackBalance / 100 + boardBalance / 100 + backrowBalance / 100
    + handBalance / 100 + lifeBalance / 100 + graveyardValue / 100;
}
