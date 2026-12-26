import { Quaternion, Vector3 } from 'three';
import { catalog, type MotionDef, type SlotId } from '../catalog';
import { type LegSlot, type Skeleton } from '../skeleton/build';
import { LEVEL, restOn, soleOf, type Rest, type Sole, type Terrain } from '../scenery/terrain';
import { footStep, footholds } from './gait';
import { smooth, type MotionState } from './motion';

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const RAD = Math.PI / 180;
/** The body sinks a little while walking. */
const CROUCH_WALK = 0.03;
const BLINK_SECONDS = 0.2;
/** Mouths that open wider than this many degrees pant with their tongue. */
const PANTING = 10;
/** Closed lips press together by this many degrees, which hides the teeth behind them. */
const LIP_PRESSURE = 3.5;
const LID_OPEN = 122 * RAD;

type Driver = (state: MotionState, walk: number, out: Quaternion) => void;

interface LegRig {
  slot: LegSlot;
  upper: number;
  lower: number;
  foot: number;
  contact: Vector3;
  /** Ankle relative to the contact point. */
  ankle: Vector3;
  upperDir: Vector3;
  lowerDir: Vector3;
  upperLength: number;
  lowerLength: number;
  /** Distance from hip to ankle while standing. */
  restLength: number;
  /** Side to which the knee bends: 1 forwards, -1 backwards. */
  bend: number;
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
const UNDER: Rest = { y: 0, across: 0, along: 0 };
const LANDING: Rest = { y: 0, across: 0, along: 0 };

/** Share of a blink that has closed the eye: 0 open, 1 closed. */
export function blinkAt(time: number, frequency: number): number {
  const sinceBlink = (time + 0.4 / frequency) % (1 / frequency);
  return sinceBlink < BLINK_SECONDS ? Math.sin((Math.PI * sinceBlink) / BLINK_SECONDS) : 0;
}

/**
 * Opening of the mouth in degrees and how strongly the animal pants, 0 to 1.
 * Animals with an open mouth close it for a moment every now and then.
 */
export function mouthOpening(time: number, { frequency, amplitude, open = 0 }: MotionDef): { angle: number; pant: number } {
  const awake = smooth(Math.min(1, Math.max(0, 1.6 + 2.2 * Math.sin(time * 0.62 + 0.9))));
  const beat = Math.sin(time * frequency * Math.PI * 2);
  const pant = open >= PANTING ? awake * (0.88 + 0.12 * beat) : 0;
  return { angle: awake * Math.max(0, open + amplitude * beat) - LIP_PRESSURE * (1 - awake), pant };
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

  private readonly tongue: number;
  private readonly tongueOffset = new Vector3();

  private readonly footWorld = new Quaternion();
  private readonly upperWorld = new Quaternion();
  private readonly lowerWorld = new Quaternion();
  private readonly target = new Vector3();
  private readonly sideways = new Vector3();
  private readonly knee = new Vector3();
  private readonly shin = new Vector3();

  private readonly offsets: Vector3[];
  private readonly drivers: (Driver | undefined)[];
  private readonly legAt = new Map<number, LegRig>();
  private readonly legBones = new Set<number>();

  constructor(
    private readonly skeleton: Skeleton,
    /** May be exchanged at any time. */
    public terrain: Terrain = LEVEL,
  ) {
    const { bones, legs } = skeleton;
    const rest = bones.map((b) => new Vector3(...b.rest));
    this.local = bones.map(() => new Quaternion());
    this.slide = new Float32Array(bones.length);
    this.push = new Float32Array(bones.length);
    this.tongue = bones.findIndex((b) => b.name === 'mouth.tongue0');
    this.worldRotation = bones.map(() => new Quaternion());
    this.worldPosition = rest.map((p) => p.clone());
    this.offsets = bones.map((b, i) => (b.parent < 0 ? rest[i].clone() : rest[i].clone().sub(rest[b.parent])));
    this.drivers = bones.map((b) => this.driverFor(b.name));

    for (const slot of skeleton.legSlots) {
      const { upper, lower, foot, contact } = legs[slot];
      const upperDir = rest[lower].clone().sub(rest[upper]);
      const lowerDir = rest[foot].clone().sub(rest[lower]);
      const line = rest[foot].clone().sub(rest[upper]);
      const onLine = rest[upper].z + (line.z * (rest[lower].y - rest[upper].y)) / line.y;
      this.legAt.set(upper, {
        slot, upper, lower, foot,
        contact: new Vector3(...contact),
        ankle: rest[foot].clone().sub(new Vector3(...contact)),
        restLength: line.length(),
        upperLength: upperDir.length(),
        lowerLength: lowerDir.length(),
        upperDir: upperDir.normalize(),
        lowerDir: lowerDir.normalize(),
        bend: Math.sign(rest[lower].z - onLine) || 1,
        amplitude: this.motionOf(slot).amplitude * RAD,
        sole: soleOf(skeleton.shapes, foot, contact, rest[foot].y),
        step: { z: 0, lift: 0 },
        rest: { y: 0, across: 0, along: 0 },
      });
      for (const bone of [upper, lower, foot]) this.legBones.add(bone);
    }
  }

  update(state: MotionState): void {
    const walk = smooth(state.walk);
    const breath = 0.5 + 0.5 * Math.sin(state.time * 1.5);
    const bob = Math.cos(state.phase * Math.PI * 4);
    this.standOn(state, walk);
    this.rootOffset = this.stand.height - CROUCH_WALK * walk - 0.012 * breath - 0.012 * walk * bob;

    const { bones } = this.skeleton;
    for (let i = 0; i < bones.length; i++) {
      const parent = bones[i].parent;
      if (!this.legBones.has(i)) {
        this.local[i].identity();
        this.drivers[i]?.(state, walk, this.local[i]);
      }
      if (parent < 0) {
        this.worldPosition[i].copy(this.offsets[i]);
        this.worldPosition[i].y += this.rootOffset;
        if (i === 0) this.local[i].setFromAxisAngle(X, -this.stand.lean);
        this.worldRotation[i].copy(this.local[i]);
        continue;
      }
      let offset = this.offsets[i];
      if (i === this.tongue) {
        // The rest pose shows the jaw opened, so "forward" follows its slope.
        const reach = 0.12 * mouthOpening(state.time, this.motionOf('mouth')).pant;
        const slope = this.skeleton.jaw?.angle ?? 0;
        this.push[i] = reach * Math.cos(slope);
        this.slide[i] = -reach * Math.sin(slope);
        offset = this.tongueOffset.copy(offset);
        offset.z += this.push[i];
        offset.y += this.slide[i];
      }
      this.worldPosition[i].copy(offset).applyQuaternion(this.worldRotation[parent]).add(this.worldPosition[parent]);
      const leg = this.legAt.get(i);
      if (leg) this.solveLeg(leg, parent);
      this.worldRotation[i].multiplyQuaternions(this.worldRotation[parent], this.local[i]);
    }
  }

  /** Current world position of the point where a sole touches the ground. */
  contactPoint(slot: LegSlot): Vector3 {
    const { foot, contact } = this.skeleton.legs[slot];
    return new Vector3(...contact)
      .sub(new Vector3(...this.skeleton.bones[foot].rest))
      .applyQuaternion(this.worldRotation[foot])
      .add(this.worldPosition[foot]);
  }

  /** Moves a point of the rest pose along with height and lean of the standing animal. */
  settle(point: Vector3): Vector3 {
    const { height, lean } = this.stand;
    if (lean !== 0) point.sub(this.offsets[0]).applyAxisAngle(X, -lean).add(this.offsets[0]);
    point.y += height;
    return point;
  }

  /** Reverses `settle`. */
  unsettle(point: Vector3): Vector3 {
    const { height, lean } = this.stand;
    point.y -= height;
    if (lean !== 0) point.sub(this.offsets[0]).applyAxisAngle(X, lean).add(this.offsets[0]);
    return point;
  }

  /** Finds the ground below every foot and lays the body on top of that. */
  private standOn(state: MotionState, walk: number): void {
    const { terrain, stand, skeleton } = this;
    const { stride } = skeleton;
    for (const leg of this.legAt.values()) {
      const step = state.still ? { z: state.still.feet[leg.slot], lift: 0 } : footStep(leg.slot, state.phase);
      leg.step.z = step.z * walk * stride;
      leg.step.lift = step.lift * walk;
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
      const holds = state.still ? null : footholds(leg.slot, state.phase);
      const ground = state.ground + contact.z;
      if (holds) {
        // In the air a foot changes smoothly from the ground it left to the ground it will meet.
        const share = smooth(holds.share);
        restOn(terrain, contact.x, ground + holds.from * walk * stride, sole, rest);
        restOn(terrain, contact.x, ground + holds.to * walk * stride, sole, LANDING);
        rest.y += (LANDING.y - rest.y) * share;
        rest.across += (LANDING.across - rest.across) * share;
        rest.along += (LANDING.along - rest.along) * share;
      } else {
        restOn(terrain, contact.x, ground + leg.step.z, sole, rest);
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
      stand.height = hinds > 0 ? hindY / hinds : 0;
      stand.lean = 0;
      return;
    }
    const lying = (z: number) => restOn(terrain, 0, state.ground + z, LYING, UNDER).y - base;
    const hip = skeleton.bones[1].rest[2];
    [frontZ, frontY] = fronts > 0 ? [frontZ / fronts, frontY / fronts] : [skeleton.chest[1], lying(skeleton.chest[1])];
    [hindZ, hindY] = hinds > 0 ? [hindZ / hinds, hindY / hinds] : [hip, lying(hip)];
    const slope = (frontY - hindY) / Math.max(0.5, frontZ - hindZ);
    stand.lean = Math.atan(slope);
    stand.height = hindY + slope * (this.offsets[0].z - hindZ);
  }

  /**
   * Two-bone inverse kinematics: places the sole on its target, whatever the
   * body does. The socket slides along with the step, like a shoulder blade;
   * otherwise a straight elephant leg would have to squat to reach its steps.
   */
  private solveLeg(leg: LegRig, parent: number): void {
    const { footWorld, upperWorld, lowerWorld, target, sideways, knee, shin } = this;
    const hip = this.worldPosition[leg.upper];
    const { step, rest } = leg;

    // The sole leans with the ground.
    if (rest.across === 0 && rest.along === 0) footWorld.identity();
    else footWorld.setFromUnitVectors(Y, sideways.set(-rest.across, 1, -rest.along).normalize());
    target.copy(leg.ankle).applyQuaternion(footWorld).add(leg.contact);
    target.z += step.z;
    target.y += rest.y;
    // The socket slides along the torso, which may lean, until the leg has its natural length.
    const up = sideways.set(0, 1, 0).applyQuaternion(this.worldRotation[parent]);
    const offset = knee.copy(target).sub(hip);
    const along = offset.dot(up);
    const across = offset.lengthSq() - along * along;
    const slideFor = (length: number) => along + Math.sqrt(Math.max(0, length * length - across));
    const natural = Math.min(MAX_SLIDE, Math.max(-MAX_SLIDE, slideFor(leg.restLength)));
    this.slide[leg.upper] = Math.min(natural, slideFor((leg.upperLength + leg.lowerLength) * 0.995));
    hip.addScaledVector(up, this.slide[leg.upper]);

    footWorld.multiply(upperWorld.setFromAxisAngle(X, step.lift * leg.amplitude));
    target.copy(leg.ankle).applyQuaternion(footWorld).add(leg.contact);
    target.z += step.z;
    target.y += rest.y + step.lift * (0.03 + 0.33 * leg.amplitude) * Math.min(1, this.skeleton.stride);

    const direction = target.sub(hip);
    const a = leg.upperLength;
    const b = leg.lowerLength;
    const distance = Math.min(direction.length(), (a + b) * 0.99999);
    direction.normalize();
    const thigh = (a * a - b * b + distance * distance) / (2 * distance);
    const height = Math.sqrt(Math.max(0, a * a - thigh * thigh));
    sideways.set(0, 0, leg.bend);
    sideways.addScaledVector(direction, -sideways.dot(direction)).normalize();
    knee.copy(direction).multiplyScalar(thigh).addScaledVector(sideways, height);
    shin.copy(direction).multiplyScalar(distance).sub(knee);

    upperWorld.setFromUnitVectors(leg.upperDir, knee.normalize());
    lowerWorld.setFromUnitVectors(leg.lowerDir, shin.normalize());
    this.local[leg.upper].copy(this.worldRotation[parent]).invert().multiply(upperWorld);
    this.local[leg.lower].copy(upperWorld).invert().multiply(lowerWorld);
    this.local[leg.foot].copy(lowerWorld).invert().multiply(footWorld);
  }

  private motionOf(slot: SlotId): MotionDef {
    return catalog[this.skeleton.selection[slot]].parts[slot].motion;
  }

  private driverFor(name: string): Driver | undefined {
    const wave = (state: MotionState, frequency: number, lag = 0) => Math.sin(state.time * frequency * Math.PI * 2 - lag);
    switch (name) {
      case 'spine':
        return (s, walk, q) => q.setFromAxisAngle(Z, 1.1 * walk * RAD * Math.sin(s.phase * Math.PI * 2));
      case 'neck':
      case 'nape':
        return (s, walk, q) => q.setFromAxisAngle(X, (0.4 * wave(s, 0.24) + 0.8 * walk * Math.sin(s.phase * Math.PI * 4)) * RAD);
      case 'head':
        return (s, walk, q) => q.setFromAxisAngle(Y, 2.5 * (1 - 0.6 * walk) * wave(s, 0.09) * RAD);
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
        return (s, walk, q) => q.setFromAxisAngle(Z, side * swing * (0.5 + 0.5 * walk) * wave(s, frequency * (1 + 0.5 * walk)));
      }
      // Arms swing against the leg on their side.
      const beat = (s: MotionState) => Math.sin(s.phase * Math.PI * 2 + (side > 0 ? 0 : Math.PI));
      const out = new Quaternion();
      if (bone === 'upper') return (s, walk, q) => q.setFromAxisAngle(X, (24 * walk * beat(s) + 2 * wave(s, 0.2, side)) * RAD).multiply(out.setFromAxisAngle(Z, side * 9 * RAD));
      if (bone === 'lower') return (s, walk, q) => q.setFromAxisAngle(X, -(16 + 12 * walk * (1 - beat(s))) * RAD);
      return (_s, _walk, q) => q.setFromAxisAngle(X, 62 * RAD);
    }
    if (slot === 'wings') {
      const side = bone.endsWith('L') ? 1 : -1;
      const part = bone.startsWith('arm') ? 0 : bone.startsWith('hand') ? 1 : 2;
      return (s, walk, q) => q.setFromAxisAngle(Z, side * swing * [1, 1.2, 0.8][part] * (0.55 + 0.45 * walk) * wave(s, frequency * (1 + 0.6 * walk), part * 0.7));
    }
    if (slot === 'tail' || (slot === 'nose' && bone.startsWith('seg'))) {
      const { shapes, bones } = this.skeleton;
      const index = bones.findIndex((b) => b.name === name);
      const shape = shapes.find((s) => s.bone === index);
      if (shape?.kind !== 'capsule') return undefined;
      const along = new Vector3(...shape.to).sub(new Vector3(...shape.from)).normalize();
      const sidewaysAxis = along.cross(X).normalize();
      const segment = Number(bone.slice(3));
      const count = bones.filter((b) => b.name.startsWith(`${slot}.seg`)).length;
      const share = (1.6 * (segment + 1)) / count / 2;
      const nose = slot === 'nose';
      const nod = new Quaternion();
      return (s, walk, q) => {
        q.setFromAxisAngle(sidewaysAxis, swing * share * wave(s, frequency, segment * 0.55));
        // A trunk also curls back and forth, a bit stronger while walking.
        if (nose) q.multiply(nod.setFromAxisAngle(X, swing * share * (0.45 + 0.3 * walk) * wave(s, frequency * 0.7, segment * 0.7 + 1)));
      };
    }
    if (slot === 'nose') {
      // Sniffing comes in short bursts.
      return (s, _walk, q) => q.setFromAxisAngle(X, swing * wave(s, frequency) * Math.max(0, wave(s, 0.15)));
    }
    if (bone === 'jaw') {
      const motion = this.motionOf('mouth');
      const rest = this.skeleton.jaw?.angle ?? 0;
      return (s, _walk, q) => q.setFromAxisAngle(X, mouthOpening(s.time, motion).angle * RAD - rest);
    }
    if (bone.startsWith('tongue')) {
      // Rests on the jaw and hangs down over the front teeth.
      const motion = this.motionOf('mouth');
      const bend = [-6, 3, 30][Number(bone.slice(6))] * RAD;
      return (s, _walk, q) => q.setFromAxisAngle(X, bend * mouthOpening(s.time, motion).pant);
    }
    if (ears && ears !== 'still') {
      const side = slot === 'earLeft' ? 1 : -1;
      const lag = bone === 'tip' ? 0.8 : 0;
      const share = bone === 'tip' ? 0.5 : 1;
      if (ears === 'fan') {
        return (s, _walk, q) => {
          const angle = s.still ? (bone === 'base' ? s.still.ears * RAD : 0) : -swing * share * (0.5 + 0.5 * wave(s, frequency, lag));
          q.setFromAxisAngle(Y, side * angle);
        };
      }
      // Ears twitch in bursts at different times and swing along while walking.
      return (s, walk, q) => {
        const burst = Math.max(0, wave(s, 0.17, side)) ** 2;
        const bounce = 0.5 * walk * Math.sin(s.phase * Math.PI * 4 - lag);
        q.setFromAxisAngle(Z, side * swing * share * (burst * wave(s, frequency * 2, lag) + bounce));
      };
    }
    if (bone.endsWith('Lid')) {
      const eye = this.skeleton.details.find(({ detail }) => detail.kind === 'eye' && `${slot}.${detail.lidBone}` === name);
      const yaw = eye?.detail.kind === 'eye' ? eye.detail.yaw * eye.frame.side * RAD : 0;
      const axis = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      return (s, _walk, q) => q.setFromAxisAngle(axis, -LID_OPEN * (1 - blinkAt(s.time, frequency)));
    }
    return undefined;
  }
}
