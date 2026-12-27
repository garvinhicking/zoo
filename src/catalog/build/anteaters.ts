import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* The snout of an anteater: a long tube that is far thinner than the grid, with a tiny mouth at its end. */

export interface TubeMuzzleOptions {
  surface: SurfaceId;
  /** Colour of the tube, if not that of the surface. */
  color?: number;
  /** Length in metres and radius at the root. */
  length: number;
  radius: number;
  /** How far the end lies below the root, in metres. */
  droop?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Long, tapering tube that bends down a little. Only its root is skin; the tube is a closed detail, and so is the
 * small lower jaw below its end. The jaw hinges close to the tip: the mouth opens by a finger's width, enough for a
 * long tongue, and no cleft runs back through the head.
 */
export function tubeMuzzle({ surface, color = surfaceOf(surface).color, length: l, radius: r, droop = 0, form, coat, motion }: TubeMuzzleOptions): PartDef {
  const at = (t: number, y = 0): Vec3 => [0, y - droop * t * t, l * t];
  const hinge = at(0.72, -r * 0.3);
  const limb = (bone: string, points: Vec3[], radii: number[], flat = 1): DetailDef => ({ kind: 'limb', bone, color, gloss: 0.06, flat, points, radii });
  return {
    traits: { form, surface: coat, motion },
    blend: 0.1,
    surface,
    motion: { frequency: 0.4, amplitude: 2, open: 0 },
    jaw: { bone: 'jaw', hinge, restAngle: 34, lip: -0.5 },
    bones: [
      { name: 'snout', at: [0, 0.02, 0] },
      { name: 'jaw', at: hinge },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.01, -0.12], to: at(0.16), radii: [r * 1.45, r * 1.08] },
      // The jaw needs skin of its own, or the animal has no place for a beard. It lies hidden in the root.
      { kind: 'capsule', bone: 'jaw', from: [0, -0.01, -0.1], to: at(0.1, -0.01), radii: [r * 0.7, r * 0.6] },
    ],
    details: [
      limb('snout', [at(0.02), at(0.2), at(0.45), at(0.7), at(0.9), at(0.98), at(1.01)], [r * 1.06, r, r * 0.86, r * 0.72, r * 0.62, r * 0.58, r * 0.4]),
      // The dark tip. A nose of skin would be an island of its own so far from the head, and the mesh drops such islands.
      { kind: 'ball', bone: 'snout', color: 0x1c1716, center: at(1.02, r * 0.06), radii: [r * 0.36, r * 0.34, r * 0.3] },
      // The lower jaw: a thin strip below the last quarter.
      limb('jaw', [at(0.68, -r * 0.3), at(0.8, -r * 0.42), at(0.92, -r * 0.4), at(0.99, -r * 0.3)], [r * 0.4, r * 0.42, r * 0.38, r * 0.24], 0.7),
    ],
    bed: { points: [at(0.74, -r * 0.3), at(0.86, -r * 0.3), at(0.97, -r * 0.3)], widths: [r * 0.3, r * 0.3, r * 0.24], thickness: r * 0.16 },
    noseAnchor: { bone: 'snout', at: at(1.0, r * 0.3) },
  };
}
