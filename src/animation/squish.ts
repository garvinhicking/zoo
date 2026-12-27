import { Quaternion, Vector3 } from 'three';
import { footOf, type SlotId } from '../catalog';
import { type LegSlot, type PlacedShape, type Skeleton } from '../skeleton/build';
import { boneEnd } from '../skeleton/ends';
import type { BonePoint } from '../skeleton/handles';
import type { Poser } from './poser';

/** Length of one step of the simulation in seconds, and how many of them one picture may ask for. */
export const SQUISH_STEP = 1 / 120;
const MOST_STEPS = 14;
/** A point never gets further from its place than this, in metres, however far the finger goes. */
export const FARTHEST = 2.6;
/** Bones get no longer or shorter than this, and no thinner or thicker. */
const LONGEST = 4.5;
const SHORTEST = 0.35;
const THINNEST = 0.5;
const THICKEST = 1.6;
/** Below these everything counts as back in its place: metres, and metres per second. */
const AT_REST = 0.0012;
const QUIET = 0.012;
/** Seconds after which whatever still swings is brought home softly. */
const LONG_ENOUGH = 4.2;
/** Nothing gets further from its place or faster than this, in metres and metres per second, whatever a jump of the finger or a hitch does. */
const REACH = 1.5 * FARTHEST;
const FASTEST = 45;

export type SquishKind = 'torso' | 'neck' | 'head' | 'leg' | 'foot' | 'hand' | 'fin' | 'tail' | 'trunk' | 'ear' | 'wing';
type Kind = SquishKind;

/**
 * How a part is held and how it stretches. All forces are counted in what speeds up the mass of
 * the whole body by one metre per second each second, so ten of them are about its weight:
 * `hold` is the most that the muscles around a joint can add to keep it in its place, `give` the
 * way in metres after which they have reached half of that. `tendon` is the force that makes its
 * bone half as long again while it is still soft, `strain` the stretch at which it gets steep.
 * The hold of the feet is that of all feet together: two feet hold as well as four.
 */
const KINDS: Record<Kind, { hold: number; give: number; tendon: number; strain: number; rigid?: true }> = {
  torso: { hold: 1.2, give: 0.3, tendon: 30, strain: 0.3 },
  neck: { hold: 1.2, give: 0.28, tendon: 14, strain: 0.3 },
  head: { hold: 2, give: 0.28, tendon: 400, strain: 0.08, rigid: true },
  leg: { hold: 0.6, give: 0.25, tendon: 8, strain: 0.5 },
  foot: { hold: 120, give: 0.08, tendon: 60, strain: 0.08, rigid: true },
  hand: { hold: 0.6, give: 0.2, tendon: 60, strain: 0.08, rigid: true },
  fin: { hold: 0.8, give: 0.16, tendon: 5, strain: 0.3 },
  tail: { hold: 0.5, give: 0.2, tendon: 4, strain: 0.3 },
  trunk: { hold: 0.5, give: 0.2, tendon: 4, strain: 0.12 },
  ear: { hold: 0.5, give: 0.14, tendon: 3, strain: 0.3 },
  wing: { hold: 0.6, give: 0.2, tendon: 5, strain: 0.3 },
};
/** A body without feet holds its ground with its belly, or with the water around it. */
const HOLD_WITHOUT_FEET = 5;
/** Strength of what keeps a joint from folding and a branch in its place, compared to the tendon along the bone. */
const BEND = 0.3;
/** A bone that is pushed together gets steep this much earlier than one that is pulled apart. */
const SQUEEZED = 0.3;
const BRACE = 0.35;
const NECK_MUSCLES = 6;
/** No joint is lighter than this share of the body; otherwise it would be back in a single picture. */
const LIGHTEST = 0.005;
/** Share of the swing that is lost per swing: of every part around its place, and of neighbours against each other. */
const DAMPING = 0.16;
const TENDON_DAMPING = 0.3;
/** Slowest swing that the damping counts with, per second. */
const SLOWEST = 1.4;

/** Shortest stiff part that turns towards its own end, in metres. */
const STIFF_LEVER = 0.25;
/** Muscles of a body smaller than this, in metres, give way after a shorter way: a mouse is not lifted where an elephant only leans. */
const GROWN = 1.2;
const SMALLEST = 0.35;
const ZERO = new Vector3();
const TORSO = ['root', 'pelvis', 'spine', 'chest'];
const NEXT: Record<string, string> = { neck: 'nape', nape: 'head', upper: 'lower', lower: 'foot', base: 'tip', armL: 'handL', handL: 'tipL', armR: 'handR', handR: 'tipR' };

export function squishVolume(shapes: readonly PlacedShape[]): number {
  return shapes.reduce((sum, s) => {
    if (s.kind !== 'capsule') return sum + (4 / 3) * Math.PI * s.radii[0] * s.radii[1] * s.radii[2];
    const length = Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1], s.to[2] - s.from[2]);
    const radius = (s.radii[0] + s.radii[1]) / 2;
    return sum + Math.PI * radius * radius * (length + radius);
  }, 0);
}

interface Link {
  a: number;
  b: number;
  /** Stiffness while it is soft, and the stretch up to which it is. */
  stiffness: number;
  strain: number;
  /** Share of the speed of both ends against each other that one step takes away. */
  loss: number;
  /** Length in the pose of this moment. */
  length: number;
}

