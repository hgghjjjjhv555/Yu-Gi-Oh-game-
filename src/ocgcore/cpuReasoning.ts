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

/** Public, current-board facts used only for optional-effect and option scoring. */
export interface CpuOptionalChoiceContext {
  ownHand: number;
  ownDeck: number;
  ownMonsters: number;
  ownFreeMonsterZones: number;
  ownGraveyard: number;
  ownLifePoints: number;
  opponentLifePoints: number;
  opponentMonsters: number;
  opponentBackrow: number;
}

function validOptionalChoiceContext(context: CpuOptionalChoiceContext): boolean {
  return Object.values(context).every(value => Number.isSafeInteger(value) && value >= 0);
}

/**
 * Score a clearly-described optional effect using only public board facts.
 * Undefined means the text is too ambiguous to rank; callers must preserve the existing Core order.
 */
export function scoreCpuOptionalEffectText(
  text: string,
  context: CpuOptionalChoiceContext,
  difficulty: Difficulty,
): number | undefined {
  if (typeof text !== 'string' || !text.trim() || !validOptionalChoiceContext(context)) return undefined;
  const normalized = text
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .toLowerCase();
  const opponentBenefits = /\byour opponent\b|\bopponent's\b|\bopponent controls\b/.test(normalized);
  const profile = cpuDifficultyProfile(difficulty);
  let resource = 0;
  let board = 0;
  let threat = 0;
  let risk = 0;
  let future = 0;
  let recognized = false;

  const numberWords: Record<string, number> = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5 };
  const drawMatch = /\bdraws?\s+(a|one|two|three|four|five|\d+)\s+cards?\b/.exec(normalized);
  const discardMatch = /\bdiscards?\s+(?:any\s+)?(a|one|two|three|four|five|\d+)\s+cards?\b/.exec(normalized);
  const drawCount = drawMatch ? (numberWords[drawMatch[1]!] ?? Number(drawMatch[1])) : 0;
  const discardCount = discardMatch ? (numberWords[discardMatch[1]!] ?? Number(discardMatch[1])) : 0;
  const searchesOrAdds = /\b(?:add|adds|search|searches)\b/.test(normalized)
    && /\b(deck|hand|graveyard|gy)\b/.test(normalized);
  if (drawCount > 0 || searchesOrAdds) {
    recognized = true;
    resource += opponentBenefits ? -9
      : context.ownHand <= 2 ? 11 : context.ownHand >= 5 ? 4 : 7;
  }

  if (/\b(?:special summon|normal summon|fusion summon|synchro summon|xyz summon|link summon)\b/.test(normalized)) {
    recognized = true;
    if (opponentBenefits) risk += 10;
    else resource += context.ownFreeMonsterZones > 0 ? 10 : -7;
  }

  if (/\b(?:destroy|banish|negate|return|send)\b/.test(normalized)
    && /\b(?:opponent|your opponent|their)\b/.test(normalized)) {
    recognized = true;
    threat += context.opponentMonsters + context.opponentBackrow > 0 ? 10 : 1;
  }

  if (/\b(?:gain|increase|double|becomes double)\b.{0,100}\b(?:atk|def)\b|\b(?:atk|def)\b.{0,100}\bdouble\b/.test(normalized)) {
    recognized = true;
    if (opponentBenefits) risk += 7;
    else board += context.ownMonsters > 0 ? 8 : 2;
  }

  if (/\b(?:lose|decrease|reduce)\b.{0,100}\b(?:atk|def)\b/.test(normalized)) {
    recognized = true;
    if (opponentBenefits) threat += context.opponentMonsters > 0 ? 8 : 1;
    else risk += context.ownMonsters > 0 ? 8 : 2;
  }

  if (/\b(?:gain|recover)\b.{0,50}\blp\b/.test(normalized)) {
    recognized = true;
    board += opponentBenefits ? -8 : context.ownLifePoints <= 2500 ? 9 : 3;
  }

  // Damage is positive only when the text identifies the opponent as its target.
  // Merely mentioning "your opponent" must not invert the value of a burn effect.
  const opponentTakesDamage = /\byour opponent\b.{0,80}\b(?:takes?|suffers?|receives?)\b.{0,40}\bdamage\b/.test(normalized)
    || /\b(?:inflict|deal)\b.{0,100}\bdamage\b.{0,80}\b(?:to|upon)\s+(?:your\s+)?opponent\b/.test(normalized)
    || /\b(?:inflict|deal)\b.{0,100}\b(?:your opponent|opponent)\b.{0,80}\bdamage\b/.test(normalized);
  const cpuTakesDamage = /\byou\b.{0,40}\b(?:take|suffer|receive)\b.{0,40}\bdamage\b/.test(normalized)
    || /\b(?:inflict|deal)\b.{0,100}\bdamage\b.{0,60}\b(?:to|upon)\s+(?:you|yourself)\b/.test(normalized);
  if (opponentTakesDamage) {
    recognized = true;
    // Just Desserts-style effects scale with the public number of opposing monsters.
    // Avoid spending an activation on a zero-value burn when the field is empty.
    const scalesWithOpponentMonsters = /\bfor each\b.{0,50}\bmonster\b.{0,80}\b(?:your opponent|they)\s+(?:control(?:s)?|has)\b/.test(normalized);
    const multiplier = scalesWithOpponentMonsters ? Math.min(3, context.opponentMonsters) : 1;
    threat += multiplier * (context.opponentLifePoints <= 2000 ? 10 : 5);
  } else if (cpuTakesDamage) {
    recognized = true;
    risk += context.ownLifePoints <= 2000 ? 10 : 5;
  }

  const fixedLpCost = /\bpay\s+(\d{1,5})\s+lp\b/i.exec(normalized)?.[1];
  if (fixedLpCost !== undefined || /\bpay half your lp\b/i.test(normalized)) {
    recognized = true;
    const cost = fixedLpCost === undefined ? Math.ceil(context.ownLifePoints / 2) : Number(fixedLpCost);
    risk += context.ownLifePoints - cost <= 1000 ? 35 : Math.min(12, cost / 250);
  }

  if (/\bdiscard\b.{0,50}\bcard\b|\bsend\b.{0,50}\bcard from your hand\b.{0,35}\b(?:gy|graveyard)\b/.test(normalized)) {
    recognized = true;
    if (drawCount > 0 && discardCount > 0) {
      const expectedCards = context.ownHand + drawCount;
      const cardsLeft = expectedCards - discardCount;
      risk += cardsLeft <= 0 ? 9 : cardsLeft === 1 ? 1 : 0.5;
    } else {
      risk += context.ownHand <= 1 ? 9 : 3;
    }
  }

  if (/\btribute\b.{0,40}\bmonster\b/.test(normalized)) {
    recognized = true;
    risk += context.ownMonsters <= 1 ? 10 : 3;
  }

  if (/\bbanish\b.{0,50}\b(?:your )?graveyard\b|\bbanish\b.{0,50}\bgy\b/.test(normalized)) {
    recognized = true;
    risk += context.ownGraveyard <= 1 ? 6 : 2;
  }

  if (!recognized) return undefined;
  return resource * profile.resourceWeight
    + board * profile.positionWeight
    + threat * profile.threatWeight
    + future * profile.futureWeight
    - risk * profile.riskWeight;
}

/**
 * A Heads/Tails SELECT_OPTION is strategic only when the active official card text describes
 * both outcomes in a way this bounded evaluator can rank. Otherwise the caller uses a fair seeded guess.
 */
export function scoreCpuCoinCall(
  cardText: string,
  context: CpuOptionalChoiceContext,
  difficulty: Difficulty,
): { heads: number; tails: number } | undefined {
  if (typeof cardText !== 'string') return undefined;
  const headsMatch = /\bheads\s*:\s*([\s\S]*?)(?=\btails\s*:|$)/i.exec(cardText);
  const tailsMatch = /\btails\s*:\s*([\s\S]*?)(?=\bheads\s*:|$)/i.exec(cardText);
  if (!headsMatch?.[1] || !tailsMatch?.[1]) return undefined;
  const heads = scoreCpuOptionalEffectText(headsMatch[1], context, difficulty);
  const tails = scoreCpuOptionalEffectText(tailsMatch[1], context, difficulty);
  if (heads === undefined || tails === undefined || heads === tails) return undefined;
  return { heads, tails };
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
