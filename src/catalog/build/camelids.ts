import { surfaceOf } from '../surfaces';
import type { PartDef, SurfaceId, Vec3 } from '../types';

/**
 * Ear of a llama: a long blade that stands upright and bends inwards at its tip like a banana. Only its root is skin:
 * the coarse grid would turn the blade into a peg. The inner side is a second, paler blade on it.
 */
export function bananaEar(surface: SurfaceId, size: number, inner: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  const { color } = surfaceOf(surface);
  // Opens to the front and a little to the side.
  const across: [Vec3, Vec3] = [[0.87, 0, -0.5], [0.5, 0, 0.87]];
  const way: Vec3[] = [v(0.0, -0.04, 0), v(0.03, 0.07, 0), v(0.06, 0.19, -0.004), v(0.078, 0.31, -0.008), v(0.076, 0.42, -0.01), v(0.052, 0.51, -0.008), v(0.02, 0.57, -0.004), v(-0.004, 0.6, 0)];
  return {
    traits: { form, surface: coat, motion: 'Drehen sich aufmerksam, legen sich bei Ärger an' },
    surface,
    motion: { frequency: 0.7, amplitude: 9, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: v(0.03, 0.08, 0) }],
    shapes: [
      { kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.03, 0.05, 0), radii: [0.07 * size, 0.06 * size] },
      { kind: 'capsule', bone: 'base', from: v(0.0, 0, 0), to: v(0.035, 0.1, 0), radii: [0.075 * size, 0.06 * size] },
    ],
    details: [
      { kind: 'limb', bone: 'tip', color, gloss: 0.05, points: way, radii: [0.034, 0.032, 0.028, 0.024, 0.02, 0.015, 0.01, 0.005].map((r) => r * size), widths: [0.06, 0.082, 0.098, 0.1, 0.09, 0.07, 0.042, 0.012].map((w) => w * size), across },
      { kind: 'limb', bone: 'tip', color: inner, gloss: 0.05, points: way.slice(1, 7).map(([x, y, z]): Vec3 => [x + 0.016 * size, y, z + 0.024 * size]), radii: [0.012, 0.013, 0.013, 0.012, 0.009, 0.005].map((r) => r * size), widths: [0.045, 0.062, 0.066, 0.058, 0.04, 0.014].map((w) => w * size), across },
    ],
  };
}