/**
 * The body as rubber: every joint is a mass that hangs on its place by the muscles that hold the
 * pose, and on its neighbours by tendons. Both are springs that are soft at first. Tendons then
 * get steep and never tear, muscles give way. So a finger first stretches what it holds, then
 * the joints next to it follow, at last the whole animal. Let go, everything swings back home.
 *
 * It only ever adds to what the poser has found, and adds nothing once it has come to rest.
 */
export class Squish {
  /** Whether anything is out of place. Without that nothing in here costs or changes anything. */
  active = false;
  /** No swinging: everything glides home. For people who asked their device for less movement. */
  calm = false;
  /** How hard the animal is pulled right now, 0 to 1; it narrows its eyes and trembles. */
  strain = 0;
  /** Largest way by which skin may leave the place its bones had, in metres. */
  margin = 0;
  /**
   * For each bone twelve numbers: a matrix of three rows and the way that follows it. They take a
   * point of the body from where the pose holds it to where it is now.
   */
  readonly maps: Float32Array;

  private readonly count: number;
  /** For each bone its mass point, or -1 if it only follows another bone. */
  private readonly nodeOf: Int16Array;
  private readonly endOf: Int16Array;
  /** Bone whose map a bone uses. */
  private readonly leader: Int16Array;
  /** For each bone that leads: the two points between which it lies, and whether it keeps its size. */
  private readonly from: Int16Array;
  private readonly to: Int16Array;
  private readonly rigid: Uint8Array;
  private readonly parent: Int16Array;
  private readonly planted: Uint8Array;
  /** For each point: its bone, and where it lies on it in the built shape; null at the joint itself. */
  private readonly bone: Int16Array;
  private readonly offset: (Vector3 | null)[];
  private readonly kind: Kind[];
  private readonly natural: Float64Array;
  private readonly slot: (string | null)[];
  private readonly swims: boolean;
  private readonly links: Link[] = [];
  /** Natural mass of the whole body. */
  private readonly weight: number;

  /** Per point: way from its place, speed, place, reciprocal mass, hold and give of its muscles, loss per step. */
  private readonly u: Float64Array;
  private readonly v: Float64Array;
  private readonly before: Float64Array;
  private readonly home: Float64Array;
  private readonly light: Float64Array;
  /** Per point: half the thickness of what hangs on it, and the height below which it therefore never gets. */
  private readonly thick: Float64Array;
  private readonly lowest: Float64Array;
  /** Per point: the joint against which its muscles hold it instead of against its place, or -1. */
  private readonly against: Int16Array;
  private readonly hold: Float64Array;
  private readonly give: Float64Array;
  private readonly loss: Float64Array;
  /** Per bone: where the pose holds it. */
  private readonly homeAt: Float64Array;
  private readonly homeTurn: Quaternion[];
  /** Per bone: how the rubber has turned it. */
  private readonly turns: Quaternion[];

  private pin = -1;
  private readonly pinTo = new Float64Array(3);
  private readonly pinFrom = new Float64Array(3);
  private left = 0;
  private time = 0;
  private since = Infinity;
  private hurried = false;
  /** Nothing goes below this height; -Infinity in water. */
  private floor = -Infinity;
  private read = false;
  private readonly vector = new Vector3();
  private readonly other = new Vector3();
  private readonly turn = new Quaternion();

