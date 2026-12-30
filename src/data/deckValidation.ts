import { CARD_MAP } from '../ocgcore/catalog';
import { validateDeck } from './decks';
import type { DeckList } from '../engine/duel';

/** Validates a deck payload locally; callers may separately choose whether to enforce the active banlist. */
export function validDeck(value: unknown, banlist = true): value is DeckList {
  if (!value || typeof value !== 'object') return false;
  const deck = value as DeckList;
  return Array.isArray(deck.main) && Array.isArray(deck.extra) && deck.main.length <= 60 && deck.extra.length <= 15
    && [...deck.main, ...deck.extra].every(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(CARD_MAP, id))
    && !validateDeck(deck, { enforceBanlist: banlist }).length;
}
