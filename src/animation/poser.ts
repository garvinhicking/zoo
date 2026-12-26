import { Quaternion, Vector3 } from 'three';
import { catalog, footOf, type MotionDef, type Posture, type SlotId } from '../catalog';
import { shapeDistance } from '../mesh/shapeDistance';
import { ARM_SPREAD, boneName, placeOnPart, type LegSlot, type Skeleton } from '../skeleton/build';
import { LEVEL, restOn, soleOf, type Rest, type Sole, type Terrain } from '../scenery/terrain';
import { Figure } from './figure';
import { fittedPosture } from './fit';
import { holdsAt, legIndex, stepAt, type Footholds } from './gait';
import { Heft } from './heft';
import { apartOf, motionState, smooth, type MotionState } from './motion';
import { PostureRig, strideOf } from './posture';
import { tongueAt } from './tongue';

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const RAD = Math.PI / 180;
const BLINK_SECONDS = 0.2;
/** Mouths that open wider than this many degrees pant with their tongue. */
const PANTING = 10;
/** Closed lips press together by this many degrees, which hides the teeth behind them. */
const LIP_PRESSURE = 3.5;
const LID_OPEN = 122 * RAD;

type Driver = (state: MotionState, figure: Figure, out: Quaternion) => void;

interface LegRig {
  slot: LegSlot;
  index: number;
  side: 1 | -1;
  upper: number;
  lower: number;
  foot: number;
  contact: Vector3;
  /** The same point without any changes to the pose. */
  natural: Vector3;
  /** Ankle relative to the contact point. */
  ankle: Vector3;
  upperDir: Vector3;
  lowerDir: Vector3;
  upperLength: number;
  lowerLength: number;
  /** Distance from hip to ankle while standing. */
  restLength: number;
  /** Position of the hip along the body at rest, in the pose that somebody has given it. */
  hipZ: number;
  /** Direction from hip to ankle at rest. */
  restDir: Vector3;
  /** Shortest distance at the largest bend of the knee. */
  shortest: number;
  /** Side to which the knee bends: 1 forwards, -1 backwards. */
  bend: number;
  /** Angle by which the knee naturally points outwards, like that of a frog. */
  splay: number;
  amplitude: number;
  sole: Sole;
  /** Where the foot is in its step, and how the ground there holds it. */
  step: { z: number; lift: number };
  rest: Rest;
}

/** Chest or hips that lie on the ground because their legs are missing. */
const LYING: Sole = { front: 0.4, back: 0.4, side: 0.3, give: 1 };
/** Shoulders and hips slide no further along the body than this; beyond it the leg bends or straightens. */
const MAX_SLIDE = 0.24;
/** Angle by which the toes of a lifted foot hang down. */
const DROOP = 0.55;
const UNDER: Rest = { y: 0, across: 0, along: 0 };
const LANDING: Rest = { y: 0, across: 0, along: 0 };
/** Moment in which a pose is measured: nothing moves. */
const QUIET = motionState('stand');
const HOLDS: Footholds = { from: 0, to: 0, share: -1 };

/** Part of the body that may not sink into the ground. */
interface HullPiece {
  bone: number;
  /** Centre relative to the bone. */
  at: Vector3;
  /** Radii of an ellipsoid along its own axes. */
  radii: Vector3;
  turn: Quaternion;
}

/** Share of a blink that has closed the eye: 0 open, 1 closed. */
export function blinkAt(time: number, frequency: number): number {
  const sinceBlink = (time + 0.4 / frequency) % (1 / frequency);
  return sinceBlink < BLINK_SECONDS ? Math.sin((Math.PI * sinceBlink) / BLINK_SECONDS) : 0;
}

/**
 * Opening of the mouth in degrees and how strongly the animal pants, 0 to 1.
 * Animals with an open mouth close it for a moment every now and then.
 */
export function mouthOpening(time: number, { frequency, amplitude, open = 0 }: MotionDef): { angle: number; pant: number; pants: boolean } {
  const awake = smooth(Math.min(1, Math.max(0, 1.6 + 2.2 * Math.sin(time * 0.62 + 0.9))));
  const beat = Math.sin(time * frequency * Math.PI * 2);
  const pant = open >= PANTING ? awake * (0.88 + 0.12 * beat) : 0;
  return { angle: awake * Math.max(0, open + amplitude * beat) - LIP_PRESSURE * (1 - awake), pant, pants: open >= PANTING };
}

/** Computes joint rotations procedurally. Each part moves the way its species does. */
export class Poser {
  /** Local rotation per bone. */
  readonly local: Quaternion[];
  /** Resulting world transforms per bone. */
  readonly worldRotation: Quaternion[];
  readonly worldPosition: Vector3[];
  /** Vertical offset of the root bone. */
  rootOffset = 0;
  /** Height and lean by which the ground moves the whole animal. */
  readonly stand = { height: 0, lean: 0 };
  /** Extra vertical offset per bone: shoulders and hips slide along the body. */
  readonly slide: Float32Array;
  /** Extra forward offset per bone: tongues stretch out of the mouth. */
  readonly push: Float32Array;
  /** What the current motion wants from the body. */
  readonly figure: Figure;
  /** Way by which the motion has moved the middle of the body, for the camera. */
  readonly carry = new Vector3();

  /** Moved joints and parts that are heavier or lighter than natural. */
  readonly rig: PostureRig;
  readonly heft: Heft;
  /** Share of all idle waves, less while somebody moves the joints. */
  ease = 1;
  /** Share by which the eyes are kept shut, for an animal that is pulled hard. */
  squint = 0;
  /** Length of the steps compared to an elephant. */
  stride: number;
  /** Where the pose holds the root while standing. */
  private readonly rootAt = new Vector3();
  private readonly rootTurn = new Quaternion();
  private readonly bodyTurn = new Quaternion();
  /** Turn of the root by the motion alone. */
  private readonly moving = new Quaternion();

