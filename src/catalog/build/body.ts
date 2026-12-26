import { surfaceOf } from '../surfaces';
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
  /** Half length of chest, belly and rump, if not the usual one. Long ones make a body without waist, such as that of a fish. */
  depth?: readonly [number, number, number];
  /** Where the neck begins in the chest and the tail in the rump, if not as usual. */
  neck?: Vec3;
  tailAt?: Vec3;
  /** Details of the chest, such as gill slits. */
  chestDetails?: readonly DetailDef[];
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
  const [cd, bd, rd] = o.depth ?? [0.68, 0.95 * (o.span ?? 1), 0.6];
  const base = { surface: o.surface, motion: calm, bones: [] };
  return {
    chest: {
      ...base,
      traits: { form: o.forms[0], surface: o.coat, motion: 'Hebt und senkt sich ruhig' },
      shapes: [{ kind: 'ellipsoid', bone: 'chest', center: [0, ch * -0.02, 0], radii: [cw, ch, cd] }],
      details: o.chestDetails,
      chest: { legX: cw * 0.64, neck: o.neck ?? [0, ch * 0.3, 0.3] },
    },
    belly: {
      ...base,
      traits: { form: o.forms[1], surface: o.coat, motion: bh > 0.7 ? 'Schwingt weit nach' : 'Schwingt kaum nach' },
      shapes: [
        { kind: 'ellipsoid', bone: 'spine', center: [0, tuck, 0], radii: [bw, bh, bd] },
        ...(o.back?.shapes ?? []),
      ],
      details: o.back?.details,
      span: o.span,
    },
    rump: {
      ...base,
      traits: { form: o.forms[2], surface: o.coat, motion: 'Wiegt sich beim Gehen' },
      shapes: [{ kind: 'ellipsoid', bone: 'pelvis', center: [0, 0.02, 0.08], radii: [rw, rh, rd] }],
      rump: { legX: rw * 0.62, tail: o.tailAt ?? [0, rh * 0.4, -0.42] },
    },
  };
}

export type TailStyle = 'whip' | 'cat' | 'slim' | 'stub' | 'bushy' | 'dock' | 'reptile' | 'curl' | 'thread' | 'fan' | 'fluke' | 'fish' | 'prop' | 'spiral' | 'abdomen' | 'none';

export interface TailOptions {
  surface: SurfaceId;
  size?: number;
  /** Thickness compared to the usual one of the style. */
  thick?: number;
  /** Share of its thickness that the tail loses from root to end, on top of its usual shape. */
  taper?: number;
  /** Colour of feathers or fins at the end. */
  accent?: number;
  accentTip?: number;
  form: string;
  coat: string;
  motion?: string;
  frequency?: number;
  amplitude?: number;
  details?: readonly DetailDef[];
  /** Saw of upright scutes along the top, as high as given in metres at the root. */
  saw?: { height: number; color: number; tip?: number };
}

