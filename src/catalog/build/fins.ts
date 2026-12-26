import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

const add = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export interface BladeOptions {
  bone: string;
  color: number;
  tip?: number;
  /** Middle of the root; it belongs inside of the body. */
  root: Vec3;
  /** Direction in which the blade grows, and the one of its chord. */
  out: Vec3;
  chord: Vec3;
  length: number;
  /** Chord at the root and at the tip. */
  wide: number;
  narrow?: number;
  /** How far the tip trails behind the root, compared to the length: a sickle has much of it. */
  sweep?: number;
  /** Thickness at the root. */
  thick?: number;
  gloss?: number;
}

/**
 * Stiff fin, flipper or fluke with a real thickness. It is a closed body of
 * its own and not part of the skin, so it stays crisp on the coarsest grid.
 */
export function blade({ bone, color, tip, root, out, chord, length, wide, narrow = wide * 0.12, sweep = 0.5, thick = wide * 0.16, gloss }: BladeOptions): DetailDef {
  const [d, c] = [unit(out), unit(chord)];
  const normal = unit(cross(c, d));
  const stations = [0, 0.18, 0.38, 0.58, 0.78, 0.93, 1];
  return {
    kind: 'limb', bone, color, tipColor: tip, gloss,
    points: stations.map((t) => add(add(root, d, length * t), c, -sweep * length * t ** 1.6)),
    radii: stations.map((t) => Math.max(0.006, 0.5 * thick * (1 - 0.8 * t))),
    widths: stations.map((t) => 0.5 * (wide + (narrow - wide) * t ** 0.8)),
    across: [c, normal],
  };
}

/** Soft fin of thin skin: rays fan out from a root line and end in a rounded, slightly wavy rim. */
export function veil(bone: string, color: number, tip: number, from: Vec3, to: Vec3, rays: readonly Vec3[], more: { bones?: readonly string[]; wave?: number; rows?: number } = {}): DetailDef {
  const { wave = 0.03, rows = 4 } = more;
  const last = rays.length - 1;
  return {
    kind: 'sheet', bone, color, tipColor: tip, bones: more.bones,
    rows: Array.from({ length: rows }, (_, i) => {
      const t = i / (rows - 1);
      return rays.map((ray, j): Vec3 => {
        const u = j / last;
        const at: Vec3 = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u];
        const flutter = wave * t * Math.sin(j * 2.4 + t * 2);
        const normal = unit(cross(ray, [to[0] - from[0], to[1] - from[1], to[2] - from[2]]));
        return add(add(at, ray, t), normal, flutter);
      });
    }),
  };
}

export type FinStyle = 'fan' | 'sickle' | 'paddle';

/** Fin at the side of the body instead of a leg. */
export function fin(end: 'front' | 'hind', style: FinStyle, color: number, tip: number, size: number, form: string): PartDef {
  const s = size * (end === 'front' ? 1 : 0.6);
  const details: DetailDef[] = [];
  if (style === 'fan') {
    // Rays from front to back; the fin points backwards, down and a little outwards.
    const rays = [-0.35, -0.1, 0.15, 0.4, 0.62].map((a): Vec3 => {
      const reach = (0.4 + 0.16 * Math.cos((a - 0.15) * 2.2)) * s;
      return [0.35 * reach, -Math.cos(a) * reach * 0.75, -Math.sin(a + 0.9) * reach];
    });
    details.push(veil('upper', color, tip, [-0.06, 0.06 * s, 0.1 * s], [-0.06, 0, -0.08 * s], rays, { wave: 0.02 * s }));
  } else if (style === 'sickle') {
    details.push(blade({ bone: 'upper', color, tip, root: [-0.12, 0.02, 0.02], out: [0.62, -0.62, -0.42], chord: [0.25, 0, 1], length: 0.78 * s, wide: 0.42 * s, sweep: 0.42, thick: 0.07 * s }));
  } else {
    details.push(blade({ bone: 'upper', color, tip, root: [-0.12, 0.02, 0.04], out: [0.6, -0.5, -0.62], chord: [0.3, 0, 1], length: 0.62 * s, wide: 0.3 * s, narrow: 0.12 * s, sweep: 0.3, thick: 0.07 * s, gloss: 0.35 }));
  }
  return {
    traits: { form, surface: style === 'fan' ? 'Dünne Flossenhaut' : 'Glatte, feste Haut', motion: 'Rudert sanft' },
    surface: 'mouthInside',
    motion: { frequency: style === 'fan' ? 0.9 : 0.5, amplitude: style === 'fan' ? 22 : 12 },
    bones: [{ name: 'upper', at: [0, 0, 0] }],
    shapes: [],
    details,
    standing: false,
  };
}

/** Fin on the back, on the bone of the belly. `at` is where its root sits inside of the back. */
export function dorsal(style: 'shark' | 'dolphin', color: number, tip: number, at: Vec3, size: number): DetailDef[] {
  return style === 'shark'
    ? [blade({ bone: 'spine', color, tip, root: at, out: [0, 1, -0.28], chord: [0, 0, 1], length: 0.86 * size, wide: 0.92 * size, narrow: 0.1 * size, sweep: 0.36, thick: 0.1 * size })]
    : [blade({ bone: 'spine', color, tip, root: at, out: [0, 1, -0.3], chord: [0, 0, 1], length: 0.56 * size, wide: 0.78 * size, narrow: 0.13 * size, sweep: 0.8, thick: 0.1 * size, gloss: 0.35 })];
}