  /** Holds the tongue out, so that it can be seen while somebody chooses another one. */
  showTongue = false;
  private shown = 0;
  private shownAt = NaN;
  private readonly tongueBones: number[];
  private readonly tongueMove = { out: 0, open: 0, hang: 0, curl: 0 };
  private readonly tongueOffset = new Vector3();

  private readonly footWorld = new Quaternion();
  private readonly upperWorld = new Quaternion();
  private readonly lowerWorld = new Quaternion();
  private readonly target = new Vector3();
  private readonly sideways = new Vector3();
  private readonly knee = new Vector3();
  private readonly shin = new Vector3();
  private readonly parentTurn = new Quaternion();
  private readonly footAir = new Quaternion();
  private readonly turnA = new Quaternion();
  /** Middle of the torso relative to the root. */
  private readonly heart = new Vector3();
  private readonly hull: HullPiece[] = [];

  private readonly offsets: Vector3[];
  private readonly drivers: (Driver | undefined)[];
  private readonly legAt = new Map<number, LegRig>();
  private readonly legBones = new Set<number>();

  constructor(
    private readonly skeleton: Skeleton,
    /** May be exchanged at any time. */
    public terrain: Terrain = LEVEL,
    /** Moved joints and weights that this body can hold; by default those of the animal. */
    posture: Posture | null = fittedPosture(skeleton),
  ) {
    const { bones, legs } = skeleton;
    const rest = bones.map((b) => new Vector3(...b.rest));
    this.local = bones.map(() => new Quaternion());
    this.slide = new Float32Array(bones.length);
    this.push = new Float32Array(bones.length);
    this.tongueBones = bones.flatMap((b, i) => (b.name.startsWith('tongue.') ? [i] : []));
    this.worldRotation = bones.map(() => new Quaternion());
    this.worldPosition = rest.map((p) => p.clone());
    this.offsets = bones.map((b, i) => (b.parent < 0 ? rest[i].clone() : rest[i].clone().sub(rest[b.parent])));

    this.figure = new Figure(skeleton);
    this.drivers = bones.map((b) => this.driverFor(b.name));
    for (const slot of skeleton.legSlots) {
      const { upper, lower, foot, contact } = legs[slot];
      const upperDir = rest[lower].clone().sub(rest[upper]);
      const lowerDir = rest[foot].clone().sub(rest[lower]);
      const line = rest[foot].clone().sub(rest[upper]);
      const onLine = rest[upper].z + (line.z * (rest[lower].y - rest[upper].y)) / line.y;
      const side = slot.endsWith('Left') ? 1 : -1;
      const bend = Math.sign(rest[lower].z - onLine) || 1;
      // Knee as seen along the line from hip to ankle: forwards or back is natural, sideways is a splay.
      const along = line.clone().normalize();
      const ahead = new Vector3(0, 0, bend).addScaledVector(along, -along.z * bend).normalize();
      const off = upperDir.clone().addScaledVector(along, -upperDir.dot(along));
      const splay = Math.abs(rest[lower].x - rest[upper].x) < 1e-6 ? 0 : -side * bend * Math.atan2(off.dot(new Vector3().crossVectors(along, ahead)), off.dot(ahead));
      const straight = Math.sqrt(upperDir.lengthSq() + lowerDir.lengthSq() + 2 * upperDir.length() * lowerDir.length() * Math.cos((92 + 28 * this.figure.plan.agility) * RAD));
      this.legAt.set(upper, {
        slot, upper, lower, foot,
        index: legIndex(slot),
        side,
        splay,
        contact: new Vector3(...contact),
        natural: new Vector3(...contact),
        ankle: rest[foot].clone().sub(new Vector3(...contact)),
        restLength: line.length(),
        hipZ: rest[upper].z,
        restDir: line.clone().normalize(),
        upperLength: upperDir.length(),
        lowerLength: lowerDir.length(),
        // A leg that is built folded further than others can fold, such as that of a frog, may fold that far.
        shortest: Math.min(straight, line.length() * 0.97),
        upperDir: upperDir.normalize(),
        lowerDir: lowerDir.normalize(),
        bend,
        amplitude: this.motionOf(slot).amplitude * RAD,
        sole: soleOf(skeleton, foot, contact, rest[foot].y),
        step: { z: 0, lift: 0 },
        rest: { y: 0, across: 0, along: 0 },
      });
      for (const bone of [upper, lower, foot]) this.legBones.add(bone);
    }
    this.heart.set(0, (skeleton.belly[0] + skeleton.chest[0]) / 2 - rest[0].y, (skeleton.belly[1] + rest[1].z + skeleton.chest[1]) / 3 - rest[0].z);
    this.collectHull(rest);
    this.rig = new PostureRig(skeleton);
    this.heft = new Heft(skeleton);
    this.stride = skeleton.stride;
    this.rootAt.copy(this.offsets[0]);
    if (posture?.pose || posture?.weights) this.setPosture(posture);
  }

  /** Changes joints and weights at any time; everything else stays as it is. `attach` and `detach` need it measured. */
  setPosture({ pose, weights }: Posture, measured = true): void {
    const { rig, heft, skeleton } = this;
    rig.set(pose);
    heft.set(weights);
    this.stride = strideOf(skeleton, pose);
    for (const leg of this.legAt.values()) {
      leg.contact.copy(leg.natural).add(rig.steps[leg.index]);
      leg.hipZ = skeleton.bones[leg.upper].rest[2];
    }
    if (rig.active) {
      // The hips belong wherever the pose puts them.
      for (let i = 0; i < skeleton.bones.length; i++) this.placeStill(i);
      for (const leg of this.legAt.values()) leg.hipZ = this.hipOf(leg, skeleton.bones[leg.upper].parent, this.knee).z;
    }
    if (!measured) return;
    this.rootAt.copy(this.offsets[0]);
    this.rootTurn.identity();
    if (!rig.active && !heft.active) return;
    const { tongueMove, shown, shownAt } = this;
    const { out, open, hang, curl } = tongueMove;
    heft.measuring = true;
    this.update(QUIET);
    heft.measuring = false;
    this.rootAt.copy(this.worldPosition[0]);
    this.rootTurn.copy(this.worldRotation[0]);
    Object.assign(tongueMove, { out, open, hang, curl });
    this.shown = shown;
    this.shownAt = shownAt;
  }

