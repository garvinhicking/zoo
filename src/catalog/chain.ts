import type { BoneDef, CapsuleDef, Vec3 } from './types';

/** Builds a chain of bones with one tapered capsule per segment. */
export function chain(points: readonly Vec3[], radii: readonly number[]): { bones: BoneDef[]; shapes: CapsuleDef[] } {
  const bones: BoneDef[] = [];
  const shapes: CapsuleDef[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const bone = `seg${i}`;
    bones.push({ name: bone, parent: i > 0 ? `seg${i - 1}` : undefined, at: points[i] });
    shapes.push({ kind: 'capsule', bone, from: points[i], to: points[i + 1], radii: [radii[i], radii[i + 1]] });
  }
  return { bones, shapes };
}
