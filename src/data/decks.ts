import type { DeckList } from '../engine/duel';
import type { Difficulty } from '../engine/ai';
import type { CardDef } from '../engine/types';
import { CARD_MAP, cardIdentityKey, copyLimit, getCard, isExtraDeckCard, NO_DUEL_DATA } from '../ocgcore/catalog';
import { PREMADE, PREVIOUS_PREMADE } from './premadeDecks';
import { t } from '../i18n';
import { cardName } from '../i18n/cards';

export interface Opponent { id: string; name: string; title: string; art: string; ace: string; style: string; deck: DeckList; suggested: Difficulty }

// Anime debut order, with same-episode characters grouped together.
const appearanceOrder = [
  'yugi', 'joey', 'kaiba', 'pegasus', 'weevil', 'rex', 'mai', 'bakura', 'mako', 'panik', 'keith', 'bonz',
  'paradox', 'rebecca', 'exodia', 'marik', 'espa', 'odion', 'ishizu', 'orichalcos',
  'jaden', 'syrus', 'chumley', 'bastion', 'chazz', 'alexis', 'crowler', 'zane',
  'titan', 'atticus', 'camula', 'zaloog', 'amnael', 'kagemaru', 'aster', 'sartorius', 'tyranno', 'jaden-neos', 'jesse', 'axel', 'adrian',
];
const appearanceRank = new Map(appearanceOrder.map((id, index) => [id, index]));
export const OPPONENTS: Opponent[] = PREMADE.map(opponent => structuredClone(opponent))
  .sort((a, b) => (appearanceRank.get(a.id) ?? Infinity) - (appearanceRank.get(b.id) ?? Infinity));
export const STARTERS: Record<string, DeckList> = Object.fromEntries(PREMADE.map(opponent => [opponent.name, structuredClone(opponent.deck)]));

/** Sort deck entries without assuming that old local saves still resolve in the current catalog. */
export function sortDeckIds(ids: readonly string[]): string[] {
  const order: Record<CardDef['kind'], number> = { monster: 0, spell: 1, trap: 2 };
  return [...ids].sort((a, b) => {
    const ca = CARD_MAP[a], cb = CARD_MAP[b];
    if (!ca || !cb) return ca ? -1 : cb ? 1 : a.localeCompare(b);
    return order[ca.kind] - order[cb.kind] || (cb.lv ?? 0) - (ca.lv ?? 0) || ca.name.localeCompare(cb.name);
  });
}

/** Count only catalog-resolved cards; missing legacy IDs remain in the deck for explicit repair. */
export function countDeckKind(ids: readonly string[], kind: CardDef['kind']): number {
  return ids.filter(id => CARD_MAP[id]?.kind === kind).length;
}

/** 2004-style deck rules: 40-60 main, up to 15 Fusion Deck, 3 copies max (or the card's limit/banlist). */
export function validateDeck(d: DeckList, opts: { enforceBanlist?: boolean } = {}): string[] {
  const enforceBanlist = opts.enforceBanlist ?? true;
  const errs: string[] = [];
  if (d.main.length < 40) errs.push(t('Main Deck has {n} cards (minimum 40).', { n: d.main.length }));
  if (d.main.length > 60) errs.push(t('Main Deck has {n} cards (maximum 60).', { n: d.main.length }));
  if (d.extra.length > 15) errs.push(t('Fusion Deck has {n} cards (maximum 15).', { n: d.extra.length }));
  const counts = new Map<string, { card: CardDef; count: number }>();
  for (const id of [...d.main, ...d.extra]) {
    if (!CARD_MAP[id]) { errs.push(t('Unknown card "{id}".', { id })); continue; }
    const card = getCard(id);
    if (NO_DUEL_DATA.has(id)) errs.push(t('{card} cannot be used in duels.', { card: cardName(card) }));
    const key = cardIdentityKey(id);
    const current = counts.get(key);
    if (current) current.count++;
    else counts.set(key, { card, count: 1 });
  }
  for (const id of d.main) if (CARD_MAP[id] && isExtraDeckCard(getCard(id))) errs.push(t('{card} belongs in the Fusion Deck.', { card: cardName(getCard(id)) }));
  for (const id of d.extra) if (CARD_MAP[id] && !isExtraDeckCard(getCard(id))) errs.push(t('{card} cannot be in the Fusion Deck.', { card: cardName(getCard(id)) }));
  for (const { card, count } of counts.values()) {
    const limit = copyLimit(card, enforceBanlist);
    if (count > limit) errs.push(t('{card}: {n} copies (limit {limit}).', { card: cardName(card), n: count, limit }));
  }
  return [...new Set(errs)];
}

