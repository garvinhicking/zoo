import { MOUTH_INSIDE, surfaceOf, type SurfaceId, type Vec3 } from '../catalog';
import { shapeDistance } from '../mesh/shapeDistance';
import type { Bone } from '../skeleton/build';
import { pieceDef, pieceField, type PieceDef } from './donor';
import { IDENTITY, add, arc, axisAngle, inverse, matrix, mirrorX, multiply, rotate, scale, sub, unit, type Quat } from './math';
import { mirrorsApart, type Hole, type PotatoPart, type PotatoPlan } from './plan';

/** The shader keeps bone numbers in a byte and the first matrices for other data. */
export const BONE_LIMIT = 240;
/** The 2D mode keeps the surfaces of a skin in the bits of one number. */
export const SURFACE_LIMIT = 32;
/** Grid at which holes are looked for on the skin; fine enough for a finger. */
const PROBE_CELL = 0.04;

/** One built part: a `PotatoPart` or its mirrored copy, placed in the world. */
export interface Piece {
  index: number;
  /** Id of the part; mirrored copies add `~` and which copy they are. */
  id: string;
  part: PotatoPart;
  def: PieceDef;
  /** Index of the carrying piece, -1 for the first. */
  parent: number;
  scale: number;
  /** Turn and place of the plug in the built creature. */
  turn: Quat;
  origin: Vec3;
  /** Whether the piece is a mirror image of what the plan describes. */
  mirrored: boolean;
  /** Bone at the plug, which carries all others of the piece. */
  core: number;
  /** Bone of the creature for every bone of the donor; bones of other parts lead to the core. */
  bones: Int16Array;
  /** All bones of the piece move as one, because the creature has too many. */
  rigid: boolean;
  /** Bone of the carrying piece on which this one hangs. */
  attach: number;
  /** Where the plug leaves the skin of the carrying piece, and in which direction; null for the first piece. */
  joint: { at: Vec3; dir: Vec3 } | null;
  /** Number of the creature's surface for every surface of the donor. */
  surfaces: Int8Array;
}

export interface PlacedHole {
  id: string;
  piece: number;
  bone: number;
  at: Vec3;
  dir: Vec3;
}

/** A creature in the pose in which it was put together. All rest rotations are identity, as for animals. */
export interface PotatoSkeleton {
  plan: PotatoPlan;
  pieces: Piece[];
  bones: Bone[];
  surfaces: SurfaceId[];
  holes: PlacedHole[];
}

/** Point of the donor in the built creature. */
export function toWorld({ def, turn, origin, scale: size }: Pick<Piece, 'def' | 'turn' | 'origin' | 'scale'>, p: Vec3): Vec3 {
  return add(origin, rotate(turn, scale(sub(p, def.plug), size)));
}

/** Point of the built creature in the coordinates of the donor of a piece. */
export function toDonor({ def, turn, origin, scale: size }: Pick<Piece, 'def' | 'turn' | 'origin' | 'scale'>, p: Vec3): Vec3 {
  return add(def.plug, scale(rotate(inverse(turn), sub(p, origin)), 1 / size));
}

/** A point of a plan in the coordinates of the donor: plans count from the plug and describe the unmirrored form. */
const fromPlan = (def: PieceDef, mirrored: boolean, at: Vec3): Vec3 => add(def.plug, mirrored ? mirrorX(at) : at);

/** Walks along `dir` to the skin of a part, from inside or outside; where the line misses it, to the nearest skin. Points are those of the donor. */
export function toSkin(def: PieceDef, from: Vec3, dir: Vec3): Vec3 {
  if (def.view.shapes.length === 0) return from;
  const field = pieceField(def, PROBE_CELL);
  const at = (p: Vec3) => field.distance(p[0], p[1], p[2]);
  let t = 0;
  let d = at(from);
  for (let i = 0; i < 48 && Math.abs(d) >= 1e-3; i++) {
    t = Math.min(4, Math.max(-4, t - d * 0.8));
    d = at(add(from, scale(dir, t)));
  }
  if (Math.abs(d) < 0.01 && Math.abs(t) < 3.9) return add(from, scale(dir, t));
  let p = from;
  for (let i = 0; i < 24; i++) {
    d = at(p);
    if (Math.abs(d) < 1e-3) break;
    const h = 0.01;
    const slope = unit([at([p[0] + h, p[1], p[2]]) - at([p[0] - h, p[1], p[2]]), at([p[0], p[1] + h, p[2]]) - at([p[0], p[1] - h, p[2]]), at([p[0], p[1], p[2] + h]) - at([p[0], p[1], p[2] - h])], dir);
    p = sub(p, scale(slope, d * 0.9));
  }
  return p;
}

