/** Minimal pointer data required to decide whether a zone press is a valid tap. */
export interface ZonePointerStart {
  x: number;
  y: number;
}

export interface ZonePointerRelease {
  x: number;
  y: number;
  wasTouch: boolean;
  wasCanceled?: boolean;
}

/**
 * Phaser reports browser touch cancellation through pointerup / pointerupoutside and sets wasCanceled.
 * A canceled touch must never be committed as a zone selection, even if its last coordinates overlap.
 */
export function shouldCommitZonePointer(
  start: ZonePointerStart,
  pointer: ZonePointerRelease,
  isInside: boolean,
  touchDriftTolerance = 24,
): boolean {
  if (pointer.wasCanceled) return false;
  return isInside || (pointer.wasTouch && Math.hypot(pointer.x - start.x, pointer.y - start.y) <= touchDriftTolerance);
}
