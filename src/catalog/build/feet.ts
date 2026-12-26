import { surfaceOf } from '../surfaces';
import type { DetailDef, FootDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

/**
 * Feet and hands in units of a leg of natural length: y is the height above the
 * sole, z points forwards, and for the left side +X is the outer side, so
 * thumbs and big toes sit at -X. The coarse grid cannot show anything thinner
 * than about 7 cm, so only heel and palm are part of the skin; toes, fingers
 * and claws are details.
 */
export type FootStyle =
  | 'paw' | 'longPaw' | 'bear' | 'mouseHand' | 'mouseFoot' | 'hoof' | 'cloven' | 'camel' | 'column'
  | 'chicken' | 'talon' | 'webbed' | 'ostrich' | 'raptor' | 'claws'
  | 'crocodile' | 'crocodileWeb' | 'turtle' | 'frogHand' | 'frogFoot'
  | 'hand' | 'foot' | 'apeHand' | 'apeFoot' | 'fan' | 'flipper'
  | 'kangaroo' | 'grip' | 'insect' | 'pincer';

export interface FootOptions {
  style: FootStyle;
  form: string;
  /** Wording for the surface. */
  coat: string;
  surface: SurfaceId;
  size?: number;
  /** Colour of claws, nails or hooves. */
  nail?: number;
  /** Length of the claws compared to the usual one of the style. */
  claw?: number;
  /** Directions of the nails of a column in degrees and their size. */
  nails?: readonly number[];
  nailSize?: number;
  /** Radius of a column. */
  round?: number;
  /** Second colour of fins. */
  tip?: number;
  /** Paw whose toes lie close together as one round ball of fur, without claws: house cats, hares and other soft paws. */
  closed?: boolean;
  /** Degrees by which a pincer rises ahead of its wrist. */
  raise?: number;
}

interface Digit {
  x: number;
  z: number;
  /** Height at the root. */
  y?: number;
  /** Direction in degrees, 0 is straight ahead, positive to the outer side. */
  angle?: number;
  length: number;
  r: number;
  /** Height of the knuckle in the middle. */
  lift?: number;
  claw?: number;
  /** Thickness of the tip compared to the root. */
  bulb?: number;
}

interface Built {
  foot: Omit<FootDef, 'wrist'>;
  shapes: ShapeDef[];
  details: DetailDef[];
}

const RAD = Math.PI / 180;

const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

/** Drawn for size 1. */
function build(o: FootOptions): Built {
  const { style, surface, nail = 0x2b2421, claw = 1 } = o;
  const color = surfaceOf(surface).color;
  const cap = (from: Vec3, to: Vec3, a: number, b = a): ShapeDef => ({ kind: 'capsule', bone: 'foot', from, to, radii: [a, b] });
  const limb = (points: Vec3[], radii: number[], flat = 1, more: { color?: number; level?: boolean; gloss?: number } = {}): DetailDef => ({ kind: 'limb', bone: 'foot', color, points, radii, flat, ...more });
  const digit = ({ x, z, y = 0.04, angle = 0, length, r, lift = 0.05, claw: long = 0, bulb = 0.85 }: Digit): DetailDef[] => {
    const at = (d: number, h: number): Vec3 => [x + Math.sin(angle * RAD) * d, h, z + Math.cos(angle * RAD) * d];
    const tip = r * bulb;
    const parts = [limb([at(0, y), at(length * 0.5, lift), at(length, tip * 1.02)], [r * 1.05, r, tip])];
    if (long > 0) parts.push({ kind: 'tube', bone: 'foot', color: nail, points: [at(length + tip * 0.35, tip * 1.3), at(length + tip * 0.6 + long * 0.55, tip * 1.15), at(length + tip * 0.6 + long, 0.003)], radii: [tip * 0.62, tip * 0.45, 0.0015] });
    return parts;
  };
  const digits = (list: Digit[]): DetailDef[] => list.flatMap(digit);
  /** Skin between toes: rows from the root to the tips, columns from toe to toe. */
  const web = (list: Digit[], share: number, webColor = color): DetailDef => ({
    kind: 'sheet', bone: 'foot', color: webColor,
    rows: [0.1, 0.45, 0.8, 1].map((t) => list.flatMap(({ x, z, angle = 0, length }, i): Vec3[] => {
      const point = (d: number, a = angle, px = x, pz = z): Vec3 => [px + Math.sin(a * RAD) * d, 0.012 + 0.018 * (1 - t), pz + Math.cos(a * RAD) * d];
      const next = list[i + 1];
      const own = point(length * share * t);
      if (!next) return [own];
      return [own, point(((length + next.length) / 2) * share * t * (1 - 0.16 * t), (angle + (next.angle ?? 0)) / 2, (x + next.x) / 2, (z + next.z) / 2)];
    })),
  });

  switch (style) {
    case 'paw':
    case 'longPaw': {
      const ahead = style === 'paw' ? 0 : 0.09;
      // Four short, thick toes side by side that touch each other: from a little way off one round paw.
      if (o.closed) return {
        foot: { neck: [0.05, 0], radius: 0.056 },
        shapes: [cap([0, 0.048, 0], [0, 0.036, 0.03 + ahead], 0.056, 0.05)],
        details: digits([[-0.045, -6, 0.05], [-0.015, -2, 0.062], [0.015, 2, 0.062], [0.045, 6, 0.05]].map(([x, angle, length]) => ({
          x, z: 0.035 + ahead, y: 0.046, angle, length, r: 0.034, lift: 0.05, bulb: 0.98,
        }))),
      };
      return {
        foot: { neck: [0.05, 0], radius: 0.056 },
        shapes: [cap([0, 0.048, 0], [0, 0.036, 0.03 + ahead], 0.056, 0.05)],
        details: digits([[-0.055, -11, 0.078], [-0.019, -3, 0.1], [0.019, 3, 0.1], [0.055, 11, 0.078]].map(([x, angle, length]) => ({
          x, z: 0.04 + ahead, y: 0.044, angle, length, r: 0.03, lift: 0.052, claw: 0.036 * claw, bulb: 0.92,
        }))),
      };
    }
    case 'bear':
      return {
        foot: { neck: [0.06, 0.01], radius: 0.06 },
        shapes: [cap([0, 0.05, -0.03], [0, 0.044, 0.07], 0.056, 0.06)],
        details: digits([-0.056, -0.028, 0, 0.028, 0.054].map((x) => ({ x, z: 0.09, y: 0.04, angle: x * 170, length: 0.05 - Math.abs(x + 0.01) * 0.25, r: 0.022, lift: 0.042, claw: 0.075 * claw }))),
      };
    case 'mouseHand':
    case 'mouseFoot': {
      const back = style === 'mouseFoot';
      const palm = back ? 0.13 : 0.05;
      const toes = back ? [[-0.036, -16, 0.07], [-0.018, -6, 0.095], [0, 0, 0.1], [0.018, 6, 0.095], [0.036, 16, 0.07]] : [[-0.036, -26, 0.075], [-0.013, -8, 0.095], [0.013, 8, 0.095], [0.036, 26, 0.075]];
      return {
        foot: { neck: [0.05, 0], radius: 0.042 },
        shapes: [cap([0, 0.045, 0], [0, 0.035, 0.03], 0.042, 0.036)],
        details: [
          limb([[0, 0.04, 0], [0, 0.034, palm * 0.6], [0, 0.026, palm]], [0.04, 0.048, 0.05], 0.55),
          ...digits(toes.map(([x, angle, length]) => ({ x, z: palm, y: 0.026, angle, length, r: 0.0145, lift: 0.032, claw: 0.018 }))),
        ],
      };
    }
    case 'hoof':
      return {
        foot: { neck: [0.12, 0], radius: 0.044 },
        shapes: [cap([0, 0.12, 0], [0, 0.092, 0.012], 0.046, 0.054)],
        details: [limb([[0, 0.122, 0.004], [0, 0.1, 0.012], [0, 0.055, 0.028], [0, 0, 0.042]], [0.034, 0.063, 0.078, 0.09], 1.1, { color: nail, level: true })],
      };
    case 'cloven':
      return {
        foot: { neck: [0.12, 0], radius: 0.044 },
        shapes: [cap([0, 0.12, 0], [0, 0.094, 0.01], 0.046, 0.054)],
        details: [1, -1].flatMap((side) => [
          limb([[0.02 * side, 0.118, 0.004], [0.03 * side, 0.096, 0.014], [0.039 * side, 0.05, 0.034], [0.045 * side, 0, 0.052]], [0.016, 0.034, 0.038, 0.041], 1.95, { color: nail, level: true }),
          limb([[0.026 * side, 0.12, -0.035], [0.036 * side, 0.085, -0.068]], [0.017, 0.013], 1, { color: nail }),
        ]),
      };
    case 'camel':
      return {
        foot: { neck: [0.07, 0.01], radius: 0.056 },
        shapes: [cap([0, 0.055, -0.01], [0, 0.046, 0.045], 0.056, 0.058)],
        details: [1, -1].flatMap((side) => [
          limb([[0.03 * side, 0.045, -0.035], [0.05 * side, 0.044, 0.05], [0.055 * side, 0.036, 0.125]], [0.05, 0.056, 0.046], 0.78),
          { kind: 'tube' as const, bone: 'foot', color: nail, points: [[0.055 * side, 0.052, 0.145], [0.056 * side, 0.036, 0.178], [0.056 * side, 0.014, 0.192]] as Vec3[], radii: [0.024, 0.02, 0.004] },
        ]),
      };
    case 'column': {
      const { nails = [-56, -28, 0, 28, 56], nailSize = 1, round = 0.14 } = o;
      return {
        foot: { neck: [0.06, 0.03], radius: round },
        shapes: [cap([0, 0.06, 0.03], [0, 0.055, 0.034], round)],
        details: nails.map((yaw) => ({ kind: 'stud', bone: 'foot', color: nail, from: [0, 0.045 * Math.min(1.25, nailSize), 0.03], yaw, radii: [0.034 * nailSize, 0.03 * Math.min(1.3, nailSize), 0.013 * nailSize] })),
      };
    }
    case 'chicken':
    case 'talon':
    case 'webbed': {
      const strong = style === 'talon';
      const r = strong ? 0.026 : 0.02;
      const spread = style === 'webbed' ? 27 : 33;
      const long = style === 'webbed' ? 0.17 : 0.19;
      const claws = strong ? 0.085 : style === 'webbed' ? 0.03 : 0.045;
      const front: Digit[] = [-spread, 0, spread].map((angle) => ({ x: angle * 0.0004, z: 0.005, y: 0.036, angle, length: long * (angle ? 0.86 : 1), r, lift: strong ? 0.052 : 0.03, claw: claws * claw }));
      return {
        foot: { neck: [0.035, 0], radius: 0.036 },
        shapes: [cap([0, 0.035, 0], [0, 0.032, 0.02], 0.036, 0.03)],
        details: [
          ...digits(front),
          ...digits([{ x: 0, z: -0.005, y: 0.036, angle: 180, length: style === 'webbed' ? 0.055 : 0.1, r: r * 0.95, lift: strong ? 0.048 : 0.03, claw: claws * claw * 0.9 }]),
          ...(style === 'webbed' ? [web(front, 0.98)] : []),
        ],
      };
    }
    case 'ostrich':
      return {
        foot: { neck: [0.05, 0], radius: 0.036 },
        shapes: [cap([0, 0.045, 0], [0, 0.036, 0.02], 0.038, 0.034)],
        details: digits([
          { x: -0.012, z: 0, y: 0.042, angle: -5, length: 0.22, r: 0.034, lift: 0.036, claw: 0.055 },
          { x: 0.02, z: 0, y: 0.036, angle: 27, length: 0.14, r: 0.022, lift: 0.028, claw: 0.012 },
        ]),
      };
    case 'raptor':
      return {
        foot: { neck: [0.05, 0], radius: 0.04 },
        shapes: [cap([0, 0.045, 0], [0, 0.038, 0.03], 0.042, 0.038)],
        details: digits([
          ...[-30, 0, 30].map((angle): Digit => ({ x: angle * 0.0006, z: 0.01, y: 0.04, angle, length: angle ? 0.135 : 0.165, r: 0.028, lift: 0.04, claw: 0.055 * claw })),
          { x: -0.01, z: -0.01, y: 0.045, angle: -165, length: 0.05, r: 0.017, lift: 0.04, claw: 0.03 },
        ]),
      };
    case 'claws':
      return {
        foot: { neck: [0.05, 0], radius: 0.045 },
        shapes: [cap([0, 0.05, 0], [0, 0.045, 0.03], 0.045, 0.042)],
        details: digits([
          { x: -0.022, z: 0.03, y: 0.045, angle: -13, length: 0.13, r: 0.026, lift: 0.052, claw: 0.085 },
          { x: 0.024, z: 0.03, y: 0.045, angle: 13, length: 0.11, r: 0.023, lift: 0.05, claw: 0.075 },
        ]),
      };
    case 'crocodile':
    case 'crocodileWeb': {
      const webbed = style === 'crocodileWeb';
      const toes: Digit[] = (webbed ? [-34, -11, 12, 36] : [-62, -30, 0, 28, 56]).map((angle, i) => ({ x: angle * 0.0008, z: 0.045, y: 0.034, angle, length: (webbed ? 0.14 : 0.105) - Math.abs(angle) * 0.0004, r: 0.02, lift: 0.036, claw: i < 3 ? 0.045 : 0.02 }));
      return {
        foot: { neck: [0.06, 0], radius: 0.055 },
        shapes: [cap([0, 0.05, -0.02], [0, 0.038, 0.035], 0.055, 0.05)],
        details: [limb([[0, 0.045, -0.03], [0, 0.036, 0.04], [0, 0.026, 0.08]], [0.034, 0.066, 0.058], 0.5), ...digits(toes), ...(webbed ? [web(toes, 0.95, shade(color, 0.8))] : [])],
      };
    }
    case 'turtle':
      return {
        foot: { neck: [0.06, 0.01], radius: 0.07 },
        shapes: [cap([0, 0.055, 0], [0, 0.045, 0.04], 0.07, 0.066)],
        details: digits([-48, -24, 0, 24, 48].map((angle) => ({ x: angle * 0.0011, z: 0.05, y: 0.035, angle, length: 0.05, r: 0.021, lift: 0.034, claw: 0.05 }))),
      };
    case 'frogHand':
    case 'frogFoot': {
      const back = style === 'frogFoot';
      const toes: Digit[] = (back ? [[-48, 0.13], [-26, 0.19], [-5, 0.24], [16, 0.28], [38, 0.22]] : [[-52, 0.1], [-18, 0.135], [15, 0.145], [46, 0.12]]).map(([angle, length]) => ({
        x: angle * 0.0007, z: back ? 0.05 : 0.03, y: 0.03, angle, length, r: 0.0155, lift: 0.03, bulb: 1.45,
      }));
      return {
        foot: { neck: [0.05, 0], radius: 0.042 },
        shapes: [cap([0, 0.045, 0], [0, 0.034, 0.03], 0.044, 0.038)],
        details: [limb([[0, 0.042, -0.02], [0, 0.032, 0.03], [0, 0.024, back ? 0.08 : 0.055]], [0.026, 0.05, 0.046], 0.55), ...digits(toes), ...(back ? [web(toes, 0.8, shade(color, 1.18))] : [])],
      };
    }
    case 'hand':
    case 'apeHand': {
      const ape = style === 'apeHand';
      const palm = ape ? 0.115 : 0.1;
      const long = ape ? 1.25 : 1;
      const fingers = [[-0.044, -8, 0.1], [-0.0145, -2, 0.115], [0.0155, 4, 0.107], [0.0445, 11, 0.083]];
      return {
        foot: { neck: [0.045, 0], radius: 0.042, hand: true },
        shapes: [cap([0, 0.045, 0], [0, 0.04, 0.02], 0.042, 0.04)],
        details: [
          limb([[0, 0.046, -0.03], [0, 0.045, 0.005], [-0.002, 0.044, palm * 0.5], [0, 0.036, palm]], [0.024, 0.041, 0.06, 0.061], 0.52),
          // Ball of the thumb.
          limb([[-0.03, 0.036, 0.005], [-0.066, 0.034, 0.048 * long], [-0.09, 0.029, 0.085], [-0.1, 0.02, ape ? 0.1 : 0.125]], [0.028, 0.025, 0.0185, 0.016]),
          ...digits(fingers.map(([x, angle, length]) => ({ x, z: palm, y: 0.036, angle, length: length * long, r: 0.0168, lift: 0.042, bulb: 0.86 }))),
        ],
      };
    }
    case 'foot':
      // A simple foot: one rounded sole and five short toes that touch each other, the big one inside.
      if (o.closed) return {
        foot: { neck: [0.07, 0.005], radius: 0.05 },
        shapes: [cap([0, 0.046, -0.035], [0, 0.046, 0.03], 0.046, 0.046)],
        details: [
          limb([[0, 0.11, -0.02], [0, 0.085, 0.02], [0, 0.058, 0.08], [0, 0.04, 0.14], [0, 0.03, 0.165]], [0.032, 0.045, 0.054, 0.058, 0.05], 0.7),
          ...digits([[-0.034, 0.045, 0.024], [-0.008, 0.04, 0.019], [0.014, 0.034, 0.018], [0.033, 0.026, 0.0165], [0.049, 0.017, 0.015]].map(([x, length, r]): Digit => ({ x, z: 0.155, y: 0.028, angle: x * 120, length, r, lift: 0.027, bulb: 1 }))),
        ],
      };
      return {
        foot: { neck: [0.07, 0.005], radius: 0.05 },
        shapes: [cap([0, 0.046, -0.035], [0, 0.046, 0.03], 0.046, 0.046)],
        details: [
          limb([[0, 0.115, -0.02], [0, 0.088, 0.015], [0, 0.062, 0.075], [0, 0.043, 0.15]], [0.03, 0.043, 0.051, 0.059], 0.72),
          ...digits([
            { x: -0.037, z: 0.145, y: 0.028, angle: 1, length: 0.056, r: 0.0235, lift: 0.028, bulb: 0.95 },
            ...[[-0.005, 0.055], [0.0165, 0.046], [0.036, 0.034], [0.0525, 0.018]].map(([x, length]): Digit => ({ x, z: 0.148, y: 0.024, angle: x * 90, length, r: 0.0145, lift: 0.024, bulb: 0.95 })),
          ]),
        ],
      };
    case 'apeFoot':
      return {
        foot: { neck: [0.06, 0], radius: 0.046 },
        shapes: [cap([0, 0.046, -0.03], [0, 0.044, 0.03], 0.045, 0.045)],
        details: [
          limb([[0, 0.075, -0.02], [0, 0.066, 0.015], [0, 0.05, 0.065], [0.004, 0.034, 0.125]], [0.028, 0.042, 0.052, 0.054], 0.62),
          // The big toe stands apart like a thumb.
          limb([[-0.026, 0.038, 0.02], [-0.07, 0.036, 0.06], [-0.1, 0.028, 0.1], [-0.108, 0.022, 0.13]], [0.03, 0.026, 0.021, 0.019]),
          ...digits([[-0.033, -5, 0.085], [-0.008, 0, 0.095], [0.018, 5, 0.088], [0.043, 11, 0.07]].map(([x, angle, length]) => ({ x, z: 0.12, y: 0.034, angle, length, r: 0.0165, lift: 0.04, bulb: 0.9 }))),
        ],
      };
    case 'kangaroo':
      return {
        foot: { neck: [0.06, 0], radius: 0.056 },
        shapes: [cap([0, 0.05, -0.02], [0, 0.044, 0.06], 0.056, 0.05)],
        details: [
          limb([[0, 0.055, -0.02], [0, 0.052, 0.08], [0.004, 0.044, 0.2], [0.006, 0.039, 0.27]], [0.04, 0.05, 0.047, 0.044], 0.82),
          // The fourth toe carries the animal, the others lie beside it.
          ...digits([
            { x: 0.006, z: 0.26, y: 0.036, angle: 2, length: 0.12, r: 0.032, lift: 0.036, claw: 0.075 * claw },
            { x: 0.042, z: 0.23, y: 0.03, angle: 10, length: 0.1, r: 0.02, lift: 0.03, claw: 0.035 * claw },
            { x: -0.034, z: 0.21, y: 0.032, angle: -8, length: 0.07, r: 0.015, lift: 0.03, claw: 0.022 * claw },
          ]),
        ],
      };
    case 'grip':
      // Toes grown together to two mittens that close around a branch like tongs.
      return {
        foot: { neck: [0.06, 0], radius: 0.05 },
        shapes: [cap([0, 0.05, 0], [0, 0.042, 0.02], 0.05, 0.046)],
        details: [[1, 0.17, 2], [-1, 0.15, 3]].flatMap(([side, long, toes]) => [
          limb([[0.012 * side, 0.05, 0.005], [0.05 * side, 0.05, 0.05], [0.082 * side, 0.038, long * 0.72], [0.088 * side, 0.028, long]], [0.036, 0.043, 0.037, 0.027], 1),
          ...Array.from({ length: toes }, (_, i): DetailDef => {
            const x = (0.088 + (i - (toes - 1) / 2) * 0.022) * side;
            return { kind: 'tube', bone: 'foot', color: nail, points: [[x, 0.03, long + 0.015], [x, 0.026, long + 0.045], [x - 0.006 * side, 0.004, long + 0.062]], radii: [0.012, 0.008, 0.0015] };
          }),
        ]),
      };
    case 'insect':
      return {
        foot: { neck: [0.05, 0], radius: 0.026 },
        shapes: [cap([0, 0.045, 0], [0, 0.024, 0.03], 0.026, 0.022)],
        details: [
          limb([[0, 0.03, 0.01], [0, 0.022, 0.06], [0.004, 0.016, 0.11]], [0.022, 0.018, 0.013]),
          ...[1, -1].map((side): DetailDef => ({ kind: 'tube', bone: 'foot', color: nail, points: [[0.004, 0.018, 0.11], [0.02 * side, 0.02, 0.145], [0.024 * side, 0.004, 0.16]], radii: [0.009, 0.007, 0.0015] })),
        ],
      };
    case 'pincer': {
      // A thin wrist, a broad palm and two fingers that open like a V: the upper one is fixed, the lower one moves. Only the
      // wrist touches the ground; the claw rises ahead of it by `raise` degrees, or it would lie there like a foot.
      const [sin, cos] = [Math.sin((o.raise ?? 24) * RAD), Math.cos((o.raise ?? 24) * RAD)];
      // Smaller than the wrist below it, which stays as large as the arm needs it to stand as high as before.
      const k = 0.85;
      /** From the way along the claw and the height above its axis. */
      const at = (x: number, along: number, up: number): Vec3 => [x * k, 0.06 + (along * sin + up * cos) * k, (along * cos - up * sin) * k];
      const thick = (...radii: number[]): number[] => radii.map((r) => r * k);
      return {
        foot: { neck: [0.07, 0], radius: 0.05, hand: true },
        shapes: [cap([0, 0.06, 0], [0, 0.056, 0.05], 0.05, 0.056)],
        details: [
          limb([at(0, -0.02, 0), at(0, 0.06, 0), at(0.004, 0.12, 0)], thick(0.064, 0.042, 0.044), 1, { gloss: 0.6 }),
          // The palm is as wide as the sole that the terrain expects below a claw.
          limb([at(0.004, 0.1, 0), at(0.006, 0.17, 0), at(0.008, 0.25, -0.005), at(0.008, 0.31, -0.005)], thick(0.046, 0.1, 0.112, 0.085), 0.66, { gloss: 0.6 }),
          limb([at(0.012, 0.28, 0.035), at(0.016, 0.37, 0.082), at(0.016, 0.47, 0.092), at(0.012, 0.57, 0.062)], thick(0.05, 0.046, 0.034, 0.01), 0.8, { gloss: 0.6 }),
          limb([at(0.004, 0.27, -0.045), at(0, 0.35, -0.095), at(0, 0.44, -0.105), at(0.004, 0.53, -0.078)], thick(0.04, 0.036, 0.027, 0.009), 0.8, { gloss: 0.6 }),
          // A few blunt teeth on the inner edges.
          ...[[0.38, 0.045, -1], [0.46, 0.062, -1], [0.37, -0.066, 1], [0.45, -0.08, 1]].map(([along, up, to]): DetailDef => limb([at(0.01, along, up), at(0.01, along, up + 0.022 * to)], thick(0.012, 0.01), 1, { color: nail, gloss: 0.6 })),
        ],
      };
    }
    case 'fan': {
      const rays: Digit[] = [-52, -26, 0, 26, 52].map((angle) => ({ x: angle * 0.0006, z: 0.01, y: 0.034, angle, length: 0.27 - Math.abs(angle) * 0.0009, r: 0.008, lift: 0.026, bulb: 0.5 }));
      return {
        foot: { neck: [0.045, 0], radius: 0.042 },
        shapes: [cap([0, 0.045, 0], [0, 0.036, 0.02], 0.044, 0.04)],
        details: [...digits(rays).map((ray) => ({ ...ray, color: nail })), { ...web(rays, 1.04), tipColor: o.tip } as DetailDef],
      };
    }
    case 'flipper':
      return {
        foot: { neck: [0.05, 0], radius: 0.05 },
        shapes: [cap([0, 0.048, 0], [0, 0.04, 0.03], 0.05, 0.046)],
        details: [limb([[0, 0.05, -0.035], [0, 0.036, 0.06], [0.012, 0.028, 0.15], [0.045, 0.02, 0.24], [0.085, 0.012, 0.3]], [0.035, 0.076, 0.078, 0.052, 0.018], 0.32)],
      };
  }
}

/** Enlarges a foot around the point below its neck. */
function scaled({ foot, shapes, details }: Built, s: number): Built {
  const p = ([x, y, z]: Vec3): Vec3 => [x * s, y * s, z * s];
  return {
    foot: { ...foot, neck: [foot.neck[0] * s, foot.neck[1] * s], radius: foot.radius * s },
    shapes: shapes.map((d) => (d.kind === 'capsule' ? { ...d, from: p(d.from), to: p(d.to), radii: [d.radii[0] * s, d.radii[1] * s] } : { ...d, center: p(d.center), radii: p(d.radii) })),
    details: details.map((d): DetailDef => {
      switch (d.kind) {
        case 'limb':
        case 'tube':
          return { ...d, points: d.points.map(p), radii: d.radii.map((r) => r * s) };
        case 'sheet':
          return { ...d, rows: d.rows.map((row) => row.map(p)) };
        case 'stud':
          return { ...d, from: p(d.from), radii: p(d.radii) };
        default:
          throw new Error(`Feet have no ${d.kind}`);
      }
    }),
  };
}

/** `wrist` is the radius of the leg for which the foot is made. */
export function foot(options: FootOptions, wrist: number): PartDef {
  const { foot: def, shapes, details } = scaled(build(options), options.size ?? 1);
  return {
    traits: { form: options.form, surface: options.coat, motion: 'Folgt dem Bein' },
    surface: options.surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes,
    details,
    foot: { ...def, wrist },
  };
}