/** Bone of the donor that moves a point of the part. */
function boneAt(def: PieceDef, p: Vec3): number {
  let [best, nearest] = [-1, Infinity];
  for (const shape of def.view.shapes) {
    const d = shapeDistance(shape, p[0], p[1], p[2]);
    if (d < nearest) [best, nearest] = [shape.bone, d];
  }
  return best;
}

/**
 * Turn and place of a part in a hole of a built piece, and where its ring lies on the skin. The hole is given as the piece
 * itself carries it: mirrored already if the piece is a mirror image. The workshop shows a part there before it is dropped.
 */
export function seat(parent: Piece, def: PieceDef, hole: Hole, degrees = 0, mirrored = parent.mirrored): { turn: Quat; origin: Vec3; at: Vec3; dir: Vec3 } {
  // Plans round directions, and a turn must not stretch anything.
  const dir = unit(rotate(parent.turn, hole.dir));
  const twist = ((degrees * Math.PI) / 180) * (mirrored ? -1 : 1);
  const turn = multiply(axisAngle(dir, twist), multiply(arc(rotate(parent.turn, def.axis), dir, rotate(parent.turn, def.hinge)), parent.turn));
  const inside = add(parent.def.plug, hole.at);
  return { turn, origin: toWorld(parent, inside), at: toWorld(parent, toSkin(parent.def, inside, hole.dir)), dir };
}

/** Order in which parts lose their own bones when there are too many: the smallest first, legs last. */
const STIFFENS = ['eye', 'horns', 'ear', 'nose', 'footFront', 'footHind', 'mouth', 'tail', 'skull', 'head', 'wing', 'legFront', 'legHind', 'body'];

/**
 * Puts all parts of a plan together. Every part is cut out of its donor and turned so that its plug
 * points out of its hole. `asFragment` allows a first part that is no belly: parts that somebody drags around.
 */