  /** Puts a bone where the pose alone would hold it. */
  private placeStill(i: number): void {
    const { rig, worldPosition, worldRotation, offsets } = this;
    const { parent } = this.skeleton.bones[i];
    if (parent < 0) {
      worldPosition[i].copy(offsets[i]).add(rig.shift);
      worldRotation[i].copy(rig.torso);
      return;
    }
    worldPosition[i].copy(offsets[i]).applyQuaternion(worldRotation[parent]).add(worldPosition[parent]);
    worldRotation[i].copy(worldRotation[parent]);
    const turn = rig.turns[i];
    if (turn) worldRotation[i].multiply(turn);
  }

  private collectHull(rest: readonly Vector3[]): void {
    const { shapes, details } = this.skeleton;
    const add = (bone: number, at: Vector3, radii: Vector3, turn = new Quaternion()) => {
      if (!this.legBones.has(bone)) this.hull.push({ bone, at: at.sub(rest[bone]), radii, turn });
    };
    for (const shape of shapes) {
      // Trunks and tails give way when the body lies on them.
      if (shape.part === 'nose' || (shape.part === 'tail' && !this.skeleton.swims)) continue;
      if (shape.kind === 'capsule') {
        [shape.from, shape.to].forEach((p, i) => add(shape.bone, new Vector3(...p), new Vector3().setScalar(shape.radii[i])));
      } else {
        add(shape.bone, new Vector3(...shape.center), new Vector3(...shape.radii), new Quaternion().setFromAxisAngle(X, -shape.pitch).multiply(this.turnA.setFromAxisAngle(Y, shape.yaw)));
      }
    }
    // Horns and tusks are no shapes, but they are just as hard.
    for (const placed of details) {
      const { detail, slot } = placed;
      if (detail.kind !== 'tube' || slot === 'wings' || slot === 'tail' || slot === 'nose') continue;
      const bone = this.skeleton.bones.findIndex((b) => b.name === boneName(slot, detail.bone));
      if (bone >= 0) add(bone, new Vector3(...placeOnPart(placed, detail.points[detail.points.length - 1])), new Vector3().setScalar(0.02));
    }
  }

  update(state: MotionState): void {
    const { figure, stand, rig, heft } = this;
    figure.compose(state, this.terrain.medium);
    heft.influence(figure, state.time);
    this.moveTongue(state.time);
    const breath = 0.5 + 0.5 * Math.sin(state.time * 1.5);
    this.standOn(state);
    this.rootOffset = stand.height + figure.lift + figure.bounce - 0.012 * breath;

    const { bones } = this.skeleton;
    const root = this.worldRotation[0].setFromAxisAngle(X, -stand.lean);
    if (figure.yaw !== 0) root.multiply(this.turnA.setFromAxisAngle(Y, figure.yaw));
    root.multiply(this.turnA.setFromAxisAngle(X, figure.pitch)).multiply(this.turnA.setFromAxisAngle(Z, figure.roll));
    // Whoever runs or leaps needs most of the room that legs have, so lean and crouch become smaller.
    const strong = 1 - 0.95 * Math.min(0.5, Math.max(0, figure.effort - 1));
    const held = (1 - figure.air) * strong;
    this.moving.copy(root);
    // In the air there are no feet above which the body could lean.
    if (rig.active) root.multiply(this.bodyTurn.identity().slerp(rig.torso, strong * (1 - 0.5 * figure.air)));
    this.local[0].copy(root);
    this.worldPosition[0].copy(this.offsets[0]);
    this.worldPosition[0].x += figure.shift;
    if (rig.active) {
      this.rootOffset += rig.shift.y * held;
      this.worldPosition[0].x += rig.shift.x * held;
      this.worldPosition[0].z += rig.shift.z * held;
    }
    this.worldPosition[0].y += this.rootOffset;
    const floor = this.terrain.medium === 'surface' ? -Infinity : figure.air > 0 ? this.floor : stand.height;
    for (let i = 1; i < bones.length; i++) {
      if (this.legBones.has(i)) continue;
      const parent = bones[i].parent;
      this.local[i].identity();
      this.drivers[i]?.(state, figure, this.local[i]);
      const turn = rig.turns[i];
      if (turn) this.local[i].premultiply(turn);
      let offset = this.offsets[i];
      if (this.tongueBones.includes(i)) {
        // The rest pose shows the jaw opened, so "forward" follows its slope. All bones share the way, which stretches the tongue.
        const reach = (this.skeleton.tongue!.reach * this.tongueMove.out) / this.tongueBones.length;
        const slope = (this.skeleton.jaw?.angle ?? 0) - (this.skeleton.jaw?.tilt ?? 0);
        this.push[i] = reach * Math.cos(slope);
        this.slide[i] = -reach * Math.sin(slope);
        offset = this.tongueOffset.copy(offset);
        offset.z += this.push[i];
        offset.y += this.slide[i];
      }
      this.worldPosition[i].copy(offset).applyQuaternion(this.worldRotation[parent]).add(this.worldPosition[parent]);
      this.worldRotation[i].multiplyQuaternions(this.worldRotation[parent], this.local[i]);
      if (heft.active) heft.bend(i, this.worldRotation[parent], this.worldRotation[i], this.local[i], this.worldPosition[i], floor);
    }
    this.carry.copy(this.heart).applyQuaternion(this.turnA.setFromAxisAngle(X, stand.lean).multiply(this.moving)).sub(this.heart);
    this.carry.x += figure.shift;
    this.carry.y += figure.lift + this.keepAboveGround();
    if (figure.air < 1) this.keepReachable(strong);
    for (const leg of this.legAt.values()) this.solveLeg(leg, bones[leg.upper].parent);
  }