const PATHS: Record<Exclude<TailStyle, 'none'>, { points: Vec3[]; radii: number[]; frequency: number; amplitude: number }> = {
  whip: { points: [[0, 0, 0.05], [0, -0.08, -0.35], [0, -0.3, -0.7], [0, -0.42, -1.1], [0, -0.3, -1.45]], radii: [0.12, 0.08, 0.065, 0.055, 0.04], frequency: 0.5, amplitude: 22 },
  // Six short bones, so that the bow has no kink.
  cat: { points: [[0, 0, 0.05], [0, -0.04, -0.26], [0, -0.03, -0.5], [0, 0.06, -0.72], [0, 0.22, -0.89], [0, 0.45, -0.97], [0, 0.7, -0.95], [0, 0.9, -0.86]], radii: [0.105, 0.092, 0.086, 0.082, 0.078, 0.074, 0.066, 0.05], frequency: 0.45, amplitude: 20 },
  slim: { points: [[0, 0, 0.05], [0, -0.2, -0.17], [0, -0.55, -0.24], [0, -0.88, -0.25], [0, -1.12, -0.24]], radii: [0.1, 0.06, 0.045, 0.04, 0.035], frequency: 0.45, amplitude: 16 },
  stub: { points: [[0, 0, 0.05], [0, 0.03, -0.08], [0, 0.07, -0.16], [0, 0.1, -0.22]], radii: [0.12, 0.15, 0.15, 0.1], frequency: 1.6, amplitude: 8 },
  bushy: { points: [[0, 0, 0.05], [0, -0.06, -0.3], [0, -0.16, -0.65], [0, -0.16, -1.02], [0, -0.05, -1.35]], radii: [0.11, 0.13, 0.2, 0.2, 0.05], frequency: 0.6, amplitude: 18 },
  dock: { points: [[0, 0, 0.08], [0, 0.0, -0.16], [0, -0.16, -0.3]], radii: [0.1, 0.09, 0.06], frequency: 0.5, amplitude: 14 },
  reptile: { points: [[0, -0.08, 0.2], [0, -0.16, -0.4], [0, -0.26, -0.95], [0, -0.3, -1.5], [0, -0.26, -2.1]], radii: [0.36, 0.28, 0.19, 0.11, 0.03], frequency: 0.35, amplitude: 16 },
  // Short root; the ringlet itself is a detail, too tight for the grid.
  curl: { points: [[0, 0, 0.05], [0, 0.07, -0.1], [0, 0.15, -0.17]], radii: [0.075, 0.06, 0.05], frequency: 1.4, amplitude: 10 },
  // Short root; the long thin tail of a mouse is a detail, or the coarse grid would turn it into a sausage.
  thread: { points: [[0, 0, 0.08], [0, -0.03, -0.12], [0, -0.08, -0.26]], radii: [0.085, 0.07, 0.055], frequency: 0.6, amplitude: 9 },
  fan: { points: [[0, 0, 0.1], [0, 0.03, -0.12], [0, 0.05, -0.25]], radii: [0.17, 0.12, 0.07], frequency: 0.5, amplitude: 8 },
  fluke: { points: [[0, -0.02, 0.25], [0, -0.08, -0.35], [0, -0.08, -0.9], [0, -0.02, -1.3]], radii: [0.36, 0.27, 0.15, 0.08], frequency: 0.5, amplitude: 14 },
  // Heavy third leg of a kangaroo: down to the ground and along it.
  prop: { points: [[0, -0.12, 0.2], [0, -0.42, -0.3], [0, -0.82, -0.72], [0, -1.12, -1.2], [0, -1.18, -1.85]], radii: [0.31, 0.24, 0.175, 0.125, 0.06], frequency: 0.3, amplitude: 5 },
  // Runs out into a coil, which is a detail.
  spiral: { points: [[0, 0, 0.12], [0, -0.03, -0.3], [0, -0.1, -0.66], [0, -0.14, -0.98]], radii: [0.17, 0.13, 0.1, 0.075], frequency: 0.25, amplitude: 7 },
  // Slender hind body of an insect.
  abdomen: { points: [[0, 0, 0.12], [0, -0.02, -0.28], [0, -0.1, -0.68], [0, -0.22, -1.02]], radii: [0.15, 0.19, 0.17, 0.08], frequency: 0.35, amplitude: 6 },
  fish: { points: [[0, 0, 0.25], [0, 0, -0.25], [0, 0, -0.6], [0, 0, -0.8]], radii: [0.36, 0.23, 0.11, 0.07], frequency: 0.7, amplitude: 20 },
};

