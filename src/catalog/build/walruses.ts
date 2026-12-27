import type { DetailDef } from '../types';

/* The tusks of a walrus. */

/**
 * Two long tusks for a mouth made by `catMouth` with the width `w` and the length `l`: they leave the upper lip below
 * the whisker pads and point straight down, a little apart at their ends. They are closed details: as skin the coarse
 * grid would thicken them until both melt into one block.
 */
export function longTusks(w: number, l: number, long: number, color: number, tip = color): DetailDef[] {
  const z = 0.5 * l;
  return [1, -1].map((side): DetailDef => ({
    kind: 'limb', bone: 'snout', color, tipColor: tip, gloss: 0.4, round: true,
    points: [[0.085 * w * side, 0.0, z - 0.04], [0.09 * w * side, -0.07 * w, z - 0.01], [(0.095 * w + 0.03 * long) * side, -0.07 * w - 0.5 * long, z + 0.03 * long], [(0.1 * w + 0.07 * long) * side, -0.07 * w - 0.9 * long, z + 0.02 * long], [(0.1 * w + 0.08 * long) * side, -0.07 * w - long, z]],
    radii: [0.05, 0.05, 0.042, 0.028, 0.012].map((r) => r * w),
  }));
}
