import type { Vec3 } from '../catalog/types';

/** How length and width of a part act on its points. */
export type FrameKind = 'leg' | 'chain' | 'ear' | 'mouth' | 'torso' | 'whole';

/** Places the points of a part in the world. */
export interface Frame {
  kind: FrameKind;
  origin: Vec3;
  /** Factor from part units to metres. */
  scale: number;
  side: 1 | -1;
  length: number;
  width: number;
  /** Lean around the X axis in radians; a quarter turn lifts the front up. */
  pitch?: number;
  /** Overrides how widely the part fuses with the torso. */
  blend?: number;
  /** Only for legs: height and depth of the ankle in part units. */
  ankle?: readonly [number, number];
}

function shape(frame: Frame, [x, y, z]: Vec3): Vec3 {
  const { kind, length, width, ankle } = frame;
  switch (kind) {
    case 'leg': {
      if (y > 0 || !ankle) return [x * width, y * width, z * width];
      const [ay, az] = ankle;
      // Very short legs need flatter feet, or there would be no room for a leg.
      const flat = Math.min(width, (0.6 * length) / (1 + ay));
      // Above the ankle the leg stretches, below it the foot only grows.
      if (y >= ay) return [x * width, (y / ay) * (-length + (1 + ay) * flat), z * length];
      return [x * width, -length + (1 + y) * flat, az * length + (z - az) * width];
    }
    case 'chain':
      return [x * length, y * length, z * length];
    case 'ear':
      return [x * width, y * length, z * width];
    case 'mouth':
    case 'torso':
      return [x * width, y * width, z * length];
    case 'whole':
      return [x * width, y * width, z * width];
  }
}

export function toWorld(frame: Frame, p: Vec3): Vec3 {
  const { origin, scale, side, pitch = 0 } = frame;
  const [x, y0, z0] = shape(frame, p);
  const [y, z] = [y0 * Math.cos(pitch) + z0 * Math.sin(pitch), z0 * Math.cos(pitch) - y0 * Math.sin(pitch)];
  return [origin[0] + x * scale * side, origin[1] + y * scale, origin[2] + z * scale];
}

/** Thickness of round shapes and details. */
export const toRadius = ({ scale, width }: Frame, radius: number): number => radius * scale * width;

export function toRadii({ kind, scale, length, width }: Frame, [x, y, z]: Vec3): Vec3 {
  if (kind === 'ear') return [x * scale, y * scale * length, z * scale * width];
  if (kind === 'torso' || kind === 'mouth') return [x * scale * width, y * scale * width, z * scale * length];
  return [x * scale * width, y * scale * width, z * scale * width];
}
