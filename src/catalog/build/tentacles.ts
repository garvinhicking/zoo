import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';
import { suckersAlong, type Suckers } from './chains';

/*
 * Arms without bones in them. An animal stands on four legs at most, so four arms of an octopus are its legs and the
 * others hang on its mouth and its tail, where they curl and wave without carrying anything.
 */

export interface TentacleLegOptions {
  surface: SurfaceId;
  /** Thickness compared to an octopus. */
  thick?: number;
  /** Natural length compared to the leg of an elephant. */
  reach?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Arm that carries: out of the body in a bow to the side and down to the ground. Only its root is skin, the rest are
 * closed details like those of all thin legs, so whatever foot it carries becomes a detail as well.
 */
export function tentacleLeg(end: 'front' | 'hind', { surface, thick = 1, reach, form, coat, motion }: TentacleLegOptions): PartDef {
  const ahead = end === 'front' ? 1 : -1;
  const p = (x: number, y: number, z: number): Vec3 => [x, y, z * ahead];
  const [knee, ankle] = [p(0.26, -0.32, 0.19), p(0.35, -0.93, 0.3)];
  const [r0, r1, r2] = [0.16, 0.105, 0.06].map((r) => r * thick);
  const { color } = surfaceOf(surface);
  const limb = (bone: string, points: Vec3[], radii: number[]): DetailDef => ({ kind: 'limb', bone, color, gloss: 0.35, round: true, points, radii });
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.5, amplitude: 30 },
    bones: [{ name: 'upper', at: [0, 0, 0] }, { name: 'lower', parent: 'upper', at: knee }, { name: 'foot', parent: 'lower', at: ankle }],
    shapes: [{ kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: p(0.07, -0.03, 0.06), radii: [r0, r0 * 0.8] }],
    details: [
      // Thick where it leaves the body and thinner with every station, in one soft bow out and down: few stations make a leg with a knee.
      limb('upper', [p(0.01, 0, 0.01), p(0.07, -0.01, 0.05), p(0.14, -0.06, 0.1), p(0.2, -0.17, 0.15), knee], [r0 * 0.7, r0, r0 * 0.9, (r0 + r1) / 2, r1]),
      limb('lower', [p(0.225, -0.22, 0.165), knee, p(0.31, -0.49, 0.23), p(0.335, -0.67, 0.265), p(0.348, -0.82, 0.29), ankle], [r1 * 0.94, r1, r1 * 0.86 + r2 * 0.14, (r1 + r2) / 2, r2 * 1.18, r2]),
    ],
    end: { radius: r2, depth: 0.3 * ahead, surface, slim: true },
    muscles: [],
    softness: 0.9,
    tone: 0.2,
    reach,
  };
}

export interface TentacleFootOptions {
  surface: SurfaceId;
  suckers: Suckers;
  size?: number;
  /** Radius of the arm for which the tip is made. */
  wrist: number;
  form: string;
  coat: string;
}

/** End of an arm: it runs out along the ground to the outer side and curls up there, so that the cups on its lower side show. */
export function tentacleFoot({ surface, suckers, size: s = 1, wrist, form, coat }: TentacleFootOptions): PartDef {
  const { color } = surfaceOf(surface);
  const way: Vec3[] = ([[0, 0.05, 0], [0.07, 0.044, 0.01], [0.15, 0.04, 0.02], [0.225, 0.052, 0.03], [0.275, 0.1, 0.035], [0.28, 0.16, 0.035], [0.24, 0.2, 0.03], [0.19, 0.19, 0.025], [0.168, 0.152, 0.02]] as Vec3[]).map(([x, y, z]): Vec3 => [x * s, y * s, z * s]);
  const radii = [0.05, 0.047, 0.042, 0.037, 0.032, 0.027, 0.022, 0.017, 0.011].map((r) => r * s);
  return {
    traits: { form, surface: coat, motion: 'Folgt dem Bein' },
    surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [{ kind: 'capsule', bone: 'foot', from: [0, 0.05 * s, 0], to: [0.03 * s, 0.045 * s, 0.005 * s], radii: [0.05 * s, 0.046 * s] }],
    details: [
      { kind: 'limb', bone: 'foot', color, gloss: 0.35, points: way, radii },
      ...suckersAlong('foot', way.slice(1), radii.slice(1), suckers, [0, 0, 1], 1),
    ],
    foot: { neck: [0.05 * s, 0], radius: 0.05 * s, wrist },
  };
}