/** Long soft fin along the back, highest in front. */
export function sail(color: number, tip: number, from: Vec3, to: Vec3, height: number): DetailDef {
  const rays = Array.from({ length: 9 }, (_, j): Vec3 => {
    const u = j / 8;
    const reach = height * (0.55 + 0.6 * Math.sin(Math.PI * (0.18 + 0.7 * u)) - 0.25 * u);
    return [0, reach, -0.3 * reach - 0.25 * u * height];
  });
  return veil('spine', color, tip, from, to, rays, { wave: 0.025, rows: 3 });
}

export type FishTailStyle = 'veil' | 'crescent' | 'fluke';

export interface FishTailOptions {
  surface: SurfaceId;
  size?: number;
  /** Radius where the tail leaves the body and in front of the fin. */
  stem: readonly [number, number];
  /** Length of the stem. */
  length: number;
  color: number;
  tip: number;
  /** Fluke whose lobes lie nearly level and are wide at the root: one broad blade with a notch instead of two spikes. */
  wide?: boolean;
  form: string;
  coat: string;
  motion: string;
  frequency?: number;
  amplitude?: number;
}

/**
 * Tail of a fish or whale: a stem that continues the body without a step and a
 * fin at its end. The stem starts well inside of the rump.
 */
export function fishTail(style: FishTailStyle, o: FishTailOptions): PartDef {
  const s = o.size ?? 1;
  const [r0, r1] = o.stem;
  const z = [0.5, -0.15, -0.6, -1].map((t) => t * o.length * s);
  const radii = [r0, r0 * 0.78 + r1 * 0.22, r0 * 0.3 + r1 * 0.7, r1].map((r) => r * s);
  const at = z.map((depth): Vec3 => [0, 0, depth]);
  const end: Vec3 = [0, 0, z[3] + 0.12 * s];
  const details: DetailDef[] = [];
  if (style === 'crescent') {
    // The upper lobe of a shark is much longer than the lower one.
    details.push(
      blade({ bone: 'seg2', color: o.color, tip: o.tip, root: end, out: [0, 1, -0.72], chord: [0, 0.35, 1], length: 1.12 * s, wide: 0.5 * s, narrow: 0.09 * s, sweep: 0.3, thick: 0.09 * s }),
      blade({ bone: 'seg2', color: o.color, tip: o.tip, root: end, out: [0, -1, -0.62], chord: [0, -0.3, 1], length: 0.62 * s, wide: 0.42 * s, narrow: 0.08 * s, sweep: 0.3, thick: 0.08 * s }),
    );
  } else if (style === 'fluke' && o.wide) {
    // The lobes start side by side well in front of the end of the stem and sweep back: between their trailing edges stays the notch.
    // Their chord rises to the front, as in a stroke of the tail, so that the side view shows a wedge instead of an edge.
    for (const side of [1, -1]) details.push(blade({ bone: 'seg2', color: o.color, tip: o.tip, root: [0, 0, end[2] + 0.1 * s], out: [side, 0.2, -0.42], chord: [side * 0.2, 0.34, 1], length: 0.74 * s, wide: 0.78 * s, narrow: 0.12 * s, sweep: 0.42, thick: 0.15 * s, gloss: 0.35 }));
  } else if (style === 'fluke') {
    for (const side of [1, -1]) details.push(blade({ bone: 'seg2', color: o.color, tip: o.tip, root: [0, 0, end[2] + 0.04 * s], out: [side, 0.28, -0.5], chord: [side * 0.3, 0.16, 1], length: 0.8 * s, wide: 0.66 * s, narrow: 0.1 * s, sweep: 0.36, thick: 0.13 * s, gloss: 0.35 }));
  } else {
    // Two soft lobes, each a fan of rays; a goldfish carries them wide and wavy.
    for (const up of [1, -1]) {
      const rays = [0.1, 0.38, 0.66, 0.94, 1.2].map((a): Vec3 => {
        const reach = (0.62 + 0.42 * Math.sin(Math.PI * Math.min(1, a / 1.1))) * s;
        return [0, up * Math.sin(a) * reach, -Math.cos(a * 0.8) * reach];
      });
      details.push(veil('seg2', o.color, o.tip, [0, up * 0.02, end[2] + 0.2 * s], [0, up * r1 * s * 0.9, end[2] + 0.16 * s], rays, { wave: 0.05 * s, rows: 5, bones: ['seg1', 'seg2', 'seg2', 'seg2', 'seg2'] }));
    }
  }
  return {
    traits: { form: o.form, surface: o.coat, motion: o.motion },
    surface: o.surface,
    motion: { frequency: o.frequency ?? 0.6, amplitude: o.amplitude ?? 16 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details,
  };
}
