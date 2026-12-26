import type { SlotId, Vec3 } from './types';

/**
 * Joints that people can move. They belong to every body, whatever parts it
 * has: a tail always has three sections, no matter of how many bones it
 * consists. So a posture survives the exchange of parts.
 */
export const JOINT_IDS = [
  'body', 'torso', 'back', 'neck', 'nape', 'head',
  'tail0', 'tail1', 'tail2', 'trunk0', 'trunk1', 'trunk2',
  'earLeft', 'earRight', 'wingLeft', 'wingRight', 'wingTipLeft', 'wingTipRight',
  'stepFrontLeft', 'stepFrontRight', 'stepHindLeft', 'stepHindRight',
  'kneeFrontLeft', 'kneeFrontRight', 'kneeHindLeft', 'kneeHindRight',
  'armLeft', 'armRight', 'elbowLeft', 'elbowRight',
  'finFrontLeft', 'finFrontRight', 'finHindLeft', 'finHindRight',
] as const;
export type JointId = (typeof JOINT_IDS)[number];

/**
 * Turns are rotation vectors in degrees around X, Y and Z. `body` and the four
 * steps are ways in percent of the leg length. Knees only use the first value:
 * how far they point outwards. Whatever is missing is natural.
 */
export type Pose = Partial<Record<JointId, Vec3>>;

/** Steps from -4 (light as a feather) to 4 (heavy as lead) for parts of the body; missing means natural. */
export type Weights = Partial<Record<SlotId, number>>;
export const MAX_WEIGHT = 4;

/** Everything about an animal that changes without a new skin. */
export interface Posture {
  pose?: Pose;
  weights?: Weights;
}

type Range = readonly [number, number];
type Limits = readonly [Range, Range, Range];
const NONE: Range = [0, 0];
const both = (most: number): Range => [-most, most];
/** The left side; the right one is its mirror image. */
const LEFT = {
  ear: [both(60), both(60), both(75)],
  wing: [both(50), both(60), [-60, 75]],
  wingTip: [both(40), both(65), both(70)],
  step: [[-30, 42], [0, 45], both(42)],
  arm: [[-125, 65], [-70, 70], [-15, 105]],
  fin: [both(50), both(50), both(60)],
} satisfies Record<string, Limits>;
/** A mirror keeps turns around X and reverses those around Y and Z; of ways it reverses X. */
const mirrored = ([x, y, z]: Limits): Limits => [x, [-y[1], -y[0]], [-z[1], -z[0]]];
const RIGHT_STEP: Limits = [[-42, 30], LEFT.step[1], LEFT.step[2]];
const KNEE: Limits = [[-35, 65], NONE, NONE];
const ELBOW: Limits = [[-12, 105], NONE, NONE];

/** How far each joint can go without tearing the skin or folding over. */
export const POSE_LIMITS: Record<JointId, Limits> = {
  body: [both(20), [-45, 8], both(24)],
  torso: [both(32), both(16), both(12)],
  back: [both(22), both(20), both(10)],
  neck: [[-50, 45], both(45), both(25)],
  nape: [both(45), both(40), both(25)],
  head: [both(50), both(55), both(35)],
  tail0: [[-55, 75], both(70), both(35)],
  tail1: [both(100), both(95), both(35)],
  tail2: [both(100), both(95), both(35)],
  trunk0: [[-100, 40], both(50), both(35)],
  trunk1: [both(105), both(60), both(35)],
  trunk2: [both(105), both(60), both(35)],
  earLeft: LEFT.ear, earRight: mirrored(LEFT.ear),
  wingLeft: LEFT.wing, wingRight: mirrored(LEFT.wing),
  wingTipLeft: LEFT.wingTip, wingTipRight: mirrored(LEFT.wingTip),
  stepFrontLeft: LEFT.step, stepFrontRight: RIGHT_STEP, stepHindLeft: LEFT.step, stepHindRight: RIGHT_STEP,
  kneeFrontLeft: KNEE, kneeFrontRight: KNEE, kneeHindLeft: KNEE, kneeHindRight: KNEE,
  armLeft: LEFT.arm, armRight: mirrored(LEFT.arm), elbowLeft: ELBOW, elbowRight: ELBOW,
  finFrontLeft: LEFT.fin, finFrontRight: mirrored(LEFT.fin), finHindLeft: LEFT.fin, finHindRight: mirrored(LEFT.fin),
};

/** Whether a joint moves by a way in percent instead of turning by degrees. */
export const isWay = (joint: JointId): boolean => joint === 'body' || joint.startsWith('step');
/** Smallest differences that are kept: half a percent or one degree. */
export const poseSteps = (joint: JointId): number => (isWay(joint) ? 2 : 1);

/** A foot that is lifted less than this many percent stays on the ground. */
export const LIFT_OFF = 5;

export const clampJoint = (joint: JointId, axis: number, value: number): number => {
  const [low, high] = POSE_LIMITS[joint][axis];
  return Math.min(high, Math.max(low, value));
};

/** Everything within its limits and rounded to what links can carry; undefined if nothing is left. */
export function tidyPose(pose: Pose | undefined): Pose | undefined {
  const joints = JOINT_IDS.flatMap((joint) => {
    const value = pose?.[joint];
    if (!value) return [];
    const steps = poseSteps(joint);
    // Adding zero turns -0 into 0.
    const tidy = value.map((v, axis) => Math.round(clampJoint(joint, axis, v) * steps) / steps + 0) as [number, number, number];
    // Decided before rounding, or a foot just below the limit would be lifted by it.
    if (joint.startsWith('step') && value[1] < LIFT_OFF) tidy[1] = 0;
    return tidy.some((v) => v !== 0) ? [[joint, tidy] as const] : [];
  });
  return joints.length > 0 ? Object.fromEntries(joints) : undefined;
}

/** Parts that can be heavy or light. */
export const WEIGHT_SLOTS = [
  'head', 'nose', 'earLeft', 'earRight', 'chest', 'belly', 'rump', 'tail', 'wings',
  'legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight', 'footFrontLeft', 'footFrontRight', 'footHindLeft', 'footHindRight',
] as const satisfies readonly SlotId[];
export type WeightSlot = (typeof WEIGHT_SLOTS)[number];

export function tidyWeights(weights: Weights | undefined): Weights | undefined {
  const entries = WEIGHT_SLOTS.flatMap((slot) => {
    const value = Math.round(Math.min(MAX_WEIGHT, Math.max(-MAX_WEIGHT, weights?.[slot] ?? 0)));
    return value === 0 ? [] : [[slot, value] as const];
  });
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

/** The given shaping with another posture. Natural values leave no trace. */
export function withPosture<S extends Posture>(shaping: S, { pose, weights }: Posture): S {
  const { pose: _pose, weights: _weights, ...rest } = shaping;
  const [p, w] = [tidyPose(pose), tidyWeights(weights)];
  return { ...rest, ...(p && { pose: p }), ...(w && { weights: w }) } as S;
}