  constructor(given: Skeleton | SquishBody, weights?: Readonly<Record<string, number>>) {
    const body = 'kinds' in given ? given : bodyOf(given);
    const { bones, kinds, loose = false } = body;
    this.swims = body.swims;
    const rest = (i: number) => new Vector3(...bones[i].rest);
    const endAt = (i: number) => body.end(i);
    /** Bone whose point carries what hangs on a bone. */
    const carrier = (i: number) => (loose ? this.leader[i] : i);
    this.nodeOf = new Int16Array(bones.length).fill(-1);
    this.endOf = new Int16Array(bones.length).fill(-1);
    this.leader = new Int16Array(bones.length);
    this.from = new Int16Array(bones.length).fill(-1);
    this.to = new Int16Array(bones.length).fill(-1);
    this.rigid = new Uint8Array(bones.length);
    this.parent = Int16Array.from(bones, (b) => b.parent);
    this.planted = Uint8Array.from(kinds, (kind) => (kind === 'foot' ? 1 : 0));
    const nodeBone: number[] = [];
    const offset: (Vector3 | null)[] = [];
    bones.forEach(({ parent }, i) => {
      const leads = kinds[i] !== null && (parent < 0 || this.nodeOf[carrier(parent)] >= 0);
      this.leader[i] = leads ? i : parent < 0 ? i : this.leader[parent];
      if (!leads) return;
      this.nodeOf[i] = nodeBone.length;
      nodeBone.push(i);
      offset.push(null);
    });
    const node = (i: number) => (i < 0 ? -1 : this.nodeOf[i]);
    const childOf = (i: number): number => body.child(i, (k) => this.nodeOf[k] >= 0);
    // Whatever ends freely gets a point at its end, so that it can be stretched and turned.
    bones.forEach((_, i) => {
      const kind = kinds[i];
      if (this.nodeOf[i] < 0 || kind === 'torso' || childOf(i) >= 0) return;
      // A short lever would spin a stiff part around at the slightest pull: feet, hands and short heads turn with what carries them.
      if (kind === 'foot' || kind === 'hand') return;
      const end = endAt(i);
      if (end.length() < (KINDS[kind!].rigid ? STIFF_LEVER : 0.03)) return;
      this.endOf[i] = nodeBone.length;
      nodeBone.push(i);
      offset.push(end);
    });
    this.count = nodeBone.length;
    this.bone = Int16Array.from(nodeBone);
    this.offset = offset;
    this.kind = nodeBone.map((i) => kinds[i]!);

    // Between which two points every bone lies. Those of the torso take long levers, or it would kink.
    const pair = (a: number, b: number): [number, number] | null => (a >= 0 && b >= 0 && a !== b ? [a, b] : null);
    bones.forEach((_, i) => {
      const own = this.nodeOf[i];
      if (own < 0) return;
      const child = childOf(i);
      const next = child >= 0 ? this.nodeOf[child] : this.endOf[i];
      const lever = body.lever?.(i, node);
      const found = lever === undefined ? pair(own, next) : lever;
      if (found) [this.from[i], this.to[i]] = found;
      this.rigid[i] = KINDS[kinds[i]!].rigid ? 1 : 0;
    });

    // --- masses ---
    const n = this.count;
    this.natural = new Float64Array(n);
    this.slot = nodeBone.map((i) => body.slot(i));
    const { volumes } = body;
    const least = LIGHTEST * volumes.reduce((sum, v) => sum + v, 0);
    for (let k = 0; k < n; k++) {
      const whole = volumes[nodeBone[k]];
      const shared = this.endOf[nodeBone[k]] >= 0;
      this.natural[k] = Math.max(least, offset[k] ? whole * 0.35 : shared ? whole * 0.65 : whole);
    }
    this.thick = Float64Array.from(nodeBone, (i, k) => (offset[k] ? 0 : 0.8 * Math.cbrt((3 * volumes[i]) / (4 * Math.PI))));
    this.lowest = new Float64Array(n).fill(-Infinity);
    // The far end of a stiff head is held against its own joint: held to its place, it would turn the head over as soon as the neck is lifted.
    this.against = Int16Array.from(nodeBone, (i, k) => (offset[k] && KINDS[kinds[i]!].rigid ? this.nodeOf[i] : -1));
    const total = (this.weight = this.natural.reduce((sum, m) => sum + m, 0));
    const reach = [0, 1, 2].map((axis) => Math.max(...bones.map((b) => b.rest[axis])) - Math.min(...bones.map((b) => b.rest[axis])));
    const size = Math.min(1, Math.max(SMALLEST, Math.hypot(...reach) / GROWN));
    const carrying = { size: body.feet };
    this.hold = new Float64Array(n);
    this.give = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      const { hold, give } = KINDS[this.kind[k]];
      const kind = this.kind[k];
      const most = kind === 'torso' && carrying.size === 0 ? HOLD_WITHOUT_FEET : kind === 'foot' ? hold / carrying.size : hold;
      // What keeps a stiff head from nodding is strong and hardly gives way.
      const [firm, wide] = this.against[k] >= 0 ? [NECK_MUSCLES, 3] : [1, 1];
      this.hold[k] = (firm * most * total) / (give * size);
      this.give[k] = give * size * wide;
    }

    // --- tendons ---
    const seen = new Set<number>();
    const link = (a: number, b: number, kind: Kind, share = 1, strain = KINDS[kind].strain) => {
      if (a < 0 || b < 0 || a === b || seen.has(Math.min(a, b) * n + Math.max(a, b))) return;
      seen.add(Math.min(a, b) * n + Math.max(a, b));
      const length = rest(nodeBone[a]).add(offset[a] ?? ZERO).distanceTo(rest(nodeBone[b]).add(offset[b] ?? ZERO));
      const stiffness = (KINDS[kind].tendon * share * total) / Math.max(length, 0.1);
      const omega = Math.sqrt(stiffness * (1 / this.natural[a] + 1 / this.natural[b]));
      this.links.push({ a, b, stiffness, strain, loss: Math.min(0.5, 2 * TENDON_DAMPING * omega * SQUISH_STEP), length: 0 });
    };
    bones.forEach(({ parent }, i) => {
      const own = this.nodeOf[i];
      if (own < 0) return;
      if (this.endOf[i] >= 0) link(own, this.endOf[i], kinds[i]!);
      if (parent < 0) return;
      const carried = carrier(parent);
      const above = this.nodeOf[carried];
      // A part that begins somewhere on a bone hangs on a short tendon of its own kind.
      const along = this.to[carried] === own || this.from[carried] === own;
      link(above, own, along ? kinds[carried]! : kinds[i]!, 1, along ? undefined : 0.3);
      // It keeps its place on the bone that carries it, wherever that turns.
      for (const brace of [this.from[carried], this.to[carried], this.endOf[carried]]) link(brace, own, kinds[i]!, BRACE, 0.4);
      if (bones[carried].parent >= 0) link(this.nodeOf[carrier(bones[carried].parent)], own, kinds[i]!, BEND, 0.5);
      // Not for a stiff head: it would nod whenever its neck gets longer.
      if (this.endOf[i] >= 0 && !KINDS[kinds[i]!].rigid) link(above, this.endOf[i], kinds[i]!, BEND, 0.5);
    });
    // Left and right belong together, or shoulders and hips would fold up.
    for (const [a, b, kind] of body.braces) link(node(a), node(b), kind, BRACE, 0.4);

