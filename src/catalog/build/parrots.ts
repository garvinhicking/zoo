import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';
import { feather } from './wings';

/* Parts of a parrot: its climbing foot, its long tail and the three colours of its wings. */

const RAD = Math.PI / 180;
const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

export interface ClimbFootOptions {
  surface: SurfaceId;
  size?: number;
  nail?: number;
  form: string;
  coat: string;
  /** Radius of the ankle for which the foot is made. */
  wrist: number;
}

/** Foot of a parrot: two toes point forwards and two backwards, so that it grips a branch like a hand. */
export function climbFoot({ surface, size: s = 1, nail = 0x2b2421, form, coat, wrist }: ClimbFootOptions): PartDef {
  const { color } = surfaceOf(surface);
  const toe = (angle: number, long: number, x: number): DetailDef[] => {
    const at = (d: number, h: number): Vec3 => [(x + Math.sin(angle * RAD) * d) * s, h * s, Math.cos(angle * RAD) * d * s];
    return [
      { kind: 'limb', bone: 'foot', color, flat: 1, points: [at(0, 0.036), at(long * 0.5, 0.04), at(long, 0.024)], radii: [0.027 * s, 0.025 * s, 0.021 * s] },
      { kind: 'tube', bone: 'foot', color: nail, points: [at(long + 0.006, 0.03), at(long + 0.04, 0.026), at(long + 0.062, 0.003)], radii: [0.014 * s, 0.01 * s, 0.0015] },
    ];
  };
  return {
    traits: { form, surface: coat, motion: 'Folgt dem Bein' },
    surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [{ kind: 'capsule', bone: 'foot', from: [0, 0.036 * s, 0], to: [0, 0.032 * s, 0.02 * s], radii: [0.038 * s, 0.032 * s] }],
    details: [...toe(-14, 0.17, -0.012), ...toe(16, 0.15, 0.012), ...toe(164, 0.13, 0.014), ...toe(-166, 0.11, -0.012)],
    foot: { neck: [0.035 * s, 0], radius: 0.036 * s, wrist },
  };
}

export interface LongTailOptions {
  surface: SurfaceId;
  size?: number;
  /** Colours of the feathers from the middle to the sides, and of their tips. */
  colors: readonly number[];
  tip: number;
  /** Degrees by which the feathers point down behind the body. */
  drop?: number;
  form: string;
  coat: string;
  motion?: string;
}

/**
 * Tail of a macaw: a narrow bundle of very long feathers that lie on each other like the blades of a closed fan, the
 * middle ones longest. They are arched like a roof, so that the tail is not a line from the side.
 */
export function longTail({ surface, size: s = 1, colors, tip, drop = 50, form, coat, motion = 'Wippt, fächert sich beim Bremsen' }: LongTailOptions): PartDef {
  const [sin, cos] = [Math.sin(drop * RAD), Math.cos(drop * RAD)];
  // The rump runs out into a long wedge along the feathers, so that the tail has a body where it leaves the back.
  const at: Vec3[] = [[0, 0, 0.12 * s], [0, -0.02 * s, -0.1 * s], [0, (-0.02 - 0.5 * sin) * s, (-0.1 - 0.5 * cos) * s]];
  const radii = [0.2, 0.16, 0.055].map((r) => r * s);
  const details: DetailDef[] = [];
  // From the outside to the middle, so that the longest feathers lie on top.
  for (let i = 3; i >= -3; i--) {
    const u = i / 3;
    const k = Math.abs(i);
    const long = (2.05 - 0.42 * k) * s;
    const color = colors[Math.min(colors.length - 1, k)];
    const dark = k % 2 ? 0.9 : 1;
    const dir: Vec3 = [Math.sin(u * 0.16), -sin - 0.07 * k, -cos];
    const size = Math.hypot(...dir);
    details.push(feather('seg1', shade(color, dark), shade(tip, dark), [u * 0.07 * s, (0.03 - 0.035 * k) * s, -0.02 * s], dir.map((v) => v / size) as unknown as Vec3, long, (0.24 - 0.02 * k) * s, 0.3, [0.6 * u, cos, -sin], 0.012 * long));
  }
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.4, amplitude: 6 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details,
  };
}

/**
 * Paints feathered wings in three bands, as on a macaw: the small feathers of the shoulder keep their colour, the row
 * of short feathers behind them gets `middle`, the long flight feathers `flight`. `wings` lists, for each third of the
 * span, one covering surface and then a long and a short feather in turn.
 */
export function bandedWings(wings: PartDef, middle: number, flight: number, flightTip: number): PartDef {
  const perThird = (wings.details ?? []).length / 3;
  return {
    ...wings,
    details: (wings.details ?? []).map((detail, i): DetailDef => {
      const k = i % perThird;
      if (k === 0 || detail.kind !== 'sheet') return detail;
      const dark = Math.floor((k - 1) / 2) % 2 ? 0.9 : 1;
      return k % 2 === 1 ? { ...detail, color: shade(flight, dark), tipColor: shade(flightTip, dark) } : { ...detail, color: shade(middle, dark), tipColor: shade(middle, dark * 0.9) };
    }),
  };
}
