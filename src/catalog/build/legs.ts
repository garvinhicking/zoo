import type { MuscleDef, PartDef, SurfaceId, Vec3 } from '../types';

export type LegStyle = 'paw' | 'hoof' | 'sole' | 'column' | 'bird';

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
  bird: {
    front: { knee: [-0.3, 0.1], ankle: [-0.62, -0.12], radii: [0.15, 0.08, 0.045, 0.034], sole: 0, amplitude: 40 },
    hind: { knee: [-0.3, 0.1], ankle: [-0.62, -0.12], radii: [0.17, 0.09, 0.045, 0.034], sole: 0, amplitude: 40 },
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
  const g = GEOMETRY[style][end];
  const [r0, r1, r2, r3] = g.radii.map((r) => r * thick);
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
    ],
    end: { radius: r3, depth: g.sole, surface: footSurface },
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