    this.u = new Float64Array(n * 3);
    this.v = new Float64Array(n * 3);
    this.before = new Float64Array(n * 3);
    this.home = new Float64Array(n * 3);
    this.light = new Float64Array(n);
    this.loss = new Float64Array(n);
    this.homeAt = new Float64Array(bones.length * 3);
    this.homeTurn = bones.map(() => new Quaternion());
    this.maps = new Float32Array(bones.length * 12);
    this.turns = bones.map(() => new Quaternion());
    this.setWeights(weights);
  }

  /** Heavy parts are slow to follow and slow to come back, light ones flutter. */
  setWeights(weights: Readonly<Record<string, number>> | undefined): void {
    for (let k = 0; k < this.count; k++) {
      const slot = this.slot[k];
      const mass = this.natural[k] * 2 ** ((slot ? weights?.[slot] ?? 0 : 0) / 2);
      this.light[k] = 1 / mass;
      const omega = Math.sqrt(this.hold[k] / mass);
      this.loss[k] = Math.exp(-2 * DAMPING * Math.min(Math.max(omega, SLOWEST * Math.PI * 2), 16) * SQUISH_STEP);
    }
  }

  /** Mass point that belongs to a point of the skeleton: the end of its bone, or its joint. */
  pointOf({ bone, offset }: BonePoint): number {
    const end = this.endOf[bone];
    if (end >= 0 && Math.hypot(...offset) > 0.5 * this.offset[end]!.length()) return end;
    return this.nodeOf[this.leader[bone]];
  }

  /** Where a mass point is right now. */
  where(point: number, out: Vector3): Vector3 {
    const { home, u } = this;
    return out.set(home[point * 3] + u[point * 3], home[point * 3 + 1] + u[point * 3 + 1], home[point * 3 + 2] + u[point * 3 + 2]);
  }

  /** Way of the joint of a bone from its place, in metres. */
  awayOf(bone: number): number {
    const k = this.nodeOf[bone];
    return k < 0 ? 0 : Math.hypot(this.u[k * 3], this.u[k * 3 + 1], this.u[k * 3 + 2]);
  }

  get held(): boolean {
    return this.pin >= 0;
  }

  /** Takes hold of a mass point where it is, even while it swings. */
  grab(point: number): void {
    if (point < 0 || point >= this.count) return;
    this.pin = point;
    for (let a = 0; a < 3; a++) this.pinTo[a] = this.pinFrom[a] = this.u[point * 3 + a];
    this.v.fill(0, point * 3, point * 3 + 3);
    this.active = true;
    this.hurried = false;
    this.since = Infinity;
  }

  /** Place in the pose of a mass point, which is where it swings back to. */
  homeOf(point: number, out: Vector3): Vector3 {
    return out.set(this.home[point * 3], this.home[point * 3 + 1], this.home[point * 3 + 2]);
  }

  /** The finger wants the held point there. The further away, the less of the way it gets. `atOnce` puts it there without the time in between. */
  pullTo(wanted: Vector3, atOnce = false): void {
    const { pin, home, pinTo } = this;
    if (pin < 0) return;
    // Nothing can be pulled into the ground.
    const [x, y, z] = [wanted.x - home[pin * 3], Math.max(wanted.y, this.lowest[pin]) - home[pin * 3 + 1], wanted.z - home[pin * 3 + 2]];
    const far = Math.hypot(x, y, z);
    const share = far > 1e-9 ? (FARTHEST * Math.tanh(far / FARTHEST)) / far : 0;
    pinTo[0] = x * share;
    pinTo[1] = y * share;
    pinTo[2] = z * share;
    if (!atOnce) return;
    this.pinFrom.set(pinTo);
    this.u.set(pinTo, pin * 3);
  }

  /** Lets go. Returns how far the point was pulled, 0 to 1. */
  release(): number {
    const { pin, u } = this;
    if (pin < 0) return 0;
    this.pin = -1;
    this.since = 0;
    return Math.min(1, Math.hypot(u[pin * 3], u[pin * 3 + 1], u[pin * 3 + 2]) / (0.8 * FARTHEST));
  }

  /** Everything is back in its place at once. */
  stop(): void {
    this.pin = -1;
    this.u.fill(0);
    this.v.fill(0);
    this.active = false;
    this.strain = this.margin = this.left = 0;
    this.since = Infinity;
    this.hurried = false;
  }

  /** Brings everything home within a third of a second, without swinging. */
  hurry(): void {
    this.pin = -1;
    this.hurried = true;
  }

  /** Time has passed; the next `apply` makes up for it. */
  tick(seconds: number): void {
    if (this.active && seconds > 0) this.left = Math.min(this.left + seconds, MOST_STEPS * SQUISH_STEP);
  }

  /** Takes the pose of this moment as the place of everything, without moving anything. */
  rest(poser: SquishPoser): void {
    const { homeAt, homeTurn, home, bone, offset, vector } = this;
    const { worldPosition, worldRotation } = poser;
    let lowest = Infinity;
    for (let i = 0; i < homeTurn.length; i++) {
      homeAt[i * 3] = worldPosition[i].x;
      homeAt[i * 3 + 1] = worldPosition[i].y;
      homeAt[i * 3 + 2] = worldPosition[i].z;
      homeTurn[i].copy(worldRotation[i]);
    }
    for (let k = 0; k < this.count; k++) {
      const i = bone[k];
      const end = offset[k];
      if (end) vector.copy(end).applyQuaternion(homeTurn[i]);
      else vector.set(0, 0, 0);
      home[k * 3] = homeAt[i * 3] + vector.x;
      home[k * 3 + 1] = homeAt[i * 3 + 1] + vector.y;
      home[k * 3 + 2] = homeAt[i * 3 + 2] + vector.z;
      lowest = Math.min(lowest, home[k * 3 + 1]);
    }
    const { terrain } = poser;
    this.floor = this.swims || terrain.afloat || terrain.medium !== 'land' ? -Infinity : lowest;
    // Head and belly stay as far above the ground as they are thick, or as they were.
    for (let k = 0; k < this.count; k++) this.lowest[k] = this.floor + Math.min(this.thick[k], home[k * 3 + 1] - this.floor);
    for (const link of this.links) link.length = this.span(link.a, link.b, false);
    this.read = true;
  }

  private span(a: number, b: number, moved: boolean): number {
    const { home, u } = this;
    let sum = 0;
    for (let k = 0; k < 3; k++) {
      const d = home[b * 3 + k] - home[a * 3 + k] + (moved ? u[b * 3 + k] - u[a * 3 + k] : 0);
      sum += d * d;
    }
    return Math.sqrt(sum);
  }

  /**
   * Call it after the poser has found its pose and before anything reads that: moves joints
   * and turns of the poser to where the rubber body is.
   */
  apply(poser: SquishPoser): void {
    if (!this.active) return;
    this.rest(poser);
    const steps = Math.floor((this.left + 1e-9) / SQUISH_STEP);
    this.left -= steps * SQUISH_STEP;
    for (let s = 1; s <= steps; s++) this.step(s / steps);
    if (steps > 0) {
      this.pinFrom.set(this.pinTo);
      this.settle();
    }
    if (!this.active) return;
    this.write(poser);
  }

  /** Simulation without a poser, for tests: the place of everything stays as it was read. */
  advance(seconds: number): void {
    if (!this.active || !this.read) return;
    this.left += seconds;
    const steps = Math.floor((this.left + 1e-9) / SQUISH_STEP);
    this.left -= steps * SQUISH_STEP;
    for (let s = 1; s <= steps; s++) this.step(s / steps);
    if (steps > 0) {
      this.pinFrom.set(this.pinTo);
      this.settle();
    }
  }

  /** One fixed step: masses move on, then muscles and tendons pull them back as far as they can in that time. */
  private step(share: number): void {
    const { u, v, before, light, hold, give, loss, links, home, pin, count, lowest, against } = this;
    const h = SQUISH_STEP;
    this.time += h;
    if (pin < 0) this.since += h;
    before.set(u);
    const gliding = this.hurried || (pin < 0 && (this.calm || this.since > LONG_ENOUGH));
    if (gliding) {
      // No swinging: every point covers a fixed share of its way home.
      const keep = Math.exp(-h / (this.hurried ? 0.06 : this.calm ? 0.1 : 0.16));
      for (let i = 0; i < u.length; i++) u[i] *= keep;
      v.fill(0);
      return;
    }
    for (let k = 0; k < count; k++) {
      const at = k * 3;
      if (k === pin) {
        for (let a = 0; a < 3; a++) u[at + a] = this.pinFrom[a] + (this.pinTo[a] - this.pinFrom[a]) * share;
        continue;
      }
      u[at] += v[at] * h;
      u[at + 1] += v[at + 1] * h;
      u[at + 2] += v[at + 2] * h;
      if (against[k] >= 0) continue;
      // Muscles pull towards the place of the pose, and have less and less to add the further away it is.
      const far = Math.hypot(u[at], u[at + 1], u[at + 2]);
      if (far < 1e-12) continue;
      const stiffness = hold[k] / (1 + far / give[k]);
      const slack = 1 / (stiffness * h * h);
      const keep = slack / (light[k] + slack);
      u[at] *= keep;
      u[at + 1] *= keep;
      u[at + 2] *= keep;
    }
    for (let k = 0; k < count; k++) {
      const j = against[k];
      if (j < 0) continue;
      const [wk, wj] = [k === pin ? 0 : light[k], j === pin ? 0 : light[j]];
      const [x, y, z] = [u[k * 3] - u[j * 3], u[k * 3 + 1] - u[j * 3 + 1], u[k * 3 + 2] - u[j * 3 + 2]];
      const far = Math.hypot(x, y, z);
      if (far < 1e-12 || wk + wj === 0) continue;
      const slack = (1 + far / give[k]) / (hold[k] * h * h);
      const push = 1 / (wk + wj + slack);
      for (const [a, way] of [x, y, z].entries()) {
        u[k * 3 + a] -= wk * push * way;
        u[j * 3 + a] += wj * push * way;
      }
    }
    for (const { a, b, stiffness, strain, length } of links) {
      const [wa, wb] = [a === pin ? 0 : light[a], b === pin ? 0 : light[b]];
      if (wa + wb === 0) continue;
      const [x, y, z] = [home[b * 3] - home[a * 3] + u[b * 3] - u[a * 3], home[b * 3 + 1] - home[a * 3 + 1] + u[b * 3 + 1] - u[a * 3 + 1], home[b * 3 + 2] - home[a * 3 + 2] + u[b * 3 + 2] - u[a * 3 + 2]];
      const now = Math.hypot(x, y, z);
      if (now < 1e-9) continue;
      const more = now - length;
      // Soft at first, then steep: a tendon that is stretched far holds on ever harder.
      const stretch = more / (Math.max(length, 0.06) * strain * (more < 0 ? SQUEEZED : 1));
      const slack = 1 / (stiffness * (1 + stretch * stretch) * h * h);
      const push = -more / (wa + wb + slack) / now;
      u[a * 3] -= wa * push * x;
      u[a * 3 + 1] -= wa * push * y;
      u[a * 3 + 2] -= wa * push * z;
      u[b * 3] += wb * push * x;
      u[b * 3 + 1] += wb * push * y;
      u[b * 3 + 2] += wb * push * z;
    }
    for (let k = 0; k < count; k++) {
      const at = k * 3;
      if (home[at + 1] + u[at + 1] < lowest[k]) u[at + 1] = lowest[k] - home[at + 1];
      const far = Math.hypot(u[at], u[at + 1], u[at + 2]);
      if (far > REACH) for (let a = 0; a < 3; a++) u[at + a] *= REACH / far;
      if (k === pin) {
        v[at] = v[at + 1] = v[at + 2] = 0;
        continue;
      }
      for (let a = 0; a < 3; a++) v[at + a] = ((u[at + a] - before[at + a]) / h) * loss[k];
      const fast = Math.hypot(v[at], v[at + 1], v[at + 2]);
      if (fast > FASTEST) for (let a = 0; a < 3; a++) v[at + a] *= FASTEST / fast;
    }
    // Neighbours that swing against each other lose that quickly; what they do together stays.
    for (const { a, b, loss: lost } of links) {
      const [wa, wb] = [a === pin ? 0 : light[a], b === pin ? 0 : light[b]];
      if (wa + wb === 0) continue;
      const [x, y, z] = [home[b * 3] - home[a * 3] + u[b * 3] - u[a * 3], home[b * 3 + 1] - home[a * 3 + 1] + u[b * 3 + 1] - u[a * 3 + 1], home[b * 3 + 2] - home[a * 3 + 2] + u[b * 3 + 2] - u[a * 3 + 2]];
      const square = x * x + y * y + z * z;
      if (square < 1e-18) continue;
      const apart = ((v[b * 3] - v[a * 3]) * x + (v[b * 3 + 1] - v[a * 3 + 1]) * y + (v[b * 3 + 2] - v[a * 3 + 2]) * z) / square;
      const take = (lost * apart) / (wa + wb);
      v[a * 3] += wa * take * x;
      v[a * 3 + 1] += wa * take * y;
      v[a * 3 + 2] += wa * take * z;
      v[b * 3] -= wb * take * x;
      v[b * 3 + 1] -= wb * take * y;
      v[b * 3 + 2] -= wb * take * z;
    }
  }

  /** Ends the swinging once nobody could see it any more, and never lets a wrong number through. */
  private settle(): void {
    const { u, v, pin } = this;
    let [far, fast, sane] = [0, 0, true];
    for (let i = 0; i < u.length; i++) {
      if (!Number.isFinite(u[i]) || !Number.isFinite(v[i])) sane = false;
      far = Math.max(far, Math.abs(u[i]));
      fast = Math.max(fast, Math.abs(v[i]));
    }
    if (!sane || (pin < 0 && far < AT_REST && fast < QUIET)) return this.stop();
    const pull = pin < 0 ? 0 : Math.hypot(u[pin * 3], u[pin * 3 + 1], u[pin * 3 + 2]) / FARTHEST;
    // Eyes close while it is pulled far and open again at once.
    const wanted = Math.min(1, Math.max(0, (pull - 0.22) / 0.4));
    this.strain += (wanted - this.strain) * (wanted > this.strain ? 0.25 : 0.5);
  }

  /** Energy of everything that moves or is stretched; it only ever gets less once nobody holds on. */
  get energy(): number {
    const { u, v, light, hold, give, links, count, against } = this;
    let sum = 0;
    for (let k = 0; k < count; k++) {
      const j = against[k];
      const far = j < 0 ? Math.hypot(u[k * 3], u[k * 3 + 1], u[k * 3 + 2]) : Math.hypot(u[k * 3] - u[j * 3], u[k * 3 + 1] - u[j * 3 + 1], u[k * 3 + 2] - u[j * 3 + 2]);
      sum += (0.5 * (v[k * 3] ** 2 + v[k * 3 + 1] ** 2 + v[k * 3 + 2] ** 2)) / light[k];
      sum += hold[k] * give[k] * (far - give[k] * Math.log1p(far / give[k]));
    }
    for (const { a, b, stiffness, strain, length } of links) {
      const more = this.span(a, b, true) - length;
      const soft = Math.max(length, 0.06) * strain * (more < 0 ? SQUEEZED : 1);
      sum += stiffness * (more * more * 0.5 + more ** 4 / (4 * soft * soft));
    }
    return sum;
  }

  /** Force with which the held point pulls back at the finger, in the unit of `KINDS`. */
  get pull(): number {
    const { pin, links, u, hold, give } = this;
    if (pin < 0) return 0;
    const force = new Vector3();
    for (let k = 0; k < this.count; k++) {
      const j = this.against[k];
      if (k !== pin && j !== pin) continue;
      if (j < 0) this.vector.set(u[k * 3], u[k * 3 + 1], u[k * 3 + 2]);
      else this.vector.set(u[k * 3] - u[j * 3], u[k * 3 + 1] - u[j * 3 + 1], u[k * 3 + 2] - u[j * 3 + 2]);
      force.addScaledVector(this.vector, ((k === pin ? -1 : 1) * hold[k]) / (1 + this.vector.length() / give[k]));
    }
    for (const { a, b, stiffness, strain, length } of links) {
      if (a !== pin && b !== pin) continue;
      const other = a === pin ? b : a;
      const way = this.where(other, this.other).sub(this.where(pin, this.vector));
      const now = way.length();
      const more = now - length;
      const stretch = more / (Math.max(length, 0.06) * strain * (more < 0 ? SQUEEZED : 1));
      if (now > 1e-9) force.addScaledVector(way, (stiffness * more * (1 + stretch * stretch)) / now);
    }
    return force.length() / this.weight;
  }

  /** Works out where every bone is and how it is stretched, and tells the poser. */
  private write(poser: SquishPoser): void {
    const { maps, nodeOf, leader, from, to, rigid, homeAt, homeTurn, home, u, vector, other, turn, strain, time } = this;
    const { worldPosition, worldRotation } = poser;
    const bones = homeTurn.length;
    // A body that is pulled hard trembles a little.
    const shake = this.calm || this.pin < 0 ? 0 : 0.011 * strain * strain;
    let margin = 0;
    for (let i = 0; i < bones; i++) {
      const m = i * 12;
      const lead = leader[i];
      if (lead !== i || nodeOf[i] < 0) {
        // It follows the bone that carries it, and keeps its own shape if that one does.
        for (let k = 0; k < 12; k++) maps[m + k] = maps[lead * 12 + k];
      } else {
        const [a, b] = [from[i], to[i]];
        let [s, c] = [1, 1];
        turn.identity();
        // Without a lever of its own it turns with the bone that carries it; a foot on the ground only half as far.
        if (a < 0 && this.parent[i] >= 0) turn.slerp(this.turns[this.parent[i]], this.planted[i] ? 0.5 : 1);
        if (a >= 0) {
          vector.set(home[b * 3] - home[a * 3], home[b * 3 + 1] - home[a * 3 + 1], home[b * 3 + 2] - home[a * 3 + 2]);
          other.set(vector.x + u[b * 3] - u[a * 3], vector.y + u[b * 3 + 1] - u[a * 3 + 1], vector.z + u[b * 3 + 2] - u[a * 3 + 2]);
          const [was, now] = [vector.length(), other.length()];
          if (was > 1e-6 && now > 1e-6) {
            vector.divideScalar(was);
            other.divideScalar(now);
            turn.setFromUnitVectors(vector, other);
            if (!rigid[i]) {
              s = Math.min(LONGEST, Math.max(SHORTEST, now / was));
              // What gets longer gets thinner, so that it keeps its volume.
              c = Math.min(THICKEST, Math.max(THINNEST, 1 / Math.sqrt(s)));
            }
            margin = Math.max(margin, Math.abs(now - was) + Math.abs(c - 1) * 0.6);
          }
        }
        // Turned, then thinner by c everywhere and longer by s along the bone.
        const { x, y, z, w } = turn;
        const r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
        const along = [vector.x, vector.y, vector.z];
        const now = [other.x, other.y, other.z];
        for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) maps[m + row * 4 + col] = c * r[row * 3 + col] + (a >= 0 ? (s - c) * now[row] * along[col] : 0);
        const k = nodeOf[i];
        for (let row = 0; row < 3; row++) {
          const tremble = shake === 0 ? 0 : shake * Math.sin(time * (71 + 13 * row) + i * 2.4 + row);
          const at = homeAt[i * 3 + row] + u[k * 3 + row] + tremble;
          maps[m + row * 4 + 3] = at - (maps[m + row * 4] * homeAt[i * 3] + maps[m + row * 4 + 1] * homeAt[i * 3 + 1] + maps[m + row * 4 + 2] * homeAt[i * 3 + 2]);
        }
        margin = Math.max(margin, Math.abs(u[k * 3]), Math.abs(u[k * 3 + 1]), Math.abs(u[k * 3 + 2]));
      }
      const [px, py, pz] = [homeAt[i * 3], homeAt[i * 3 + 1], homeAt[i * 3 + 2]];
      worldPosition[i].set(
        maps[m] * px + maps[m + 1] * py + maps[m + 2] * pz + maps[m + 3],
        maps[m + 4] * px + maps[m + 5] * py + maps[m + 6] * pz + maps[m + 7],
        maps[m + 8] * px + maps[m + 9] * py + maps[m + 10] * pz + maps[m + 11],
      );
      if (lead === i && nodeOf[i] >= 0) this.turns[i].copy(turn);
      else this.turns[i].copy(this.turns[lead]);
      worldRotation[i].copy(homeTurn[i]).premultiply(this.turns[i]);
    }
    this.margin = margin;
    // Belly and loose skin feel the way of the torso like a leap.
    if (poser.rootOffset !== undefined) poser.rootOffset += u[nodeOf[0] * 3 + 1];
  }

  /** Where a point that lies at `offset` from a bone in the built shape is now. */
  place(bone: number, x: number, y: number, z: number, out: Vector3): Vector3 {
    const { maps, homeAt, homeTurn } = this;
    out.set(x, y, z).applyQuaternion(homeTurn[bone]);
    const [px, py, pz] = [out.x + homeAt[bone * 3], out.y + homeAt[bone * 3 + 1], out.z + homeAt[bone * 3 + 2]];
    const m = bone * 12;
    return out.set(
      maps[m] * px + maps[m + 1] * py + maps[m + 2] * pz + maps[m + 3],
      maps[m + 4] * px + maps[m + 5] * py + maps[m + 6] * pz + maps[m + 7],
      maps[m + 8] * px + maps[m + 9] * py + maps[m + 10] * pz + maps[m + 11],
    );
  }
}

