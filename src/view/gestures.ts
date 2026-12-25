/** Radius in CSS pixels; gives a touch target of at least 44 by 44 pixels. */
export const HIT_RADIUS = 26;
const DRAG_THRESHOLD = 9;
const TAP_MILLISECONDS = 700;

export interface HotSpot<Id> {
  id: Id;
  x: number;
  y: number;
}

export function pickHotSpot<Id>(spots: readonly HotSpot<Id>[], x: number, y: number): Id | null {
  let best: Id | null = null;
  let bestDistance = HIT_RADIUS;
  for (const spot of spots) {
    const distance = Math.hypot(spot.x - x, spot.y - y);
    if (distance <= bestDistance) {
      best = spot.id;
      bestDistance = distance;
    }
  }
  return best;
}

export type Gesture =
  | { kind: 'tap'; x: number; y: number }
  | { kind: 'drag'; dx: number; dy: number }
  | { kind: 'pinch'; factor: number };

interface Pointer {
  x: number;
  y: number;
}

/** Turns raw pointer events into taps, drags and pinches. */
export class GestureTracker {
  private readonly pointers = new Map<number, Pointer>();
  private start = { x: 0, y: 0, time: 0 };
  private moved = false;

  down(id: number, x: number, y: number, time: number): void {
    if (this.pointers.size === 0) {
      this.start = { x, y, time };
      this.moved = false;
    } else {
      this.moved = true;
    }
    this.pointers.set(id, { x, y });
  }

  move(id: number, x: number, y: number): Gesture | null {
    const pointer = this.pointers.get(id);
    if (!pointer) return null;
    if (this.pointers.size === 2) {
      const before = this.spread();
      this.pointers.set(id, { x, y });
      const after = this.spread();
      return before > 0 && after > 0 ? { kind: 'pinch', factor: before / after } : null;
    }
    if (!this.moved && Math.hypot(x - this.start.x, y - this.start.y) < DRAG_THRESHOLD) return null;
    this.moved = true;
    this.pointers.set(id, { x, y });
    return this.pointers.size === 1 ? { kind: 'drag', dx: x - pointer.x, dy: y - pointer.y } : null;
  }

  up(id: number, time: number): Gesture | null {
    if (!this.pointers.delete(id)) return null;
    if (this.moved || this.pointers.size > 0 || time - this.start.time > TAP_MILLISECONDS) return null;
    return { kind: 'tap', x: this.start.x, y: this.start.y };
  }

  cancel(id: number): void {
    this.pointers.delete(id);
    this.moved = true;
  }

  private spread(): number {
    const [a, b] = [...this.pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
}
