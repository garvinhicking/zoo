import { Vector3 } from 'three';
import type { MotionState } from '../animation/motion';
import type { Vec3 } from '../catalog';
import type { Terrain } from '../scenery/terrain';
import type { BoneLine, BonePoint } from '../skeleton/handles';
import { KIND_LABELS } from './donor';
import { rotate, scale, sub } from './math';
import { PotatoPoser } from './poser';
import { SHIFT, STEP, clampPlanJoint, jointKey, type PlanPose, type PlanWeights } from './posture';
import { toWorld, type Piece, type PotatoSkeleton } from './skeleton';

/** One value of a joint that a handle may change, and how willingly compared to the others. */
export interface PlanFreedom {
  joint: string;
  axis: 0 | 1 | 2;
  share: number;
}

/**
 * Point of a creature that somebody can pull. It has the fields of the handles of animals (`skeleton/handles.ts`), so
 * that the same editor shows both; joints and weights are told in the words of a plan (`posture.ts`).
 */
export interface PlanHandle extends BonePoint {
  id: string;
  label: string;
  /** Id of the piece whose weight belongs to this point. */
  slot: string;
  freedoms: PlanFreedom[];
  joints: string[];
  rank: number;
  side: -1 | 0 | 1;
  /** Joint of the foot that follows the finger exactly, for a leg that carries. */
  foot: string | null;
}

/** Bones of one piece that a handle turns at most; more would only make pulling slow. */
const CHAIN = 4;
/** A foot only leaves the ground when it is clearly lifted, in percent of its leg. */
const LIFT_OFF = 5;

const all = (joint: string, share: number): PlanFreedom[] => [0, 1, 2].map((axis) => ({ joint, axis: axis as 0 | 1 | 2, share }));
const sideOf = (x: number): -1 | 0 | 1 => (Math.abs(x) < 0.08 ? 0 : x > 0 ? 1 : -1);

function labelOf(piece: Piece, bone: string): string {
  if (piece.def.kind === 'head' || piece.def.kind === 'skull') {
    if (bone.startsWith('ear')) return 'Ohr';
    if (bone.startsWith('nose')) return 'Nase';
    if (bone.startsWith('horns')) return 'Hörner';
    return 'Kopf';
  }
  return KIND_LABELS[piece.def.kind];
}

/** Way from a bone of a piece to the far end of its skin, in the built creature. */
export function endOf(piece: Piece, donorBone: number): Vec3 {
  const { def } = piece;
  const rest = def.view.bones[donorBone].rest;
  let [far, best] = [0, [0, 0, 0] as Vec3];
  for (const shape of def.view.shapes) {
    if (shape.bone !== donorBone) continue;
    for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
      const away = Math.hypot(p[0] - rest[0], p[1] - rest[1], p[2] - rest[2]);
      if (away > far) [far, best] = [away, sub(p, rest)];
    }
  }
  return rotate(piece.turn, scale(best, piece.scale));
}

