import { FIELD_OF_VIEW, type View } from './camera';

/** Part of the plane through the middle of the animal that fills the screen in the 2D mode. Left of the picture is ahead of the animal. */
export interface FlatWindow {
  /** Pixels per metre, the same everywhere on the animal. */
  metre: number;
  front: number;
  back: number;
  top: number;
  bottom: number;
  /** Place from which the surroundings are seen. */
  eye: { x: number; y: number; z: number };
}

type Aim = Pick<View, 'target' | 'distance'>;

const HALF = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);

/**
 * Coming closer enlarges the picture like a magnifying glass: the eye stays where it sees the whole animal, so it never
 * gets into the ground or behind a tree. Only for a wider view it steps back. `free` is the height without controls.
 */
export function flatWindow(view: Aim, whole: Aim, width: number, height: number, free: number): FlatWindow {
  const metre = free / (2 * HALF * view.distance);
  const { y, z } = view.target;
  return {
    metre,
    front: z + width / 2 / metre,
    back: z - width / 2 / metre,
    top: y + free / 2 / metre,
    bottom: y - (height - free / 2) / metre,
    eye: { x: Math.max(whole.distance, view.distance), y: whole.target.y, z: whole.target.z },
  };
}

/** Same view from the left side at eye level. */
export const fromSide = (view: View): View => ({ ...view, azimuth: Math.PI / 2, polar: Math.PI / 2 });