  private moveTongue(time: number): void {
    const { tongue } = this.skeleton;
    if (!tongue) return;
    const dt = time - this.shownAt;
    this.shownAt = time;
    const wanted = this.showTongue ? 1 : 0;
    this.shown += (wanted - this.shown) * (dt >= 0 && dt < 0.5 ? 1 - Math.exp(-dt * 6) : 1);
    tongueAt(time, tongue.def, mouthOpening(time, this.motionOf('mouth')), this.shown, this.tongueMove);
  }

  /** Moves everything but the legs. */
  private moveBody(up: number, forward = 0): void {
    this.rootOffset += up;
    for (let i = 0; i < this.worldPosition.length; i++) {
      if (this.legBones.has(i)) continue;
      this.worldPosition[i].y += up;
      this.worldPosition[i].z += forward;
    }
  }

  /** Moves the body down if a short leg could not reach its place on the ground, and up if a knee would have to bend too far. */
  private keepReachable(strong: number): void {
    const held = 1 - this.figure.air;
    // A leaning body carries its hips forwards or back. Above all short legs need them back above their feet.
    let [away, weights] = [0, 0];
    for (const leg of this.legAt.values()) {
      const weight = 1 / (leg.upperLength + leg.lowerLength) ** 4;
      const natural = this.skeleton.bones[leg.upper].rest[2];
      away += weight * (this.hipOf(leg, this.skeleton.bones[leg.upper].parent, this.knee).z - (leg.hipZ === natural ? natural : natural + (leg.hipZ - natural) * strong));
      weights += weight;
    }
    if (weights > 0) this.moveBody(0, (-away / weights) * held);
    let missing = 0;
    let close = 0;
    for (const leg of this.legAt.values()) {
      const parent = this.skeleton.bones[leg.upper].parent;
      const way = this.hipOf(leg, parent, this.knee).sub(this.groundTarget(leg, this.shin));
      const length = (leg.upperLength + leg.lowerLength) * 0.98;
      const below = Math.sqrt(Math.max(0, length * length - way.x * way.x - way.z * way.z));
      // A foot in the air does not have to reach anything yet.
      const share = (1 - leg.step.lift) ** 2;
      missing = Math.max(missing, (way.y - MAX_SLIDE * 0.88 - below) * share);
      const above = Math.sqrt(Math.max(0, (leg.shortest * 1.01) ** 2 - way.x * way.x - way.z * way.z));
      // A lifted foot may hang lower than wanted.
      if (this.rig.raised[leg.index] === 0) close = Math.max(close, (above - way.y - MAX_SLIDE * 0.88) * share);
    }
    if (missing > 0 || close > 0) this.moveBody((close - missing) * held);
  }

  /** Where the ankle of a leg belongs while its foot carries; also sets the lean of the sole. */
  private groundTarget({ rest, ankle, contact, step, index, side }: LegRig, out: Vector3): Vector3 {
    const { footWorld } = this;
    if (rest.across === 0 && rest.along === 0) footWorld.identity();
    else footWorld.setFromUnitVectors(Y, out.set(-rest.across, 1, -rest.along).normalize());
    const { knees, raised } = this.rig;
    // Toes follow a knee that points outwards, and a lifted foot droops.
    if (knees[index] !== 0) footWorld.multiply(this.turnA.setFromAxisAngle(Y, 0.6 * side * knees[index]));
    if (raised[index] !== 0) footWorld.multiply(this.turnA.setFromAxisAngle(X, DROOP * raised[index]));
    out.copy(ankle).applyQuaternion(footWorld).add(contact);
    out.x += this.figure.aside[index];
    out.y += rest.y;
    out.z += step.z;
    return out;
  }

  /** Height of the ground below a body that does not stand on its feet. */
  private get floor(): number {
    return this.figure.plan.crawls ? this.stand.height : this.terrain.ridge;
  }

  /** Lifts a body that flies or rolls until nothing sinks into the ground; a rolling one always touches it. */
  private keepAboveGround(): number {
    const { figure, terrain } = this;
    if (figure.air === 0 || terrain.medium === 'surface') return 0;
    let lowest = Infinity;
    for (const { bone, at, radii, turn } of this.hull) {
      const q = this.footAir.multiplyQuaternions(this.worldRotation[bone], turn);
      const y = this.knee.copy(at).applyQuaternion(this.worldRotation[bone]).y + this.worldPosition[bone].y;
      // Second row of the rotation matrix: how far each axis of the ellipsoid points up.
      const a = 2 * (q.x * q.y + q.w * q.z) * radii.x;
      const b = (1 - 2 * (q.x * q.x + q.z * q.z)) * radii.y;
      const c = 2 * (q.y * q.z - q.w * q.x) * radii.z;
      lowest = Math.min(lowest, y - Math.sqrt(a * a + b * b + c * c));
    }
    // Folded legs carry a rolling body as well.
    if (figure.footing > 0) {
      let feet = lowest;
      for (const leg of this.legAt.values()) {
        const parent = this.skeleton.bones[leg.upper].parent;
        const at = this.airTarget(leg, parent, this.hipOf(leg, parent, this.knee), this.shin);
        feet = Math.min(feet, at.y - leg.ankle.y);
      }
      lowest += (feet - lowest) * figure.footing;
    }
    const missing = this.floor - lowest;
    const touch = figure.touch / figure.air;
    const shift = figure.air * (touch * missing + (1 - touch) * Math.max(0, missing));
    if (shift === 0) return 0;
    this.moveBody(shift);
    return shift;
  }

  private hipOf(leg: LegRig, parent: number, out: Vector3): Vector3 {
    return out.copy(this.offsets[leg.upper]).applyQuaternion(this.worldRotation[parent]).add(this.worldPosition[parent]);
  }

  /** Where the ankle of a leg belongs that hangs on the body. */
  private airTarget({ index, side, restLength }: LegRig, parent: number, hip: Vector3, out: Vector3): Vector3 {
    const { limbs } = this.figure;
    out.set(side * limbs[index * 4], -limbs[index * 4 + 1], limbs[index * 4 + 2]).multiplyScalar(restLength);
    // Feet that were moved stay recognisable, even when they belong to the body.
    if (this.rig.active) out.addScaledVector(this.rig.steps[index], 0.55);
    return out.applyQuaternion(this.worldRotation[parent]).add(hip);
  }

