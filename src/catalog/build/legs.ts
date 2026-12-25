import type { CapsuleDef, DetailDef, MuscleDef, PartDef, SurfaceId, Vec3 } from '../types';

export type LegStyle = 'paw' | 'hoof' | 'sole' | 'column' | 'bird';

export interface LegOptions {
  style: LegStyle;
  surface: SurfaceId;
  /** Surface below the ankle. */
  footSurface?: SurfaceId;
  /** Thickness compared to the usual one of the style. */
  thick?: number;
  /** Natural length compared to an elephant. */
  reach?: number;
  /** Colour of claws, nails or hooves. */
  nail?: number;
  /** 0 for a taut, 1 for a loose skin. */
  softness?: number;
  tone?: number;
  armLength?: number;
  form: string;
  coat: string;
  motion: string;
}

/** Joints as [height, depth], radii from hip to ankle. */
interface Geometry {
  knee: readonly [number, number];
  ankle: readonly [number, number];
  radii: readonly [number, number, number, number];
  amplitude: number;
  stretchAbove?: number;
}

const GEOMETRY: Record<LegStyle, { front: Geometry; hind: Geometry }> = {
  paw: {
    front: { knee: [-0.42, -0.06], ankle: [-0.86, 0], radii: [0.16, 0.08, 0.075, 0.052], amplitude: 38 },
    hind: { knee: [-0.36, 0.1], ankle: [-0.7, -0.13], radii: [0.2, 0.1, 0.09, 0.05], amplitude: 46 },
  },
  hoof: {
    front: { knee: [-0.32, -0.06], ankle: [-0.6, 0], radii: [0.17, 0.09, 0.075, 0.05], amplitude: 40, stretchAbove: -0.88 },
    hind: { knee: [-0.3, 0.1], ankle: [-0.58, -0.13], radii: [0.21, 0.11, 0.085, 0.05], amplitude: 40, stretchAbove: -0.88 },
  },
  sole: {
    front: { knee: [-0.43, -0.04], ankle: [-0.87, 0], radii: [0.15, 0.1, 0.095, 0.07], amplitude: 24 },
    hind: { knee: [-0.45, 0.05], ankle: [-0.88, -0.02], radii: [0.18, 0.115, 0.105, 0.07], amplitude: 26 },
  },
  column: {
    front: { knee: [-0.5, 0.03], ankle: [-0.88, 0], radii: [0.2, 0.145, 0.14, 0.12], amplitude: 14 },
    hind: { knee: [-0.48, 0.07], ankle: [-0.88, -0.03], radii: [0.23, 0.145, 0.135, 0.11], amplitude: 20 },
  },
  bird: {
    front: { knee: [-0.3, 0.1], ankle: [-0.62, -0.12], radii: [0.15, 0.08, 0.045, 0.034], amplitude: 40 },
    hind: { knee: [-0.3, 0.1], ankle: [-0.62, -0.12], radii: [0.17, 0.09, 0.045, 0.034], amplitude: 40 },
  },
};

const stud = (from: Vec3, yaw: number, radii: Vec3, color: number): DetailDef => ({ kind: 'stud', bone: 'foot', from, yaw, radii, color });

