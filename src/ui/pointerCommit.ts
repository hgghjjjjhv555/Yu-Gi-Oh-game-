/** Minimal pointer shape shared by Phaser release handlers. */
export interface PointerReleaseLike {
  wasCanceled?: boolean;
}

/**
 * Phaser normalizes a browser touchcancel into pointerup / pointerupoutside.
 * Those events end a gesture, but must never commit the action that a tap would.
 */
export function isPointerReleaseValid(pointer: PointerReleaseLike): boolean {
  return pointer.wasCanceled !== true;
}
