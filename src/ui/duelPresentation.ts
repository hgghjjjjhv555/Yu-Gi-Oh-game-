/** Presentation-only classification for actions already authorised by the live OCGCore prompt. */
export type DuelMenuMode = 'details' | 'attack' | 'position' | 'tribute' | 'summon' | 'extra' | 'spell' | 'trap' | 'activation' | 'set' | 'effect';
export interface DuelMenuCard { kind: 'monster' | 'spell' | 'trap'; zone: string; faceUp: boolean; }
export interface DuelMenuAction { a: string; tributes?: number; }
/** Fit an upright or rotated real card into a projected tile without distorting its aspect ratio. */
export function fitCardToZone(tileWidth: number, tileHeight: number, cardWidth: number, cardHeight: number, renderedScale: number, fill = 0.94): number {
  if (tileWidth <= 0 || tileHeight <= 0 || cardWidth <= 0 || cardHeight <= 0 || renderedScale <= 0) return 0;
  return Math.min(1, (tileHeight * fill) / (cardHeight * renderedScale), (tileWidth * fill) / (cardWidth * renderedScale));
}
/** Choose a contextual heading; supplied action objects continue to go directly to the duel engine. */
export function duelMenuMode(card: DuelMenuCard, actions: readonly DuelMenuAction[]): DuelMenuMode {
  const available = actions.filter(action => action.a !== 'phase');
  if (!available.length) return 'details';
  if (card.zone === 'mzone' && available.some(action => action.a === 'attack')) return 'attack';
  if (card.zone === 'mzone' && available.some(action => action.a === 'pos')) return 'position';
  if (card.zone === 'extra' && available.some(action => action.a === 'ss')) return 'extra';
  if (card.zone === 'hand' && card.kind === 'monster' && available.some(action => action.a === 'summon' || action.a === 'mset')) {
    if (available.some(action => (action.a === 'summon' || action.a === 'mset') && (action.tributes ?? 0) > 0)) return 'tribute';
    if (available.some(action => action.a === 'summon')) return 'summon';
    return 'set';
  }
  if (card.zone === 'szone' && !card.faceUp && available.some(action => action.a === 'act')) return 'activation';
  if (card.zone === 'hand' && card.kind === 'spell' && available.some(action => action.a === 'act')) return 'spell';
  if (card.zone === 'hand' && card.kind === 'trap' && available.some(action => action.a === 'act')) return 'trap';
  if (available.every(action => action.a === 'sset' || action.a === 'mset')) return 'set';
  return 'effect';
}