/** What moves the bones that the rubber body reads and changes. */
export type SquishPoser = Pick<Poser, 'worldPosition' | 'worldRotation' | 'terrain'> & { rootOffset?: number };

/**
 * A body as the rubber sees it. The animals of the catalogue give one by the names of their bones (`bodyOf`); whatever
 * is built in another way describes itself.
 */
export interface SquishBody {
  bones: readonly { name: string; parent: number; rest: readonly [number, number, number] }[];
  /** What every bone is; null for one that only follows the bone that carries it. */
  kinds: (SquishKind | null)[];
  /** A bone with a kind gets a point even if the bone that carries it has none: it then hangs on the nearest one that has. */
  loose?: boolean;
  /** Way from a bone to its far end in the built shape. */
  end(bone: number): Vector3;
  /** The bone that goes on where this one ends, or -1. `isNode` tells whether a bone has a point. */
  child(bone: number, isNode: (bone: number) => boolean): number;
  /** The two points between which a bone lies, if these are not its own and the next one; null for none. `node` gives the point of a bone. */
  lever?(bone: number, node: (bone: number) => number): [number, number] | null | undefined;
  /** Name under which the weight of a bone is told. */
  slot(bone: number): string | null;
  volumes: number[];
  /** Number of feet that carry. */
  feet: number;
  /** Pairs of bones that keep their distance, such as both hips. */
  braces: [number, number, SquishKind][];
  swims: boolean;
}

