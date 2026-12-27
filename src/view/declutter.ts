/** Points closer than this to a more important one vanish; those further away than the second value come back. */
const HIDE = 44;
const SHOW = 50;

export interface CrowdedPoint {
  x: number;
  y: number;
  /** The lower the more important. */
  rank: number;
  shown: boolean;
}

/** Keeps every point at least a fingertip away from all more important ones. Needs the points in order of their rank to be stable; allocates nothing. */
export function declutter(points: readonly CrowdedPoint[], order: Uint8Array | Uint16Array): void {
  // Few places change from one frame to the next, so insertion sort is the fastest.
  for (let i = 1; i < order.length; i++) {
    const moving = order[i];
    let k = i - 1;
    for (; k >= 0 && points[order[k]].rank > points[moving].rank; k--) order[k + 1] = order[k];
    order[k + 1] = moving;
  }
  for (let i = 0; i < order.length; i++) {
    const point = points[order[i]];
    if (point.rank === Infinity) {
      point.shown = false;
      continue;
    }
    const room = point.shown ? HIDE : SHOW;
    let free = true;
    for (let k = 0; k < i && free; k++) {
      const other = points[order[k]];
      if (other.shown && Math.hypot(other.x - point.x, other.y - point.y) < room) free = false;
    }
    point.shown = free;
  }
}
