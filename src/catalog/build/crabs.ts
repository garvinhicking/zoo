import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';
import { ANKLE, UNIT, standing } from './spiders';

/*
 * Legs of a crab. An animal stands on four legs at most, a crab has eight and two claws: each carrying leg brings
 * others along that hang on its thigh, as with the spider. The front leg carries a raised claw, the hind leg two
 * further walking legs. All of them stand out to the sides.
 */

export interface CrabLegOptions {
  surface: SurfaceId;
  /** Surface whose colour the thin pieces take. */
  footSurface: SurfaceId;
  thick?: number;
  /** Natural length compared to an elephant: the height of the hip. */
  reach: number;
  /** Colour of the joints and of the tips of the claw. */
  joint: number;
  /** Size of the claw compared to the usual one. */
  claw?: number;
  form: string;
  coat: string;
  motion: string;
}

/** Knee and foot in metres from the hip as [to the side, up, ahead], for a front leg; hind legs mirror the last one. */
const CARRY = { knee: [0.44, 0.2, 0.05], foot: [0.72, 0, 0.1] } as const;
/** The two further legs of a hind leg: one stands ahead of it, one behind. */
const MORE = [
  { hip: [-0.04, 0.05, -0.2], knee: [0.58, 0.38, -0.3], foot: [0.94, 0, -0.36] },
  { hip: [-0.06, 0.04, 0.14], knee: [0.56, 0.36, 0.26], foot: [0.9, 0, 0.42] },
] as const;
/** Arm of the claw: shoulder, elbow and wrist, and the direction in which the claw points from there. */
const ARM = { hip: [-0.04, 0.06, 0.16], elbow: [0.46, 0.08, 0.28], wrist: [0.52, 0.2, 0.36], to: [-0.2, 0.7, 0.68], open: [-0.9, -0.28, 0.3] } as const;