  /** Current world position of the point where a sole touches the ground. */
  contactPoint(slot: LegSlot): Vector3 {
    const { foot, contact } = this.skeleton.legs[slot];
    return new Vector3(...contact)
      .sub(new Vector3(...this.skeleton.bones[foot].rest))
      .applyQuaternion(this.worldRotation[foot])
      .add(this.worldPosition[foot]);
  }

  /** Distance of an ankle from where the last update wanted it. */
  missing(slot: LegSlot): number {
    const leg = this.legAt.get(this.skeleton.legs[slot].upper)!;
    return this.groundTarget(leg, this.shin).distanceTo(this.worldPosition[leg.foot]);
  }

  /** Moves a point of the rest pose along with height and lean of the standing animal. */
  settle(point: Vector3): Vector3 {
    const { height, lean } = this.stand;
    if (lean !== 0) point.sub(this.offsets[0]).applyAxisAngle(X, -lean).add(this.offsets[0]);
    point.y += height;
    return point;
  }

  /** Moves a point of the standing animal in its pose along with the torso, however it turns. */
  attach(point: Vector3): Vector3 {
    point.sub(this.rootAt);
    if (this.rig.active || this.heft.active) point.applyQuaternion(this.turnA.copy(this.rootTurn).invert());
    return point.applyQuaternion(this.worldRotation[0]).add(this.worldPosition[0]);
  }

  /** Reverses `attach`. */
  detach(point: Vector3): Vector3 {
    return point.sub(this.worldPosition[0]).applyQuaternion(this.turnA.copy(this.worldRotation[0]).invert()).applyQuaternion(this.rootTurn).add(this.rootAt);
  }

  /** Finds the ground below every foot and lays the body on top of that. */
  private standOn(state: MotionState): void {
    const { terrain, stand, skeleton } = this;
    const { stride, rig } = this;
    const { gait, steps, aside, air } = this.figure;
    for (const leg of this.legAt.values()) {
      stepAt(steps[leg.index], gait, leg.step);
      leg.step.z = (state.still ? state.still.feet[leg.slot] : leg.step.z + apartOf(state, leg.slot)) * stride;
      leg.step.lift = state.still ? 0 : leg.step.lift * gait.share;
      if (rig.raised[leg.index] > 0) {
        // It does not carry and only swings along a little.
        leg.step.z *= 0.3;
        leg.step.lift *= 0.35;
      }
    }
    if (terrain.afloat || skeleton.swims) {
      stand.height = terrain.swell * Math.sin(state.time * 1.25);
      stand.lean = 0.35 * terrain.swell * Math.sin(state.time * 0.9 + 1);
      for (const { rest, contact, step } of this.legAt.values()) {
        rest.y = stand.height + Math.sin(stand.lean) * (contact.z + step.z);
        rest.across = rest.along = 0;
      }
      return;
    }
    if (terrain.flat) {
      stand.height = stand.lean = 0;
      return;
    }
    const base = terrain.base(state.ground);
    // Mean depth and height of the front and hind supports.
    let [frontZ, frontY, fronts, hindZ, hindY, hinds] = [0, 0, 0, 0, 0, 0];
    for (const leg of this.legAt.values()) {
      const { contact, rest, sole } = leg;
      const holds = holdsAt(steps[leg.index], gait, HOLDS);
      const x = contact.x + aside[leg.index];
      const ground = state.ground + contact.z;
      if (holds.share >= 0 && !state.still && gait.share > 0) {
        // In the air a foot changes smoothly from the ground it left to the ground it will meet.
        const share = smooth(holds.share);
        restOn(terrain, x, ground + holds.from * stride, sole, rest);
        restOn(terrain, x, ground + holds.to * stride, sole, LANDING);
        rest.y += (LANDING.y - rest.y) * share;
        rest.across += (LANDING.across - rest.across) * share;
        rest.along += (LANDING.along - rest.along) * share;
      } else {
        restOn(terrain, x, ground + leg.step.z, sole, rest);
      }
      rest.y -= base;
      if (leg.slot.startsWith('legFront')) {
        frontZ += contact.z;
        frontY += rest.y;
        fronts++;
      } else {
        hindZ += contact.z;
        hindY += rest.y;
        hinds++;
      }
    }
    if (skeleton.stance === 2) {
      stand.height = hinds > 0 ? (hindY / hinds) * (1 - air) + terrain.ridge * air : 0;
      stand.lean = 0;
      return;
    }
    const lying = (z: number) => restOn(terrain, 0, state.ground + z, LYING, UNDER).y - base;
    const hip = skeleton.bones[1].rest[2];
    [frontZ, frontY] = fronts > 0 ? [frontZ / fronts, frontY / fronts] : [skeleton.chest[1], lying(skeleton.chest[1])];
    [hindZ, hindY] = hinds > 0 ? [hindZ / hinds, hindY / hinds] : [hip, lying(hip)];
    const slope = (frontY - hindY) / Math.max(0.5, frontZ - hindZ);
    const held = this.figure.plan.crawls ? 1 : 1 - air;
    stand.lean = Math.atan(slope) * held;
    stand.height = (hindY + slope * (this.offsets[0].z - hindZ)) * held + terrain.ridge * (1 - held);
  }

