import { catalog, footOf, partAt, surfaceOf, type HairDef, type LegSlot, type SlotId, type Vec3 } from '../catalog';
import { LEG_SLOTS, type PlacedHair, type Skeleton } from '../skeleton/build';
import { toWorld } from '../skeleton/frame';
import { HAIR_ANCHOR, onArm, onJaw } from '../skeleton/hairAnchors';
import { CreatureField } from './field';
import { MIN_RADIUS_IN_CELLS, faceFactor, type CreatureMesh } from './surfaceNets';
import type { Tissue } from './tissue';

/** Curved strip of hair with a pointed end, from the skin to its tip. */
export interface Lock {
  slot: SlotId;
  rings: Ring[];
  color: number;
  tip: number;
  /** Brightness, so that neighbours differ. */
  shade: number;
  /** Region whose pull it follows, see hairAnchors. */
  anchor: number;
  phase: number;
  /** Bones and swinging skin at its root. */
  bones: readonly number[];
  weights: readonly number[];
  sway: readonly [number, number];
  /** Distance to its neighbours. */
  spacing: number;
  /** Round tuft instead of a flat strip: its normals turn along its way as well. */
  round?: boolean;
}

export interface Ring {
  at: Vec3;
  /** Away from the skin. */
  out: Vec3;
  /** Across the lock. */
  across: Vec3;
  halfWidth: number;
  thickness: number;
  /** Metres by which a pull of 1 moves it. */
  reach: number;
  /** Distance to the skin that it may lose. */
  gap: number;
}

/** Triangles of a lock with the given number of rings and corners per ring. */
export const lockTriangles = (rings: number, corners: number): number => (rings - 2) * corners * 2 + corners;

const { hypot, sin, cos, max, min, abs, sqrt, round, PI } = Math;
const add = (a: Vec3, b: Vec3, t = 1): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: Vec3): Vec3 => {
  const length = hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};
const without = (v: Vec3, axis: Vec3): Vec3 => add(v, axis, -dot(v, axis));
const flip = ([x, y, z]: Vec3): Vec3 => [-x, y, z];
const RAD = PI / 180;

/** Half width of a lock compared to its length; wider ones would look like scales. Short hair needs more to cover the skin. */
const slender = (length: number): number => 0.15 + 0.35 * min(0.2, max(0, 0.27 - length));
/** Width of a lock from root to tip. */
const TAPER = [[0, 0.7], [0.25, 1], [0.55, 0.76], [0.8, 0.42], [1, 0]] as const;
function taper(s: number): number {
  let i = 1;
  while (i < TAPER.length - 1 && TAPER[i][0] < s) i++;
  const [[a, wa], [b, wb]] = [TAPER[i - 1], TAPER[i]];
  return wa + ((wb - wa) * (s - a)) / (b - a);
}

/** Width of a round tuft: widest in its middle, so that neighbours close up to one fleece. */
const dome = (s: number): number => (s >= 1 ? 0 : max(0.55, sqrt(max(0, 1 - (2 * s - 1) ** 2))));
/** Corners of a lock: a tuft needs one more to look round. */
export const cornersOf = (round: boolean, corners: number): number => corners + (round ? 1 : 0);

const BODY_BONES: readonly string[] = ['neck', 'nape'];
const FACE_PLACES: readonly HairDef['place'][] = ['chin', 'snout', 'lip', 'brow'];
/** Parts whose skin matters for hair at a place. Ears and horns simply stick out of it. */
const FACE: readonly SlotId[] = ['head', 'mouth', 'eyes', 'chest', 'belly', 'legFrontLeft', 'legFrontRight'];
const TORSO: readonly SlotId[] = ['chest', 'belly', 'rump', 'head', ...LEG_SLOTS];
const REAR: readonly SlotId[] = ['tail', 'rump', 'belly', 'legHindLeft', 'legHindRight', 'footHindLeft', 'footHindRight'];

