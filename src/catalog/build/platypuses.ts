import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* The bill of a platypus: broad, flat and soft like dark leather, with a shield that runs up onto the forehead. */

export interface LeatherBillOptions {
  /** Fur around the root of the bill. */
  surface: SurfaceId;
  color: number;
  /** Colour of the lower half. */
  under: number;
  length: number;
  /** Half width at the widest place. */
  width: number;
  open?: number;
  form: string;
  coat?: string;
  motion?: string;
}

/**
 * Bill of a platypus. It is as wide as the head from its root on and ends in a wide bow, unlike the bill of a duck,
 * which is narrow at the face. A flap of the same leather lies on the forehead above its root. Only the root is skin:
 * both halves are flat blades, because the grid cannot show anything that thin.
 */
export function leatherBill({ surface, color, under, length: l, width: w, open = 0, form, coat = 'Weiches, dunkles Leder', motion = 'Gründelt und tastet im Schlamm' }: LeatherBillOptions): PartDef {
  const across: [Vec3, Vec3] = [[1, 0, 0], [0, 1, 0]];
  const blade = (bone: string, own: number, points: Vec3[], radii: number[], widths: number[]): DetailDef => ({ kind: 'limb', bone, color: own, gloss: 0.22, points, radii, widths, across });
  return {
    traits: { form, surface: coat, motion },
    blend: 0.05,
    surface,
    motion: { frequency: 0.6, amplitude: Math.max(1.2, open * 0.8), open },
    jaw: { bone: 'jaw', hinge: [0, -0.02, 0], restAngle: 34, lip: -0.5 },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, 0] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.03, -0.12], to: [0, 0.03, -0.02], radii: [w * 0.8, w * 0.7] },
      { kind: 'capsule', bone: 'jaw', from: [0, -0.05, -0.12], to: [0, -0.05, -0.02], radii: [w * 0.7, w * 0.55] },
    ],
    details: [
      blade('snout', color, [[0, 0.03, -0.06], [0, 0.03, l * 0.15], [0, 0.02, l * 0.4], [0, 0.012, l * 0.65], [0, 0.006, l * 0.84], [0, 0.002, l * 0.95], [0, 0, l]], [w * 0.42, w * 0.4, w * 0.36, w * 0.32, w * 0.28, w * 0.22, w * 0.1], [w * 0.84, w * 0.9, w * 0.96, w, w * 0.96, w * 0.78, w * 0.4]),
      // The shield: a flap that stands up from the root of the bill and leans against the forehead.
      { kind: 'limb', bone: 'snout', color, gloss: 0.22, points: [[0, 0.0, l * 0.08], [0, 0.07, 0.02], [0, 0.15, -0.035], [0, 0.2, -0.07]], radii: [0.03, 0.03, 0.026, 0.014], widths: [w * 0.9, w * 0.98, w * 0.8, w * 0.4], across: [[1, 0, 0], [0, 0.45, 0.9]] },
      ...[1, -1].map((side): DetailDef => ({ kind: 'ball', bone: 'snout', color: 0x14100f, center: [w * 0.22 * side, 0.012 + w * 0.2, l * 0.7], radii: [w * 0.07, 0.012, w * 0.11] })),
      blade('jaw', under, [[0, -0.07, -0.06], [0, -0.07, l * 0.25], [0, -0.065, l * 0.58], [0, -0.06, l * 0.84], [0, -0.055, l * 0.93]], [w * 0.26, w * 0.24, w * 0.2, w * 0.16, w * 0.08], [w * 0.7, w * 0.76, w * 0.82, w * 0.74, w * 0.4]),
    ],
    bed: { points: [[0, -0.035, 0], [0, -0.03, l * 0.3], [0, -0.028, l * 0.6]], widths: [w * 0.5, w * 0.5, w * 0.4], thickness: w * 0.12 },
    noseAnchor: { bone: 'snout', at: [0, 0.03 + w * 0.3, l * 0.5] },
  };
}