  /**
   * Two-bone inverse kinematics: places the sole on its target, whatever the
   * body does. The socket slides along with the step, like a shoulder blade;
   * otherwise a straight elephant leg would have to squat to reach its steps.
   */
  private solveLeg(leg: LegRig, parent: number): void {
    const { figure, footWorld, upperWorld, lowerWorld, target, sideways, knee, shin, parentTurn } = this;
    const { step, rest, index } = leg;
    const hip = this.hipOf(leg, parent, this.worldPosition[leg.upper]);
    const { air, gait } = figure;
    this.slide[leg.upper] = 0;

    if (air < 1) {
      this.groundTarget(leg, target);
      // The socket slides along the torso, which may lean, until the leg has its natural length.
      const up = sideways.set(0, 1, 0).applyQuaternion(this.worldRotation[parent]);
      const offset = knee.copy(target).sub(hip);
      const along = offset.dot(up);
      const across = offset.lengthSq() - along * along;
      const slideFor = (length: number) => along + Math.sqrt(Math.max(0, length * length - across));
      // A lifted leg folds instead of pushing up its shoulder.
      const limit = MAX_SLIDE * (1 - Math.max(figure.crouch, 0.85 * this.rig.crouch, this.rig.raised[index]));
      // A knee that is bent as far as it goes needs all the room there is.
      const natural = Math.max(Math.min(limit, Math.max(-MAX_SLIDE, slideFor(leg.restLength))), Math.min(MAX_SLIDE, slideFor(leg.shortest * 1.005)));
      this.slide[leg.upper] = Math.max(-MAX_SLIDE, Math.min(natural, slideFor((leg.upperLength + leg.lowerLength) * 0.995))) * (1 - air);
      hip.addScaledVector(up, this.slide[leg.upper]);

      footWorld.multiply(upperWorld.setFromAxisAngle(X, step.lift * leg.amplitude * Math.min(1.3, this.heft.lifts[index])));
      target.copy(leg.ankle).applyQuaternion(footWorld).add(leg.contact);
      target.x += figure.aside[index];
      target.z += step.z;
      target.y += rest.y + step.lift * ((0.03 + 0.33 * leg.amplitude) * Math.min(1, this.stride) + gait.rise) * this.heft.lifts[index];
    }
    if (air > 0) {
      this.airTarget(leg, parent, hip, knee);
      if (air < 1) target.lerp(knee, air);
      else target.copy(knee);
      // Even in the air no foot reaches below the ground.
      if (this.terrain.medium !== 'surface') target.y = Math.max(target.y, rest.y * (1 - air) + this.floor * air + leg.ankle.y);
    }

    // From here on everything is seen from the torso, which may be turned in any way.
    parentTurn.copy(this.worldRotation[parent]).invert();
    const direction = target.sub(hip).applyQuaternion(parentTurn);
    const a = leg.upperLength;
    const b = leg.lowerLength;
    const distance = Math.max(leg.shortest, Math.min(direction.length(), (a + b) * 0.99999));
    // The whole leg swings into its direction first and then bends in its own plane, so that knees stay hinges however far it is spread.
    const swing = upperWorld.setFromUnitVectors(leg.restDir, direction.normalize());
    const outwards = this.rig.knees[index] + leg.splay;
    // The knee turns around the line from hip to ankle.
    if (outwards !== 0) swing.premultiply(this.footAir.setFromAxisAngle(direction, -leg.side * leg.bend * outwards));
    direction.copy(leg.restDir);
    const thigh = (a * a - b * b + distance * distance) / (2 * distance);
    const height = Math.sqrt(Math.max(0, a * a - thigh * thigh));
    sideways.set(0, 0, leg.bend);
    sideways.addScaledVector(direction, -sideways.dot(direction)).normalize();
    knee.copy(direction).multiplyScalar(thigh).addScaledVector(sideways, height);
    shin.copy(direction).multiplyScalar(distance).sub(knee);

    const { local, worldRotation, worldPosition } = this;
    local[leg.upper].setFromUnitVectors(leg.upperDir, knee.normalize()).premultiply(swing);
    lowerWorld.setFromUnitVectors(leg.lowerDir, shin.normalize()).premultiply(swing);
    local[leg.lower].copy(local[leg.upper]).invert().multiply(lowerWorld);
    worldRotation[leg.upper].multiplyQuaternions(worldRotation[parent], local[leg.upper]);
    worldRotation[leg.lower].multiplyQuaternions(worldRotation[leg.upper], local[leg.lower]);
    worldPosition[leg.lower].copy(this.offsets[leg.lower]).applyQuaternion(worldRotation[leg.upper]).add(hip);
    worldPosition[leg.foot].copy(this.offsets[leg.foot]).applyQuaternion(worldRotation[leg.lower]).add(worldPosition[leg.lower]);
    // Without ground below it the foot just hangs on the leg.
    const hanging = upperWorld.setFromAxisAngle(X, figure.limbs[index * 4 + 3]);
    if (air === 1) {
      local[leg.foot].copy(hanging);
    } else {
      local[leg.foot].copy(worldRotation[leg.lower]).invert().multiply(footWorld);
      if (air > 0) local[leg.foot].slerp(hanging, air);
    }
    worldRotation[leg.foot].multiplyQuaternions(worldRotation[leg.lower], local[leg.foot]);
  }

  /** Directions of chord and thickness of the wings in the rest pose. */
  private get wingAxes(): { chord: Vector3; up: Vector3 } {
    const { pitch } = this.skeleton;
    return { chord: new Vector3(0, Math.sin(pitch), Math.cos(pitch)), up: new Vector3(0, Math.cos(pitch), -Math.sin(pitch)) };
  }

  /** Turn that lays one bone of a wing against the body; null for wings that do not fold. */
  private tuckOf(part: number, side: number, less = this.wingRoom()): Quaternion | null {
    const fold = catalog[this.skeleton.selection.wings].parts.wings.fold;
    if (!fold) return null;
    const { chord, up } = this.wingAxes;
    const q = new Quaternion();
    const turn = new Quaternion();
    [fold.arm, fold.hand, fold.tip][part].forEach(([axis, degrees], i) => {
      const angle = (part === 0 && i === 0 ? degrees - Math.sign(degrees) * less : degrees) * RAD;
      q.premultiply(axis === 'x' ? turn.setFromAxisAngle(X, angle) : turn.setFromAxisAngle(axis === 'y' ? up : chord, side * angle));
    });
    return q;
  }