/** Foot below the ankle with its nails, in part coordinates. */
function foot(style: LegStyle, [y, z]: readonly [number, number], r: number, thick: number, nail: number): { shapes: Omit<CapsuleDef, 'bone'>[]; details: DetailDef[] } {
  const cap = (from: Vec3, to: Vec3, a: number, b = a): Omit<CapsuleDef, 'bone'> => ({ kind: 'capsule', from, to, radii: [a, b] });
  switch (style) {
    case 'paw': {
      const front = z > -0.1 ? 0.05 : -0.03;
      const toes = [-0.054, -0.019, 0.019, 0.054].map((x) => {
        const reach = front + 0.02 + (Math.abs(x) < 0.03 ? 0.08 : 0.06);
        return { x: x * thick, z: reach };
      });
      return {
        shapes: [cap([0, y, z], [0, -0.95, front], r, 0.058 * thick), ...toes.map((t) => cap([t.x * 0.8, -0.96, front + 0.02], [t.x, -0.968, t.z], 0.034 * thick, 0.032 * thick))],
        details: toes.map((t) => stud([t.x, -0.978, t.z], 0, [0.009, 0.011, 0.024], nail)),
      };
    }
    case 'hoof':
      return {
        shapes: [cap([0, y, z], [0, -0.88, z * 0.25], r, 0.042 * thick), cap([0, -0.88, z * 0.25], [0, -0.95, z * 0.25 + 0.03], 0.05 * thick, 0.068 * thick)],
        details: [{ kind: 'ball', bone: 'foot', color: nail, center: [0, -0.955, z * 0.25 + 0.035], radii: [0.078 * thick, 0.05, 0.085 * thick] }],
      };
    case 'sole': {
      const toes = [-0.05, -0.025, 0, 0.025, 0.05];
      return {
        shapes: [cap([0, y, z], [0, -0.94, z + 0.02], r, 0.06 * thick), cap([0, -0.95, z - 0.03], [0, -0.955, z + 0.17], 0.055 * thick, 0.06 * thick)],
        details: toes.map((x) => stud([x * thick, -0.965, z + 0.17], x * 260, [0.012, 0.012, 0.016], nail)),
      };
    }
    case 'column':
      return {
        shapes: [cap([0, y, z], [0, -0.94, z + 0.03], r, 0.14 * thick)],
        details: [-56, -28, 0, 28, 56].map((yaw) => stud([0, -0.955, z + 0.03], yaw, [0.032, 0.03, 0.012], nail)),
      };
    case 'bird': {
      const toes: Vec3[] = [[0, -0.978, 0.2], [0.1, -0.978, 0.15], [-0.1, -0.978, 0.15], [0, -0.978, -0.13]];
      return {
        shapes: [cap([0, y, z], [0, -0.965, 0], r, 0.036 * thick), ...toes.map((t) => cap([0, -0.97, 0], t, 0.032 * thick, 0.022 * thick))],
        details: toes.map((t) => stud(t, t[2] < 0 ? 180 : (Math.atan2(t[0], t[2]) * 180) / Math.PI, [0.012, 0.014, 0.035], nail)),
      };
    }
  }
}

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
  const { style, surface, footSurface = surface, thick = 1, reach, nail = 0x2b2421, softness = 0.5, tone = 0.4 } = options;
  const g = GEOMETRY[style][end];
  const [r0, r1, r2, r3] = g.radii.map((r) => r * thick);
  const below = foot(style, g.ankle, r3, thick, nail);
  return {
    traits: { form: options.form, surface: options.coat, motion: options.motion },
    surface,
    motion: { frequency: 0.5, amplitude: g.amplitude },
    bones: [
      { name: 'upper', at: [0, 0, 0] },
      { name: 'lower', parent: 'upper', at: [0, ...g.knee] },
      { name: 'foot', parent: 'lower', at: [0, ...g.ankle] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: [0, ...g.knee], radii: [r0, r1] },
      { kind: 'capsule', bone: 'lower', from: [0, ...g.knee], to: [0, ...g.ankle], radii: [r2, r3], surface: style === 'bird' ? footSurface : surface },
      ...below.shapes.map((s): CapsuleDef => ({ ...s, bone: 'foot', surface: footSurface })),
    ],
    details: below.details,
    muscles: style === 'bird' ? [] : muscles(end === 'front', g, tone),
    softness,
    tone,
    reach,
    stretchAbove: g.stretchAbove,
    armLength: options.armLength,
  };
}

/** Fin at the side of the body instead of a leg. */
export function fin(end: 'front' | 'hind', color: number, tip: number, size: number, form: string): PartDef {
  const s = size * (end === 'front' ? 0.5 : 0.28);
  return {
    traits: { form, surface: 'Dünne Flossenhaut', motion: 'Rudert sanft' },
    surface: 'mouthInside',
    motion: { frequency: 0.7, amplitude: 22 },
    bones: [{ name: 'upper', at: [0, 0, 0] }],
    shapes: [],
    details: [{
      kind: 'sheet', bone: 'upper', color, tipColor: tip,
      rows: [0, 0.35, 0.7, 1].map((t): Vec3[] => {
        const width = 0.32 * Math.sin(Math.PI * (0.25 + 0.72 * t)) + 0.02;
        return [0.5, 0.17, -0.17, -0.5].map((u): Vec3 => [(-0.05 + t) * s, -0.35 * t * s, (u * width * 1.7 - 0.35 * t) * s]);
      }),
    }],
    standing: false,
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