/** One place on one side of the body from which hair can grow. */
interface Ground {
  field: CreatureField;
  /** Skin on which the roots may be. Without it rays through the neck or thigh would end somewhere on the torso. */
  own: CreatureField;
  /** Start of a ray inside of the body, its direction and the direction along the place, for a position. */
  ray(along: number, around: number): { from: Vec3; to: Vec3; tangent: Vec3 };
  /** Metres along the place per unit of `along`, and across it per degree at a radius of one metre. */
  scale: number;
  /** Turns a direction of the standing animal into the built shape. */
  turn(v: Vec3): Vec3;
  anchor(along: number): number;
  /** Bone that carries the hair alone; otherwise it moves like the skin below. */
  bone?: number;
  /** Only grows to the side for which it was made. */
  side?: 1 | -1;
}

/**
 * Lets hair grow on the finished skin: every lock starts at the point where a
 * ray from inside the body leaves it, and then falls step by step along the
 * body. That way each kind of hair fits every head, leg and torso. The skin at
 * the roots takes on the colour of the hair.
 */
export function growHair(skeleton: Skeleton, mesh: CreatureMesh, tissue: Tissue, cell: number, { density, corners, budget }: { density: number; corners: number; budget: number }): Lock[] {
  const { hair } = skeleton;
  if (hair.length === 0) return [];
  const barber = new Barber(skeleton, cell);
  const fields = hair.flatMap((placed) => barber.grounds(placed).map((ground) => ({ placed, ground })));
  const plan = (share: number) => fields.map(({ placed: { def }, ground }) => {
    // Single hairs are counted, everything else gets as fine as the mode allows.
    const f = (def.fine ? 1 : density) * sqrt(share);
    const rows = def.rows === 1 ? 1 : max(2, round(def.rows * f));
    // A single row keeps its density by taking the whole change.
    const columns = def.columns === 1 ? 1 : max(1, round(def.columns * (def.rows === 1 ? f * f : f)));
    const sides = def.mirror === false || ground.side ? 1 : 2;
    return { rows, columns, sides, triangles: rows * columns * sides * lockTriangles(ringsOf(def, density), cornersOf(def.puff !== undefined, corners)) };
  });
  // A shaggy mixture gets fewer and wider locks, never more triangles than allowed.
  let share = 1;
  let grid = plan(share);
  const total = () => grid.reduce((sum, { triangles }) => sum + triangles, 0);
  while (total() > budget && share > 0.02) grid = plan((share *= 0.9));
  if (total() > budget) return [];

  // Ears and noses move on their own; no mane may hang on them.
  const loose = skeleton.bones.map(({ name }) => /^(ear|nose)/.test(name));
  const skin = new SkinIndex(mesh, (v) => !loose[mesh.boneIndices[v * 4]]);
  const locks: Lock[] = [];
  fields.forEach(({ placed, ground }, i) => {
    const rings = ringsOf(placed.def, density);
    const first = barber.grow(placed, ground, grid[i], rings);
    // The head of a fish has no cheeks of its own: there the hair grows on whatever covers them.
    const grown = (first.length > 0 ? first : barber.grow(placed, { ...ground, own: ground.field }, grid[i], rings)).filter((lock) => {
      const { v, distance } = skin.nearest(lock.rings[0].at);
      // A coarse mesh may lack the thin tip of a beak or tail on which this lock would grow.
      if (distance > 0.9 * cell + 0.01) return false;
      if (ground.bone !== undefined) {
        lock.bones = [ground.bone];
        lock.weights = [1];
      } else {
        lock.bones = [...mesh.boneIndices.subarray(v * 4, v * 4 + 4)];
        lock.weights = [...mesh.boneWeights.subarray(v * 4, v * 4 + 4)];
        lock.sway = [tissue.sway[v * 2], tissue.sway[v * 2 + 1]];
      }
      return true;
    });
    if (!placed.def.fine) dye(mesh, skeleton.surfaces.length, skeleton.surfaces.indexOf(placed.def.surface), grown, 0.75 * cell * (FACE_PLACES.includes(placed.def.place) ? faceFactor(skeleton, cell) : 1));
    locks.push(...grown);
  });
  return locks;
}

function ringsOf({ length, fine, puff }: HairDef, density: number): number {
  // A tuft is a dome: root, two rings and a point are enough, however long it is.
  if (puff) return 5;
  const longest = typeof length === 'number' ? length : max(...length);
  const steps = fine && longest < 0.5 ? 2 : longest < 0.14 ? 2 : longest < 0.4 ? 3 : longest < 0.8 ? 4 : 5;
  return round(steps * (density > 1 ? 1.7 : 1)) + 1;
}