  /** Degrees by which a folded wing hangs down less, because the body is in its way. */
  private wingRoom(): number {
    if (this.room !== undefined) return this.room;
    const { skeleton } = this;
    const fold = catalog[skeleton.selection.wings].parts.wings.fold;
    const arm = skeleton.bones.findIndex((b) => b.name === 'wings.armL');
    if (!fold || arm < 0) return (this.room = 0);
    const origin = new Vector3(...skeleton.bones[arm].rest);
    const samples: Vector3[] = [];
    for (const placed of skeleton.details) {
      const { detail, slot } = placed;
      if (slot !== 'wings' || detail.bone !== 'armL') continue;
      const points = detail.kind === 'sheet' ? detail.rows.flat() : detail.kind === 'limb' || detail.kind === 'tube' ? detail.points : [];
      for (const p of points) samples.push(new Vector3(...placeOnPart(placed, p)).sub(origin));
    }
    const far = Math.max(0, ...samples.map((p) => p.length()));
    const outer = samples.filter((p) => p.length() > 0.35 * far);
    const body = skeleton.shapes.filter((s) => s.slot === null || (s.part.startsWith('leg') && s.bone !== skeleton.legs[s.part as LegSlot]?.foot && s.bone !== skeleton.legs[s.part as LegSlot]?.lower));
    const at = new Vector3();
    for (let less = 0; less < fold.fit; less += 3) {
      const q = this.tuckOf(0, 1, less)!;
      if (outer.every((p) => { at.copy(p).applyQuaternion(q).add(origin); return body.every((shape) => shapeDistance(shape, at.x, at.y, at.z) > -0.05); })) return (this.room = less);
    }
    return (this.room = fold.fit);
  }

  private room: number | undefined;

  private motionOf(slot: SlotId): MotionDef {
    return catalog[this.skeleton.selection[slot]].parts[slot].motion;
  }

