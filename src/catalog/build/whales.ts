import { dentition } from '../teeth';
import type { DetailDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

/* Heads, mouths and fins of whales. */

const ball = (bone: string, center: Vec3, radii: Vec3, surface?: SurfaceId): ShapeDef => ({ kind: 'ellipsoid', bone, center, radii, surface });
const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];

export interface WhaleHeadOptions {
  surface: SurfaceId;
  /** Size compared to the head of an orca. */
  size?: number;
  /** Length of the flat upper jaw in front of the skull; 0 leaves the blunt cone of a toothed whale. */
  rostrum?: number;
  /** Colour of the knobs on the upper jaw; without it there are none. */
  knobs?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  tilt?: number;
  details?: readonly DetailDef[];
  form: string;
  coat: string;
}

/**
 * Head of a whale: it continues the body without a neck. A toothed whale ends in a blunt, round cone. A baleen whale
 * carries a long, flat upper jaw in front of the skull, narrower than the lower jaw that takes it up, with a row of
 * knobs on top. The lower jaw itself belongs to the mouth.
 */
export function whaleHead({ surface, size: k = 1, rostrum = 0, knobs, at, neck, tilt, details = [], form, coat }: WhaleHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  const [top, flat]: [Vec3, Vec3] = [p(0, 0.1, 0.34 + 0.5 * rostrum), p(0.4, 0.2, 0.34 + 0.56 * rostrum)];
  // Knobs in three rows along the upper jaw, each one half sunk into it.
  const bumps: DetailDef[] = knobs === undefined ? [] : [0, 1, -1].flatMap((row) => Array.from({ length: row ? 4 : 5 }, (_, i): DetailDef => {
    const z = (row ? 0.16 : 0.08) + i * (row ? 0.2 : 0.19);
    const x = row * 0.52 * Math.sqrt(Math.max(0, 1 - z * z));
    const y = Math.sqrt(Math.max(0, 1 - z * z - (x * x))) * 0.98;
    const r = 0.052 * k * (1 - 0.25 * (i % 2));
    return { kind: 'ball', bone: 'head', color: knobs, center: [top[0] + flat[0] * x, top[1] + flat[1] * y, top[2] + flat[2] * z], radii: [r, r * 0.8, r] };
  }));
  return {
    traits: { form, surface: coat, motion: 'Nickt ruhig' },
    surface,
    motion: { frequency: 0.2, amplitude: 1 },
    bones: [],
    shapes: rostrum > 0
      ? [ball('head', p(0, 0, 0.04), p(0.56, 0.54, 0.7)), ball('head', top, flat)]
      : [ball('head', p(0, 0, 0.04), p(0.56, 0.56, 0.66)), ball('head', p(0, 0.02, 0.5), p(0.42, 0.4, 0.46))],
    details: [...bumps, ...details],
    head: {
      at, neckRadii: neck, tilt,
      eyesSide: rostrum > 0 ? p(0.42, -0.1, 0.36) : p(0.36, -0.08, 0.5), eyesFront: rostrum > 0 ? p(0.42, -0.1, 0.4) : p(0.36, -0.08, 0.54),
      ear: p(0.4, -0.06, 0.0),
      mouth: rostrum > 0 ? p(0, -0.1, 0.3) : p(0, -0.16, 0.42),
      nose: p(0, 0.5, 0.1),
      brow: p(0, 0.44, 0.2),
    },
  };
}

