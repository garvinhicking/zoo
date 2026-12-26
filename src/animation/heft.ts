import { Quaternion, Vector3 } from 'three';
import { MAX_WEIGHT, footOf, type SlotId, type Weights } from '../catalog';
import { LEG_SLOTS, type PlacedShape, type Skeleton } from '../skeleton/build';
import { boneEnd } from '../skeleton/ends';
import type { Figure } from './figure';
import { limbKind } from './posture';
import { loadAt } from './softBody';

const { min, max, abs, asin, sqrt } = Math;
const STEP = 1 / 120;
/** A jerk moves a hanging part by at most this much per step; a leap must not tear it off. */
const JERK = 0.12;
/** Farthest distance of a swinging part from where it hangs at rest, compared to gravity. */
const FARTHEST = 1.5;
/** Largest lean to the side and to the front, in radians. */
const LEAN = { side: 0.2, front: 0.12 };
/** Whatever hangs down stays this far above the ground, in metres. */
const ABOVE_GROUND = 0.06;

/** A part that hangs on the body and gives way to its weight. */
interface Chain {
  slot: SlotId;
  /** -1 (light as a feather) to 1 (heavy as lead). */
  heft: number;
  first: number;
  pull: Vector3;
  speed: Vector3;
  last: Vector3;
}
interface Link {
  chain: Chain;
  first: boolean;
  /** Rest direction and length of the bone, and the thickness of its end. */
  direction: Vector3;
  length: number;
  thick: number;
  /** Radians by which it bends when everything pulls across it. */
  give: number;
}

/** How far all bones of a part bend together, in radians, and how thick its end is. */
const GIVE = { neck: 1.3, tail: 1.5, nose: 1.1, ear: 0.95, wing: 0.95, arm: 0.5, fin: 0.8 };

/** Weight and size of a part compared to others. Thin ones such as wings consist of no shapes. */
function volumeOf(shapes: readonly PlacedShape[]): number {
  return shapes.reduce((sum, s) => {
    if (s.kind !== 'capsule') return sum + (4 / 3) * Math.PI * s.radii[0] * s.radii[1] * s.radii[2];
    const length = Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1], s.to[2] - s.from[2]);
    const radius = (s.radii[0] + s.radii[1]) / 2;
    return sum + Math.PI * radius * radius * (length + radius);
  }, 0.02);
}

/**
 * Weights that people have given to parts of the body. Heavy parts hang, sway
 * slowly and drag the body along, light ones stand up and whip around.
 * Without weights nothing in here has any effect.
 */
export class Heft {
  active = false;
  /** Pace of all gaits: heavy legs are slow. */
  tempo = 1;
  /** Factor for the natural movement of tail, trunk, ears and wings. */
  readonly waves: Partial<Record<SlotId, number>> = {};
  /** Additional quick wave of a light tail or trunk. */
  readonly whip: Partial<Record<SlotId, number>> = {};
  /** For each leg in the order of LEG_SLOTS: how high its foot swings compared to natural. */
  readonly lifts = new Float32Array([1, 1, 1, 1]);

  /** Everything hangs at rest instead of swinging, for example while somebody moves the joints. */
  calm = false;
  /** Looks at the resting body without disturbing what swings right now. */
  measuring = false;
  private readonly links: (Link | null)[];
  private chains: Chain[] = [];
  private readonly legs = new Float32Array(4);
  private readonly lean = { side: 0, front: 0, sink: 0 };
  private time = NaN;
  private left = 0;
  private steps = 0;
  private still = true;
  private readonly bearing: LegBearing;

  private readonly direction = new Vector3();
  private readonly axis = new Vector3();
  private readonly goal = new Vector3();
  private readonly kick = new Vector3();
  private readonly turn = new Quaternion();

  constructor(private readonly skeleton: Skeleton) {
    this.links = skeleton.bones.map(() => null);
    const carrying = skeleton.legSlots.length;
    this.bearing = { stands: carrying > 0 && !skeleton.swims, legs: Math.min(1, skeleton.stride) };
    this.set(undefined);
  }

