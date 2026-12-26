import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

export interface FlatBillOptions {
  /** Skin around the root of the bill. */
  surface: SurfaceId;
  color: number;
  /** Colour of the nail at the tip. */
  nail: number;
  length: number;
  /** Half width at the widest place, shortly before the tip. */
  width: number;
  open?: number;
  /** See `JawDef.lip`. */
  lip?: number;
  form: string;
  coat?: string;
  motion?: string;
}

/**
 * Bill of a duck: wide and flat like a spatula, high at its root and round at its end. A flat form is thinner than the
 * grid, so only the root is skin and both halves are blades, as with every slim beak.
 */
export function flatBill({ surface, color, nail, length: l, width: w, open = 2, lip, form, coat = 'Glattes Horn', motion = 'Schnattert' }: FlatBillOptions): PartDef {
  const across: [Vec3, Vec3] = [[1, 0, 0], [0, 1, 0]];
  const blade = (bone: string, points: Vec3[], radii: number[], widths: number[]): DetailDef => ({ kind: 'limb', bone, color, gloss: 0.4, points, radii, widths, across });
  return {
    traits: { form, surface: coat, motion },
    blend: 0.05,
    surface,
    motion: { frequency: 0.8, amplitude: Math.max(1.5, open * 0.8), open },
    jaw: { bone: 'jaw', hinge: [0, -0.02, 0], restAngle: 34, lip },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, 0] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.03, -0.12], to: [0, 0.03, -0.02], radii: [w * 0.95, w * 0.8] },
      { kind: 'capsule', bone: 'jaw', from: [0, -0.06, -0.12], to: [0, -0.06, -0.02], radii: [w * 0.8, w * 0.6] },
    ],
    details: [
      // The upper half falls from the forehead in a hollow line and is widest just before its round end.
      blade('snout', [[0, 0.05, -0.05], [0, 0.04, l * 0.2], [0, 0.012, l * 0.5], [0, 0.0, l * 0.78], [0, -0.004, l * 0.94], [0, -0.008, l]], [w * 0.62, w * 0.5, w * 0.3, w * 0.22, w * 0.2, w * 0.16], [w * 0.74, w * 0.78, w * 0.86, w, w * 0.9, w * 0.55]),
      { kind: 'ball', bone: 'snout', color: nail, center: [0, -0.002, l * 1.02], radii: [w * 0.26, w * 0.13, w * 0.2] },
      blade('jaw', [[0, -0.05, -0.05], [0, -0.05, l * 0.25], [0, -0.045, l * 0.6], [0, -0.04, l * 0.88]], [w * 0.36, w * 0.28, w * 0.2, w * 0.14], [w * 0.62, w * 0.66, w * 0.76, w * 0.6]),
    ],
    bed: { points: [[0, -0.035, 0], [0, -0.03, l * 0.3], [0, -0.028, l * 0.6]], widths: [w * 0.5, w * 0.5, w * 0.4], thickness: w * 0.14 },
    noseAnchor: { bone: 'snout', at: [0, 0.03 + w * 0.5, l * 0.16] },
  };
}

/** Two feathers that roll up over the tail of a drake. `bone` is the one that carries the tail feathers. */
export function curlFeathers(bone: string, color: number, size: number): DetailDef[] {
  return [0.035, -0.035].map((x, k): DetailDef => {
    const r = (0.115 - 0.02 * k) * size;
    const points = Array.from({ length: 9 }, (_, i): Vec3 => {
      const angle = -0.5 + (i / 8) * 4.4;
      // Up from the rump, over to the front and down again.
      return [x * size, 0.04 * size + r - Math.cos(angle) * r, -0.14 * size - Math.sin(angle) * r * 0.9];
    });
    return { kind: 'limb', bone, color, gloss: 0.3, points, radii: points.map((_, i) => (0.012 - 0.0008 * i) * size), widths: points.map((_, i) => (0.05 - 0.004 * i) * size), across: [[1, 0, 0], [0, 0, 1]] };
  });
}

/** Darker tone of a surface. */
export const darker = (surface: SurfaceId, by: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((surfaceOf(surface).color >> shift) & 255) * by)) << shift), 0);