/** The body of an animal of the catalogue. */
export function bodyOf(skeleton: Skeleton): SquishBody {
  const { bones, shapes, legs, legSlots } = skeleton;
  const kinds = bones.map(({ name }) => kindIn(skeleton, name));
  const rest = (i: number) => new Vector3(...bones[i].rest);
  const endAt = (i: number) => new Vector3(...boneEnd(skeleton, i)).sub(rest(i));
  // Many ears are hardly more than a hole in the skin; those stay where the head is.
  for (const side of ['Left', 'Right']) {
    const [base, tip] = ['base', 'tip'].map((part) => bones.findIndex((b) => b.name === `ear${side}.${part}`));
    if (base >= 0 && tip >= 0 && endAt(tip).add(rest(tip)).distanceTo(rest(base)) > 0.14) continue;
    for (const bone of [base, tip]) if (bone >= 0) kinds[bone] = null;
  }
  const at = (name: string) => bones.findIndex((b) => b.name === name);
  const pair = (a: number, b: number): [number, number] | null => (a >= 0 && b >= 0 && a !== b ? [a, b] : null);
  return {
    bones, kinds, end: endAt,
    child: (i, isNode) => {
      const [part, own = part] = bones[i].name.split('.');
      const wanted = /^seg\d+$/.test(own) ? `seg${Number(own.slice(3)) + 1}` : NEXT[own];
      if (!wanted) return -1;
      return bones.findIndex((b, k) => b.parent === i && isNode(k) && b.name === (bones[i].name.includes('.') ? `${part}.${wanted}` : wanted));
    },
    lever: (i, node) => {
      const { name } = bones[i];
      if (!TORSO.includes(name)) return undefined;
      const [root, pelvis, spine, chest, neck] = ['root', 'pelvis', 'spine', 'chest', 'neck'].map((other) => node(at(other)));
      const own = node(i);
      return name === 'root' ? pair(pelvis, chest) ?? pair(own, spine) :
        name === 'pelvis' ? pair(own, root) :
        name === 'spine' ? pair(own, chest) ?? pair(root, own) :
        pair(spine >= 0 ? spine : root, neck >= 0 ? neck : own) ?? pair(root, own);
    },
    slot: (i) => slotOf(bones[i].name),
    volumes: bones.map((_, i) => squishVolume(shapes.filter((s) => s.bone === i))),
    feet: new Set(legSlots.flatMap((slot) => (legs[slot] ? [legs[slot].foot] : []))).size,
    braces: [
      ...['Front', 'Hind'].map((end): [number, number, SquishKind] => [at(`leg${end}Left.upper`), at(`leg${end}Right.upper`), 'leg']),
      [at('pelvis'), at('chest'), 'torso'],
    ],
    swims: skeleton.swims,
  };
}