  set(weights: Weights | undefined): void {
    const { skeleton, links, waves, whip, lifts, legs, lean } = this;
    this.active = weights !== undefined && Object.values(weights).some((v) => v);
    links.fill(null);
    lifts.fill(1);
    legs.fill(0);
    const before = this.chains;
    this.chains = [];
    lean.side = lean.front = lean.sink = 0;
    this.tempo = 1;
    for (const slot of ['tail', 'nose', 'earLeft', 'earRight', 'wings'] as const) {
      waves[slot] = 1;
      whip[slot] = 0;
    }
    if (!this.active || !weights) return;
    const of = (slot: SlotId) => (weights[slot] ?? 0) / MAX_WEIGHT;

    // --- what hangs on the body ---
    const { bones, shapes } = skeleton;
    const hang = (slot: SlotId, heft: number, give: number, match: (name: string) => boolean) => {
      const found = bones.flatMap((b, i) => (match(b.name) ? [i] : []));
      if (heft === 0 || found.length === 0) return;
      const heavy = Math.max(-1, Math.min(1, heft));
      const known = before.find((c) => c.first === found[0]);
      const chain: Chain = known ? { ...known, heft: heavy } : { slot, heft: heavy, first: found[0], pull: new Vector3(), speed: new Vector3(), last: new Vector3() };
      if (!known) restingPull(chain, chain.pull);
      this.chains.push(chain);
      for (const bone of found) {
        const direction = new Vector3(...boneEnd(skeleton, bone)).sub(this.goal.set(...bones[bone].rest));
        const length = direction.length();
        if (length < 1e-4) continue;
        const own = shapes.filter((s) => s.bone === bone);
        const thick = slot === 'head' ? (bones[bone].name === 'head' ? 0.3 : 0.12) : own.length > 0 ? Math.min(0.3, ...own.map((s) => Math.max(...s.radii))) : 0.05;
        links[bone] = { chain, first: bone === found[0], direction: direction.divideScalar(length), length, thick, give: give / found.length };
      }
    };
    const heads = of('head') + 0.35 * of('nose') + 0.15 * (of('earLeft') + of('earRight'));
    hang('head', heads, GIVE.neck, (name) => name === 'neck' || name === 'nape' || name === 'head');
    hang('tail', of('tail'), GIVE.tail, (name) => name.startsWith('tail.'));
    hang('nose', of('nose'), GIVE.nose, (name) => name.startsWith('nose.seg'));
    hang('earLeft', of('earLeft'), GIVE.ear, (name) => name.startsWith('earLeft.'));
    hang('earRight', of('earRight'), GIVE.ear, (name) => name.startsWith('earRight.'));
    for (const side of ['L', 'R']) hang('wings', of('wings'), GIVE.wing, (name) => name.startsWith('wings.') && name.endsWith(side));
    for (const slot of LEG_SLOTS) {
      const kind = limbKind(skeleton, slot);
      if (kind === 'arm' || kind === 'fin') hang(slot, of(slot) + 0.6 * of(footOf(slot)), GIVE[kind], (name) => name === `${slot}.upper` || name === `${slot}.lower`);
    }
    for (const slot of ['tail', 'nose', 'earLeft', 'earRight', 'wings'] as const) {
      const heft = of(slot);
      // Heavy things are hard to move, light ones fly around.
      waves[slot] = heft > 0 ? 1 - 0.5 * heft : 1 - 0.9 * heft;
      whip[slot] = max(0, -heft);
    }

    // --- legs ---
    let mean = 0;
    for (const [i, slot] of LEG_SLOTS.entries()) {
      if (!skeleton.legSlots.includes(slot)) continue;
      const heft = (legs[i] = Math.max(-1, Math.min(1, of(slot) + 0.7 * of(footOf(slot)))));
      lifts[i] = heft > 0 ? 1 - 0.55 * heft : 1 - 0.75 * heft;
      mean += heft / skeleton.legSlots.length;
    }

    // --- balance of the whole body ---
    let [mass, x, z, extra, middle] = [0, 0, 0, 0, 0];
    const parts = new Map<SlotId, PlacedShape[]>();
    for (const shape of shapes) {
      const slot = shape.part === 'mouth' || shape.part === 'horns' || shape.part === 'eyes' ? 'head' : shape.part;
      parts.set(slot, [...(parts.get(slot) ?? []), shape]);
    }
    if (skeleton.frames.wings) parts.set('wings', []);
    for (const [slot, own] of parts) {
      const volume = slot === 'wings' ? 0.06 : volumeOf(own);
      const more = volume * (2 ** ((weights[slot] ?? 0) / 2) - 1);
      const at = own.map((s) => (s.kind === 'capsule' ? [(s.from[0] + s.to[0]) / 2, (s.from[2] + s.to[2]) / 2] : [s.center[0], s.center[2]]));
      const [px, pz] = [0, 1].map((k) => at.reduce((sum, p) => sum + p[k], 0) / max(1, at.length));
      mass += volume;
      middle += volume * pz;
      extra += more;
      x += more * px;
      z += more * pz;
    }
    const total = mass + extra;
    const forward = (middle + z) / total - middle / mass;
    lean.side = LEAN.side * Math.tanh((5 * x) / total / LEAN.side);
    lean.front = this.bearing.stands ? LEAN.front * Math.tanh((0.32 * forward) / LEAN.front) : 0;
    lean.sink = this.bearing.stands ? 0.13 * this.bearing.legs * Math.tanh(max(0, extra / mass) * 0.8) : 0;
    this.tempo = 2 ** (-0.6 * mean - 0.12 * Math.tanh(extra / mass));
  }

