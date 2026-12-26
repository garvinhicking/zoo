import { surfaceOf } from '../surfaces';
import type { DetailDef, MuscleDef, PartDef, SurfaceId, Vec3 } from '../types';

export type LegStyle = 'paw' | 'hoof' | 'sole' | 'column' | 'bird' | 'frog' | 'hopper' | 'stilt' | 'insect' | 'claw' | 'sprawl';

/** Too thin for the grid, so only the hip is part of the skin. */
type SlimStyle = 'stilt' | 'insect' | 'claw';
const isSlim = (style: LegStyle): style is SlimStyle => style === 'stilt' || style === 'insect' || style === 'claw';

export interface LegOptions {
  style: LegStyle;
  surface: SurfaceId;
  /** Surface below the ankle, for birds below the knee. */
  footSurface?: SurfaceId;
  /** Thickness compared to the usual one of the style. */
  thick?: number;
  /** Natural length compared to an elephant. */
  reach?: number;
  /** 0 for a taut, 1 for a loose skin. */
  softness?: number;
  tone?: number;
  armLength?: number;
  /** Shine of thin legs, up to 1. */
  gloss?: number;
  /** Thickness at hip, above and below the knee and at the ankle compared to the usual one of the style: a straight trouser leg instead of a haunch. */
  shape?: readonly [number, number, number, number];
  /** Share of the usual way by which knee and ankle leave the line below the hip: less than 1 for a straighter leg. */
  straight?: number;
  /** Surface of the upper half, such as a sleeve. */
  sleeve?: SurfaceId;
  /** Knee and ankle as [height, depth] instead of those of the style: a leg folded for sitting has its knee ahead of the hip. */
  joints?: { knee: readonly [number, number]; ankle: readonly [number, number]; sole?: number; out?: readonly [number, number] };
  form: string;
  coat: string;
  motion: string;
}

/** Joints as [height, depth], radii from hip to ankle. */
interface Geometry {
  knee: readonly [number, number];
  ankle: readonly [number, number];
  radii: readonly [number, number, number, number];
  /** Depth at which the foot sits on the ground. */
  sole: number;
  amplitude: number;
  stretchAbove?: number;
  /** Distance of knee and ankle to the side of the hip. */
  out?: readonly [number, number];
}

const GEOMETRY: Record<LegStyle, { front: Geometry; hind: Geometry }> = {
  paw: {
    front: { knee: [-0.42, -0.06], ankle: [-0.86, 0], radii: [0.16, 0.08, 0.075, 0.052], sole: 0.05, amplitude: 38 },
    hind: { knee: [-0.36, 0.1], ankle: [-0.7, -0.13], radii: [0.2, 0.1, 0.09, 0.05], sole: -0.03, amplitude: 46 },
  },
  hoof: {
    front: { knee: [-0.32, -0.06], ankle: [-0.6, 0], radii: [0.17, 0.09, 0.075, 0.05], sole: 0, amplitude: 40, stretchAbove: -0.88 },
    hind: { knee: [-0.3, 0.1], ankle: [-0.58, -0.13], radii: [0.21, 0.11, 0.085, 0.05], sole: -0.0325, amplitude: 40, stretchAbove: -0.88 },
  },
  sole: {
    front: { knee: [-0.43, -0.04], ankle: [-0.87, 0], radii: [0.15, 0.1, 0.095, 0.07], sole: 0, amplitude: 24 },
    hind: { knee: [-0.45, 0.05], ankle: [-0.88, -0.02], radii: [0.18, 0.115, 0.105, 0.07], sole: -0.02, amplitude: 26 },
  },
  column: {
    front: { knee: [-0.5, 0.03], ankle: [-0.88, 0], radii: [0.2, 0.145, 0.14, 0.12], sole: 0, amplitude: 14 },
    hind: { knee: [-0.48, 0.07], ankle: [-0.88, -0.03], radii: [0.23, 0.145, 0.135, 0.11], sole: -0.03, amplitude: 20 },
  },
  // Front legs of a frog are short props. Its hind legs are made by `frogLeg`; these numbers only say how far they swing.
  frog: {
    front: { knee: [-0.45, -0.1], ankle: [-0.88, 0.04], radii: [0.105, 0.075, 0.07, 0.055], sole: 0.02, amplitude: 30 },
    hind: { knee: [-0.02, 1.9], ankle: [-0.72, -0.25], radii: [0.13, 0.105, 0.075, 0.05], sole: -0.2, amplitude: 46 },
  },
  // Crocodile: the upper leg points out of the flank, the lower one stands below the knee, so that the belly hangs between the feet.
  sprawl: {
    front: { knee: [-0.25, -0.2], ankle: [-0.86, 0.06], radii: [0.2, 0.14, 0.12, 0.07], sole: 0.06, amplitude: 22, out: [0.2, 0.26] },
    hind: { knee: [-0.25, 0.24], ankle: [-0.86, -0.04], radii: [0.24, 0.16, 0.13, 0.07], sole: -0.02, amplitude: 24, out: [0.22, 0.28] },
  },
  bird: {
    front: { knee: [-0.3, 0.1], ankle: [-0.62, -0.12], radii: [0.15, 0.08, 0.045, 0.034], sole: 0, amplitude: 40 },
    hind: { knee: [-0.3, 0.1], ankle: [-0.62, -0.12], radii: [0.17, 0.09, 0.045, 0.034], sole: 0, amplitude: 40 },
  },
  // Kangaroo: small arms, a heavy thigh and a heel far behind the knee.
  hopper: {
    front: { knee: [-0.45, -0.05], ankle: [-0.86, 0.04], radii: [0.13, 0.09, 0.08, 0.05], sole: 0.05, amplitude: 34 },
    hind: { knee: [-0.42, 0.2], ankle: [-0.86, -0.17], radii: [0.29, 0.15, 0.115, 0.062], sole: -0.16, amplitude: 46 },
  },
  // Wading bird: what looks like a knee is the heel in the middle of the leg, and it bends backwards.
  stilt: {
    front: { knee: [-0.45, -0.05], ankle: [-0.86, 0], radii: [0.12, 0.034, 0.03, 0.024], sole: 0, amplitude: 40 },
    hind: { knee: [-0.45, -0.05], ankle: [-0.86, 0], radii: [0.12, 0.034, 0.03, 0.024], sole: 0, amplitude: 40 },
  },
  // Up and out to the knee, then down.
  insect: {
    front: { knee: [-0.16, 0.12], ankle: [-0.94, 0.3], radii: [0.09, 0.034, 0.03, 0.018], sole: 0.3, amplitude: 34, out: [0.2, 0.34] },
    hind: { knee: [-0.16, -0.12], ankle: [-0.94, -0.3], radii: [0.09, 0.034, 0.03, 0.018], sole: -0.3, amplitude: 34, out: [0.2, 0.34] },
  },
  // Arm of a lobster, which stretches its pincer ahead.
  claw: {
    front: { knee: [-0.3, 0.2], ankle: [-0.8, 0.62], radii: [0.13, 0.085, 0.09, 0.075], sole: 0.62, amplitude: 26, out: [0.26, 0.3] },
    hind: { knee: [-0.3, -0.1], ankle: [-0.8, 0.1], radii: [0.13, 0.085, 0.09, 0.075], sole: 0.1, amplitude: 26, out: [0.26, 0.3] },
  },
};