function kindIn({ legs, legSlots }: Skeleton, name: string): Kind | null {
  if (TORSO.includes(name)) return 'torso';
  if (name === 'neck' || name === 'nape') return 'neck';
  if (name === 'head') return 'head';
  const [part, own] = name.split('.');
  if (!own) return null;
  if (part.startsWith('leg')) {
    const slot = part as LegSlot;
    if (!legs[slot]) return own === 'upper' ? 'fin' : null;
    if (own === 'foot') return legSlots.includes(slot) ? 'foot' : 'hand';
    return own === 'upper' || own === 'lower' ? 'leg' : null;
  }
  if (part === 'tail') return 'tail';
  if (part === 'nose') return /^seg\d+$/.test(own) ? 'trunk' : null;
  if (part === 'earLeft' || part === 'earRight') return own === 'base' || own === 'tip' ? 'ear' : null;
  if (part === 'wings') return 'wing';
  return null;
}

/** Part whose weight counts for a bone. */
function slotOf(name: string): SlotId | null {
  if (name === 'root' || name === 'spine') return 'belly';
  if (name === 'chest') return 'chest';
  if (name === 'pelvis') return 'rump';
  if (name === 'neck' || name === 'nape' || name === 'head') return 'head';
  const [part, own] = name.split('.');
  if (part.startsWith('leg')) return own === 'foot' ? footOf(part as LegSlot) : (part as SlotId);
  return part as SlotId;
}