export interface WhaleMouthOptions {
  surface: SurfaceId;
  /** Surface of the lower jaw and the throat, if it differs. */
  chin?: SurfaceId;
  /** Half width, height of the lip above the hinge and length from the hinge to the front, in metres. */
  size: Vec3;
  /** Depth of the lower jaw compared to the lip above it: the bowl of a baleen whale is deep. */
  deep?: number;
  /** Length of pointed teeth in metres. */
  teeth?: number;
  /** Colour of the baleen that hangs from the upper jaw instead of teeth. */
  baleen?: number;
  /** Colour of the line that runs on from the corner of the mouth down below the eye. */
  line?: number;
  /** Where the nose sits, seen from the hinge: the blowhole on top of the head. */
  blowhole: Vec3;
  open: number;
  amplitude?: number;
  frequency?: number;
  lip?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Mouth of a whale. The hinge lies far back, so that the gap between the lips runs along the whole head. The upper
 * lip is a flat rim, the lower jaw a bowl that is wider than the lip above it, and behind it hangs the throat.
 */
export function whaleMouth({ surface, chin = surface, size: [x, y, z], deep = 1, teeth = 0, baleen, line, blowhole, open, amplitude = 3, frequency = 0.25, lip, form, coat, motion }: WhaleMouthOptions): PartDef {
  const details: DetailDef[] = [];
  if (teeth > 0) {
    details.push(
      ...dentition({ bone: 'snout', y: 0, up: -1, length: teeth, notches: 9, back: [x * 0.78, z * 0.2], corner: [x * 0.56, z * 0.78], front: { radius: x * 0.5, z: z * 0.8 } }),
      ...dentition({ bone: 'jaw', y: -0.01, up: 1, length: teeth * 0.9, notches: 9, back: [x * 0.72, z * 0.2], corner: [x * 0.5, z * 0.76], front: { radius: x * 0.44, z: z * 0.78 } }),
    );
  }
  if (baleen !== undefined) {
    // A curtain of plates on each side of the upper jaw, seen when the mouth opens.
    for (const side of [1, -1]) {
      details.push({
        kind: 'sheet', bone: 'snout', color: baleen, tipColor: 0x6b6258,
        rows: [0, 1].map((down) => Array.from({ length: 9 }, (_, i): Vec3 => {
          const t = i / 8;
          return [side * x * (0.86 - 0.5 * t * t), 0.01 - down * y * (0.9 + 1.4 * Math.sin(Math.PI * (0.15 + 0.8 * t))), z * (0.12 + 0.76 * t)];
        })),
      });
    }
  }
  if (line !== undefined) {
    // The corner of the mouth turns down behind the hinge and runs out below the eye.
    for (const side of [1, -1]) for (let i = 0; i < 7; i++) {
      const t = i / 6;
      details.push({ kind: 'stud', bone: 'jaw', color: line, from: [side * x * 0.5, -y * (0.4 + 2.6 * t * t), z * (0.06 - 0.24 * t)], yaw: 90 * side, radii: [y * 0.36, y * 0.2, 0.01] });
    }
  }
  return {
    traits: { form, surface: coat, motion },
    surface,
    blend: 0.12,
    motion: { frequency, amplitude, open },
    jaw: { bone: 'jaw', hinge: [0, 0, 0], restAngle: 30, lip },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, 0, 0] },
    ],
    shapes: [
      ball('snout', [0, y * 0.9, z * 0.42], [x, y * 1.5, z * 0.62]),
      ball('jaw', [0, -y * (0.4 + 0.7 * deep), z * 0.4], [x * (0.97 + 0.05 * (deep - 1)), y * 1.5 * deep, z * 0.63], chin),
      ball('jaw', [0, -y * (1.0 + 1.2 * deep), z * 0.1], [x * (0.72 + 0.1 * (deep - 1)), y * 1.8 * deep, z * 0.52], chin),
    ],
    details,
    bed: {
      points: [[0, -y * 0.5, z * 0.1], [0, -y * 0.42, z * 0.3], [0, -y * 0.38, z * 0.5], [0, -y * 0.36, z * 0.7], [0, -y * 0.36, z * 0.85]],
      widths: [x * 0.45, x * 0.5, x * 0.46, x * 0.36, x * 0.22], thickness: y * 0.3,
    },
    noseAnchor: { bone: 'snout', at: blowhole },
  };
}