class Barber {
  private readonly fields = new Map<string, CreatureField>();
  private seed = 17;

  constructor(
    private readonly skeleton: Skeleton,
    private readonly cell: number,
  ) {}

  private random(): number {
    return (this.seed = (this.seed * 48271) % 2147483647) / 2147483647;
  }

  /** `onHead` leaves out the neck, which belongs to the head as a part. */
  private fieldOf(parts: readonly SlotId[], onHead = false): CreatureField {
    const key = `${parts.join()}${onHead}`;
    let field = this.fields.get(key);
    if (!field) {
      const { cell, skeleton } = this;
      const shapes = skeleton.shapes.filter((s) => parts.includes(s.part) && !(onHead && BODY_BONES.includes(skeleton.bones[s.bone].name)));
      field = new CreatureField({ ...skeleton, shapes }, cell * MIN_RADIUS_IN_CELLS, cell * faceFactor(skeleton, cell) * MIN_RADIUS_IN_CELLS);
      this.fields.set(key, field);
    }
    return field;
  }

  private rest(name: string): Vec3 | null {
    return this.skeleton.bones.find((b) => b.name === name)?.rest ?? null;
  }

  private bone(name: string): number {
    return this.skeleton.bones.findIndex((b) => b.name === name);
  }

  grounds({ slot, def }: PlacedHair): Ground[] {
    const { skeleton } = this;
    const { selection, shaping, frames, pitch, shapes, bones } = skeleton;
    const same = (v: Vec3) => v;
    const back: Vec3 = [0, cos(pitch), -sin(pitch)];
    switch (def.place) {
      case 'crown': {
        const [skull] = shapes.filter((s) => s.part === 'head' && s.kind !== 'capsule');
        if (skull?.kind === 'capsule' || !skull) return [];
        return [{ field: this.fieldOf(FACE), own: this.fieldOf(['head', 'mouth', 'eyes'], true), ...ball(skull.center), turn: same, anchor: () => HAIR_ANCHOR.head }];
      }
      case 'neck': {
        // From the head down, along all bends of the neck.
        const points = shapes.flatMap((s) => (s.kind === 'capsule' && BODY_BONES.includes(bones[s.bone].name) ? [s.from] : [])).concat([this.rest('head')!]).reverse();
        return [{ field: this.fieldOf(FACE), own: this.fieldOf(['head', 'chest', 'belly']), ...path(points, [0, 1, -0.6]), turn: same, anchor: (u) => (u < 0.25 ? HAIR_ANCHOR.head : HAIR_ANCHOR.neck) }];
      }
      case 'torso': {
        const points = ['chest', 'spine', 'pelvis'].map((name) => this.rest(name)!);
        return [{ field: this.fieldOf(TORSO), own: this.fieldOf(['chest', 'belly', 'rump']), ...path(points, back), turn: same, anchor: () => HAIR_ANCHOR.torso }];
      }
      case 'rump': {
        const at = this.rest('pelvis')!;
        return [{ field: this.fieldOf([...TORSO, 'tail']), own: this.fieldOf(['chest', 'belly', 'rump', 'legHindLeft', 'legHindRight']), ...ball(at), turn: same, anchor: () => HAIR_ANCHOR.rump }];
      }
      case 'tail': {
        const tail = shapes.filter((s) => s.part === 'tail');
        const last = tail[tail.length - 1];
        const socket = toWorld(frames.rump!, partAt('rump', selection, shaping).rump!.tail);
        const tuft = {
          // Without a tail the hair grows right out of the rump, in a cone to the back.
          scale: 0.12,
          ray: (u: number, angle: number) => ({
            from: add(socket, [0, 0, 0.12]), tangent: [0, 0, -1] as Vec3,
            to: unit([sin(angle * RAD) * 0.45 * min(1, 0.25 + u), cos(angle * RAD) * 0.45 * min(1, 0.25 + u), -1]),
          }),
        };
        const place = last?.kind === 'capsule' ? path([...bones.filter((b) => b.name.startsWith('tail.')).map((b) => b.rest), last.to], [0, 1, -0.2]) : tuft;
        const fields = last ? REAR : REAR.filter((part) => part !== 'tail');
        return [{ field: this.fieldOf(fields), own: this.fieldOf(last ? ['tail'] : ['belly', 'rump']), ...place, turn: same, anchor: () => HAIR_ANCHOR.tail }];
      }
      case 'limb':
        return LEG_SLOTS.filter((leg) => leg.startsWith('legFront') === (slot === 'hairArms')).flatMap((leg) => this.limb(leg) ?? []);
      case 'chin': {
        // Without a jaw the beard grows from below the mouth.
        const jaw = shapes.find((s) => s.kind === 'capsule' && s.bone === (skeleton.jaw?.bone ?? this.bone('mouth.snout')));
        if (jaw?.kind !== 'capsule') return [];
        const turn = (v: Vec3) => onJaw(v, skeleton);
        return [{ field: this.fieldOf(['mouth', 'head']), own: this.fieldOf(['mouth', 'head'], true), ...path([jaw.from, jaw.to], turn([0, -1, 0])), turn, anchor: () => (skeleton.jaw ? HAIR_ANCHOR.jaw : HAIR_ANCHOR.head), bone: jaw.bone }];
      }
      case 'snout': {
        const bone = this.bone('mouth.snout');
        const snout = shapes.find((s) => s.kind === 'capsule' && s.bone === bone);
        const start = frames.mouth!.origin;
        const points: Vec3[] = snout?.kind === 'capsule' ? [snout.from, snout.to] : [add(start, [0, 0.02, 0]), add(start, [0, 0.02, 0.2])];
        return [{ field: this.fieldOf(['mouth', 'head']), own: this.fieldOf(['mouth', 'head'], true), ...path(points, [0, 1, 0]), turn: same, anchor: () => HAIR_ANCHOR.head, bone: snout ? bone : this.bone('head') }];
      }
      case 'lip': {
        const snout = shapes.find((s) => s.kind === 'capsule' && s.bone === this.bone('mouth.snout'));
        const center = snout?.kind === 'capsule' ? snout.from : frames.mouth!.origin;
        return [{ field: this.fieldOf(['mouth', 'head']), own: this.fieldOf(['mouth', 'head'], true), ...ball(center), turn: same, anchor: () => HAIR_ANCHOR.head, bone: snout ? snout.bone : this.bone('head') }];
      }
      case 'brow':
        return [this.brow()];
    }
  }