const KEY = 'arcana-duel.ygo.decks.premade-v2';
const SEL = 'arcana-duel.ygo.selected.premade-v2';

const SEEN = 'arcana-duel.ygo.starters-seen.premade-v2';

function isDeckList(value: unknown): value is DeckList {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const candidate = value as { main?: unknown; extra?: unknown };
  return Array.isArray(candidate.main) && Array.isArray(candidate.extra)
    && [...candidate.main, ...candidate.extra].every(id => typeof id === 'string' && id.length > 0 && id.length <= 64);
}

function deckMap(source: Record<string, DeckList>): Record<string, DeckList> {
  // A null prototype keeps user-chosen names such as "__proto__" from changing the map's prototype.
  return Object.assign(Object.create(null) as Record<string, DeckList>, source);
}

export function loadDecks(): Record<string, DeckList> {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage unavailable */ }
  if (raw) {
    try {
      const source: unknown = JSON.parse(raw);
      if (source && typeof source === 'object' && !Array.isArray(source)) {
        const parsed = Object.create(null) as Record<string, DeckList>;
        for (const [name, deck] of Object.entries(source)) if (isDeckList(deck)) parsed[name] = deck;
        if (Object.keys(parsed).length) {
          // A corrupt starter-seen marker must not discard otherwise valid custom decks.
          let seenValue: unknown;
          try { seenValue = JSON.parse(localStorage.getItem(SEEN) ?? '[]'); } catch { seenValue = []; }
          const seen = new Set<string>(Array.isArray(seenValue) ? seenValue.filter((name): name is string => typeof name === 'string') : []);
          let added = false;
          // Remove only the empty legacy placeholder; a player may have a custom deck with this name.
          const removedGravekeeper = parsed['Gravekeeper'];
          if (removedGravekeeper && removedGravekeeper.main.length === 0 && removedGravekeeper.extra.length === 0) {
            delete parsed['Gravekeeper'];
            added = true;
          }
          for (const previous of PREVIOUS_PREMADE) {
            const saved = parsed[previous.name];
            if (!saved) continue;
            const sameCards = (left: string[], right: string[]) => JSON.stringify([...left].sort()) === JSON.stringify([...right].sort());
            if (sameCards(saved.main, previous.deck.main) && sameCards(saved.extra, previous.deck.extra)) {
              const updated = STARTERS[previous.name];
              if (!sameCards(saved.main, updated.main) || !sameCards(saved.extra, updated.extra)) {
                parsed[previous.name] = structuredClone(updated);
                added = true;
              }
            }
          }
          for (const [name, deck] of Object.entries(STARTERS)) {
            if (seen.has(name)) continue;
            if (!Object.prototype.hasOwnProperty.call(parsed, name)) { parsed[name] = structuredClone(deck); added = true; }
            seen.add(name);
          }
          // Persist migrated decks before recording the migration marker. If storage rejects the deck write
          // (for example quota exhaustion), leaving SEEN untouched lets the next launch retry the migration.
          if (!added || saveDecks(parsed)) {
            try { localStorage.setItem(SEEN, JSON.stringify([...seen])); } catch { /* a marker failure must not discard loaded decks */ }
          }
          return parsed;
        }
      }
    } catch { /* invalid JSON: fall back to starter decks */ }
  }
  try { localStorage.setItem(SEEN, JSON.stringify(Object.keys(STARTERS))); } catch { /* ignore */ }
  return deckMap(structuredClone(STARTERS));
}

/** Persist a structurally valid deck collection; report failure so the editor never claims an unsaved change succeeded. */
export function saveDecks(decks: Record<string, DeckList>): boolean {
  if (!decks || typeof decks !== 'object' || Array.isArray(decks) || !Object.keys(decks).length
      || Object.values(decks).some(deck => !isDeckList(deck))) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify(decks));
    return true;
  } catch { return false; }
}

export function selectedDeck(): string {
  try { return localStorage.getItem(SEL) ?? Object.keys(STARTERS)[0]; } catch { return Object.keys(STARTERS)[0]; }
}
export function setSelectedDeck(name: string) {
  try { localStorage.setItem(SEL, name); } catch { /* ignore */ }
}