export interface MouthArmsOptions {
  surface: SurfaceId;
  suckers: Suckers;
  size?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Two short arms that hang in front of the mouth and roll up at their ends. There is no jaw and no room for a tongue,
 * as with the feelers of a lobster. All bones turn together, which rolls the arms in and out.
 */
export function mouthArms({ surface, suckers, size: s = 1, form, coat, motion }: MouthArmsOptions): PartDef {
  const { color } = surfaceOf(surface);
  // Way of the left arm: out in a bow and down, then forwards just above the ground and up again in a curl.
  const way: Vec3[] = ([[0.12, 0.02, -0.05], [0.3, -0.1, 0.06], [0.46, -0.3, 0.16], [0.56, -0.54, 0.28], [0.62, -0.72, 0.44], [0.66, -0.8, 0.62], [0.67, -0.74, 0.78], [0.63, -0.64, 0.8], [0.6, -0.6, 0.72]] as Vec3[]).map(([x, y, z]): Vec3 => [x * s, y * s, z * s]);
  const radii = [0.12, 0.125, 0.11, 0.093, 0.076, 0.06, 0.046, 0.033, 0.02].map((r) => r * s);
  const bones = ['snout', 'arm1', 'arm2'];
  // Pieces of three points per bone; each starts inside of the one before.
  const cuts = [[0, 3], [2, 6], [5, 8]] as const;
  const details = [1, -1].flatMap((side) => cuts.flatMap(([from, to], i): DetailDef[] => {
    const points = way.slice(from, to + 1).map(([x, y, z]): Vec3 => [x * side, y, z]);
    const own = radii.slice(from, to + 1);
    return [
      { kind: 'limb', bone: bones[i], color, gloss: 0.35, points, radii: own.map((r, k) => (k === 0 && i > 0 ? r * 0.86 : r)) },
      ...(i > 0 ? suckersAlong(bones[i], points.slice(1), own.slice(1), suckers, [-1, 0, 0], 1) : []),
    ];
  }));
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.45, amplitude: 7 },
    bones: [{ name: 'snout', at: [0, 0, 0] }, { name: 'arm1', parent: 'snout', at: [0, way[3][1], way[3][2]] }, { name: 'arm2', parent: 'arm1', at: [0, way[6][1], way[6][2]] }],
    blend: 0.1,
    // The small mouth between the arms.
    shapes: [{ kind: 'capsule', bone: 'snout', from: [0, 0, -0.08 * s], to: [0, -0.03 * s, 0.05 * s], radii: [0.13 * s, 0.1 * s] }],
    details,
    noseAnchor: { bone: 'snout', at: [0, 0.1 * s, 0.05 * s] },
  };
}

/** Funnel of an octopus: a short, soft tube below the eyes through which it blows water. */
export function funnel(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const dark = [16, 8, 0].reduce((sum, shift) => sum + (Math.round(((surfaceOf(surface).color >> shift) & 255) * 0.45) << shift), 0);
  return {
    traits: { form, surface: coat, motion: 'Pumpt leicht' },
    surface,
    motion: { frequency: 0.6, amplitude: 5 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.06,
    shapes: [{ kind: 'capsule', bone: 'tip', from: [0, 0, -0.1 * size], to: [0, -0.02 * size, 0.07 * size], radii: [0.1 * size, 0.085 * size] }],
    details: [{ kind: 'ball', bone: 'tip', color: dark, center: [0, -0.02 * size, 0.14 * size], radii: [0.05 * size, 0.05 * size, 0.022 * size] }],
  };
}