  /** Ground on one leg; arms are built spread. */
  private limb(slot: LegSlot): Ground | null {
    const leg = this.skeleton.legs[slot];
    if (!leg) return null;
    const { bones, legSlots } = this.skeleton;
    const side = slot.endsWith('Left') ? 1 : -1;
    const turn = legSlots.includes(slot) ? (v: Vec3) => v : (v: Vec3) => onArm(v, side);
    const limb: SlotId[] = [slot, footOf(slot)];
    const { frames } = this.skeleton;
    // Ends on the ground or in the middle of a hand.
    const end = toWorld(frames[footOf(slot)]!, [0, 0, 0]);
    return {
      field: this.fieldOf([...limb, 'chest', 'belly', 'rump']), own: this.fieldOf(limb), ...path([...[leg.upper, leg.lower, leg.foot].map((b) => bones[b].rest), end], turn([0, 0, -1])), turn,
      anchor: () => HAIR_ANCHOR.limb + LEG_SLOTS.indexOf(slot), side,
    };
  }

  /** Arcs above both eyes, or where they would be. */
  private brow(): Ground {
    const { selection, shaping, frames } = this.skeleton;
    const eye = catalog[selection.eyes].parts.eyes.eye!;
    const head = partAt('head', selection, shaping).head!;
    const from = toWorld(frames.head!, eye.placement === 'side' ? head.eyesSide : head.eyesFront);
    const radius = eye.radius * (shaping.sizes.eyes?.width ?? 1);
    const yaw = eye.yaw * RAD;
    const across: Vec3 = [cos(yaw), 0, -sin(yaw)];
    const ahead: Vec3 = [sin(yaw), 0, cos(yaw)];
    return {
      field: this.fieldOf(['head', 'mouth', 'eyes']), own: this.fieldOf(['head', 'mouth', 'eyes'], true),
      // Along the brow from the nose outwards; `around` raises it above the eye.
      ray: (u, rise) => ({ from: add(add(from, across, (u - 0.45) * 2.6 * radius), [0, radius * (1.05 + rise * 0.01 + 0.45 * sin(PI * min(1, max(0, u)))), 0]), to: ahead, tangent: across }),
      scale: radius * 2.6, turn: (v) => v, anchor: () => HAIR_ANCHOR.head, bone: this.bone('head'),
    };
  }