const add = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: Vec3): Vec3 => add([0, 0, 0], a, 1 / Math.hypot(...a));
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function crabLeg(end: 'front' | 'hind', { surface, footSurface, thick = 1, reach, joint, claw = 1, form, coat, motion }: CrabLegOptions): PartDef {
  const turn = end === 'front' ? 1 : -1;
  const ground = -UNIT * (reach - (ANKLE + 1));
  const ankleZ = (CARRY.foot[2] * turn) / (UNIT * reach);
  /** A point given in metres from the hip, in the units of the leg, see `spiderLeg`. */
  const at = ([x, y, z]: Vec3): Vec3 => {
    if (y > 0) return [x / UNIT, y / UNIT, (z * turn) / UNIT];
    if (y >= ground) return [x / UNIT, (ANKLE * y) / (UNIT * (ANKLE + 1 - reach)), (z * turn) / (UNIT * reach)];
    return [x / UNIT, y / UNIT + reach - 1, (z * turn) / UNIT - ankleZ * reach + ankleZ];
  };
  const { color } = surfaceOf(footSurface);
  const r = (0.082 * thick) / UNIT;
  const limb = (bone: string, points: Vec3[], radii: number[]): DetailDef => ({ kind: 'limb', bone, color, gloss: 0.35, round: true, points: points.map(at), radii });
  const knob = (bone: string, center: Vec3): DetailDef => ({ kind: 'ball', bone, color: joint, center: at(center), radii: [r * 1.25, r * 1.25, r * 1.25] });
  // Flattened pieces that end in a point: the legs of a crab are blades, not rods.
  const pair = (bones: readonly [string, string], hip: Vec3, knee: Vec3, foot: Vec3): DetailDef[] => [
    limb(bones[0], [mix(hip, knee, 0.04), mix(hip, knee, 0.3), mix(hip, knee, 0.7), knee], [r * 1.2, r * 1.5, r * 1.35, r * 1.1]),
    limb(bones[1], [mix(knee, foot, -0.04), mix(knee, foot, 0.12), mix(knee, foot, 0.4), mix(knee, foot, 0.7), mix(knee, foot, 0.92), foot], [r * 1.1, r * 1.2, r * 1.05, r * 0.8, r * 0.5, r * 0.22]),
    knob(bones[1], knee),
  ];
  const knee: Vec3 = [...CARRY.knee];
  const foot: Vec3 = [CARRY.foot[0], ground, CARRY.foot[2]];
  const posed = standing([knee[0], knee[1], knee[2] * turn], [foot[0], foot[1], foot[2] * turn]);
  /** A point or direction of a further limb, given as it shall stand, at the place where the mesh needs it. */
  const second = ([x, y, z]: Vec3): Vec3 => {
    const [a, b, c] = posed([x, y, z * turn]);
    return [a, b, c * turn];
  };
  const more: DetailDef[] = [];
  if (end === 'hind') {
    for (const leg of MORE) more.push(...pair(['upper', 'upper'], second([...leg.hip]), second([...leg.knee]), second([leg.foot[0], ground + 0.03, leg.foot[2]])));
  } else {
    // The claw: a round arm up to the wrist, a broad palm and two fingers that open like a V, held up beside the face.
    // It lies above the hip, where a leg is not stretched, and is given as it is built; the thigh lifts it further when the
    // animal stands, so it is built lower than it shall be seen.
    const [d, open] = [unit([...ARM.to]), unit([...ARM.open])];
    const chord = unit(add(open, d, -(open[0] * d[0] + open[1] * d[1] + open[2] * d[2])));
    const normal = cross(d, chord);
    const wrist: Vec3 = [...ARM.wrist];
    const k = claw;
    // Short and thick: the claw is as wide as it is long.
    const way = (along: number, off: number): Vec3 => add(add(wrist, d, along * k), chord, off * k * 1.6);
    const across: [Vec3, Vec3] = [chord, normal];
    const blade = (points: Vec3[], radii: number[], widths: number[], tip?: number): DetailDef => ({
      kind: 'limb', bone: 'upper', color, tipColor: tip, gloss: 0.45, points: points.map((p) => at(p)), radii: radii.map((v) => (v * k * 1.7) / UNIT), widths: widths.map((v) => (v * k * 1.7) / UNIT), across,
    });
    more.push(
      limb('upper', [[...ARM.hip], mix([...ARM.hip], [...ARM.elbow], 0.5), [...ARM.elbow]], [r * 1.5, r * 1.9, r * 1.7]),
      limb('upper', [mix([...ARM.elbow], wrist, -0.05), mix([...ARM.elbow], wrist, 0.5), mix([...ARM.elbow], wrist, 1.05)], [r * 1.7, r * 1.9, r * 1.6]),
      knob('upper', [...ARM.elbow]),
      blade([way(-0.04, 0), way(0.08, 0), way(0.2, 0.01), way(0.32, 0.01), way(0.4, 0.01)], [0.085, 0.125, 0.14, 0.125, 0.085], [0.1, 0.2, 0.25, 0.23, 0.16]),
      // The fixed finger is the thicker one; the thumb stands off it.
      blade([way(0.3, 0.08), way(0.42, 0.13), way(0.52, 0.135), way(0.61, 0.1), way(0.66, 0.065)], [0.09, 0.085, 0.07, 0.048, 0.02], [0.1, 0.09, 0.075, 0.052, 0.022], joint),
      blade([way(0.3, -0.09), way(0.4, -0.16), way(0.49, -0.17), way(0.57, -0.13), way(0.61, -0.095)], [0.07, 0.065, 0.054, 0.036, 0.016], [0.075, 0.07, 0.056, 0.038, 0.016], joint),
    );
  }
  const ankle = at(foot);
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.5, amplitude: 30 },
    bones: [{ name: 'upper', at: [0, 0, 0] }, { name: 'lower', parent: 'upper', at: at(knee) }, { name: 'foot', parent: 'lower', at: ankle }],
    shapes: [{ kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: at(mix([0, 0, 0], knee, 0.25)), radii: [r * 2.2, r * 1.4] }],
    details: [...pair(['upper', 'lower'], [0, 0, 0], knee, foot), ...more],
    end: { radius: r * 0.5, depth: ankle[2], surface: footSurface, slim: true },
    muscles: [],
    softness: 0.5,
    tone: 0.4,
    reach,
  };
}
