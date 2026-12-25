import { dentition } from '../teeth';
import type { DetailDef, EyeDef, HeadDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

export interface SkullOptions {
  surface: SurfaceId;
  /** Radii of the cranium. */
  size: Vec3;
  /** From the start of the neck to the head. */
  at: Vec3;
  neck: readonly [number, number, number];
  /** Further shapes, such as a mane or a crest. */
  extra?: readonly ShapeDef[];
  details?: readonly DetailDef[];
  anchors?: Partial<HeadDef>;
  form: string;
  coat: string;
  motion?: string;
}

export function skull({ surface, size: [x, y, z], at, neck, extra = [], details, anchors, form, coat, motion = 'Nickt ruhig' }: SkullOptions): PartDef {
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.24, amplitude: 1 },
    bones: [],
    shapes: [
      { kind: 'ellipsoid', bone: 'head', center: [0, y * 0.3, z * 0.25], radii: [x, y, z] },
      { kind: 'ellipsoid', bone: 'head', center: [0, -y * 0.2, z * 0.5], radii: [x * 0.84, y * 0.78, z * 0.8] },
      ...extra,
    ],
    details,
    head: {
      at,
      neckRadii: neck,
      eyesSide: [x * 0.42, y * 0.35, z * 0.55],
      eyesFront: [x * 0.4, y * 0.42, z * 0.75],
      ear: [x * 0.4, y * 0.75, z * 0.05],
      mouth: [0, -y * 0.24, z * 0.85],
      nose: [0, y * 0.05, z * 1.1],
      brow: [0, y * 0.6, z * 0.5],
      ...anchors,
    },
  };
}

export function eyes(placement: EyeDef['placement'], radius: number, color: number, lidColor: number, form: string, options: { yaw?: number; frequency?: number; look?: string } = {}): PartDef {
  const { yaw = placement === 'front' ? 26 : 74, frequency = 0.25, look = 'Runde Pupille' } = options;
  return {
    traits: { form, surface: look, motion: frequency > 0.2 ? 'Blinzeln häufiger' : 'Blinzeln selten' },
    surface: 'mouthInside',
    motion: { frequency, amplitude: 90 },
    bones: [],
    shapes: [],
    eye: { placement, yaw, radius, color, lidColor, bulge: [radius * 1.15, radius * 1.15, radius * 1.15] },
  };
}

export interface MuzzleOptions {
  surface: SurfaceId;
  lips?: SurfaceId;
  /** Width and height, and length, compared to a dog. */
  width: number;
  length: number;
  /** Length of the canines in metres, 0 for none. */
  canine?: number;
  open: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
  details?: readonly DetailDef[];
}

