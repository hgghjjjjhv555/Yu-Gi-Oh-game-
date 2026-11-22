/**
 * Recognizes a single-finger vertical drag without treating taps or horizontal gestures as scrolling.
 * Coordinates are supplied in the same space by the caller (Phaser world coordinates in the duel UI).
 */
export class TouchScrollGesture {
  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private lastY = 0;
  private axis: 'pending' | 'vertical' | 'rejected' = 'pending';

  constructor(private readonly slop = 16, private readonly verticalBias = 1.15) {}

  start(pointerId: number, x: number, y: number, isTouch: boolean): boolean {
    if (!isTouch || this.pointerId !== null) return false;
    this.pointerId = pointerId;
    this.startX = x;
    this.startY = y;
    this.lastY = y;
    this.axis = 'pending';
    return true;
  }

  /** Returns finger delta-Y only after a vertical gesture is recognized. */
  move(pointerId: number, x: number, y: number): number | null {
    if (this.pointerId !== pointerId || this.axis === 'rejected') return null;
    const dx = x - this.startX;
    const dy = y - this.startY;
    if (this.axis === 'pending') {
      if (Math.hypot(dx, dy) < this.slop) return null;
      if (Math.abs(dx) > Math.abs(dy) * this.verticalBias) {
        this.axis = 'rejected';
        return null;
      }
      this.axis = 'vertical';
      this.lastY = y;
      return dy;
    }
    const delta = y - this.lastY;
    this.lastY = y;
    return delta;
  }

  isDragging(pointerId?: number): boolean {
    return this.axis === 'vertical' && (pointerId === undefined || this.pointerId === pointerId);
  }

  end(pointerId: number): boolean {
    if (this.pointerId !== pointerId) return false;
    this.reset();
    return true;
  }

  cancel(pointerId?: number): boolean {
    if (this.pointerId === null || (pointerId !== undefined && this.pointerId !== pointerId)) return false;
    this.reset();
    return true;
  }

  private reset() {
    this.pointerId = null;
    this.axis = 'pending';
  }
}


interface TouchScrollPointer {
  id: number;
  worldX: number;
  worldY: number;
  wasTouch: boolean;
  wasCanceled?: boolean;
}

type TouchScrollListener = (pointer: TouchScrollPointer) => void;
interface TouchScrollEvents {
  on(event: string, listener: (...args: any[]) => void): unknown;
  off(event: string, listener: (...args: any[]) => void): unknown;
}
/** Run cleanup when either the owning object is destroyed or its scene shuts down. */
export function bindSceneScopedCleanup(
  sceneEvents: TouchScrollEvents,
  cleanup: () => void,
  owner?: TouchScrollEvents,
): () => void {
  let active = true;
  const dispose = () => {
    if (!active) return;
    active = false;
    owner?.off('destroy', dispose);
    sceneEvents.off('shutdown', dispose);
    cleanup();
  };
  owner?.on('destroy', dispose);
  sceneEvents.on('shutdown', dispose);
  return dispose;
}

/** Bind a scroll gesture to a hit zone while tracking movement and release on scene input. */
export function bindTouchScrollToZone(
  zone: TouchScrollEvents,
  input: TouchScrollEvents,
  sceneEvents: TouchScrollEvents,
  onScroll: (fingerDeltaY: number) => void,
): () => void {
  const gesture = new TouchScrollGesture(16, 1.15);
  const down: TouchScrollListener = (pointer) => {
    gesture.start(pointer.id, pointer.worldX, pointer.worldY, pointer.wasTouch);
  };
  const move: TouchScrollListener = (pointer) => {
    const delta = gesture.move(pointer.id, pointer.worldX, pointer.worldY);
    if (delta !== null) onScroll(delta);
  };
  // Phaser maps DOM touchcancel to its normalized pointerup / pointerupoutside path.
  const end: TouchScrollListener = (pointer) => {
    if (pointer.wasCanceled) gesture.cancel(pointer.id);
    else gesture.end(pointer.id);
  };

  zone.on('pointerdown', down);
  input.on('pointermove', move);
  input.on('pointerup', end);
  input.on('pointerupoutside', end);
  return bindSceneScopedCleanup(sceneEvents, () => {
    zone.off('pointerdown', down);
    input.off('pointermove', move);
    input.off('pointerup', end);
    input.off('pointerupoutside', end);
    gesture.cancel();
  }, zone);
}
