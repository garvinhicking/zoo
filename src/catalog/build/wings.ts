import type { DetailDef, PartDef, SurfaceId, Vec3, WingFold } from '../types';

export type WingStyle = 'feathers' | 'leather' | 'flipper' | 'short';

const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);
const mix = (a: number, b: number, t: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t) << shift), 0);

/**
 * One feather as a narrow strip with a rounded end. `tilt` lifts one of its
 * edges, so that neighbours lie on each other like shingles.
 */
export function feather(bone: string, color: number, tip: number, root: Vec3, [dx, dy, dz]: Vec3, length: number, width: number, tilt = 0.12, up: Vec3 = [0, 1, 0], droop = 0.02 * length): DetailDef {
  // Across the feather, in its plane.
  const across: Vec3 = [dy * up[2] - dz * up[1], dz * up[0] - dx * up[2], dx * up[1] - dy * up[0]];
  const size = Math.hypot(...across) || 1;
  const [ax, ay, az] = across.map((v) => v / size);
  return {
    kind: 'sheet', bone, color, tipColor: tip,
    rows: [[0, 0.5], [0.5, 1], [0.86, 0.82], [1, 0.3]].map(([t, w]) => [-1, 1].map((e): Vec3 => {
      const half = 0.5 * width * w * e;
      const lift = half * tilt - droop * t * t;
      return [root[0] + dx * length * t + ax * half + up[0] * lift, root[1] + dy * length * t + ay * half + up[1] * lift, root[2] + dz * length * t + az * half + up[2] * lift];
    })),
  };
}

/** Outline of a wing seen from above: x along the span, z of the leading edge and length of the chord, all compared to the span. */
interface Outline {
  lead: (u: number) => number;
  chord: (u: number) => number;
}

/** Share of the span over which the wing grows out of the shoulder: there its front edge runs back in a bow and the wing is narrower. */
const ROOT = 0.17;
const grown = (u: number): number => (u < ROOT ? 1 - (1 - u / ROOT) ** 2 : 1);
/** Rounds the root of an outline, so that a folded wing begins with a round shoulder instead of a straight edge. */
const rounded = ({ lead, chord }: Outline, by: number): Outline => ({ lead: (u) => lead(u) - by * (1 - grown(u)), chord: (u) => chord(u) * (0.7 + 0.3 * grown(u)) });

const OUTLINES: Record<Exclude<WingStyle, 'flipper'>, Outline> = {
  // The wrist is the foremost point, behind it the hand sweeps back. At two thirds the front edge is back where it began:
  // folded, the hand lies on the arm and must not look out in front of the shoulder.
  feathers: rounded({ lead: (u) => 0.11 * Math.sin(Math.PI * Math.min(1, u / 0.62)) - 0.34 * Math.max(0, u - 0.5) ** 1.3, chord: (u) => 0.3 + 0.17 * Math.sin(Math.PI * Math.min(0.5, u * 1.5)) - 0.1 * Math.max(0, u - 0.6) }, 0.07),
  short: rounded({ lead: (u) => 0.13 * Math.sin(Math.PI * Math.min(1, u / 0.64)) - 0.4 * Math.max(0, u - 0.5) ** 1.3, chord: (u) => 0.46 + 0.24 * Math.sin(Math.PI * Math.min(0.5, u * 1.5)) - 0.2 * Math.max(0, u - 0.5) }, 0.09),
  leather: { lead: (u) => 0.1 * Math.sin(Math.PI * Math.min(1, u / 0.7)) - 0.36 * Math.max(0, u - 0.55) ** 1.3, chord: (u) => 0.2 + 0.24 * Math.sin(Math.PI * Math.min(0.5, u * 1.5)) - 0.1 * u * u },
};

/** Angle by which a flight feather points outwards: none at the arm, more and more towards the tip. Each third only spans a few degrees, so that it can close like a fan. */
const fanAt = (u: number): number => (u < 1 / 3 ? 0 : u < 2 / 3 ? 0.9 * (u - 1 / 3) : 0.3 + 0.9 * (u - 2 / 3));
/** Mean of that angle over the second and the last third, in degrees. */
const FAN = [9, 26] as const;
/** Folded, the hand turns less than its feathers fan out: they then point more steeply down than those of the arm and cross the root of the tail, and the tip of the wing stays behind the shoulder. */
const TIP_TURN = 10;

/** Stations of a flipper: way along it, half of its width and half of its thickness, all compared to its size. */
const PADDLE = [[0, 0.06, 0.03], [0.14, 0.115, 0.042], [0.34, 0.15, 0.045], [0.56, 0.15, 0.04], [0.76, 0.125, 0.032], [0.92, 0.085, 0.022], [1, 0.03, 0.01]] as const;

