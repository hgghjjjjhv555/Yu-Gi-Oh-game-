export interface PlayerHintEvent {
  descriptionId: bigint;
  text?: string;
  active: boolean;
}

/** Apply a Core PLAYER_HINT add/remove without losing its full 64-bit identity. */
export function applyPlayerHint(
  current: ReadonlyMap<string, string>,
  event: PlayerHintEvent,
  fallback: string,
): Map<string, string> {
  const next = new Map(current);
  const id = event.descriptionId.toString();
  if (event.active) next.set(id, event.text?.trim() || fallback);
  else next.delete(id);
  return next;
}
