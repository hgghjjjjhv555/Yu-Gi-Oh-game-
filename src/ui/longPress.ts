/** Maximum finger drift allowed while a long-press is being recognized. */
export const LONG_PRESS_MOVE_SLOP = 10;

/** A long press is only valid while the same pointer remains nearly stationary. */
export function shouldKeepLongPress(
  startX: number,
  startY: number,
  currentX: number,
  currentY: number,
  slop = LONG_PRESS_MOVE_SLOP,
): boolean {
  return Math.hypot(currentX - startX, currentY - startY) <= slop;
}
