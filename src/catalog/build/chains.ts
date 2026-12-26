import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

/*
 * Tails that are described by their way instead of by a style: one bone per piece, so that waves run through them.
 * Thick pieces are skin, thin ones closed details, because the coarse grid shows nothing below about 17 cm.
 * Several strands may share the bones, such as the two arms that an octopus trails behind.
 */

export interface Suckers {
  color: number;
  /** Radius compared to that of the arm. */
  size?: number;
  /** Share of the length from which on they sit; the root is hidden below the body. */
  from?: number;
}

export interface ChainOptions {
  surface: SurfaceId;
  form: string;
  coat: string;
  motion?: string;
  frequency?: number;
  amplitude?: number;
  size?: number;
  /** Way of the bones from the root, in metres; y is up, z forwards. */
  points: readonly Vec3[];
  radii: readonly number[];
  /** Number of pieces from the root that are skin; all of them if omitted. */
  skin?: number;
  /** Ways of the strands that are drawn as details, one point per bone point. Without them the thin pieces follow the bones. */
  strands?: readonly (readonly Vec3[])[];
  gloss?: number;
  /** Colour of the last piece, if not that of the surface. */
  tip?: number;
  suckers?: Suckers;
  /** Axis around which the strands curl, see `suckersAlong`. */
  curl?: Vec3;
  details?: readonly DetailDef[];
}

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const length = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/**
 * Row of small cups along the lower side of an arm. Each one is a bead of three rings: a ball would cost five times as
 * many triangles. The arm curls around `axis`; the cups sit on the outer side of that curl, which is the lower side
 * where the arm runs along the ground: [1, 0, 0] for an arm that runs backwards and turns up, [-1, 0, 0] for one
 * that runs forwards, [0, 0, 1] for one that runs to the left.
 */
export function suckersAlong(bone: string, points: readonly Vec3[], radii: readonly number[], { color, size = 0.42 }: Suckers, axis: Vec3, steps = 2): DetailDef[] {
  const beads: DetailDef[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const way = length(points[i], points[i + 1]) || 1;
    const t = [0, 1, 2].map((k) => (points[i + 1][k] - points[i][k]) / way);
    const cross = [t[1] * axis[2] - t[2] * axis[1], t[2] * axis[0] - t[0] * axis[2], t[0] * axis[1] - t[1] * axis[0]];
    const long = Math.hypot(...cross) || 1;
    const n = cross.map((v) => v / long);
    for (let k = 0; k < steps; k++) {
      const u = (k + 0.5) / steps;
      const [at, r] = [mix(points[i], points[i + 1], u), radii[i] + (radii[i + 1] - radii[i]) * u];
      const out = (d: number): Vec3 => [at[0] + n[0] * d, at[1] + n[1] * d, at[2] + n[2] * d];
      beads.push({ kind: 'tube', bone, color, points: [out(r * 0.55), out(r * 0.98), out(r * 1.12)], radii: [r * size * 0.9, r * size, r * size * 0.45] });
    }
  }
  return beads;
}

export function chainTail(o: ChainOptions): PartDef {
  const s = o.size ?? 1;
  const at = o.points.map(([x, y, z]): Vec3 => [x * s, y * s, z * s]);
  const radii = o.radii.map((r) => r * s);
  const pieces = at.length - 1;
  const skin = Math.min(pieces, o.skin ?? pieces);
  const { color } = surfaceOf(o.surface);
  const shapes: ShapeDef[] = [];
  for (let i = 0; i < skin; i++) shapes.push({ kind: 'capsule', bone: `seg${i}`, from: at[i], to: at[i + 1], radii: [radii[i], radii[i + 1]] });
  const details: DetailDef[] = [...(o.details ?? [])];
  const strands = o.strands?.map((strand) => strand.map(([x, y, z]): Vec3 => [x * s, y * s, z * s])) ?? (skin < pieces ? [at] : []);
  for (const strand of strands) {
    // A strand of its own starts at the root; one that continues the skin starts where the skin ends.
    const first = o.strands ? 0 : skin;
    for (let i = first; i < pieces; i++) {
      const [a, b] = [strand[i], strand[i + 1]];
      // Every piece starts inside of the one before, which hides its open end and closes the joint when the tail bends.
      const back = i > 0 ? mix(a, strand[i - 1], Math.min(0.5, (radii[i] * 0.8) / (length(a, strand[i - 1]) || 1))) : mix(a, b, -0.2);
      const last = i === pieces - 1;
      details.push({
        kind: 'limb', bone: `seg${i}`, color, tipColor: last ? o.tip : undefined, gloss: o.gloss ?? 0.1,
        points: [back, a, mix(a, b, 0.5), b], radii: [radii[i] * 0.86, radii[i], (radii[i] + radii[i + 1]) / 2, radii[i + 1]],
      });
      if (o.suckers && i / pieces >= (o.suckers.from ?? 0.3)) details.push(...suckersAlong(`seg${i}`, [a, b], [radii[i], radii[i + 1]], o.suckers, o.curl ?? [1, 0, 0]));
    }
  }
  return {
    traits: { form: o.form, surface: o.coat, motion: o.motion ?? 'Pendelt' },
    surface: o.surface,
    motion: { frequency: o.frequency ?? 0.5, amplitude: o.amplitude ?? 16 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes,
    details,
  };
}
