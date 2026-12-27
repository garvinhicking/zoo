import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* The beak of a toucan: as long as the body is high and brightly coloured, but too narrow for the coarse grid. */

export interface ToucanBeakOptions {
  /** Skin around the root of the beak. */
  surface: SurfaceId;
  /** Colours from the root to the tip: the dark band at the face, the body of the beak and its tip. */
  band: number;
  color: number;
  tip: number;
  /** Colour of the ridge along the top. */
  ridge: number;
  length: number;
  /** Half width at the root. */
  width: number;
  /** Height compared to the width. */
  deep?: number;
  open?: number;
  form: string;
  coat?: string;
}

/**
 * Huge beak that is higher than wide, arches down towards its tip and has a lower half that is as long as the upper one.
 * Only its root is skin. Both halves are closed limbs, and the coloured band at the face and the tip are caps that lie
 * over them, so that every colour ends in a sharp line on every grid.
 */
export function toucanBeak({ surface, band, color, tip, ridge, length: l, width: w, deep = 1.5, open = 0, form, coat = 'Glattes, leuchtend buntes Horn' }: ToucanBeakOptions): PartDef {
  const limb = (bone: string, own: number, points: Vec3[], radii: number[], flat: number, end?: number): DetailDef => ({ kind: 'limb', bone, color: own, tipColor: end, gloss: 0.5, flat, points, radii });
  // Way of the ridge of the upper half and of the keel of the lower one; they meet at the tip.
  const top = (t: number): Vec3 => [0, 0.035 + w * 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - w * 1.55 * Math.max(0, t) ** 2.6, l * t];
  const low = (t: number): Vec3 => [0, -0.05 - w * 0.25 * Math.sin(Math.PI * t) - w * 0.9 * Math.max(0, t) ** 2.4, l * t];
  const upper = [0, 0.2, 0.42, 0.64, 0.82, 0.94, 1];
  const wide = [1, 1.0, 0.94, 0.82, 0.62, 0.36, 0.1];
  const lower = [0, 0.25, 0.5, 0.72, 0.88, 0.96];
  const thin = [0.72, 0.7, 0.62, 0.48, 0.3, 0.1];
  return {
    traits: { form, surface: coat, motion: 'Klappert und wirft Früchte hoch' },
    blend: 0.05,
    surface,
    motion: { frequency: 0.5, amplitude: Math.max(1.5, open * 0.8), open },
    jaw: { bone: 'jaw', hinge: [0, -0.02, 0], restAngle: 34, lip: -0.5 },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, 0] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.03, -0.12], to: [0, 0.03, -0.02], radii: [w, w * 0.85] },
      { kind: 'capsule', bone: 'jaw', from: [0, -0.06, -0.12], to: [0, -0.06, -0.02], radii: [w * 0.8, w * 0.65] },
    ],
    details: [
      limb('snout', color, upper.map((t) => top(t)).map(([x, y, z], i): Vec3 => [x, y - w * wide[i] * deep * 0.5, z]), wide.map((k) => w * k), deep * 0.62),
      // The ridge: a narrow strip of another colour along the top.
      limb('snout', ridge, upper.slice(0, 6).map((t) => top(t)).map(([x, y, z], i): Vec3 => [x, y - w * wide[i] * 0.22, z]), wide.slice(0, 6).map((k) => w * k * 0.42), 0.6),
      // Band at the face and tip are caps.
      limb('snout', band, [top(-0.06), top(0.02), top(0.09)].map(([x, y, z]): Vec3 => [x, y - w * deep * 0.5, z]), [w * 1.04, w * 1.05, w * 1.03], deep * 0.62),
      limb('snout', tip, [0.7, 0.82, 0.94, 1].map((t) => top(t)).map(([x, y, z], i): Vec3 => [x, y - w * [0.74, 0.62, 0.36, 0.1][i] * deep * 0.5, z + 0.004]), [0.75, 0.645, 0.385, 0.12].map((k) => w * k), deep * 0.62),
      limb('jaw', color, lower.map((t) => low(t)).map(([x, y, z], i): Vec3 => [x, y + w * thin[i] * 0.2, z]), thin.map((k) => w * k), 0.62, tip),
      limb('jaw', band, [low(-0.06), low(0.02), low(0.09)].map(([x, y, z]): Vec3 => [x, y + w * 0.14, z]), [w * 0.76, w * 0.76, w * 0.74], 0.62),
    ],
    // Room for a tongue, so that every mouth with a jaw has one; the toucan itself has no tongue to choose.
    bed: { points: [[0, -0.04, 0], [0, -0.04, l * 0.25], [0, -0.05, l * 0.5]], widths: [w * 0.5, w * 0.4, w * 0.24], thickness: w * 0.14 },
    noseAnchor: { bone: 'snout', at: [0, 0.035 + w * 0.5, l * 0.06] },
  };
}