/** Snout with a lower jaw, teeth and a tongue. */
export function muzzle(o: MuzzleOptions): PartDef {
  const { width: w, length: l, surface, lips = surface, canine = 0 } = o;
  const p = (x: number, y: number, z: number): Vec3 => [x * w, y * w, z * l];
  const tip = 0.55 * l;
  const roomy = l >= 0.6;
  return {
    traits: { form: o.form, surface: o.coat, motion: o.motion },
    surface,
    motion: { frequency: o.frequency ?? 0.3, amplitude: o.amplitude ?? 2, open: o.open },
    jaw: { bone: 'jaw', hinge: p(0, -0.06, 0.04), restAngle: 34, fine: roomy },
    bones: [
      { name: 'snout', at: p(0, 0.1, 0) },
      { name: 'jaw', at: p(0, -0.06, 0.04) },
      { name: 'tongue0', parent: 'jaw', at: p(0, -0.06, 0.12) },
      { name: 'tongue1', parent: 'tongue0', at: p(0, -0.055, 0.3) },
      { name: 'tongue2', parent: 'tongue1', at: p(0, -0.05, 0.45) },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: p(0, 0.1, 0), to: p(0, 0.06, 0.6), radii: [0.27 * w, 0.17 * w] },
      { kind: 'capsule', bone: 'snout', from: p(0.13, -0.03, 0.12), to: p(0.085, -0.03, 0.57), radii: [0.1 * w, 0.078 * w], surface: lips },
      { kind: 'capsule', bone: 'snout', from: p(-0.13, -0.03, 0.12), to: p(-0.085, -0.03, 0.57), radii: [0.1 * w, 0.078 * w], surface: lips },
      { kind: 'capsule', bone: 'jaw', from: p(0, -0.13, 0.02), to: p(0, -0.12, 0.55), radii: [0.21 * w, 0.14 * w] },
    ],
    details: [
      ...dentition({
        bone: 'snout', y: -0.06 * w, up: -1, length: 0.03, notches: 13, back: [0.115 * w, 0.17 * l], corner: [0.072 * w, tip * 0.9],
        front: { radius: 0.055 * w, z: tip * 0.97 }, canine: canine > 0 ? { x: 0.06 * w, z: tip * 0.96, length: canine, width: canine * 0.27 } : undefined,
      }),
      ...dentition({
        bone: 'jaw', y: -0.06 * w, up: 1, length: 0.025, notches: 13, back: [0.09 * w, 0.16 * l], corner: [0.054 * w, tip * 0.88],
        front: { radius: 0.04 * w, z: tip * 0.95 }, canine: canine > 0 ? { x: 0.045 * w, z: tip * 0.98, length: canine * 0.92, width: canine * 0.24 } : undefined,
      }),
      {
        kind: 'tongue', bone: 'tongue0', bones: ['tongue0', 'tongue1', 'tongue2'], color: 0xd8525f, thickness: 0.03 * w,
        points: [p(0, -0.07, 0.1), p(0, -0.05, 0.2), p(0, -0.042, 0.3), p(0, -0.038, 0.38), p(0, -0.036, 0.46), p(0, -0.038, 0.52), p(0, -0.044, 0.55)],
        widths: [0.05, 0.058, 0.053, 0.046, 0.042, 0.036, 0.012].map((v) => v * w),
      },
      ...(o.details ?? []),
    ],
    noseAnchor: { bone: 'snout', at: p(0, 0.13, 0.72) },
  };
}

export interface BeakOptions {
  surface: SurfaceId;
  length: number;
  width: number;
  /** How far the tip bends down. */
  hook: number;
  form: string;
  coat?: string;
  open?: number;
}

export function beak({ surface, length, width, hook, form, coat = 'Glattes Horn', open = 5 }: BeakOptions): PartDef {
  // The first part of the beak is hidden inside of the head.
  const [l, w] = [length * 1.3 + 0.06, width * 1.1];
  return {
    traits: { form, surface: coat, motion: 'Klappert gelegentlich' },
    blend: 0.05,
    surface,
    motion: { frequency: 0.5, amplitude: open * 0.8, open },
    jaw: { bone: 'jaw', hinge: [0, -0.02, 0], restAngle: 34 },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, 0] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.03, -0.06], to: [0, 0.03 - hook * 0.3, l * 0.7], radii: [w, w * 0.55] },
      { kind: 'capsule', bone: 'snout', from: [0, 0.03 - hook * 0.3, l * 0.7], to: [0, -hook, l], radii: [w * 0.55, w * 0.16] },
      { kind: 'capsule', bone: 'jaw', from: [0, -0.06, -0.05], to: [0, -0.05, l * 0.72], radii: [w * 0.8, w * 0.28] },
    ],
    noseAnchor: { bone: 'snout', at: [0, 0.03 + w * 0.7, l * 0.25] },
  };
}

export type NoseStyle = 'leather' | 'disc' | 'nostrils' | 'human';

