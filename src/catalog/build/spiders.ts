import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/*
 * Legs of a spider. An animal stands on four legs at most, a spider has eight: each of its four carrying legs brings
 * a second one along, which hangs on its thigh and therefore moves with every step without carrying anything.
 */

export interface SpiderLegOptions {
  surface: SurfaceId;
  /** Surface whose colour the thin pieces take. */
  footSurface: SurfaceId;
  thick?: number;
  /** Natural length compared to an elephant: the height of the hip. */
  reach: number;
  /** Colour of the joints, which are a little thicker and darker. */
  joint: number;
  form: string;
  coat: string;
  motion: string;
}

/** Height of the ankle in the units of a leg, as for every thin leg. */
export const ANKLE = -0.94;
/** Metres per unit of a leg of natural width. */
export const UNIT = 1.75;

/**
 * Knee and foot in metres from the hip as [to the side, up, ahead], for a front leg; hind legs mirror the last one.
 * The carrying leg stays close to the body and bends little: the way from hip to foot is what a leg stretches to in the
 * air, and a knee that is folded far has no room left to fold further when the body moves over its foot. The second
 * leg carries nothing and may do what makes a spider: its knee stands above the back and its foot far outside.
 */
const CARRY = { knee: [0.4, 0.2, 0.15], foot: [0.65, 0, 0.35] } as const;
const SECOND = { hip: [-0.04, 0.1, 0.12], knee: [0.56, 0.8, 0.4], foot: [0.86, 0, 0.8] } as const;

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: Vec3): Vec3 => add([0, 0, 0], a, 1 / Math.hypot(...a));
/** Turns a point around an axis of length one. */
const turned = (p: Vec3, axis: Vec3, angle: number): Vec3 => add(add(add([0, 0, 0], p, Math.cos(angle)), cross(axis, p), Math.sin(angle)), axis, dot(axis, p) * (1 - Math.cos(angle)));

/**
 * A standing leg is not posed as it was built: the animation swings the thigh into the plane in which a knee bends
 * forwards and then turns the knee outwards around the line from hip to foot. For a leg that is splayed as far as that
 * of a spider the two turns leave the thigh in its place, but rolled around itself. Nobody sees that on a round
 * thigh, but everything else that hangs on it swings away. This gives the way back: where a point must lie in the
 * mesh so that it stands at the given place once the leg is posed. Knee and foot are those of a left leg in metres.
 */
export function standing(knee: Vec3, foot: Vec3): (point: Vec3) => Vec3 {
  const along = unit(foot);
  const bend = Math.sign(knee[2] - (foot[2] * knee[1]) / foot[1]) || 1;
  const ahead = unit(add([0, 0, bend], along, -along[2] * bend));
  const off = add(knee, along, -dot(knee, along));
  const splay = -bend * Math.atan2(dot(off, cross(along, ahead)), dot(off, ahead));
  const from = unit(knee);
  const to = unit(add(add([0, 0, 0], along, dot(knee, along)), ahead, Math.hypot(...off)));
  const axis = unit(cross(from, to));
  const angle = Math.acos(Math.max(-1, Math.min(1, dot(from, to))));
  return (point) => turned(turned(point, along, bend * splay), axis, -angle);
}

export function spiderLeg(end: 'front' | 'hind', { surface, footSurface, thick = 1, reach, joint, form, coat, motion }: SpiderLegOptions): PartDef {
  const turn = end === 'front' ? 1 : -1;
  /**
   * A point given in metres from the hip, in the units of the leg. Above the hip a leg keeps its form, below it is
   * stretched to its length: the way back keeps the pieces straight where they cross that height.
   */
  const ground = -UNIT * (reach - (ANKLE + 1));
  const ankleZ = (CARRY.foot[2] * turn) / (UNIT * reach);
  const at = ([x, y, z]: Vec3): Vec3 => {
    if (y > 0) return [x / UNIT, y / UNIT, (z * turn) / UNIT];
    if (y >= ground) return [x / UNIT, (ANKLE * y) / (UNIT * (ANKLE + 1 - reach)), (z * turn) / (UNIT * reach)];
    // Below the ankle a leg only grows with its width.
    return [x / UNIT, y / UNIT + reach - 1, (z * turn) / UNIT - ankleZ * reach + ankleZ];
  };
  const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const { color } = surfaceOf(footSurface);
  const r = (0.082 * thick) / UNIT;
  const limb = (bone: string, points: Vec3[], radii: number[]): DetailDef => ({ kind: 'limb', bone, color, gloss: 0.08, round: true, points: points.map(at), radii });
  const knob = (bone: string, center: Vec3): DetailDef => ({ kind: 'ball', bone, color: joint, center: at(center), radii: [r * 1.3, r * 1.3, r * 1.3] });
  const pair = (bones: readonly [string, string], hip: Vec3, knee: Vec3, foot: Vec3): DetailDef[] => [
    limb(bones[0], [mix(hip, knee, 0.04), mix(hip, knee, 0.3), mix(hip, knee, 0.7), knee], [r * 1.2, r * 1.3, r * 1.12, r * 1.05]),
    limb(bones[1], [mix(knee, foot, -0.04), mix(knee, foot, 0.1), mix(knee, foot, 0.35), mix(knee, foot, 0.65), mix(knee, foot, 0.9), foot], [r * 1.05, r, r * 0.9, r * 0.76, r * 0.6, r * 0.5]),
    knob(bones[1], knee),
  ];
  const knee: Vec3 = [...CARRY.knee];
  const foot: Vec3 = [CARRY.foot[0], ground, CARRY.foot[2]];
  const posed = standing([knee[0], knee[1], knee[2] * turn], [foot[0], foot[1], foot[2] * turn]);
  /** A point of the second leg, given as it shall stand, at the place where the mesh needs it. */
  const second = ([x, y, z]: Vec3): Vec3 => {
    const [a, b, c] = posed([x, y, z * turn]);
    return [a, b, c * turn];
  };
  const ankle = at(foot);
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.5, amplitude: 30 },
    bones: [{ name: 'upper', at: [0, 0, 0] }, { name: 'lower', parent: 'upper', at: at(knee) }, { name: 'foot', parent: 'lower', at: ankle }],
    shapes: [{ kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: at(mix([0, 0, 0], knee, 0.25)), radii: [r * 2.2, r * 1.4] }],
    details: [
      ...pair(['upper', 'lower'], [0, 0, 0], knee, foot),
      // The second leg: all of it follows the thigh of the first one. Its foot ends just above the ground.
      ...pair(['upper', 'upper'], second([...SECOND.hip]), second([...SECOND.knee]), second([SECOND.foot[0], ground + 0.03, SECOND.foot[2]])),
    ],
    end: { radius: r * 0.5, depth: ankle[2], surface: footSurface, slim: true },
    muscles: [],
    softness: 0.5,
    tone: 0.4,
    reach,
  };
}
