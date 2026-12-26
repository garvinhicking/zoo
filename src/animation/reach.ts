import { Vector3 } from 'three';
import { JOINT_IDS, LIFT_OFF, clampJoint, isWay, type JointId, type Pose, type Weights } from '../catalog';
import type { Terrain } from '../scenery/terrain';
import type { Skeleton } from '../skeleton/build';
import type { Freedom, Handle } from '../skeleton/handles';
import { PoseCheck } from './fit';
import type { MotionState } from './motion';
import { Poser } from './poser';
import { stepOf } from './posture';

const ROUNDS = 3;
/** Keeps joints from turning wildly when a point is almost out of reach, in metres per degree. */
const DAMPING = 0.0022;
/** Largest change of one value within one round. */
const LEAP = 22;
const CLOSE_ENOUGH = 0.0015;

/**
 * Inverse kinematics for a finger: finds the joints that bring a handle to
 * where it is pulled. It tries small turns of every joint on the real poser, so
 * that everything that depends on each other is right: feet on the ground,
 * reach of the legs, weights.
 */
export class PoseSolver {
  private readonly poser: Poser;
  private readonly check: PoseCheck;
  private readonly at = new Vector3();
  private readonly moved = new Vector3();
  private readonly start = new Vector3();
  private handle: Handle | null = null;
  private pose: Pose = {};
  private from: Pose = {};

  constructor(skeleton: Skeleton, private readonly weights: Weights | undefined) {
    this.poser = new Poser(skeleton, undefined, null);
    this.poser.heft.calm = true;
    this.check = new PoseCheck(skeleton, weights);
  }

  /** Begins to pull. The state is the one that is shown, so that the point stays below the finger. */
  grab(handle: Handle, pose: Pose, state: MotionState, terrain: Terrain, ease: number): Vector3 {
    this.poser.terrain = terrain;
    this.poser.ease = ease;
    this.handle = handle;
    this.from = this.pose = pose;
    this.place(pose, state, this.start);
    this.position.copy(this.start);
    return this.start;
  }

  /** Where the handle is in the pose found last. */
  readonly position = new Vector3();
  /** Whether the last pull has moved it, so that another one may bring it closer. */
  approaching = false;
  private readonly last = new Vector3();

  /**
   * Pulls the handle to `wanted`. Only the two given directions of the screen
   * count, because a finger says nothing about the depth.
   */
  pull(wanted: Vector3, right: Vector3, up: Vector3, state: MotionState): Pose {
    const { handle } = this;
    if (!handle) return this.pose;
    const next = handle.foot ? this.step(wanted) : this.solve(handle.freedoms, wanted, right, up, state);
    // Trunk and tail only give way as long as they have to.
    const held = this.pose;
    this.pose = this.check.between(held, this.relaxed(next));
    const before = this.last.copy(this.position);
    this.place(this.pose, state, this.position);
    this.approaching = before.distanceTo(this.position) > 0.002;
    return this.pose;
  }

  private relaxed(pose: Pose): Pose {
    const { handle, from } = this;
    const result = { ...pose };
    for (const joint of ['trunk1', 'trunk2', 'tail0'] as const) {
      if (handle!.freedoms.some((f) => f.joint === joint)) continue;
      if (from[joint]) result[joint] = from[joint];
      else delete result[joint];
    }
    return result;
  }

  /** A foot follows the finger exactly, in steps of its leg length. */
  private step(wanted: Vector3): Pose {
    const slot = this.handle!.foot!;
    const joint = stepOf(slot);
    const scale = this.poser.rig.metres(slot);
    const before = this.from[joint] ?? [0, 0, 0];
    const way = this.moved.copy(wanted).sub(this.start).divideScalar(scale);
    const value = [before[0] + way.x, before[1] + way.y, before[2] + way.z].map((v, axis) => clampJoint(joint, axis, v)) as [number, number, number];
    // It only leaves the ground when it is clearly lifted.
    if (value[1] < LIFT_OFF * 1.6) value[1] = 0;
    return { ...this.pose, [joint]: value };
  }

  private solve(freedoms: readonly Freedom[], wanted: Vector3, right: Vector3, up: Vector3, state: MotionState): Pose {
    const { at, moved } = this;
    const pose: Partial<Record<JointId, [number, number, number]>> = {};
    for (const joint of JOINT_IDS) if (this.pose[joint]) pose[joint] = [...this.pose[joint]!];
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
        const value = pose[joint]!;
        const before = value[axis];
        const try_ = clampJoint(joint, axis, before + 1) === before + 1 ? 1 : -1;
        value[axis] = before + try_;
        this.place(pose, state, moved);
        value[axis] = before;
        moved.x -= px;
        moved.y -= py;
        moved.z -= pz;
        const slope = slopes[i];
        slope[0] = moved.dot(right) / try_;
        slope[1] = moved.dot(up) / try_;
        // Turned against a limit it is no help.
        const wants = slope[0] * ex + slope[1] * ey;
        if (clampJoint(joint, axis, before + Math.sign(wants) * 0.01) === before) slope[0] = slope[1] = 0;
        const s = share * share;
        a += s * slope[0] * slope[0];
        b += s * slope[0] * slope[1];
        c += s * slope[1] * slope[1];
      });
      const det = a * c - b * b;
      const [kx, ky] = [(c * ex - b * ey) / det, (a * ey - b * ex) / det];
      freedoms.forEach(({ joint, axis, share }, i) => {
        const change = share * share * (slopes[i][0] * kx + slopes[i][1] * ky);
        const most = isWay(joint) ? LEAP / 2 : LEAP;
        pose[joint]![axis] = clampJoint(joint, axis, pose[joint]![axis] + Math.min(most, Math.max(-most, change)));
      });
    }
    return pose;
  }

  private place(pose: Pose, state: MotionState, out: Vector3): void {
    const { poser, weights } = this;
    const { bone, offset } = this.handle!;
    poser.setPosture({ pose, weights }, false);
    poser.update(state);
    out.set(...offset).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
  }
}
