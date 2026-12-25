import type { DetailDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

export interface TorsoOptions {
  surface: SurfaceId;
  coat: string;
  /** Half width and half height of chest, belly and rump. */
  chest: readonly [number, number];
  belly: readonly [number, number];
  rump: readonly [number, number];
  /** Lifts the belly like that of a greyhound or lets it hang. */
  tuck?: number;
  /** Distance between chest and rump compared to an elephant. */
  span?: number;
  /** Shapes and details of the back, such as humps, shells and plates. */
  back?: { shapes?: readonly ShapeDef[]; details?: readonly DetailDef[] };
  forms: readonly [string, string, string];
}

const calm = { frequency: 0.3, amplitude: 1 };

export function torso(o: TorsoOptions): { chest: PartDef; belly: PartDef; rump: PartDef } {
  const [cw, ch] = o.chest;
  const [bw, bh] = o.belly;
  const [rw, rh] = o.rump;
  const tuck = o.tuck ?? 0;
  const base = { surface: o.surface, motion: calm, bones: [] };
  return {
    chest: {
      ...base,
      traits: { form: o.forms[0], surface: o.coat, motion: 'Hebt und senkt sich ruhig' },
      shapes: [{ kind: 'ellipsoid', bone: 'chest', center: [0, ch * -0.02, 0], radii: [cw, ch, 0.68] }],
      chest: { legX: cw * 0.64, neck: [0, ch * 0.3, 0.3] },
    },
    belly: {
      ...base,
      traits: { form: o.forms[1], surface: o.coat, motion: bh > 0.7 ? 'Schwingt weit nach' : 'Schwingt kaum nach' },
      shapes: [
        { kind: 'ellipsoid', bone: 'spine', center: [0, tuck, 0], radii: [bw, bh, 0.95 * (o.span ?? 1)] },
        ...(o.back?.shapes ?? []),
      ],
      details: o.back?.details,
      span: o.span,
    },
    rump: {
      ...base,
      traits: { form: o.forms[2], surface: o.coat, motion: 'Wiegt sich beim Gehen' },
      shapes: [{ kind: 'ellipsoid', bone: 'pelvis', center: [0, 0.02, 0.08], radii: [rw, rh, 0.6] }],
      rump: { legX: rw * 0.62, tail: [0, rh * 0.4, -0.42] },
    },
  };
}

export type TailStyle = 'whip' | 'tuft' | 'stub' | 'bushy' | 'hair' | 'reptile' | 'curl' | 'fan' | 'fluke' | 'fish' | 'none';

export interface TailOptions {
  surface: SurfaceId;
  size?: number;
  /** Colour of hair, feathers or fins at the end. */
  accent?: number;
  accentTip?: number;
  form: string;
  coat: string;
  motion?: string;
  frequency?: number;
  amplitude?: number;
  details?: readonly DetailDef[];
}

const PATHS: Record<Exclude<TailStyle, 'none'>, { points: Vec3[]; radii: number[]; frequency: number; amplitude: number }> = {
  whip: { points: [[0, 0, 0.05], [0, -0.08, -0.35], [0, -0.3, -0.7], [0, -0.42, -1.1], [0, -0.3, -1.45]], radii: [0.12, 0.08, 0.065, 0.055, 0.04], frequency: 0.5, amplitude: 22 },
  tuft: { points: [[0, 0, 0.05], [0, -0.2, -0.17], [0, -0.55, -0.24], [0, -0.88, -0.25], [0, -1.12, -0.24]], radii: [0.1, 0.06, 0.045, 0.04, 0.035], frequency: 0.45, amplitude: 16 },
  stub: { points: [[0, 0, 0.05], [0, 0.03, -0.08], [0, 0.07, -0.16], [0, 0.1, -0.22]], radii: [0.12, 0.15, 0.15, 0.1], frequency: 1.6, amplitude: 8 },
  bushy: { points: [[0, 0, 0.05], [0, -0.06, -0.3], [0, -0.16, -0.65], [0, -0.16, -1.02], [0, -0.05, -1.35]], radii: [0.11, 0.13, 0.2, 0.2, 0.05], frequency: 0.6, amplitude: 18 },
  hair: { points: [[0, 0, 0.08], [0, 0.0, -0.16], [0, -0.16, -0.3]], radii: [0.1, 0.09, 0.06], frequency: 0.5, amplitude: 14 },
  reptile: { points: [[0, -0.08, 0.2], [0, -0.16, -0.4], [0, -0.26, -0.95], [0, -0.3, -1.5], [0, -0.26, -2.1]], radii: [0.36, 0.28, 0.19, 0.11, 0.03], frequency: 0.35, amplitude: 16 },
  curl: { points: [[0, 0, 0.05], [0, 0.1, -0.12], [0.1, 0.2, -0.16], [0.04, 0.27, -0.1], [-0.06, 0.2, -0.14]], radii: [0.07, 0.05, 0.045, 0.04, 0.03], frequency: 1.4, amplitude: 10 },
  fan: { points: [[0, 0, 0.1], [0, 0.03, -0.12], [0, 0.05, -0.25]], radii: [0.17, 0.12, 0.07], frequency: 0.5, amplitude: 8 },
  fluke: { points: [[0, -0.02, 0.25], [0, -0.08, -0.35], [0, -0.08, -0.9], [0, -0.02, -1.3]], radii: [0.36, 0.27, 0.15, 0.08], frequency: 0.5, amplitude: 14 },
  fish: { points: [[0, 0, 0.25], [0, 0, -0.25], [0, 0, -0.6], [0, 0, -0.8]], radii: [0.36, 0.23, 0.11, 0.07], frequency: 0.7, amplitude: 20 },
};

export function tail(style: TailStyle, o: TailOptions): PartDef {
  const traits = { form: o.form, surface: o.coat, motion: o.motion ?? 'Pendelt' };
  if (style === 'none') return { traits: { ...traits, motion: '–' }, surface: o.surface, motion: { frequency: 0.5, amplitude: 0 }, bones: [], shapes: [] };
  const { points, radii, frequency, amplitude } = PATHS[style];
  const s = o.size ?? 1;
  const at = points.map(([x, y, z]): Vec3 => [x * s, y * s, z * s]);
  const last = at[at.length - 1];
  const end = `seg${at.length - 2}`;
  const accent = o.accent ?? 0x2a2523;
  const details: DetailDef[] = [...(o.details ?? [])];
  const strands = (count: number, length: number, spread: number, r: number, drop: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const [dx, dz] = [Math.cos(a) * spread, Math.sin(a) * spread];
      details.push({
        kind: 'tube', bone: end, color: accent,
        points: [[last[0], last[1] + 0.06 * s, last[2] + 0.02], [last[0] + dx * 0.7, last[1] - length * 0.3, last[2] - drop * 0.4 + dz * 0.7], [last[0] + dx, last[1] - length * 0.7, last[2] - drop * 0.8 + dz], [last[0] + dx * 0.7, last[1] - length, last[2] - drop + dz * 0.7]],
        radii: [r, r * 1.2, r * 0.9, r * 0.1],
      });
    }
  };
  const sheet = (rows: Vec3[][], tip?: number) => details.push({ kind: 'sheet', bone: end, color: accent, tipColor: tip, rows });
  if (style === 'tuft') strands(6, 0.34 * s, 0.05 * s, 0.032 * s, 0);
  if (style === 'hair') strands(9, 1.15 * s, 0.075 * s, 0.05 * s, 0.12);
  if (style === 'fan') {
    // Tail feathers side by side, seen from above and below.
    sheet([0, 0.5, 1].map((t) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u): Vec3 => [u * (0.07 + 0.3 * t) * s, last[1] + (0.02 + 0.14 * t) * s, last[2] - (0.62 * t * (1 - 0.18 * u * u)) * s + 0.04])), o.accentTip);
  }
  if (style === 'fluke') {
    for (const side of [1, -1]) sheet([0, 0.5, 1].map((t) => [0.5, 0, -0.5].map((u): Vec3 => [side * (0.02 + 0.52 * t) * s, last[1], last[2] + (u * 0.36 * (1 - 0.8 * t) - 0.3 * t + 0.02) * s])), o.accentTip);
  }
  if (style === 'fish') {
    for (const side of [1, -1]) sheet([0, 0.5, 1].map((t) => [0.5, 0, -0.5].map((u): Vec3 => [0, last[1] + side * (0.01 + 0.5 * t) * s, last[2] + (u * 0.34 * (1 - 0.7 * t) - 0.38 * t + 0.03) * s])), o.accentTip);
  }
  return {
    traits,
    surface: o.surface,
    motion: { frequency: o.frequency ?? frequency, amplitude: o.amplitude ?? amplitude },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i] * s, radii[i + 1] * s] })),
    details,
  };
}