  /** `fine` hair keeps its width, everything else fills the distance to its neighbours. */
  grow({ slot, def, length: longer, width: fuller }: PlacedHair, ground: Ground, { rows, columns, sides }: { rows: number; columns: number; sides: number }, rings: number): Lock[] {
    const locks: Lock[] = [];
    const { color } = surfaceOf(def.surface);
    const [a0, a1] = def.around;
    const [u0, u1] = def.along;
    const [first, last] = typeof def.length === 'number' ? [def.length, def.length] : def.length;
    const own = ground.side ?? 1;
    const down = ground.turn([0, -1, 0]);
    const fixed = ground.turn([def.comb[0] * own, def.comb[1], def.comb[2]]);
    // Without a direction the hair lies along its place.
    const along = def.comb.every((v) => v === 0);
    const [stepU, stepA] = [(u1 - u0) / rows, (a1 - a0) / columns];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < columns; j++) {
        // Neighbouring rows are shifted, and nothing stands in line.
        const jitter = () => (def.fine ? 0 : 0.5 * (this.random() - 0.5));
        const u = u0 + stepU * (i + 0.5 + jitter());
        const a = a0 + stepA * (j + 0.5 + (columns > 2 ? 0.25 * (i % 2 ? 1 : -1) : 0) + jitter());
        const { from, to, tangent } = ground.ray(u, a * (ground.side ?? 1));
        const root = skinAt(ground.own, from, to);
        if (!root || ground.field.distance(...root) < -0.03) continue;
        // No two locks point in exactly the same direction.
        const sideways = (): Vec3 => (def.fine ? [0, 0, 0] : [0.45 * (this.random() - 0.5), 0.45 * (this.random() - 0.5), 0.45 * (this.random() - 0.5)]);
        const share = rows > 1 ? i / (rows - 1) : columns > 1 && def.rows === 1 && typeof def.length !== 'number' ? j / (columns - 1) : 0;
        const length = (first + (last - first) * share) * longer * (def.fine ? 1 - 0.12 * j : 0.75 + 0.35 * this.random());
        const radius = hypot(root[0] - from[0], root[1] - from[1], root[2] - from[2]);
        const spacing = [abs(stepU) * ground.scale * (ground.scale === RAD ? radius : 1), def.place === 'brow' ? abs(stepU) * ground.scale : max(0.02, radius) * abs(stepA) * RAD] as const;
        const grown = this.strand(ground, def, root, tangent, unit(add(along ? tangent : unit(fixed), sideways(), 1)), down, length, spacing, fuller, rings);
        if (!grown) continue;
        const lock: Lock = {
          slot, rings: grown, color, tip: def.tip ?? color, shade: 0.88 + 0.24 * this.random(), anchor: ground.anchor(u), phase: this.random() * 6.28, bones: [], weights: [], sway: [0, 0], spacing: max(...spacing),
          round: def.puff !== undefined,
        };
        locks.push(lock);
        if (sides === 2) locks.push({ ...lock, phase: this.random() * 6.28, rings: grown.map((ring) => ({ ...ring, at: flip(ring.at), out: flip(ring.out), across: flip(ring.across) })) });
      }
    }
    return locks;
  }

  private strand({ field }: Ground, def: HairDef, root: Vec3, tangent: Vec3, comb: Vec3, down: Vec3, length: number, spacing: readonly [number, number], fuller: number, count: number): Ring[] | null {
    const normal = gradient(field, root);
    let direction = unit(add([normal[0] * def.lift, normal[1] * def.lift, normal[2] * def.lift], unit(add(without(comb, normal), normal, 0.02)), 1 - def.lift));
    // As wide as the space between neighbours, measured across the way it falls.
    const side = abs(dot(sideOf(direction, normal, tangent), tangent));
    const halfWidth = def.fine ?? min((def.stout ?? slender(length)) * length, 0.5 * (spacing[1] + (spacing[0] - spacing[1]) * side) * (def.full ?? 1.7)) * (0.6 + 0.4 * fuller);
    const thickness = def.fine ?? (def.puff ? halfWidth * def.puff : min(0.045, halfWidth * 0.42)) * fuller;
    const wide = def.puff ? dome : taper;
    const layer = def.fine ? 0.004 : 0.25 * thickness + 0.35 * thickness * this.random();
    // The rings of a tuft move together towards its end, which makes that end round.
    const way = (i: number): number => (def.puff ? 1 - (1 - i / (count - 1)) ** 2 : i / (count - 1));
    const [height, waves] = def.wave ?? [0, 0];
    const start = this.random() * 6.28;

    const rings: Ring[] = [];
    let at = add(root, normal, def.fine ? -0.01 : def.puff ? -0.012 : -0.35 * thickness);
    let out = normal;
    for (let i = 0; i < count; i++) {
      const s = way(i);
      if (i > 0) {
        const step = length * (s - way(i - 1));
        const before = at;
        direction = unit(add(direction, down, def.droop * step * 6));
        at = add(before, direction, step);
        for (let round = 0; round < 2; round++) {
          const distance = field.distance(...at);
          if (distance < layer) at = add(at, gradient(field, at), layer - distance);
          // The ground stops it as well.
          if (at[1] < 0.025) at = [at[0], 0.025 + 0.01 * s, at[2]];
          if (round === 0) at = add(before, unit(add(at, before, -1)), step);
        }
        direction = unit(add(at, before, -1));
        out = gradient(field, at);
      }
      const across = sideOf(direction, out, tangent);
      const swing = height * s * sin(start + waves * s * 2 * PI);
      rings.push({
        at: height > 0 ? add(at, across, swing) : at,
        out: unit(add(without(out, direction), out, 0.05)), across,
        halfWidth: halfWidth * (def.fine ? 1 - 0.8 * s : wide(s)), thickness: thickness * (def.fine ? 1 - 0.8 * s : max(0.15, wide(s))),
        reach: def.soft * length * s ** 1.15, gap: i === 0 ? 0 : max(0, field.distance(...at) - 0.2 * layer),
      });
    }
    return rings;
  }
}