export function buildPotatoSkeleton(plan: PotatoPlan, asFragment = false): PotatoSkeleton {
  const pieces: Piece[] = [];
  const copies = new Map<string, number[]>();
  const place = (part: PotatoPart, parent: Piece | null, mirrored: boolean, hole: Hole | null, twin: string) => {
    const flipped = (part.flip === true) !== mirrored;
    const def = pieceDef(part.kind, part.species, flipped, part.bare === true);
    if (!def) return;
    const size = part.scale ?? 1;
    let turn: Quat = IDENTITY;
    let origin: Vec3 = [0, 0, 0];
    let joint: Piece['joint'] = null;
    let attach = -1;
    if (parent && hole) {
      const seated = seat(parent, def, hole, part.turn ?? 0, mirrored);
      ({ turn, origin } = seated);
      joint = { at: seated.at, dir: seated.dir };
      // Still a bone of the donor; it gets its number in the creature below.
      attach = boneAt(parent.def, add(parent.def.plug, hole.at));
    }
    const piece: Piece = {
      index: pieces.length, id: part.id + (twin.includes('1') ? `~${twin}` : ''), part, def, parent: parent?.index ?? -1, scale: size, turn, origin, mirrored,
      core: -1, bones: new Int16Array(def.view.bones.length), rigid: false, attach, joint, surfaces: new Int8Array(def.surfaces.length),
    };
    pieces.push(piece);
    copies.set(part.id, [...(copies.get(part.id) ?? []), piece.index]);
  };
  plan.parts.forEach((part, i) => {
    if (i === 0) {
      if (part.kind === 'body' || asFragment) place(part, null, false, null, '');
      return;
    }
    for (const index of copies.get(part.on ?? '') ?? []) {
      const parent = pieces[index];
      const twin = parent.id.split('~')[1] ?? '';
      const hole: Hole = parent.mirrored ? { at: mirrorX(part.at!), dir: mirrorX(part.dir!) } : { at: part.at!, dir: part.dir! };
      // A copy in the same place would only cost time.
      const apart = mirrorsApart(part);
      place(part, parent, parent.mirrored, hole, apart ? `${twin}0` : twin);
      if (apart) place(part, parent, !parent.mirrored, { at: mirrorX(hole.at), dir: mirrorX(hole.dir) }, `${twin}1`);
    }
  });

  // --- bones: a core at every plug, then those of the donor ---
  let count = pieces.reduce((sum, { def }) => sum + 1 + def.bones.length, 0);
  for (const kind of STIFFENS) {
    for (let i = pieces.length - 1; i > 0 && count > BONE_LIMIT; i--) {
      if (pieces[i].def.kind !== kind || pieces[i].rigid) continue;
      pieces[i].rigid = true;
      count -= pieces[i].def.bones.length;
    }
  }
  // Even one bone per piece can be too many: the last ones then hang on the bone that carries them.
  let coreless = Math.max(0, count - BONE_LIMIT);
  const bones: Bone[] = [];
  for (const piece of pieces) {
    const { def, id } = piece;
    const carrier = pieces[piece.parent];
    const carried = !carrier ? -1 : piece.attach < 0 ? carrier.core : carrier.bones[piece.attach];
    piece.attach = carried;
    if (piece.index > 0 && coreless > 0 && pieces.length - piece.index <= count - BONE_LIMIT) {
      piece.core = carried;
      coreless--;
    } else {
      piece.core = bones.length;
      bones.push({ name: `${id}:core`, parent: carried, rest: piece.origin });
    }
    piece.bones.fill(piece.core);
    if (piece.rigid) continue;
    for (const donorBone of def.bones) {
      const { name, parent, rest } = def.view.bones[donorBone];
      piece.bones[donorBone] = bones.length;
      bones.push({ name: `${id}:${name}`, parent: def.bones.includes(parent) ? piece.bones[parent] : piece.core, rest: toWorld(piece, rest) });
    }
  }

  // --- surfaces of all donors in one list ---
  const surfaces: SurfaceId[] = [MOUTH_INSIDE];
  const colorOf = (id: SurfaceId) => surfaceOf(id).color;
  const gap = (a: number, b: number) => Math.abs((a >> 16) - (b >> 16)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs((a & 255) - (b & 255));
  for (const piece of pieces) {
    const used = new Set(piece.def.view.shapes.map((shape) => shape.surface));
    piece.def.surfaces.forEach((id, i) => {
      if (!used.has(id) && id !== MOUTH_INSIDE) return;
      let at = surfaces.indexOf(id);
      if (at < 0 && surfaces.length < SURFACE_LIMIT) at = surfaces.push(id) - 1;
      // No room left: the most similar colour stands in.
      if (at < 0) at = surfaces.reduce((best, other, k) => (k > 0 && gap(colorOf(other), colorOf(id)) < gap(colorOf(surfaces[best]), colorOf(id)) ? k : best), 1);
      piece.surfaces[i] = at;
    });
  }

  const holes = (plan.holes ?? []).flatMap((free) => (copies.get(free.on) ?? []).slice(0, 1).map((index): PlacedHole => {
    const piece = pieces[index];
    const inside = fromPlan(piece.def, false, free.at);
    const bone = boneAt(piece.def, inside);
    return { id: free.id, piece: index, bone: bone < 0 ? piece.core : piece.bones[bone], at: toWorld(piece, toSkin(piece.def, inside, free.dir)), dir: rotate(piece.turn, free.dir) };
  }));

  const skeleton: PotatoSkeleton = { plan, pieces, bones, surfaces, holes };
  settle(skeleton);
  return skeleton;
}

/** Lowest point of a piece in the world. */
function lowest(piece: Piece): number {
  const m = matrix(piece.turn);
  const upright = m[4] > 0.9;
  let low = Infinity;
  for (const shape of piece.def.view.shapes) {
    for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
      const radius = shape.kind === 'capsule' ? Math.max(...shape.radii) : Math.hypot(m[3] * shape.radii[0], m[4] * shape.radii[1], m[5] * shape.radii[2]);
      const bottom = toWorld(piece, p)[1] - radius * piece.scale;
      // The donor is cut at its own ground, which gives a standing leg its flat sole.
      low = Math.min(low, upright ? Math.max(bottom, toWorld(piece, [p[0], 0, p[2]])[1] - 0.02) : bottom);
    }
  }
  for (const p of piece.def.outline) {
    const bottom = toWorld(piece, p)[1] - 0.02 * piece.scale;
    // Fine things end at the ground of the donor as well: a tail that trails in its grass does not lift the feet.
    low = Math.min(low, upright ? Math.max(bottom, toWorld(piece, [p[0], 0, p[2]])[1] - 0.02) : bottom);
  }
  if (!Number.isFinite(low)) low = piece.origin[1] - piece.def.reach * piece.scale * 0.5;
  return low;
}

/** Lifts everything so that the lowest point lies on the ground. */
function settle(skeleton: PotatoSkeleton): void {
  if (skeleton.pieces.length === 0) return;
  const lift = -Math.min(...skeleton.pieces.map(lowest));
  const up = (p: Vec3): Vec3 => [p[0], p[1] + lift, p[2]];
  for (const piece of skeleton.pieces) {
    piece.origin = up(piece.origin);
    if (piece.joint) piece.joint = { ...piece.joint, at: up(piece.joint.at) };
  }
  for (const bone of skeleton.bones) bone.rest = up(bone.rest);
  for (const hole of skeleton.holes) hole.at = up(hole.at);
}

/** A hole in the words of a plan for a point and a direction of the built creature. */
export function holeAt(piece: Piece, at: Vec3, dir: Vec3): Hole {
  const local = sub(toDonor(piece, at), piece.def.plug);
  const turned = rotate(inverse(piece.turn), dir);
  return { at: piece.mirrored ? mirrorX(local) : local, dir: unit(piece.mirrored ? mirrorX(turned) : turned) };
}
