import { toWorld } from './frame';
import type { Skeleton } from './build';
import type { Vec3 } from '../catalog';

/**
 * Where a bone ends in the built shape: at the next bone of its part, at the end of its
 * last capsule, or as far beyond it as the bone before was long.
 */
export function boneEnd({ bones, shapes, frames }: Skeleton, bone: number): Vec3 {
  const { name, rest, parent } = bones[bone];
  if (name === 'head') {
    const front = bones.find((b) => b.name === 'mouth.snout' || b.name === 'nose.tip' || b.name === 'nose.seg0');
    const mouth = frames.mouth && toWorld(frames.mouth, [0, 0, 0]);
    const at = front?.rest ?? mouth ?? [rest[0], rest[1], rest[2] + 0.4];
    return [0, at[1], at[2]];
  }
  const part = name.split('.')[0];
  const next = bones.find((b) => b.parent === bone && (part === name ? !b.name.includes('.') : b.name.startsWith(`${part}.`)));
  if (next) return next.rest;
  const shape = shapes.filter((s) => s.bone === bone).pop();
  if (shape?.kind === 'capsule') return shape.to;
  const before = bones[Math.max(0, parent)].rest;
  const step = rest.map((v, a) => (v - before[a]) * (part === 'wings' ? 0.6 : 0.85));
  // Fins grow outwards from the body.
  if (part.startsWith('leg')) return [rest[0] + Math.sign(rest[0] || 1) * 0.45, rest[1] - 0.12, rest[2] - 0.12];
  return [rest[0] + step[0], rest[1] + step[1], rest[2] + step[2]];
}
