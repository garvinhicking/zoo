import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3, WingFold } from '../types';

/* Parts of a bat: wings of skin between long fingers and ears that are larger than the face. */

const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

export interface BatWingsOptions {
  /** Colour of the skin and of its rim. */
  color: number;
  rim: number;
  /** Colour of arm and fingers. */
  bone: number;
  size: number;
  form: string;
  coat: string;
}

/** Where the wrist lies along the span: there the arm ends and all fingers begin. */
const WRIST = 1 / 3;
/** Depth of the leading edge at shoulder, wrist and tip, compared to the span. */
const [LEAD_WRIST, LEAD_TIP] = [0.13, -0.34];
/** Rear ends of the skin at the body and at the tips of the fifth and the fourth finger. */
const TRAIL = [-0.6, -0.7, -0.63, LEAD_TIP] as const;
/** How far the rim between two fingers is drawn in, which gives the wing its scallops. */
const HANG = [0.1, 0.16, 0.12] as const;
const ARCH = 0.07;

/**
 * Wings of a bat, spread out flat like all wings: x along the span, z forwards. The arm reaches the wrist at a third of
 * the span; from there the fingers fan out to the tip and to the rear rim, and the skin between them reaches back to
 * the hips. Each third hangs on one bone (`arm`, `hand`, `tip`), so the wing folds like that of a dragon.
 */
export function batWings({ color, rim, bone, size: s, form, coat }: BatWingsOptions): PartDef {
  const span = 1.7 * s;
  const lead = (u: number): number => {
    if (u <= WRIST) return LEAD_WRIST * (u / WRIST);
    const v = (u - WRIST) / (1 - WRIST);
    return LEAD_WRIST + (LEAD_TIP - LEAD_WRIST) * v + 0.16 * v * (1 - v);
  };
  const trail = (u: number): number => {
    const k = Math.min(2, Math.floor(u * 3 + 1e-9));
    const t = u * 3 - k;
    return TRAIL[k] + (TRAIL[k + 1] - TRAIL[k]) * t + HANG[k] * Math.sin(Math.PI * t);
  };
  const arch = (u: number): number => (ARCH * Math.sin(Math.PI * ((u * 3) % 1))) / 3;
  /** Point of the wing: `u` along the span, `back` from the leading edge (0) to the rear rim (1). */
  const at = (u: number, back: number, lift = 0): Vec3 => [u * span, (arch(u) + 0.012) * span + lift, (lead(u) + back * (trail(u) - lead(u))) * span];
  const boneOf = (u: number) => (u < 1 / 3 - 1e-6 ? 'arm' : u < 2 / 3 - 1e-6 ? 'hand' : 'tip');
  const details: DetailDef[] = [];
  for (let k = 0; k < 3; k++) {
    const [from, to] = [k / 3, (k + 1) / 3];
    details.push({
      kind: 'sheet', bone: boneOf(from), color, tipColor: rim,
      rows: [0, 0.5, 1].map((back) => [0, 0.25, 0.5, 0.75, 1].map((t): Vec3 => at(from + (to - from) * t, back))),
    });
  }
  const dark = shade(bone, 0.8);
  const rod = (name: string, points: Vec3[], radii: number[]): void => void details.push({ kind: 'tube', bone: name, color: dark, points, radii: radii.map((r) => r * s) });
  const wrist = at(WRIST, 0, 0.006 * s);
  // Upper arm and forearm: the elbow lies back in the skin, the wrist is the foremost point of the wing.
  rod('arm', [[-0.04 * s, 0.01 * s, 0], [0.16 * span, (arch(0.16) + 0.02) * span, -0.07 * span], wrist], [0.05, 0.04, 0.034]);
  // Fifth and fourth finger run back to the rim, the third one along the leading edge to the tip.
  rod('hand', [wrist, at(WRIST, 0.5, 0.004 * s), at(WRIST, 1.02, 0.004 * s)], [0.028, 0.02, 0.007]);
  rod('hand', [wrist, [0.5 * span, (arch(0.5) + 0.016) * span, 0.5 * (lead(WRIST) + trail(2 / 3)) * span], at(2 / 3, 1.02, 0.004 * s)], [0.028, 0.02, 0.007]);
  rod('hand', [wrist, at(0.5, 0.02, 0.004 * s), at(2 / 3, 0.02, 0.004 * s)], [0.03, 0.025, 0.02]);
  rod('tip', [at(2 / 3, 0.02, 0.004 * s), at(0.84, 0.03, 0.004 * s), at(1, 0, 0.004 * s)], [0.02, 0.014, 0.006]);
  // The thumb: a small hook on the wrist.
  details.push({ kind: 'tube', bone: 'hand', color: 0xe8dcc0, points: [wrist, [wrist[0] + 0.01 * s, wrist[1] + 0.03 * s, wrist[2] + 0.07 * s], [wrist[0] + 0.04 * s, wrist[1] + 0.02 * s, wrist[2] + 0.12 * s]], radii: [0.024 * s, 0.017 * s, 0.003] });
  // Half folded beside the body: the arm points up and back, the fingers close like a fan and hang down from the wrist.
  const fold: WingFold = { arm: [['z', 34], ['x', -18]], hand: [['y', 52], ['z', -78]], tip: [['y', 36], ['z', -8]], fit: 0, tall: true };
  return {
    traits: { form, surface: coat, motion: 'Schlagen beim Fliegen, stehen im Stand halb gefaltet neben dem Körper' },
    surface: 'mouthInside',
    motion: { frequency: 1.0, amplitude: 16 },
    bones: [{ name: 'arm', at: [0, 0, 0] }, { name: 'hand', parent: 'arm', at: at(1 / 3, 0.02) }, { name: 'tip', parent: 'hand', at: at(2 / 3, 0.02) }],
    shapes: [],
    details,
    fold,
  };
}

/**
 * Ear of a bat: a tall, wide blade that stands up beside the head and opens to the front and to the side. Only its root
 * is skin, so that it stays thin and pointed on the coarsest grid; the bare inner side is a second blade on it.
 */
export function batEar(surface: SurfaceId, size: number, inner: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  const { color } = surfaceOf(surface);
  const across: [Vec3, Vec3] = [[0.77, 0, -0.64], [0.64, 0, 0.77]];
  const way: Vec3[] = [v(-0.01, -0.03, 0), v(0.04, 0.06, 0), v(0.1, 0.16, -0.006), v(0.155, 0.26, -0.014), v(0.2, 0.35, -0.022), v(0.235, 0.43, -0.03), v(0.25, 0.47, -0.034)];
  return {
    traits: { form, surface: coat, motion: 'Zucken, schwingen nach' },
    surface,
    motion: { frequency: 0.9, amplitude: 9, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: v(0.03, 0.08, 0) }],
    shapes: [{ kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.03, 0.06, 0), radii: [0.075 * size, 0.06 * size] }],
    details: [
      { kind: 'limb', bone: 'tip', color, gloss: 0.05, points: way, radii: [0.032, 0.03, 0.025, 0.02, 0.015, 0.01, 0.005].map((r) => r * size), widths: [0.09, 0.17, 0.215, 0.2, 0.15, 0.08, 0.015].map((w) => w * size), across },
      { kind: 'limb', bone: 'tip', color: inner, gloss: 0.05, points: way.slice(1, 6).map(([x, y, z]): Vec3 => [x + 0.016 * size, y, z + 0.02 * size]), radii: [0.012, 0.013, 0.012, 0.01, 0.006].map((r) => r * size), widths: [0.115, 0.155, 0.145, 0.1, 0.035].map((w) => w * size), across },
    ],
  };
}