  private driverFor(name: string): Driver | undefined {
    const wave = (state: MotionState, frequency: number, lag = 0) => Math.sin(state.time * frequency * Math.PI * 2 - lag);
    const more = new Quaternion();
    const also = (q: Quaternion, axis: Vector3, angle: number) => (angle === 0 ? q : q.multiply(more.setFromAxisAngle(axis, angle)));
    switch (name) {
      case 'pelvis':
        return (_s, f, q) => also(q.setFromAxisAngle(X, -f.curl), Y, f.wriggle);
      case 'spine':
        return (_s, f, q) => also(q.setFromAxisAngle(X, 0.3 * f.curl), Y, -0.2 * f.wriggle);
      case 'chest':
        return (_s, f, q) => also(q.setFromAxisAngle(X, 0.7 * f.curl), Y, -0.35 * f.wriggle);
      case 'neck':
      case 'nape':
        // The neck evens out most of what the back does.
        return (s, f, q) => q.setFromAxisAngle(X, 0.4 * RAD * this.ease * wave(s, 0.24) + 0.36 * f.neck - 0.3 * f.curl * (1 - f.touch));
      case 'head':
        return (s, f, q) => also(q.setFromAxisAngle(Y, 2.5 * (1 - 0.6 * Math.min(1, f.effort)) * this.ease * wave(s, 0.09) * RAD + 0.3 * f.wriggle), X, 0.28 * f.neck);
    }
    const [slotName, bone] = name.split('.');
    if (!bone) return undefined;
    const slot = slotName as SlotId;
    const { frequency, amplitude, ears } = this.motionOf(slot);
    const swing = amplitude * RAD;

    if (slot.startsWith('leg')) {
      if (this.skeleton.legSlots.includes(slot as LegSlot)) return undefined;
      const side = slot.endsWith('Left') ? 1 : -1;
      if (!this.skeleton.bones.some((b) => b.name === `${slot}.foot`)) {
        // Fins row.
        return (s, f, q) => q.setFromAxisAngle(Z, side * swing * f.fins * Math.sin(s.beat * frequency * Math.PI * 2));
      }
      const at = side > 0 ? 0 : 4;
      const hinge = new Vector3(Math.cos(ARM_SPREAD), side * Math.sin(ARM_SPREAD), 0);
      if (bone === 'upper') {
        // Flapping turns around the direction in which the animal flies.
        const { prone } = this.figure.plan;
        const ahead = new Vector3(0, Math.sin(prone), Math.cos(prone));
        return (_s, { arms }, q) => {
          q.setFromAxisAngle(ahead, side * arms[at + 3]);
          also(also(q, X, arms[at]), Z, side * (arms[at + 1] - ARM_SPREAD));
        };
      }
      if (bone === 'lower') return (_s, { arms }, q) => q.setFromAxisAngle(hinge, -arms[at + 2]);
      // Paws and hooves droop, hands are built in line with the arm.
      const hand = this.skeleton.frames[footOf(slot as LegSlot)]?.wrist !== undefined;
      return (_s, _f, q) => q.setFromAxisAngle(hinge, (hand ? -8 : 62) * RAD);
    }
    if (slot === 'wings') {
      const side = bone.endsWith('L') ? 1 : -1;
      const part = bone.startsWith('arm') ? 0 : bone.startsWith('hand') ? 1 : 2;
      const share = swing * [1, 1.2, 0.8][part];
      // The wing lies in the plane of the back, which leans with an upright torso.
      const { chord, up } = this.wingAxes;
      const tucked = this.tuckOf(part, side);
      // A wing that has been pulled out of its place opens, or its tip could hardly be moved.
      const posed = ['arm', 'hand'].map((b) => this.skeleton.bones.findIndex((other) => other.name === `wings.${b}${side > 0 ? 'L' : 'R'}`));
      const pulled = () => posed.reduce((sum, b) => sum + (this.rig.turns[b] ? 2 * Math.acos(Math.min(1, Math.abs(this.rig.turns[b]!.w))) : 0), 0);
      return (s, f, q) => {
        const tuck = smooth(Math.min(1, Math.max(0, 1 - f.spread))) * (1 - Math.min(1, pulled() / (40 * RAD)));
        q.identity();
        if (tucked && tuck > 0) q.slerp(tucked, tuck);
        if (part === 0) also(q, up, side * f.wingFold * (1 - tuck));
        // Wings that lie against the body only twitch.
        also(q, chord, side * share * f.wings * (tucked ? 1 - 0.8 * tuck : 1) * this.ease * this.heft.waves.wings! * Math.sin(s.beat * frequency * Math.PI * 2 - part * 0.7));
      };
    }
    if (slot === 'tail' || (slot === 'nose' && bone.startsWith('seg'))) {
      const { shapes, bones } = this.skeleton;
      const index = bones.findIndex((b) => b.name === name);
      const shape = shapes.find((s) => s.bone === index);
      // A piece that is too thin for the skin is a detail and has no shape: it runs on to the next joint.
      const next = bones.findIndex((b) => b.parent === index && b.name.startsWith(`${slot}.seg`));
      const [from, to] = shape?.kind === 'capsule' ? [shape.from, shape.to] : shape ? [] : next >= 0 ? [bones[index].rest, bones[next].rest] : [bones[bones[index].parent].rest, bones[index].rest];
      if (!from || !to) return undefined;
      const along = new Vector3(...to).sub(new Vector3(...from)).normalize();
      const sidewaysAxis = along.cross(X).normalize();
      const segment = Number(bone.slice(3));
      const count = bones.filter((b) => b.name.startsWith(`${slot}.seg`)).length;
      const share = (1.6 * (segment + 1)) / count / 2;
      const nose = slot === 'nose';
      const reach = (segment + 1) / count;
      return (s, f, q) => {
        const wide = swing * share * this.ease * this.heft.waves[slot]!;
        q.setFromAxisAngle(sidewaysAxis, wide * wave(s, frequency, segment * 0.55));
        const whip = this.heft.whip[slot]!;
        // Something light cracks like a whip, most of all at its tip.
        if (whip > 0) also(q, sidewaysAxis, 0.5 * whip * this.ease * reach * reach * wave(s, 2.6 * Math.max(0.5, frequency), segment * 1.1) * (0.4 + 0.6 * Math.min(1.2, f.effort)));
        // A trunk also curls back and forth, a bit stronger while walking.
        if (nose) {
          also(q, X, wide * (0.45 + 0.3 * Math.min(1, f.effort)) * wave(s, frequency * 0.7, segment * 0.7 + 1) + f.trunk / count);
          return;
        }
        const run = Math.sin(s.phase * Math.PI * 2 - 0.9 - segment * 0.7);
        also(also(q, X, f.tail / count + f.fluke * share * run), Y, f.tailWave * share * run);
      };
    }
    if (slot === 'horns') {
      // Feelers sway, horns do not move.
      return amplitude === 0 ? undefined : (s, f, q) => q.setFromAxisAngle(X, swing * this.ease * (wave(s, frequency) + 0.6 * wave(s, frequency * 2.7, 1)) - 0.12 * f.earsBack);
    }
    if (slot === 'nose') {
      // Sniffing comes in short bursts.
      return (s, _f, q) => q.setFromAxisAngle(X, swing * wave(s, frequency) * Math.max(0, wave(s, 0.15)));
    }
    // Mouths without a jaw feel around with their limbs.
    if (slot === 'mouth' && !this.skeleton.jaw) return (s, _f, q) => q.setFromAxisAngle(X, swing * this.ease * wave(s, frequency) * Math.max(0, wave(s, 0.21)));
    if (bone === 'jaw') {
      const motion = this.motionOf('mouth');
      const rest = this.skeleton.jaw?.angle ?? 0;
      return (s, f, q) => q.setFromAxisAngle(X, (mouthOpening(s.time, motion).angle + this.tongueMove.open) * RAD + f.gape - rest);
    }
    if (slot === 'tongue') {
      // Rests on the jaw. Outside it hangs down over the front teeth or turns up.
      const part = Number(bone.slice(1));
      const [hang, curl] = [[-6, 3, 30][part] * RAD, [0, 0.4, 0.6][part] * RAD];
      return (_s, _f, q) => q.setFromAxisAngle(X, hang * this.tongueMove.hang - curl * this.tongueMove.curl);
    }
    if (ears && ears !== 'still') {
      const side = slot === 'earLeft' ? 1 : -1;
      const lag = bone === 'tip' ? 0.8 : 0;
      const share = bone === 'tip' ? 0.5 : 1;
      if (ears === 'fan') {
        return (s, f, q) => {
          const angle = s.still ? (bone === 'base' ? s.still.ears * RAD : 0) : -swing * share * this.ease * this.heft.waves[slot]! * (0.5 + 0.5 * wave(s, frequency, lag)) + 0.45 * share * f.earsBack;
          also(q.setFromAxisAngle(Y, side * angle), Z, side * share * 0.8 * f.earFlap);
        };
      }
      // Ears twitch in bursts at different times and swing along while walking.
      return (s, f, q) => {
        const burst = Math.max(0, wave(s, 0.17, side)) ** 2;
        const bounce = 0.5 * Math.min(1.4, f.effort) * Math.sin(s.phase * Math.PI * 4 - lag);
        also(q.setFromAxisAngle(Z, side * swing * share * this.ease * this.heft.waves[slot]! * (burst * wave(s, frequency * 2, lag) + bounce)), X, -0.6 * share * f.earsBack);
      };
    }
    if (bone.endsWith('Lid')) {
      const eye = this.skeleton.details.find(({ detail }) => detail.kind === 'eye' && `${slot}.${detail.lidBone}` === name);
      const yaw = eye?.detail.kind === 'eye' ? eye.detail.yaw * eye.frame.side * RAD : 0;
      const axis = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      return (s, _f, q) => {
        const shut = blinkAt(s.time, frequency);
        q.setFromAxisAngle(axis, -LID_OPEN * (1 - (this.squint > 0 ? Math.max(shut, this.squint) : shut)));
      };
    }
    return undefined;
  }
}