export function nose(style: NoseStyle, surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const hole = (x: number, y: number, z: number, r = 0.022): DetailDef[] =>
    [1, -1].map((side) => ({ kind: 'stud', bone: 'tip', color: 0x0c0808, from: [x * side * size, y * size, z * size], yaw: 24 * side, radii: [r * size, r * 0.85 * size, 0.012] }));
  const styles: Record<NoseStyle, { shapes: ShapeDef[]; details: DetailDef[] }> = {
    leather: { shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, 0.02, 0.02], radii: [0.13 * size, 0.1 * size, 0.12 * size] }], details: hole(0.05, 0.02, 0.05) },
    disc: { shapes: [{ kind: 'capsule', bone: 'tip', from: [0, -0.07, -0.12], to: [0, -0.07, 0.0], radii: [0.17 * size, 0.2 * size] }], details: hole(0.075, -0.06, 0.1, 0.04) },
    nostrils: { shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.07, 0], radii: [0.14 * size, 0.1 * size, 0.1 * size] }], details: hole(0.075, -0.05, 0.02, 0.03) },
    human: {
      shapes: [
        { kind: 'capsule', bone: 'tip', from: [0, 0.14 * size, -0.08], to: [0, 0, 0.05 * size], radii: [0.035 * size, 0.055 * size] },
        { kind: 'ellipsoid', bone: 'tip', center: [0.045 * size, -0.01, 0.01], radii: [0.035 * size, 0.035 * size, 0.045 * size] },
        { kind: 'ellipsoid', bone: 'tip', center: [-0.045 * size, -0.01, 0.01], radii: [0.035 * size, 0.035 * size, 0.045 * size] },
      ],
      details: [],
    },
  };
  return {
    traits: { form, surface: coat, motion: 'Schnuppert leicht' },
    surface,
    motion: { frequency: 1.5, amplitude: 4 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: style === 'human' || style === 'disc' ? 0.05 : undefined,
    ...styles[style],
  };
}

export type EarStyle = 'round' | 'pointed' | 'long' | 'hanging' | 'sideways' | 'human' | 'none';

export function ear(style: EarStyle, surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  const root: ShapeDef = { kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.06, 0.04, 0), radii: [0.07 * size, 0.06 * size] };
  const styles: Record<EarStyle, { tip: Vec3; shapes: ShapeDef[] }> = {
    round: { tip: v(0.08, 0.16, 0), shapes: [root, { kind: 'ellipsoid', bone: 'tip', center: v(0.08, 0.17, 0), radii: v(0.17, 0.19, 0.06) }] },
    pointed: { tip: v(0.05, 0.16, 0), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0.02, 0.02, 0), to: v(0.05, 0.18, 0), radii: [0.13 * size, 0.1 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.05, 0.18, 0), to: v(0.09, 0.4, 0.02), radii: [0.1 * size, 0.02 * size] }] },
    long: { tip: v(0.03, 0.4, -0.05), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0.01, 0, 0), to: v(0.04, 0.42, -0.06), radii: [0.07 * size, 0.1 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.04, 0.42, -0.06), to: v(0.07, 0.86, -0.14), radii: [0.1 * size, 0.045 * size] }] },
    hanging: { tip: v(0.22, -0.12, 0.03), shapes: [{ kind: 'ellipsoid', bone: 'base', center: v(0.11, 0, 0.02), radii: v(0.16, 0.2, 0.24) }, { kind: 'capsule', bone: 'tip', from: v(0.22, -0.08, 0.03), to: v(0.27, -0.55, 0.08), radii: [0.15 * size, 0.06 * size] }] },
    sideways: { tip: v(0.2, 0.03, -0.03), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0, 0, 0), to: v(0.2, 0.04, -0.03), radii: [0.06 * size, 0.1 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.2, 0.04, -0.03), to: v(0.42, 0.03, -0.06), radii: [0.1 * size, 0.03 * size] }] },
    human: { tip: v(0.04, 0.02, -0.02), shapes: [{ kind: 'ellipsoid', bone: 'base', center: v(0.03, 0, -0.02), radii: v(0.045, 0.12, 0.075) }] },
    none: { tip: v(0, 0.02, 0), shapes: [] },
  };
  const chosen = styles[style];
  return {
    traits: { form, surface: coat, motion: style === 'none' || style === 'human' ? 'Unbewegt' : 'Zucken, schwingen nach' },
    surface,
    motion: { frequency: 0.8, amplitude: style === 'long' ? 14 : 10, ears: style === 'none' || style === 'human' ? 'still' : 'twitch' },
    bones: [
      { name: 'base', at: [0, 0, 0] },
      { name: 'tip', parent: 'base', at: chosen.tip },
    ],
    shapes: chosen.shapes,
    details: style === 'none' ? [{ kind: 'ball', bone: 'base', color: 0x1a1512, center: [0.035, 0, 0], radii: [0.012, 0.03, 0.03] }] : [],
  };
}
