import type { Vec3 } from '../catalog/types';

/** How length and width of a part act on its points. */
export type FrameKind = 'leg' | 'foot' | 'chain' | 'ear' | 'mouth' | 'torso' | 'whole';

/** Distance of a hanging arm from the body, in radians. */
export const HANGING = 0.157;

/** Hands on arms point down almost straight, and their palms face the body more than backwards. */
const HAND_DROOP = 1.45;
const HAND_TURN = 1.05;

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
  /** Turns the part away from the body to the side, in radians. */
  spread?: number;
  /** Overrides how widely the part fuses with the torso. */
  blend?: number;
  /** Turns away around this point instead of the origin: feet follow the shoulder of their arm. */
  pivot?: Vec3;
  /** Only for feet: factor for heights, which have to fit below the ankle. */
  rise?: number;
  /** Only for hands on arms: height of the wrist, which is the origin. The hand continues the arm with the thumb in front. */
  wrist?: number;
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
    case 'foot': {
      const { rise = width, wrist } = frame;
      if (wrist === undefined) return [x * width, y * rise, z * length];
      const [across, up, ahead] = [x * width, (y - wrist) * rise, z * length];
      const down = ahead * Math.sin(HAND_DROOP) - up * Math.cos(HAND_DROOP);
      const back = up * Math.sin(HAND_DROOP) + ahead * Math.cos(HAND_DROOP);
      return [across * Math.cos(HAND_TURN) + back * Math.sin(HAND_TURN), -down, back * Math.cos(HAND_TURN) - across * Math.sin(HAND_TURN)];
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

/** Height of a point of a leg above the ground on which its foot stands, in part units. */
export const heightOnLeg = (frame: Frame, p: Vec3): number => shape(frame, p)[1] + frame.length;

export function toWorld(frame: Frame, p: Vec3): Vec3 {
  const { origin, scale, side, pitch = 0, spread = 0 } = frame;
  let [x, y0, z0] = shape(frame, p);
  if (spread !== 0) [x, y0] = [x * Math.cos(spread) - y0 * Math.sin(spread), y0 * Math.cos(spread) + x * Math.sin(spread)];
  const [y, z] = [y0 * Math.cos(pitch) + z0 * Math.sin(pitch), z0 * Math.cos(pitch) - y0 * Math.sin(pitch)];
  return [origin[0] + x * scale * side, origin[1] + y * scale, origin[2] + z * scale];
}

/** Arms are built spread, but hang down: moves a point of the built shape to where it is seen. */
export function hang([x, y, z]: Vec3, { origin, pivot = origin, side, spread = 0 }: Pick<Frame, 'origin' | 'pivot' | 'side' | 'spread'>): Vec3 {
  if (spread === 0) return [x, y, z];
  const angle = -side * (spread - HANGING);
  const [dx, dy] = [x - pivot[0], y - pivot[1]];
  return [pivot[0] + dx * Math.cos(angle) - dy * Math.sin(angle), pivot[1] + dy * Math.cos(angle) + dx * Math.sin(angle), z];
}

/** Thickness of round shapes and details. */
export const toRadius = ({ scale, width }: Frame, radius: number): number => radius * scale * width;

export function toRadii({ kind, scale, length, width }: Frame, [x, y, z]: Vec3): Vec3 {
  if (kind === 'ear') return [x * scale, y * scale * length, z * scale * width];
  if (kind === 'torso' || kind === 'mouth' || kind === 'foot') return [x * scale * width, y * scale * width, z * scale * length];
  return [x * scale * width, y * scale * width, z * scale * width];
}