/** Thirds of the span fold on each other like a fan. A small arch in each lets the folded wing lie around the body. */
const ARCH = 0.07;
const archAt = (u: number): number => (ARCH * Math.sin(Math.PI * ((u * 3) % 1))) / 3;
/** Height of the arch from the front edge to the rear one, compared to the chord. */
const CAMBER = 0.11;

/**
 * Pair of wings with shoulder, wrist and hand; authored for the left side and
 * spread out flat: x along the span, z forwards. While the animal stands,
 * `fold` lays them against the body. `back` turns tucked wings backwards, which
 * upright bodies need more than others; for raised wings it is the angle by which
 * they lean back, less of it lets them stand up above the shoulders.
 */
export function wings(style: WingStyle, color: number, tip: number, size: number, form: string, coat: string, rest: 'tucked' | 'raised' = style === 'leather' ? 'raised' : 'tucked', back = rest === 'raised' ? (style === 'leather' ? 30 : 48) : 8): PartDef {
  const s = size;
  if (style === 'flipper') {
    const span = 0.9 * s;
    return {
      traits: { form, surface: coat, motion: 'Rudern leicht, liegen im Stand am Körper' },
      surface: 'mouthInside',
      motion: { frequency: 0.55, amplitude: 9 },
      bones: [{ name: 'arm', at: [0, 0, 0] }, { name: 'hand', parent: 'arm', at: [span * 0.4, 0, -0.03 * s] }, { name: 'tip', parent: 'hand', at: [span * 0.72, 0, -0.08 * s] }],
      shapes: [],
      // A paddle: narrow where it leaves the shoulder, widest before its middle, with a round end and a real thickness.
      // A blade that is widest at its root hangs at the flank like a plate with corners.
      details: [{
        kind: 'limb', bone: 'arm', color, tipColor: tip, gloss: 0.25,
        points: PADDLE.map(([t]): Vec3 => [(-0.12 + t * 1.02) * s, 0, -(0.02 + 0.1 * t ** 1.6) * s]),
        radii: PADDLE.map(([, , r]) => r * s), widths: PADDLE.map(([, w]) => w * s), across: [[0, 0, 1], [0, 1, 0]],
      }],
      // Hangs down from the middle of the flank with its flat side outwards, and stands off the body a little.
      fold: { arm: [['y', 68], ['z', -90]], hand: [], tip: [], fit: 12, low: true },
    };
  }
  const span = (style === 'short' ? 1.3 : 1.75) * s;
  const { lead, chord } = OUTLINES[style];
  // Feathered wings are arched from front to back as well: lying on a round flank, a flat one would sink in with its middle and stand off with its edges.
  const camber = (u: number): number => (style === 'leather' ? 0 : CAMBER * chord(u) * span);
  const at = (u: number, back: number, drop = 0): Vec3 => [u * span, (archAt(u) + 0.012) * span - drop + camber(u) * 4 * back * (1 - back), (lead(u) - back * chord(u)) * span];
  const boneOf = (u: number) => (u < 1 / 3 - 1e-6 ? 'arm' : u < 2 / 3 - 1e-6 ? 'hand' : 'tip');
  const thirds = [0, 1 / 3, 2 / 3, 1];
  const details: DetailDef[] = [];
  // Leading edge with the bones of the arm in it. Feathers hide those bones: a tube along the front of a feathered wing reads as a frame around it.
  for (let k = 0; k < 3 && style === 'leather'; k++) {
    // Bones of leather wings are straight, and animals with such wings have little to spare in their budget of triangles.
    const us = [0, 1].map((t) => thirds[k] + (thirds[k + 1] - thirds[k]) * t);
    details.push({ kind: 'tube', bone: boneOf(us[0]), color: shade(color, 0.5), points: us.map((u) => at(u, 0.03, 0.004 * s)), radii: us.map((u) => (0.036 - 0.022 * u) * s) });
  }
  if (style === 'leather') {
    for (let k = 0; k < 3; k++) {
      const [from, to] = [thirds[k], thirds[k + 1]];
      // Skin between the fingers; its rim hangs through from finger to finger.
      details.push({
        kind: 'sheet', bone: boneOf(from), color, tipColor: tip,
        rows: [0, 1].map((back) => [0, 0.34, 0.67, 1].map((t): Vec3 => {
          const u = from + (to - from) * t;
          const hang = back === 1 ? 1 - 0.42 * Math.sin(Math.PI * t) : 1;
          return at(u, back * hang * (u === 1 ? 0.12 : 1));
        })),
      });
      // Finger along the rear border of each third.
      if (k > 0) details.push({ kind: 'tube', bone: boneOf(from), color: shade(color, 0.5), points: [0.02, 1.02].map((back) => at(from, back, -0.004)), radii: [0.03, 0.006].map((r) => r * s) });
    }
    details.push({ kind: 'tube', bone: 'hand', color: 0xe8dcc0, points: [at(1 / 3, 0), [span / 3, 0.02 * span, (lead(1 / 3) + 0.05) * span], [span / 3 + 0.02 * s, 0.01 * span, (lead(1 / 3) + 0.1) * span]], radii: [0.022 * s, 0.016 * s, 0.003] });
  } else {
    const count = style === 'short' ? 5 : 6;
    const pale = [16, 8, 0].every((shift) => ((color >> shift) & 255) > 232);
    for (let k = 0; k < 3; k++) {
      const [from, to] = [thirds[k], thirds[k + 1]];
      const bone = boneOf(from);
      // Small feathers cover the front of the wing as one surface.
      details.push({
        kind: 'sheet', bone, color: shade(color, 1.06), tipColor: color,
        rows: [0, 0.14, 0.3].map((back) => [0, 0.34, 0.67, 1].map((t): Vec3 => at(from + (to - from) * t, back, back * 0.004))),
      });
      for (let i = 0; i < count; i++) {
        const u = from + ((to - from) * (i + 0.5)) / count;
        // The feathers of the hand fan out towards the tip of the wing.
        const fan = Math.max(0, u - 0.62) / 0.38;
        const angle = fanAt(u);
        const dir: Vec3 = [Math.sin(angle), 0, -Math.cos(angle)];
        const width = (1.5 * span) / (3 * count);
        // Every other feather is a little darker. On white wings that step reads as grey, so it nearly vanishes there.
        const dark = i % 2 ? (pale ? 0.975 : 0.9) : 1;
        // Flight feathers end in steps: short at the shoulder, longest before the wrist, and the outermost of the hand shorter again.
        // Folded, that outline is a drop that is round at the shoulder and runs out into the long feathers of the hand.
        const t = (i + 0.5) / count;
        const step = k === 0 ? 0.6 + 0.4 * t : k === 1 ? 1 - 0.05 * (i % 2) : 1 - 0.3 * t * t;
        const long = chord(u) * span * (0.78 + 0.22 * fan) * step;
        details.push(feather(bone, shade(mix(color, tip, 0.35), dark), shade(tip, dark), at(u, 0.24, 0.012 * s), dir, long, width, 0.14, undefined, 0.02 * long + 0.6 * camber(u)));
        details.push(feather(bone, shade(color, dark * 1.02), shade(mix(color, tip, 0.3), dark), at(u, 0.08, 0.002 * s), dir, chord(u) * span * 0.36, width, 0.14, undefined, -0.5 * camber(u)));
      }
    }
  }
  // Tucked wings hang folded in three layers down the flank. Raised ones stand half closed above the back, in a plane along
  // the flank: the arm points up and back, hand and tip close in that plane like a fan, so that feathers and skin hang down from them.
  const fold: WingFold = rest === 'raised'
    ? { arm: [['z', 76], ['x', -back]], hand: [['y', style === 'leather' ? 56 : 42], ['z', style === 'leather' ? -24 : -8]], tip: [['y', style === 'leather' ? 36 : 30], ['z', style === 'leather' ? 24 : 8]], fit: 0 }
    : { arm: [['z', -84], ['x', back]], hand: [['y', FAN[0]], ['z', -174]], tip: [['y', TIP_TURN], ['z', 174]], fit: 30 };
  return {
    traits: { form, surface: coat, motion: rest === 'raised' ? 'Schlagen beim Fliegen, stehen im Stand halb gefaltet über dem Rücken' : 'Schlagen beim Fliegen, liegen im Stand am Körper' },
    surface: 'mouthInside',
    motion: { frequency: style === 'short' ? 1.1 : 0.55, amplitude: 14 },
    bones: [
      { name: 'arm', at: [0, 0, 0] },
      { name: 'hand', parent: 'arm', at: at(1 / 3, 0.02) },
      { name: 'tip', parent: 'hand', at: at(2 / 3, 0.02) },
    ],
    shapes: [],
    details,
    fold,
  };
}