export function tail(style: TailStyle, o: TailOptions): PartDef {
  const traits = { form: o.form, surface: o.coat, motion: o.motion ?? 'Pendelt' };
  if (style === 'none') return { traits: { ...traits, motion: '–' }, surface: o.surface, motion: { frequency: 0.5, amplitude: 0 }, bones: [], shapes: [] };
  const { points, frequency, amplitude } = PATHS[style];
  const s = o.size ?? 1;
  const thick = o.thick ?? 1;
  const radii = PATHS[style].radii.map((r, i, all) => r * (1 - (o.taper ?? 0) * (i / (all.length - 1))));
  const at = points.map(([x, y, z]): Vec3 => [x * s, y * s, z * s]);
  const last = at[at.length - 1];
  const end = `seg${at.length - 2}`;
  const accent = o.accent ?? 0x2a2523;
  const details: DetailDef[] = [...(o.details ?? [])];
  const sheet = (rows: Vec3[][], tip?: number) => details.push({ kind: 'sheet', bone: end, color: accent, tipColor: tip, rows });
  if (o.saw) {
    // One row per station; every other one is a tooth. The rows follow the bones, so the saw bends with the tail.
    const rows: Vec3[][] = [];
    const bones: string[] = [];
    const steps = 4;
    for (let i = 0; i < at.length - 1; i++) {
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        const [y, z] = [1, 2].map((a) => at[i][a] + (at[i + 1][a] - at[i][a]) * t);
        const r = (radii[i] + (radii[i + 1] - radii[i]) * t) * s * thick;
        const share = 1 - 0.75 * ((i + t) / (at.length - 1));
        const tooth = (i * steps + k) % 2 === 1 ? o.saw.height * share : 0.02;
        rows.push([[0, y + r - 0.05, z], [0, y + r + tooth, z - 0.5 * tooth]]);
        bones.push(`seg${i}`);
      }
    }
    details.push({ kind: 'sheet', bone: 'seg0', bones, color: o.saw.color, tipColor: o.saw.tip, rows });
  }
  if (style === 'spiral') {
    // One and a half turns downwards and inwards, too tight for the grid.
    const { color } = surfaceOf(o.surface);
    const coil = Array.from({ length: 23 }, (_, i): Vec3 => {
      const t = i / 22;
      const angle = 0.12 + t * 1.62 * 2 * Math.PI;
      const r = 0.36 * (1 - 0.8 * t ** 0.9) * s;
      return [0.05 * t * s, last[1] - 0.36 * s + Math.cos(angle) * r, last[2] - Math.sin(angle) * r];
    });
    const start: Vec3 = [0, last[1] + 0.01 * s, last[2] + 0.12 * s];
    details.push({ kind: 'limb', bone: end, color, gloss: 0.15, points: [start, ...coil], radii: [0.078 * s, ...coil.map((_, i) => (0.079 - 0.0024 * i) * s)] });
  }
  if (style === 'curl') {
    // One and a half turns of a corkscrew behind the rump.
    const { color } = surfaceOf(o.surface);
    const coil = Array.from({ length: 17 }, (_, i): Vec3 => {
      const t = i / 16;
      const angle = t * 1.55 * 2 * Math.PI;
      const r = 0.105 * (1 - 0.3 * t) * s;
      return [(0.16 * t - 0.04) * s, last[1] + 0.105 * s - Math.cos(angle) * r, last[2] - 0.03 * s - Math.sin(angle) * r - 0.05 * t * s];
    });
    details.push({ kind: 'limb', bone: end, color, gloss: 0.1, points: [[0, last[1] - 0.03 * s, last[2] + 0.06 * s], ...coil], radii: [0.05 * s * thick, ...coil.map((_, i) => (0.048 - 0.002 * i) * s * thick)] });
  }
  if (style === 'thread') {
    // As long as the body: sinks in a smooth bow and lifts its end a little.
    const { color } = surfaceOf(o.surface);
    const way: [number, number][] = [[0.06, 0.02], [-0.1, -0.06], [-0.3, -0.2], [-0.52, -0.33], [-0.76, -0.41], [-1.0, -0.43], [-1.22, -0.39], [-1.4, -0.31], [-1.52, -0.22]];
    details.push({ kind: 'limb', bone: end, color, gloss: 0.12, points: way.map(([z, y]): Vec3 => [0, last[1] + y * s, last[2] + z * s]), radii: way.map((_, i) => (0.05 - 0.0045 * i) * s * thick) });
  }
  if (style === 'abdomen') {
    // Pale rings between the segments.
    for (let i = 0; i < 6; i++) {
      const t = 0.08 + i * 0.15;
      const k = Math.min(at.length - 2, Math.floor(t * (at.length - 1)));
      const u = t * (at.length - 1) - k;
      const r = (radii[k] + (radii[k + 1] - radii[k]) * u) * s;
      const [cy, cz] = [1, 2].map((a) => at[k][a] + (at[k + 1][a] - at[k][a]) * u);
      details.push({ kind: 'tube', bone: `seg${k}`, color: accent, points: Array.from({ length: 13 }, (_, j): Vec3 => [Math.sin((j / 12) * 2 * Math.PI) * r, cy + Math.cos((j / 12) * 2 * Math.PI) * r, cz - 0.1 * r * Math.cos((j / 12) * 2 * Math.PI)]), radii: Array.from({ length: 13 }, () => 0.02 * s) });
    }
  }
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
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i] * s * thick, radii[i + 1] * s * thick] })),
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