/** Blowhole: a low mound on top of the head with one or two dark slits. */
export function blowhole(surface: SurfaceId, size: number, holes: 1 | 2, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  return {
    traits: { form, surface: coat, motion: 'Öffnet sich zum Atmen' },
    surface,
    motion: { frequency: 0.3, amplitude: 2 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.06,
    shapes: [{ kind: 'ellipsoid', bone: 'tip', center: v(0, -0.05, 0), radii: v(0.15, 0.09, 0.19) }],
    details: (holes === 2 ? [1, -1] : [0]).map((side): DetailDef => ({ kind: 'ball', bone: 'tip', color: 0x0c0a0c, center: v(0.035 * side, 0.036, 0.02), radii: v(holes === 2 ? 0.014 : 0.04, 0.012, holes === 2 ? 0.07 : 0.03) })),
  };
}

export interface WhaleFinOptions {
  color: number;
  tip?: number;
  /** Length in metres. */
  length: number;
  /** Largest half width compared to the length. */
  wide: number;
  /** Height of the knobs along the front edge compared to the length; 0 gives a smooth paddle. */
  knobs?: number;
  /** Direction in which the fin grows, seen on the left side. */
  out: Vec3;
  form: string;
  coat?: string;
}

/**
 * Pectoral fin of a whale as a closed blade with a real thickness: round and wide like the paddle of an orca, or very
 * long with knobs along its front edge like that of a humpback whale. It hangs on one bone, as every fin.
 */
export function whaleFin(end: 'front' | 'hind', { color, tip, length, wide, knobs = 0, out, form, coat = 'Glatte, feste Haut' }: WhaleFinOptions): PartDef {
  const s = length * (end === 'front' ? 1 : 0.5);
  const d = unit(out);
  const chord = unit(cross(cross(d, [0, 0, 1]), d));
  const normal = unit(cross(chord, d));
  const count = knobs > 0 ? 17 : 9;
  const stations = Array.from({ length: count }, (_, i) => i / (count - 1));
  // Narrow where it leaves the body, widest before the middle, with a round end.
  const half = (t: number) => wide * s * Math.sin(Math.PI * Math.min(0.5, 0.12 + t * 1.5)) * Math.sqrt(Math.max(0.02, 1 - t ** 3.2));
  const bump = (i: number, t: number) => (i % 2 === 1 ? knobs * s * (1 - 0.5 * t) : 0);
  return {
    traits: { form, surface: coat, motion: 'Rudert sanft' },
    surface: 'mouthInside',
    motion: { frequency: 0.4, amplitude: 12 },
    bones: [{ name: 'upper', at: [0, 0, 0] }],
    shapes: [],
    details: [{
      kind: 'limb', bone: 'upper', color, tipColor: tip, gloss: 0.3,
      // The root lies inside of the flank; the fin sweeps back a little towards its end.
      points: stations.map((t, i) => add(add([-0.14, 0.02, 0.03], d, s * t), chord, 0.5 * bump(i, t) - 0.16 * s * t ** 1.8)),
      radii: stations.map((t) => Math.max(0.008, 0.05 * s * (1 - 0.75 * t) * Math.min(1, 0.4 + wide * 3))),
      widths: stations.map((t, i) => half(t) + 0.5 * bump(i, t)),
      across: [chord, normal],
    }],
    standing: false,
  };
}

/** Tall fin on the back of an orca, or the small hooked one of a humpback whale. `at` is where its root sits inside of the back, on the bone of the belly. */
export function backFin(color: number, at: Vec3, height: number, wide: number, hook: number): DetailDef {
  const stations = [0, 0.14, 0.3, 0.48, 0.66, 0.82, 0.94, 1];
  return {
    kind: 'limb', bone: 'spine', color, gloss: 0.3,
    points: stations.map((t): Vec3 => [at[0], at[1] + height * t, at[2] - height * (0.1 * t + hook * t ** 2.4)]),
    radii: stations.map((t) => Math.max(0.008, 0.055 * wide * (1 - 0.82 * t))),
    widths: stations.map((t) => 0.5 * wide * (1 - 0.62 * t ** 1.5) * Math.sqrt(Math.max(0.03, 1 - t ** 6))),
    across: [[0, 0, 1], [1, 0, 0]],
  };
}
