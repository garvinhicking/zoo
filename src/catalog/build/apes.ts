import type { DetailDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

/* Head and nose of a great ape. */

const ball = (center: Vec3, radii: Vec3, surface?: SurfaceId, pitch?: number): ShapeDef => ({ kind: 'ellipsoid', bone: 'head', center, radii, surface, pitch });

export interface ApeHeadOptions {
  surface: SurfaceId;
  /** Bare skin of the face. */
  skin: SurfaceId;
  /** Size compared to a gorilla. */
  size?: number;
  /** Height of the crest on top of the skull compared to a silverback. */
  crest?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  form: string;
  coat: string;
}

/**
 * Head of a gorilla: a cone of fur that rises to a high crown behind the face, a heavy bar of bone above the eyes and
 * a bare, dark face below it. The cranium comes first, because the hair of the head grows around the first ball.
 */
export function apeHead({ surface, skin, size: k = 1, crest = 1, at, neck, form, coat }: ApeHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion: 'Nickt bedächtig' },
    surface,
    motion: { frequency: 0.2, amplitude: 1 },
    bones: [],
    shapes: [
      ball(p(0, 0.08, -0.02), p(0.37, 0.36, 0.4)),
      // The crown: highest behind the middle of the head, it falls steeply to the nape.
      ball(p(0, 0.3 + 0.1 * crest, -0.14), p(0.24, 0.22 + 0.1 * crest, 0.3), undefined, 18),
      // Bare face: a flat plate that looks out of the fur from the brows to the chin.
      ball(p(0, -0.08, 0.2), p(0.3, 0.3, 0.26), skin),
      // The bar above the eyes, which shades them.
      ball(p(0, 0.13, 0.34), p(0.3, 0.085, 0.13), skin),
    ],
    head: {
      at, neckRadii: neck,
      eyesSide: p(0.13, 0.02, 0.3), eyesFront: p(0.125, 0.02, 0.3),
      ear: p(0.3, 0.0, -0.02),
      mouth: p(0, -0.2, 0.36),
      nose: p(0, -0.06, 0.46),
      brow: p(0, 0.3, 0.26),
    },
  };
}

/** Flat, wide nose of an ape: two large nostrils side by side in a low, heart-shaped pad. */
export function apeNose(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  return {
    traits: { form, surface: coat, motion: 'Bläht die Nasenlöcher' },
    surface,
    motion: { frequency: 0.9, amplitude: 3 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.05,
    shapes: [
      { kind: 'ellipsoid', bone: 'tip', center: v(0.06, 0, -0.03), radii: v(0.085, 0.07, 0.075) },
      { kind: 'ellipsoid', bone: 'tip', center: v(-0.06, 0, -0.03), radii: v(0.085, 0.07, 0.075) },
      { kind: 'capsule', bone: 'tip', from: v(0, 0.02, -0.04), to: v(0, 0.14, -0.1), radii: [0.07 * size, 0.05 * size] },
    ],
    details: [1, -1].map((side): DetailDef => ({ kind: 'stud', bone: 'tip', color: 0x0a0808, from: v(0.058 * side, -0.012, -0.02), yaw: 16 * side, radii: [0.036 * size, 0.027 * size, 0.012] })),
  };
}
