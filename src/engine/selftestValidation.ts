import type { Card, DeckList } from './duel';

/**
 * A Ritual operation may name one exact Ritual Monster or use a predicate to describe
 * a legal class of Ritual Monsters (for example, any DARK Ritual Monster).
 * Evaluate predicates against real engine Card instances supplied by the caller.
 */
export function hasRitualMonsterTarget(
  target: string | ((card: Card) => boolean),
  candidates: readonly Card[],
): boolean {
  return candidates.some(card => card.def.kind === 'monster'
    && card.def.mtype === 'ritual'
    && (typeof target === 'string' ? card.def.name === target : target(card)));
}

/** A deck is only executable in the legacy simulator when every ID belongs to its own card pool.
 * OCGCore premades are validated separately and must not be fed to the legacy engine by accident.
 */
export function isDeckSupportedByCardPool(deck: DeckList, availableCardIds: ReadonlySet<string>): boolean {
  return [...deck.main, ...deck.extra].every(id => availableCardIds.has(id));
}
