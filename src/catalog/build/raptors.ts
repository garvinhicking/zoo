import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';
import { feather } from './wings';

/* Parts of a small feathered dinosaur: a foot with a raised sickle claw, feathers along the arm and a fan at the end of the tail. */

const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

export interface SickleFootOptions {
  surface: SurfaceId;
  size?: number;
  nail: number;
  form: string;
  coat: string;
  /** Radius of the ankle for which the foot is made. */
  wrist: number;
}

/**
 * Foot of a raptor: it stands on two long toes, and the inner one is held up with a large claw that is bent like a
 * sickle. In units of a leg, like every foot: y above the sole, z forwards, the inner side at -X.
 */
export function sickleFoot({ surface, size: s = 1, nail, form, coat, wrist }: SickleFootOptions): PartDef {
  const { color } = surfaceOf(surface);
  const p = (x: number, y: number, z: number): Vec3 => [x * s, y * s, z * s];
  const toe = (x: number, angle: number, long: number): DetailDef[] => {
    const [sin, cos] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
    const at = (d: number, h: number): Vec3 => p(x + sin * d, h, 0.01 + cos * d);
    return [
      { kind: 'limb', bone: 'foot', color, flat: 1, points: [at(0, 0.04), at(long * 0.5, 0.042), at(long, 0.026)], radii: [0.03 * s, 0.028 * s, 0.024 * s] },
      { kind: 'tube', bone: 'foot', color: nail, points: [at(long + 0.008, 0.032), at(long + 0.04, 0.026), at(long + 0.066, 0.003)], radii: [0.016 * s, 0.011 * s, 0.0015] },
    ];
  };
  return {
    traits: { form, surface: coat, motion: 'Folgt dem Bein' },
    surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [{ kind: 'capsule', bone: 'foot', from: p(0, 0.045, 0), to: p(0, 0.038, 0.03), radii: [0.042 * s, 0.038 * s] }],
    details: [
      ...toe(0.006, 6, 0.165), ...toe(0.02, 32, 0.135),
      // The short toe at the back.
      { kind: 'limb', bone: 'foot', color, flat: 1, points: [p(-0.01, 0.045, -0.01), p(-0.02, 0.04, -0.05)], radii: [0.018 * s, 0.014 * s] },
      // The second toe never touches the ground: it rises from the foot and carries the sickle.
      { kind: 'limb', bone: 'foot', color, round: true, points: [p(-0.022, 0.045, 0.01), p(-0.034, 0.085, 0.05), p(-0.04, 0.125, 0.085)], radii: [0.027 * s, 0.025 * s, 0.023 * s] },
      { kind: 'tube', bone: 'foot', color: nail, points: [p(-0.04, 0.125, 0.085), p(-0.042, 0.165, 0.135), p(-0.043, 0.165, 0.19), p(-0.043, 0.125, 0.235), p(-0.043, 0.07, 0.25)], radii: [0.024 * s, 0.022 * s, 0.017 * s, 0.01 * s, 0.002] },
    ],
    foot: { neck: [0.05 * s, 0], radius: 0.04 * s, wrist },
  };
}

/**
 * Feathers along the lower arm, which hang back and down from it like a small wing. `from` and `to` are the ends of
 * the row on the bone, in the units of the arm.
 */
export function armFeathers(bone: string, from: Vec3, to: Vec3, long: number, color: number, tip: number, count = 6): DetailDef[] {
  return Array.from({ length: count }, (_, i): DetailDef => {
    const t = i / (count - 1);
    const root: Vec3 = [from[0] + (to[0] - from[0]) * t + 0.01, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t];
    const dark = i % 2 ? 0.88 : 1;
    // The feathers of the hand are the longest and point furthest down.
    const down = 0.25 + 0.5 * t;
    const size = Math.hypot(0.18, down, 1);
    return feather(bone, shade(color, dark), shade(tip, dark), root, [0.18 / size, -down / size, -1 / size], long * (0.7 + 0.3 * t), long * 0.34, 0.1, [1, 0, 0]);
  });
}

/** Fan of feathers at the end of a stiff tail: they lie like a shallow roof, so that the fan shows from the side as well as from above. */
export function tailFan(bone: string, end: Vec3, size: number, color: number, tip: number): DetailDef[] {
  const count = 9;
  return Array.from({ length: count }, (_, i): DetailDef => {
    const u = (i / (count - 1)) * 2 - 1;
    const angle = u * 0.75;
    const dark = i % 2 ? 0.86 : 1;
    const dir: Vec3 = [Math.sin(angle), 0.1 - 0.3 * Math.abs(u), -Math.cos(angle)];
    const long = Math.hypot(...dir);
    return feather(bone, shade(color, dark), shade(tip, dark), [end[0] + u * 0.03 * size, end[1] + 0.02 * size - Math.abs(u) * 0.03 * size, end[2] + 0.3 * size], [dir[0] / long, dir[1] / long, dir[2] / long], size * (1 - 0.3 * u * u), size * 0.3, 0.1, [0.8 * u, 1, 0]);
  });
}