/** All points that a creature offers. `poser` tells which legs carry. */
export function potatoHandles(skeleton: PotatoSkeleton, poser: Pick<PotatoPoser, 'legs'> = new PotatoPoser(skeleton)): PlanHandle[] {
  const { pieces, bones } = skeleton;
  const handles: PlanHandle[] = [];
  const root = bones[0]?.rest ?? [0, 0, 0];
  const add = (piece: Piece, name: string, label: string, bone: number, offset: Vec3, rank: number, freedoms: PlanFreedom[], foot: string | null = null) => {
    const at = bones[bone].rest[0] + offset[0] - root[0];
    handles.push({ id: `${piece.id}:${name}`, label, slot: piece.id, bone, offset, rank: rank + piece.index * 0.01, freedoms, joints: [...new Set(freedoms.map(({ joint }) => joint))], side: sideOf(at), foot });
  };
  for (const piece of pieces) {
    const { def, id } = piece;
    const hasCore = bones[piece.core].name === `${id}:core`;
    const core = hasCore && piece.index > 0 ? all(jointKey(id, 'core'), 0.4) : [];
    if (piece.index === 0) {
      const middle = sub(toWorld(piece, def.center), bones[piece.core].rest);
      add(piece, 'body', 'Bauch', piece.core, middle, 4, [...all(jointKey(id, SHIFT), 1), { joint: jointKey(id, 'core'), axis: 0, share: 0.25 }]);
      add(piece, 'lean', 'Rücken', piece.core, [middle[0], middle[1] + def.reach * piece.scale * 0.55, middle[2]], 7, all(jointKey(id, 'core'), 1));
    }
    if (piece.rigid) {
      // It moves as one: around its plug.
      if (hasCore && piece.index > 0) add(piece, 'core', labelOf(piece, ''), piece.core, sub(toWorld(piece, def.center), bones[piece.core].rest), 9, all(jointKey(id, 'core'), 1));
      continue;
    }
    const leg = poser.legs.find((one) => one.piece === piece);
    if (leg) {
      if (leg.holds) continue;
      const name = (bone: number) => bones[bone].name;
      if (leg.carries) add(piece, 'foot', 'Fuß', leg.foot, [0, 0, 0], 3, all(jointKey(id, STEP), 1), jointKey(id, STEP));
      else add(piece, 'foot', 'Arm', leg.foot, [0, 0, 0], 3, [...all(name(leg.upper), 1), ...all(name(leg.lower), 0.8), ...core]);
      continue;
    }
    // Every free end of the piece: the tip of a tail, of an ear, of a trunk, a head.
    const own = def.bones;
    for (const donorBone of own) {
      if (own.some((other) => def.view.bones[other].parent === donorBone)) continue;
      const end = endOf(piece, donorBone);
      const chain: number[] = [];
      for (let b = donorBone; own.includes(b) && chain.length < CHAIN; b = def.view.bones[b].parent) chain.push(b);
      const bone = piece.bones[donorBone];
      const far = Math.hypot(...end) + Math.hypot(...sub(bones[bone].rest, bones[piece.core].rest));
      if (far < 0.05) continue;
      const donorName = def.view.bones[donorBone].name;
      const kind = def.kind;
      const rank = kind === 'head' || kind === 'skull' ? (donorName === 'head' ? 1 : 6) : kind === 'tail' ? 5 : kind === 'wing' ? 6 : kind === 'body' ? 8 : 10;
      add(piece, donorName, labelOf(piece, donorName), bone, end, rank, [...chain.flatMap((b, k) => all(jointKey(id, def.view.bones[b].name), Math.max(0.4, 1 - 0.2 * k))), ...core]);
    }
  }
  return handles;
}

/** The bones of a creature as lines, for the picture of its skeleton. */
export function potatoLines(skeleton: PotatoSkeleton, handles: readonly PlanHandle[] = []): BoneLine[] {
  const { bones, pieces } = skeleton;
  const root = bones[0]?.rest ?? [0, 0, 0];
  const wide = new Set(pieces.filter((piece) => piece.def.kind === 'body').flatMap((piece) => [piece.core, ...piece.bones]));
  const lines: BoneLine[] = [];
  bones.forEach(({ parent, rest }, i) => {
    if (parent < 0) return;
    const from = bones[parent].rest;
    if (Math.hypot(rest[0] - from[0], rest[1] - from[1], rest[2] - from[2]) < 0.03) return;
    lines.push({ from: { bone: parent, offset: [0, 0, 0] }, to: { bone: i, offset: [0, 0, 0] }, width: wide.has(i) && wide.has(parent) ? 1.3 : 0.8, side: sideOf((rest[0] + from[0]) / 2 - root[0]) });
  });
  for (const { bone, offset, side } of handles) {
    if (Math.hypot(...offset) < 0.03) continue;
    lines.push({ from: { bone, offset: [0, 0, 0] }, to: { bone, offset }, width: 0.7, side });
  }
  return lines;
}

const ROUNDS = 2;
const DAMPING = 0.0022;
const LEAP = 22;
const CLOSE_ENOUGH = 0.002;

/**
 * Inverse kinematics for a finger on a creature: finds the joints that bring a handle to where it is pulled, by trying
 * small turns on a poser of its own. So everything that depends on each other is right: feet on the ground, the body
 * above it, tails that lie down. Offers what `PoseSolver` offers for animals.
 */
export class PotatoSolver {
  private readonly poser: PotatoPoser;
  private readonly moved = new Vector3();
  private readonly at = new Vector3();
  private readonly start = new Vector3();
  private handle: PlanHandle | null = null;
  private pose: PlanPose = {};
  private from: PlanPose = {};
  readonly position = new Vector3();
  approaching = false;
  private readonly last = new Vector3();

