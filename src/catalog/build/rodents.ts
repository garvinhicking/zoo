import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* Parts of small round animals and of the sloth: the petal ear of a guinea pig and a foot with three large claws. */

/**
 * Ear of a guinea pig: a thin, round petal that stands off the side of the head and droops. Only the root is skin: the
 * grid would make a knob of the petal.
 */
export function petalEar(surface: SurfaceId, size: number, inner: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  const { color } = surfaceOf(surface);
  // The petal leaves the head sideways and hangs down and back; its face looks forwards and up, so that it shows from
  // the side as well as from the front. A head without neck leaves no room behind the ear.
  const across: [Vec3, Vec3] = [[0.1, 0.7, -0.7], [0.494, 0.579, 0.649]];
  const way: Vec3[] = [v(0.0, 0.02, 0.0), v(0.05, 0.028, -0.014), v(0.1, 0.03, -0.03), v(0.15, 0.018, -0.05), v(0.2, -0.006, -0.074), v(0.245, -0.04, -0.094), v(0.28, -0.085, -0.11), v(0.3, -0.12, -0.12)];
  return {
    traits: { form, surface: coat, motion: 'Zucken, schwingen nach' },
    surface,
    motion: { frequency: 0.7, amplitude: 8, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: v(0.04, 0.03, -0.04) }],
    shapes: [{ kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.03, 0.02, -0.01), radii: [0.06 * size, 0.045 * size] }],
    details: [
      { kind: 'limb', bone: 'tip', color, gloss: 0.05, points: way, radii: [0.03, 0.028, 0.026, 0.023, 0.02, 0.017, 0.013, 0.008].map((r) => r * size), widths: [0.06, 0.105, 0.14, 0.162, 0.17, 0.158, 0.12, 0.05].map((w) => w * size), across },
      // The bare inner side lies on the outer face of the petal.
      { kind: 'limb', bone: 'tip', color: inner, gloss: 0.05, points: way.slice(2, 7).map(([x, y, z]): Vec3 => [x + 0.012 * size, y + 0.014 * size, z + 0.016 * size]), radii: [0.01, 0.012, 0.013, 0.012, 0.009].map((r) => r * size), widths: [0.085, 0.11, 0.12, 0.108, 0.07].map((w) => w * size), across },
    ],
  };
}

export interface ClawFootOptions {
  surface: SurfaceId;
  size?: number;
  /** Colour of the claws. */
  nail: number;
  /** Length of the claws compared to those of a sloth. */
  claw?: number;
  /** Hangs down from an arm as a hand. */
  hand?: boolean;
  form: string;
  coat: string;
  /** Radius of the ankle for which the foot is made. */
  wrist: number;
}

/**
 * Foot of a sloth: a narrow palm in long fur and three large claws that lie side by side and bend down like hooks. The
 * claws are thick at their root and blunt at their end; thin, pointed ones read as needles.
 */
export function clawFoot({ surface, size: s = 1, nail, claw = 1, hand, form, coat, wrist }: ClawFootOptions): PartDef {
  const { color } = surfaceOf(surface);
  const hook = (x: number, long: number): DetailDef => {
    const l = long * claw;
    // Out of the fur, up over a knuckle and down to the ground in a bow.
    const way: readonly (readonly [number, number])[] = [[0, 0.05], [0.25, 0.085], [0.5, 0.095], [0.74, 0.075], [0.92, 0.04], [1, 0.012]];
    return { kind: 'limb', bone: 'foot', color: nail, gloss: 0.35, round: true, points: way.map(([t, y]): Vec3 => [x * (1 + 0.5 * t) * s, y * s, (0.06 + l * t) * s]), radii: [0.03, 0.03, 0.027, 0.022, 0.016, 0.009].map((r) => r * s) };
  };
  return {
    traits: { form, surface: coat, motion: 'Folgt dem Bein' },
    surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [{ kind: 'capsule', bone: 'foot', from: [0, 0.05 * s, -0.01 * s], to: [0, 0.046 * s, 0.05 * s], radii: [0.055 * s, 0.052 * s] }],
    details: [
      // The back of the hand, in the colour of the fur.
      { kind: 'limb', bone: 'foot', color, flat: 0.7, points: [[0, 0.05 * s, -0.01 * s], [0, 0.056 * s, 0.05 * s], [0, 0.05 * s, 0.1 * s]], radii: [0.05 * s, 0.062 * s, 0.05 * s] },
      hook(-0.036, 0.2), hook(0, 0.23), hook(0.036, 0.2),
    ],
    foot: { neck: [0.055 * s, 0], radius: 0.055 * s, wrist, hand },
  };
}
