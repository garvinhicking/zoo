import { catalog, type Selection, type Vec3 } from '../catalog';
import { sockets } from './body';
import { LEG_SLOTS, type LegSlot, type Skeleton } from './build';

/** Hinge of a leg around which the skin folds. All hinges turn around the X axis. */
export interface Joint {
  slot: LegSlot;
  kind: 'knee' | 'ankle';
  /** Bones above and below the hinge. */
  upper: number;
  lower: number;
  pivot: Vec3;
  /** Rest directions away from the hinge along both bones, as [y, z]. */
  up: readonly [number, number];
  down: readonly [number, number];
  /** 1 if the inner side of the bend is reached from `up` by turning around +X, otherwise -1. */
  turn: 1 | -1;
  /** Angle between both bones on the inner side, in radians. */
  angle: number;
  /** Part of that angle over which the skin changes from one bone to the other. */
  from: number;
  to: number;
  /** Radius of the limb at the hinge. */
  radius: number;
  /** Length and largest radius of the limb above the hinge. */
  length: number;
  radiusAbove: number;
  /** How much squeezed skin moves aside, 0 to 1. */
  softness: number;
}

const RANGE = { knee: [0.18, 0.82], ankle: [0.15, 0.7] } as const;

/** Two joints per leg, always in the order of LEG_SLOTS: knee, ankle. */
export function legJoints(skeleton: Skeleton, selection: Selection): Joint[] {
  return LEG_SLOTS.flatMap((slot) => {
    const { upper, lower, foot, contact } = skeleton.legs[slot];
    const at = (bone: number) => skeleton.bones[bone].rest;
    const softness = catalog[selection[slot]].parts[slot].softness ?? 0.5;
    const thickness = (bone: number, end: 0 | 1) => {
      const shape = skeleton.shapes.find((s) => s.bone === bone && s.kind === 'capsule');
      return shape ? shape.radii[end] : 0.1 * sockets[slot].scale;
    };
    // The knee bends away from the side to which it points at rest.
    const line = at(upper)[2] + ((at(foot)[2] - at(upper)[2]) * (at(lower)[1] - at(upper)[1])) / (at(foot)[1] - at(upper)[1]);
    const knee = at(lower)[2] >= line ? -1 : 1;
    return [
      joint(slot, 'knee', upper, lower, at(upper), at(lower), at(foot), knee, [thickness(upper, 1), thickness(upper, 0)], softness),
      // Feet fold towards the back, opposite to the toes.
      joint(slot, 'ankle', lower, foot, at(lower), at(foot), [contact[0], contact[1], contact[2] + 0.04], -1, [thickness(lower, 1), thickness(lower, 0)], softness * 0.6),
    ];
  });
}

function joint(
  slot: LegSlot, kind: Joint['kind'], upper: number, lower: number,
  above: Vec3, pivot: Vec3, below: Vec3, inner: 1 | -1, [radius, radiusAbove]: readonly [number, number], softness: number,
): Joint {
  const up = unit(above[1] - pivot[1], above[2] - pivot[2]);
  const down = unit(below[1] - pivot[1], below[2] - pivot[2]);
  // Turning `up` (pointing up) around +X moves it forwards, to positive Z.
  const turn = inner;
  const angle = angleBetween(up, down, turn);
  // A hock that points backwards only straightens there; it hardly forms a crease.
  const loose = angle > Math.PI * 1.05 ? softness * 0.3 : softness;
  return { slot, kind, upper, lower, pivot, up, down, turn, angle, from: RANGE[kind][0], to: RANGE[kind][1], radius, radiusAbove, length: Math.hypot(above[1] - pivot[1], above[2] - pivot[2]), softness: loose };
}

function unit(y: number, z: number): [number, number] {
  const length = Math.hypot(y, z) || 1;
  return [y / length, z / length];
}

/** Angle from a to b in the given sense of rotation, 0 to 2π. */
export function angleBetween(a: readonly [number, number], b: readonly [number, number], turn: 1 | -1): number {
  const angle = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) * turn;
  return angle < 0 ? angle + Math.PI * 2 : angle;
}
