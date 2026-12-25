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
  /** Only for legs: height and depth of the ankle in part units. */
  ankle?: readonly [number, number];
}

function shape(frame: Frame, [x, y, z]: Vec3): Vec3 {
  const { kind, length, width, ankle } = frame;
  switch (kind) {
    case 'leg': {
      if (y > 0 || !ankle) return [x * width, y * width, z * width];
      const [ay, az] = ankle;
      // Above the ankle the leg stretches, below it the foot only grows.
      if (y >= ay) return [x * width, (y / ay) * (-length + (1 + ay) * width), z * length];
      return [x * width, -length + (1 + y) * width, az * length + (z - az) * width];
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
  const [x, y, z] = shape(frame, p);
  const { origin, scale, side } = frame;
  return [origin[0] + x * scale * side, origin[1] + y * scale, origin[2] + z * scale];
}

/** Thickness of round shapes and details. */
export const toRadius = ({ scale, width }: Frame, radius: number): number => radius * scale * width;

export function toRadii({ kind, scale, length, width }: Frame, [x, y, z]: Vec3): Vec3 {
  if (kind === 'ear') return [x * scale, y * scale * length, z * scale * width];
  if (kind === 'torso' || kind === 'mouth') return [x * scale * width, y * scale * width, z * scale * length];
  return [x * scale * width, y * scale * width, z * scale * width];
}