  /** Lets the weight act on what a motion wants from the body. Call it once per frame. */
  influence(figure: Figure, time: number): void {
    if (!this.measuring) this.advance(time);
    if (this.active) this.lead(figure);
  }

  private advance(time: number): void {
    const dt = time - this.time;
    this.time = time;
    this.still = this.calm || !(dt >= 0 && dt < 0.5);
    this.left = this.still ? 0 : this.left + dt;
    this.steps = Math.floor((this.left + 1e-6) / STEP);
    this.left -= this.steps * STEP;
  }

  private lead(figure: Figure): void {
    const { lean, legs } = this;
    const upright = 1 - 0.75 * min(1, figure.touch);
    // Positive turns around Z lift the left side.
    figure.roll -= lean.side * upright;
    figure.pitch += lean.front * (1 - figure.air);
    figure.lift -= lean.sink * (1 - figure.air);
    const { gait, steps } = figure;
    const walks = gait.share * (1 - figure.air);
    if (walks <= 0) return;
    for (let i = 0; i < 4; i++) {
      const heft = legs[i];
      if (heft === 0) continue;
      const load = loadAt(steps[i], gait.duty);
      if (heft > 0) {
        // Every step of a heavy leg makes the body sink over it.
        figure.bounce -= walks * 0.06 * heft * load * this.bearing.legs;
        figure.roll -= walks * 0.05 * heft * load * (i % 2 ? -1 : 1);
      } else {
        figure.bounce -= walks * 0.018 * heft * (1 - load);
      }
    }
  }

  /** Bends one bone towards what pulls on it. Its parent is final, its world position and turn are known. */
  bend(bone: number, parent: Quaternion, world: Quaternion, local: Quaternion, at: Vector3, floor: number): void {
    const link = this.links[bone];
    if (!link) return;
    const { chain, give, length, thick } = link;
    if (link.first && !this.measuring) this.swing(chain, at);
    const { direction, axis } = this;
    const pull = this.measuring ? restingPull(chain, this.goal) : chain.pull;
    direction.copy(link.direction).applyQuaternion(world);
    axis.crossVectors(direction, pull);
    const across = axis.length();
    if (across < 1e-5) return;
    let angle = give * Math.tanh(across);
    if (pull.y < 0 && floor > -Infinity) {
      // Nothing hangs into the ground.
      const lowest = asin(max(-1, min(1, (floor + ABOVE_GROUND + thick - at.y) / length)));
      const now = asin(max(-1, min(1, direction.y)));
      angle = min(angle, max(0, now - lowest));
    }
    if (angle === 0) return;
    world.premultiply(this.turn.setFromAxisAngle(axis.divideScalar(across), angle));
    local.copy(parent).invert().multiply(world);
  }

  private swing(chain: Chain, at: Vector3): void {
    const { goal, kick, still, steps } = this;
    const { pull, speed, last, heft } = chain;
    restingPull(chain, goal);
    if (still) {
      pull.copy(goal);
      speed.set(0, 0, 0);
      last.copy(at);
      return;
    }
    if (steps === 0) return;
    // Heavy parts swing slowly and long, light ones tremble.
    const omega = (heft > 0 ? 1.25 - 0.6 * heft : 2 - 1.4 * heft) * Math.PI * 2;
    const damping = heft > 0 ? 0.2 : 0.16;
    const jerk = (heft > 0 ? 2.7 : 1.8) * sqrt(abs(heft));
    kick.copy(at).sub(last).multiplyScalar(-jerk / steps);
    const strength = kick.length();
    if (strength > JERK) kick.multiplyScalar(JERK / strength);
    last.copy(at);
    for (let i = 0; i < steps; i++) {
      pull.add(kick);
      speed.addScaledVector(pull, -omega * omega * STEP).addScaledVector(goal, omega * omega * STEP).multiplyScalar(1 - 2 * damping * omega * STEP);
      pull.addScaledVector(speed, STEP);
    }
    const far = pull.distanceTo(goal);
    if (far > FARTHEST) pull.sub(goal).multiplyScalar(FARTHEST / far).add(goal);
  }
}

interface LegBearing {
  stands: boolean;
  legs: number;
}

/** Heavy parts hang towards the ground, light ones rise a little. */
function restingPull({ heft }: Chain, out: Vector3): Vector3 {
  return out.set(0, heft > 0 ? -1.15 * heft : -0.4 * heft, 0);
}