/** Horns are tubes on both sides; points start inside of the forehead. */
export function horns(place: 'brow' | 'nose', tubes: readonly { points: readonly Vec3[]; radii: readonly number[]; color: number; both?: boolean }[], form: string, coat = 'Hartes Horn'): PartDef {
  const details = tubes.flatMap(({ points, radii, color, both = true }): DetailDef[] =>
    (both ? [1, -1] : [1]).map((side) => ({ kind: 'tube', bone: 'base', color, radii, points: points.map(([x, y, z]): Vec3 => [x * side, y, z]) })),
  );
  return {
    traits: { form, surface: coat, motion: 'Unbewegt' },
    surface: 'mouthInside',
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [{ name: 'base', at: [0, 0, 0] }],
    shapes: [],
    details,
    hornPlace: place,
  };
}

export const nothing = (form = 'Keine'): PartDef => ({
  traits: { form, surface: '–', motion: '–' },
  surface: 'mouthInside',
  motion: { frequency: 0.5, amplitude: 0 },
  bones: [],
  shapes: [],
});

export type WingStyle = 'feathers' | 'leather' | 'flipper' | 'short';

/** Pair of wings with shoulder, elbow and hand; authored for the left side. */
export function wings(style: WingStyle, color: number, tip: number, size: number, form: string, coat: string): PartDef {
  const s = size;
  const leather = style === 'leather';
  const spread = style === 'flipper' ? 0.2 : style === 'short' ? 0.62 : 1;
  // Leading edge from the shoulder outwards; half opened and raised.
  const edge: Vec3[] = [[0, 0, 0], [0.3, 0.26, 0.05], [0.62, 0.5, 0.1], [1.0, 0.62, -0.04], [1.4, 0.68, -0.26], [1.75, 0.62, -0.55]];
  const depth = leather ? [0.55, 0.75, 0.82, 0.8, 0.55, 0.05] : [0.5, 0.72, 0.85, 0.92, 0.85, 0.42];
  const rows = edge.map(([x, y, z], i): Vec3[] =>
    [0, 0.33, 0.66, 1].map((u) => {
      const scallop = leather && u === 1 && i % 2 === 1 ? 0.75 : 1;
      return [x * spread * s, (y * (style === 'flipper' ? -1.5 : 1) - 0.1 * u) * s, (z - depth[i] * u * scallop * (style === 'flipper' ? 0.45 : 1)) * s];
    }),
  );
  const bone = (i: number) => (i < 2 ? 'arm' : i < 4 ? 'hand' : 'tip');
  const details: DetailDef[] = [{ kind: 'sheet', bone: 'arm', bones: rows.map((_, i) => bone(i)), color, tipColor: tip, rows }];
  details.push({ kind: 'tube', bone: 'arm', color: leather ? color : tip, points: rows.slice(0, 3).map((r) => r[0]), radii: [0.06 * s, 0.05 * s, 0.045 * s] });
  details.push({ kind: 'tube', bone: 'hand', color: leather ? color : tip, points: rows.slice(2, 5).map((r) => r[0]), radii: [0.045 * s, 0.035 * s, 0.02 * s] });
  return {
    traits: { form, surface: coat, motion: 'Flattern leicht' },
    surface: 'mouthInside',
    motion: { frequency: style === 'short' ? 1.1 : 0.55, amplitude: style === 'flipper' ? 10 : 14 },
    bones: [
      { name: 'arm', at: [0, 0, 0] },
      { name: 'hand', parent: 'arm', at: rows[2][0] },
      { name: 'tip', parent: 'hand', at: rows[4][0] },
    ],
    shapes: [],
    details,
  };
}