/** Direction across a lock that follows the skin; upright hair is as wide as its place is long. */
function sideOf(direction: Vec3, out: Vec3, tangent: Vec3): Vec3 {
  const side = cross(out, direction);
  if (hypot(side[0], side[1], side[2]) > 0.35) return unit(side);
  return unit(without(tangent, direction));
}

/** Follows a ray from inside the body to its skin. Null if it does not start inside. */
function skinAt(field: CreatureField, from: Vec3, to: Vec3): Vec3 | null {
  let t = 0;
  let distance = field.distance(...from);
  if (distance > 0) return null;
  for (let i = 0; i < 40 && distance < -0.002; i++) {
    t += max(-distance * 0.85, 0.004);
    distance = field.distance(...add(from, to, t));
  }
  return add(from, to, t + min(0, -distance));
}

/** Direction away from the skin. */
function gradient(field: CreatureField, [x, y, z]: Vec3): Vec3 {
  const e = 0.012;
  const n0 = field.distance(x + e, y - e, z - e);
  const n1 = field.distance(x - e, y - e, z + e);
  const n2 = field.distance(x - e, y + e, z - e);
  const n3 = field.distance(x + e, y + e, z + e);
  return unit([n0 - n1 - n2 + n3, -n0 - n1 + n2 + n3, -n0 + n1 - n2 + n3]);
}