function muscles(front: boolean, g: Geometry, tone: number): MuscleDef[] {
  const k = 0.4 + tone;
  const [ky, kz] = g.knee;
  return front
    ? [
        { role: 'flexor', from: [0, 0.06, 0.13], to: [0, ky, kz + 0.06], height: 0.036 * k, reach: 0.088 },
        { role: 'extensor', from: [0, 0.08, -0.1], to: [0, ky, kz - 0.05], height: 0.045 * k, reach: 0.1 },
        { role: 'carrier', from: [0, ky, kz], to: [0, ky + (g.ankle[0] - ky) * 0.85, g.ankle[1]], height: 0.022 * k, reach: 0.075 },
      ]
    : [
        { role: 'flexor', from: [0, 0.08, -0.17], to: [0, ky - 0.05, kz - 0.08], height: 0.042 * k, reach: 0.105 },
        { role: 'extensor', from: [0, 0.1, 0.12], to: [0, ky, kz + 0.03], height: 0.048 * k, reach: 0.105 },
        { role: 'carrier', from: [0, ky, kz - 0.03], to: [0, ky + (g.ankle[0] - ky) * 0.85, g.ankle[1]], height: 0.027 * k, reach: 0.08 },
      ];
}

export function leg(end: 'front' | 'hind', options: LegOptions): PartDef {
  const { style, surface, footSurface = surface, thick = 1, reach, softness = 0.5, tone = 0.4 } = options;
  const { straight = 1, joints } = options;
  const usual: Geometry = joints ? { ...GEOMETRY[style][end], knee: joints.knee, ankle: joints.ankle, sole: joints.sole ?? joints.ankle[1], out: joints.out ?? GEOMETRY[style][end].out } : GEOMETRY[style][end];
  // A straighter leg keeps its heights and only moves knee and ankle towards the line below the hip.
  const g: Geometry = straight === 1 ? usual : { ...usual, knee: [usual.knee[0], usual.knee[1] * straight], ankle: [usual.ankle[0], usual.ankle[1] * straight], sole: usual.sole * straight };
  const [r0, r1, r2, r3] = g.radii.map((r, i) => r * thick * (options.shape?.[i] ?? 1));
  if (style === 'frog' && end === 'hind') {
    // Folded in a Z beside the body: the knee points forwards and outwards, the ankle lies back below the hip.
    const [knee, ankle]: Vec3[] = [[0.36, ...g.knee], [0.2, ...g.ankle]];
    const hue = surfaceOf(footSurface).color;
    return {
      traits: { form: options.form, surface: options.coat, motion: options.motion },
      surface,
      motion: { frequency: 0.5, amplitude: g.amplitude },
      bones: [{ name: 'upper', at: [0, 0, 0] }, { name: 'lower', parent: 'upper', at: knee }, { name: 'foot', parent: 'lower', at: ankle }],
      shapes: [{ kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: knee, radii: [r0, r1] }],
      // The shin lies so close to the thigh that their skin would grow together, so it is a piece of its own.
      details: [{ kind: 'limb', bone: 'lower', color: hue, gloss: 0.3, round: true, points: [knee, [0.5 * (knee[0] + ankle[0]), 0.5 * (knee[1] + ankle[1]) - 0.02, 0.5 * (knee[2] + ankle[2])], ankle], radii: [r1 * 0.92, r2 * 1.05, r3 * 1.1] }],
      end: { radius: r3, depth: g.sole, surface: footSurface },
      // The thigh stays a haunch of its own beside the belly.
      blend: 0.14,
      muscles: [],
      softness,
      tone,
      reach,
    };
  }
  if (isSlim(style)) {
    const [kneeX, ankleX] = g.out ?? [0, 0];
    const [knee, ankle]: Vec3[] = [[kneeX, ...g.knee], [ankleX, ...g.ankle]];
    const along = (from: Vec3, to: Vec3, t: number): Vec3 => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t];
    const hue = surfaceOf(footSurface).color;
    const hip = along([0, 0, 0], knee, style === 'stilt' ? 0.4 : 0.3);
    const limb = (bone: string, points: Vec3[], radii: number[]): DetailDef => ({ kind: 'limb', bone, color: hue, gloss: options.gloss ?? 0.15, round: true, points, radii });
    return {
      traits: { form: options.form, surface: options.coat, motion: options.motion },
      surface,
      motion: { frequency: 0.5, amplitude: g.amplitude },
      bones: [{ name: 'upper', at: [0, 0, 0] }, { name: 'lower', parent: 'upper', at: knee }, { name: 'foot', parent: 'lower', at: ankle }],
      shapes: [{ kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: hip, radii: [r0, r0 * 0.6] }],
      details: [
        limb('upper', [along([0, 0, 0], knee, 0.05), along([0, 0, 0], knee, 0.3), along([0, 0, 0], knee, 0.65), knee], [r1 * 0.6, r1 * 1.2, r1 * 1.05, r1]),
        // The joint is a little thicker than what it connects.
        limb('lower', [along(knee, ankle, -0.04), along(knee, ankle, 0.05), along(knee, ankle, 0.18), along(knee, ankle, 0.6), ankle], [r2 * 1.1, r2 * 1.35, r2, r3 + (r2 - r3) * 0.4, r3]),
      ],
      end: { radius: r3, depth: g.sole, surface: footSurface, slim: true },
      muscles: [],
      softness,
      tone,
      reach,
      armLength: options.armLength,
    };
  }
  // Only a sprawling leg leaves the plane below its hip.
  const [kneeX, ankleX] = style === 'sprawl' ? g.out ?? [0, 0] : [0, 0];
  return {
    traits: { form: options.form, surface: options.coat, motion: options.motion },
    surface,
    motion: { frequency: 0.5, amplitude: g.amplitude },
    bones: [
      { name: 'upper', at: [0, 0, 0] },
      { name: 'lower', parent: 'upper', at: [kneeX, ...g.knee] },
      { name: 'foot', parent: 'lower', at: [ankleX, ...g.ankle] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: [kneeX, ...g.knee], radii: [r0, r1], surface: options.sleeve },
      { kind: 'capsule', bone: 'lower', from: [kneeX, ...g.knee], to: [ankleX, ...g.ankle], radii: [r2, r3], surface: style === 'bird' ? footSurface : surface },
    ],
    end: { radius: r3, depth: g.sole, surface: footSurface },
    // A sprawling thigh stays a haunch of its own beside the belly.
    blend: style === 'sprawl' ? 0.14 : undefined,
    muscles: joints || style === 'bird' || style === 'frog' || style === 'sprawl' ? [] : muscles(end === 'front', g, tone),
    softness,
    tone,
    reach,
    stretchAbove: g.stretchAbove,
    armLength: options.armLength,
  };
}

/** Birds have wings instead of front legs, snakes nothing at all. */
export const noLeg = (form = 'Keine'): PartDef => ({
  traits: { form, surface: '–', motion: '–' },
  surface: 'mouthInside',
  motion: { frequency: 0.5, amplitude: 0 },
  bones: [],
  shapes: [],
  standing: false,
});