export type FeatherTailStyle = 'fan' | 'plume' | 'wedge' | 'wheel';

export interface FeatherTailOptions {
  surface: SurfaceId;
  size?: number;
  color: number;
  tip: number;
  form: string;
  coat: string;
  motion?: string;
}

/** Tail of a bird: a short stump under the plumage and long feathers that start inside of it. */
export function featherTail(style: FeatherTailStyle, o: FeatherTailOptions): PartDef {
  const s = o.size ?? 1;
  const at: Vec3[] = [[0, 0, 0.12 * s], [0, 0.0, -0.1 * s], [0, 0.0, -0.26 * s]];
  const radii = (style === 'wedge' ? [0.2, 0.15, 0.08] : [0.2, 0.15, 0.09]).map((r) => r * s);
  const details: DetailDef[] = [];
  if (style === 'wheel') {
    // Feathers in a half-open umbrella: upright behind the back, those at the sides sweep backwards, so that it is wide from every side.
    const eye = (root: Vec3, dir: Vec3, up: Vec3, at: number, r: number, lift: number, color: number): DetailDef => {
      const across = [dir[1] * up[2] - dir[2] * up[1], dir[2] * up[0] - dir[0] * up[2], dir[0] * up[1] - dir[1] * up[0]];
      return { kind: 'sheet', bone: 'seg1', color, rows: [[-1, 0.45], [-0.35, 1], [0.35, 1], [1, 0.45]].map(([d, w]) => [-1, 1].map((e): Vec3 => [0, 1, 2].map((k) => root[k] + dir[k] * (at + d * r * 1.2) + across[k] * e * w * r + up[k] * lift) as unknown as Vec3)) };
    };
    for (const [count, long, tilt, back] of [[17, 1.62, 0, 0], [14, 1.18, 0.12, 0.05], [9, 0.72, 0.22, 0.09]] as const) {
      for (let i = 0; i < count; i++) {
        const u = (i / (count - 1)) * 2 - 1;
        const a = u * 1.9;
        const raw = [Math.sin(a) * 0.95, Math.cos(a) + 0.1, -0.22 - tilt - 0.75 * Math.sin(a) ** 2];
        const size = Math.hypot(...raw);
        const dir = raw.map((v) => v / size) as unknown as Vec3;
        // Seen from the front, outside of the wheel.
        const front = [dir[0] * dir[2], dir[1] * dir[2], dir[2] * dir[2] - 1];
        const length = Math.hypot(...front) || 1;
        const up = front.map((v) => -v / length) as unknown as Vec3;
        const root: Vec3 = [Math.sin(a) * 0.1 * s, (0.02 + 0.06 * Math.cos(a)) * s, (-0.02 + back) * s];
        const reach = long * s * (1 - 0.1 * u * u);
        const dark = i % 2 ? 0.86 : 1;
        details.push(feather('seg1', shade(o.color, dark), shade(o.tip, dark), root, dir, reach, 0.27 * s * (0.55 + 0.27 * long), 0.1, up));
        for (const [r, lift, color] of [[0.095, 0.012, 0xb8862e], [0.066, 0.02, 0x1fa39a], [0.036, 0.028, 0x1a2468]] as const) details.push(eye(root, dir, up, reach * 0.86 - (0.095 - r) * 0.4 * s, r * s, lift * s, color));
      }
    }
  } else if (style === 'plume') {
    // Sickle feathers of a hen rise steeply and arch over backwards.
    for (let i = 0; i < 9; i++) {
      const u = i / 8 - 0.5;
      const long = (0.75 - 0.5 * Math.abs(u)) * s;
      const rise = 1.25 - 1.3 * Math.abs(u);
      const dir: Vec3 = [Math.sin(u * 0.9) * 0.5, Math.sin(rise), -Math.cos(rise) - 0.15];
      const size = Math.hypot(...dir);
      const dark = i % 2 ? 0.86 : 1;
      details.push(feather('seg1', shade(o.color, dark), shade(o.tip, dark), [u * 0.16 * s, 0.02 * s, -0.12 * s], dir.map((v) => v / size) as unknown as Vec3, long, 0.2 * s, 0.2, [1, 0, 0]));
    }
  } else {
    const count = style === 'wedge' ? 5 : 9;
    const [long, wide, open] = style === 'wedge' ? [0.34 * s, 0.11 * s, 0.5] : [0.95 * s, 0.2 * s, 0.62];
    for (let i = 0; i < count; i++) {
      const u = (i / (count - 1)) * 2 - 1;
      const angle = u * open;
      const dark = i % 2 ? 0.9 : 1;
      // A fan is arched like a shallow roof: flat, it is a row of thin rods from the side.
      const roof = style === 'fan' ? 1 : 0;
      details.push(feather('seg1', shade(o.color, dark), shade(o.tip, dark), [u * 0.1 * s, 0.03 * s - Math.abs(u) * (0.02 + 0.05 * roof) * s, -0.02 * s], [Math.sin(angle), -0.05 - 0.2 * roof * Math.abs(u), -Math.cos(angle)], long * (1 - 0.14 * u * u), wide * (1 + 0.15 * roof), 0.1, roof ? [0.8 * u, 1, 0] : undefined));
    }
  }
  return {
    traits: { form: o.form, surface: o.coat, motion: o.motion ?? 'Wippt und fächert leicht' },
    surface: o.surface,
    motion: { frequency: 0.5, amplitude: 8 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details,
  };
}