/** Rays around a polyline; it goes on straight beyond its ends. `zero` is the direction of angle 0. */
function path(points: readonly Vec3[], zero: Vec3): Pick<Ground, 'ray' | 'scale'> {
  const lengths = points.slice(1).map((p, i) => hypot(...add(p, points[i], -1)));
  const total = lengths.reduce((a, b) => a + b, 0);
  const at = (u: number): Vec3 => {
    let left = u * total;
    let i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    return add(points[i], add(points[i + 1], points[i], -1), left / (lengths[i] || 1));
  };
  return {
    scale: total,
    ray(u, angle) {
      const tangent = unit(add(at(u + 0.12), at(u - 0.12), -1));
      const top = unit(without(zero, tangent));
      const left = [1, 0, 0] as const;
      const side = unit(without(left, tangent));
      return { from: at(u), to: add([top[0] * cos(angle * RAD), top[1] * cos(angle * RAD), top[2] * cos(angle * RAD)], side, sin(angle * RAD)), tangent };
    },
  };
}

/** Rays from one point: `height` above the horizon, `yaw` from the front over the left side to the back, in degrees. */
function ball(center: Vec3): Pick<Ground, 'ray' | 'scale'> {
  return {
    scale: RAD,
    ray(height, yaw) {
      const [h, a] = [height * RAD, yaw * RAD];
      return { from: center, to: [sin(a) * cos(h), sin(h), cos(a) * cos(h)], tangent: [-sin(a) * sin(h), cos(h), -cos(a) * sin(h)] };
    },
  };
}

/** Gives the skin around the roots the colour and structure of the hair, so that nothing bald shows between the locks. `least` reaches the next vertex of a coarse mesh. */
function dye(mesh: CreatureMesh, stride: number, surface: number, locks: readonly Lock[], least: number): void {
  if (locks.length === 0) return;
  const { positions, surfaceWeights } = mesh;
  const roots = locks.map(({ rings: [{ at, halfWidth }], spacing }) => ({ at, radius: max(least, min(0.24, max(halfWidth * 1.5 + 0.03, 0.75 * spacing))) }));
  const low = [0, 1, 2].map((k) => min(...roots.map(({ at, radius }) => at[k] - radius)));
  const high = [0, 1, 2].map((k) => max(...roots.map(({ at, radius }) => at[k] + radius)));
  for (let v = 0; v < positions.length / 3; v++) {
    const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    if (x < low[0] || x > high[0] || y < low[1] || y > high[1] || z < low[2] || z > high[2]) continue;
    let near = Infinity;
    for (const { at, radius } of roots) near = min(near, ((at[0] - x) ** 2 + (at[1] - y) ** 2 + (at[2] - z) ** 2) / (radius * radius));
    if (near >= 1) continue;
    const t = min(1, 2.2 * (1 - sqrt(near)));
    const share = t * t * (3 - 2 * t);
    for (let s = 0; s < stride; s++) surfaceWeights[v * stride + s] *= 1 - share;
    surfaceWeights[v * stride + surface] += share;
  }
}

/** Finds the vertex next to a point without looking at all of them. */
class SkinIndex {
  private readonly cells = new Map<number, number[]>();
  private static readonly SIZE = 0.18;

  constructor(private readonly mesh: CreatureMesh, counts: (v: number) => boolean) {
    const { positions } = mesh;
    for (let v = 0; v < positions.length / 3; v++) {
      if (!counts(v)) continue;
      const key = this.key(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
      const list = this.cells.get(key);
      if (list) list.push(v);
      else this.cells.set(key, [v]);
    }
  }

  private key(x: number, y: number, z: number): number {
    const at = (v: number) => Math.floor(v / SkinIndex.SIZE) + 512;
    return (at(x) * 1024 + at(y)) * 1024 + at(z);
  }

  nearest([x, y, z]: Vec3): { v: number; distance: number } {
    const { positions } = this.mesh;
    const size = SkinIndex.SIZE;
    let best = 0;
    let least = Infinity;
    for (let reach = 1; least === Infinity && reach < 6; reach += 2) {
      for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) for (let k = -reach; k <= reach; k++) {
        for (const v of this.cells.get(this.key(x + i * size, y + j * size, z + k * size)) ?? []) {
          const d = (positions[v * 3] - x) ** 2 + (positions[v * 3 + 1] - y) ** 2 + (positions[v * 3 + 2] - z) ** 2;
          if (d < least) [best, least] = [v, d];
        }
      }
    }
    return { v: best, distance: sqrt(least) };
  }
}
