import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* Parts of faces that the styles of `head.ts` do not offer. */

/** Tall, bare nose that lies on the face like a spoon: that of a koala. */
export function ovalNose(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  return {
    traits: { form, surface: coat, motion: 'Schnuppert leicht' },
    surface,
    motion: { frequency: 1.2, amplitude: 3 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.04,
    // The bowl of the spoon stands off the face below, its handle runs flat up between the eyes.
    shapes: [
      { kind: 'ellipsoid', bone: 'tip', center: v(0, -0.07, 0.035), radii: v(0.105, 0.125, 0.105) },
      { kind: 'capsule', bone: 'tip', from: v(0, -0.04, 0.03), to: v(0, 0.13, -0.045), radii: [0.085 * size, 0.06 * size] },
    ],
    details: [1, -1].map((side): DetailDef => ({ kind: 'stud', bone: 'tip', color: 0x0c0808, from: v(0.045 * side, -0.15, 0.06), yaw: 24 * side, radii: [0.022 * size, 0.017 * size, 0.01] })),
  };
}


/**
 * Thick, round ear that stands off the side of the head like a ball of fur: that of a koala. A flat disc is round from
 * the front only and a thin line from the side.
 */
export function ballEar(surface: SurfaceId, size: number, inner: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  return {
    traits: { form, surface: coat, motion: 'Zucken, schwingen nach' },
    surface,
    motion: { frequency: 0.8, amplitude: 8, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: v(0.08, 0.12, 0) }],
    shapes: [
      { kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.07, 0.06, 0), radii: [0.1 * size, 0.1 * size] },
      { kind: 'ellipsoid', bone: 'tip', center: v(0.11, 0.17, 0), radii: v(0.2, 0.21, 0.125) },
    ],
    // The pale inner side looks out of the front of the ear.
    details: [{ kind: 'ball', bone: 'tip', color: inner, center: v(0.115, 0.17, 0.092), radii: v(0.125, 0.135, 0.05) } as DetailDef],
  };
}
