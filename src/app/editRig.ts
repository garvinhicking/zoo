import type { Vector3 } from 'three';
import { fittedPosture } from '../animation/fit';
import type { MotionState } from '../animation/motion';
import { PoseSolver } from '../animation/reach';
import { tidyPose, tidyWeights, type Pose, type Posture, type Weights } from '../catalog';
import type { Clay } from '../clay/clay';
import { PotatoSolver, potatoHandles, potatoLines, type PlanHandle } from '../potato/handles';
import type { PotatoPoser } from '../potato/poser';
import { tidyPlanPose, tidyPlanWeights, type PlanPose, type PlanWeights } from '../potato/posture';
import type { PotatoSkeleton } from '../potato/skeleton';
import type { Terrain } from '../scenery/terrain';
import type { Skeleton } from '../skeleton/build';
import { boneLines, handlesOf, type BoneLine, type Handle } from '../skeleton/handles';

/** Finds the joints that bring a point to where a finger pulls it, see `PoseSolver`. */
export interface Solver {
  grab(handle: Handle, pose: Pose, state: MotionState, terrain: Terrain, ease: number): Vector3;
  pull(wanted: Vector3, right: Vector3, up: Vector3, state: MotionState): Pose;
  readonly position: Vector3;
  readonly approaching: boolean;
}

/**
 * What the skeleton mode needs of whatever stands on the stage, an animal of the catalogue or a creature that was built
 * freely: its points and bones, how they are pulled, and what it has got so far. The editor itself only knows names of
 * joints and of weights; what they mean is known here.
 */
export interface EditRig {
  /** `Tier` or `Wesen`, for what the editor says. */
  noun: string;
  clay: Clay;
  /** Joints and weights with which the editor goes on. */
  posture: Posture;
  handles: Handle[];
  lines: BoneLine[];
  solver(weights: Weights): Solver;
  /** Joints and weights as they are kept; undefined for none. */
  tidy(posture: Posture): { pose: object | undefined; weights: object | undefined };
}

export function animalRig(skeleton: Skeleton): EditRig {
  // What people see is what they go on with, not what another body once could do.
  const fitted = fittedPosture(skeleton);
  return {
    noun: 'Tier',
    clay: skeleton.shaping.clay ?? [],
    posture: { pose: { ...skeleton.shaping.pose, ...fitted.pose }, weights: { ...skeleton.shaping.weights } },
    handles: handlesOf(skeleton),
    lines: boneLines(skeleton),
    solver: (weights) => new PoseSolver(skeleton, weights),
    tidy: ({ pose, weights }) => ({ pose: tidyPose(pose), weights: tidyWeights(weights) }),
  };
}

/**
 * The same for a creature. Its joints are the bones of its pieces and its weights belong to pieces, both by names that
 * the editor passes on unread, so they travel in the fields that animals use for theirs.
 */
export function creatureRig(skeleton: PotatoSkeleton, poser: Pick<PotatoPoser, 'legs'>): EditRig {
  const handles = potatoHandles(skeleton, poser);
  const { plan } = skeleton;
  return {
    noun: 'Wesen',
    clay: plan.kneading ?? [],
    posture: { pose: { ...plan.pose } as unknown as Pose, weights: { ...plan.weights } as unknown as Weights },
    handles: handles as unknown as Handle[],
    lines: potatoLines(skeleton, handles),
    solver: (weights) => {
      const solver = new PotatoSolver(skeleton, weights as unknown as PlanWeights);
      return {
        grab: (handle, pose, state, terrain, ease) => solver.grab(handle as unknown as PlanHandle, pose as unknown as PlanPose, state, terrain, ease),
        pull: (wanted, right, up, state) => solver.pull(wanted, right, up, state) as unknown as Pose,
        get position() { return solver.position; },
        get approaching() { return solver.approaching; },
      };
    },
    tidy: ({ pose, weights }) => ({ pose: tidyPlanPose(pose), weights: tidyPlanWeights(weights) }),
  };
}