  constructor(skeleton: PotatoSkeleton, weights: PlanWeights | undefined) {
    this.poser = new PotatoPoser(skeleton, weights);
  }

  grab(handle: PlanHandle, pose: PlanPose, state: MotionState, terrain: Terrain, ease: number): Vector3 {
    this.poser.terrain = terrain;
    this.poser.ease = ease;
    this.handle = handle;
    this.from = this.pose = pose;
    this.place(pose, state, this.start);
    this.position.copy(this.start);
    return this.start;
  }

  /** Pulls the handle to `wanted`; only the two given directions of the screen count. */
  pull(wanted: Vector3, right: Vector3, up: Vector3, state: MotionState): PlanPose {
    const { handle } = this;
    if (!handle) return this.pose;
    this.pose = handle.foot ? this.step(handle.foot, wanted) : this.solve(handle.freedoms, wanted, right, up, state);
    const before = this.last.copy(this.position);
    this.place(this.pose, state, this.position);
    this.approaching = before.distanceTo(this.position) > 0.002;
    return this.pose;
  }

  /** A foot follows the finger exactly, in shares of the length of its leg. */
  private step(joint: string, wanted: Vector3): PlanPose {
    const leg = this.poser.legs.find((one) => one.foot === this.handle!.bone);
    const metres = 0.01 * (leg ? leg.l1 + leg.l2 : 1);
    const before = this.from[joint] ?? [0, 0, 0];
    const way = this.moved.copy(wanted).sub(this.start).divideScalar(metres);
    const value = [before[0] + way.x, before[1] + way.y, before[2] + way.z].map((v, axis) => clampPlanJoint(joint, axis, v)) as [number, number, number];
    if (value[1] < LIFT_OFF) value[1] = 0;
    return { ...this.pose, [joint]: value };
  }

  private solve(freedoms: readonly PlanFreedom[], wanted: Vector3, right: Vector3, up: Vector3, state: MotionState): PlanPose {
    const { at, moved } = this;
    const pose: Record<string, [number, number, number]> = {};
    for (const [joint, value] of Object.entries(this.pose)) pose[joint] = [...value];
    for (const { joint } of freedoms) pose[joint] ??= [0, 0, 0];
    const slopes = freedoms.map(() => [0, 0]);
    for (let round = 0; round < ROUNDS; round++) {
      this.place(pose, state, at);
      const ex = moved.copy(wanted).sub(at).dot(right);
      const ey = moved.dot(up);
      if (Math.hypot(ex, ey) < CLOSE_ENOUGH) break;
      let [a, b, c] = [DAMPING * DAMPING, 0, DAMPING * DAMPING];
      const [px, py, pz] = [at.x, at.y, at.z];
      freedoms.forEach(({ joint, axis, share }, i) => {
        const value = pose[joint];
        const before = value[axis];
        const try_ = clampPlanJoint(joint, axis, before + 1) === before + 1 ? 1 : -1;
        value[axis] = before + try_;
        this.place(pose, state, moved);
        value[axis] = before;
        moved.x -= px;
        moved.y -= py;
        moved.z -= pz;
        const slope = slopes[i];
        slope[0] = moved.dot(right) / try_;
        slope[1] = moved.dot(up) / try_;
        const wants = slope[0] * ex + slope[1] * ey;
        if (clampPlanJoint(joint, axis, before + Math.sign(wants) * 0.01) === before) slope[0] = slope[1] = 0;
        const s = share * share;
        a += s * slope[0] * slope[0];
        b += s * slope[0] * slope[1];
        c += s * slope[1] * slope[1];
      });
      const det = a * c - b * b;
      const [kx, ky] = [(c * ex - b * ey) / det, (a * ey - b * ex) / det];
      freedoms.forEach(({ joint, axis, share }, i) => {
        const change = share * share * (slopes[i][0] * kx + slopes[i][1] * ky);
        pose[joint][axis] = clampPlanJoint(joint, axis, pose[joint][axis] + Math.min(LEAP, Math.max(-LEAP, change)));
      });
    }
    return pose;
  }

  private place(pose: PlanPose, state: MotionState, out: Vector3): void {
    const { poser } = this;
    const { bone, offset } = this.handle!;
    poser.setPosture(pose);
    poser.update(state);
    out.set(...offset).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
  }
}
