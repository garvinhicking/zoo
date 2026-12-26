import type { Vec3 } from '../catalog';
import type { PieceDef } from './donor';
import { suggestHole, uprightTurn } from './holes';
import { cross, dot, length, rotate, scale, sub, unit } from './math';
import { subtreeOf, type Hole, type PotatoPlan } from './plan';
import { holeAt, type PotatoSkeleton } from './skeleton';
import type { PotatoBuild } from './skin';

/**
 * What the workshop asks about a built creature. Everything counts in the pose in which the creature was put
 * together (`PotatoPoser.frozen`), which is how it stands while somebody builds.
 */

/** A line of sight: where a finger points into the world. */
export interface Ray {
  from: Vec3;
  dir: Vec3;
}

export interface SkinHit {
  /** Index of the piece in the skeleton and id of its part in the plan. */
  piece: number;
  part: string;
  at: Vec3;
  /** Direction of the skin, pointing outwards. */
  normal: Vec3;
  /** Distance along the ray. */
  distance: number;
  /** Whether the finger is on an eye, a wing or another detail instead of the skin. */
  detail: boolean;
}

interface Index {
  /** Ball around the vertices of every piece, for skin and details. */
  balls: { centre: Vec3; radius: number }[][];
  /** Piece of every triangle. */
  owners: Uint16Array[];
}

const indexes = new WeakMap<PotatoBuild, Index>();

function indexOf(build: PotatoBuild): Index {
  let index = indexes.get(build);
  if (index) return index;
  const count = build.skeleton.pieces.length;
  const meshes: [Float32Array, Uint32Array, Uint16Array][] = [
    [build.mesh.positions, build.mesh.indices, build.owners],
    [build.details.positions, build.details.indices, build.detailOwners],
  ];
  index = { balls: [], owners: [] };
  for (const [positions, indices, owners] of meshes) {
    const min = Array.from({ length: count }, () => [Infinity, Infinity, Infinity]);
    const max = Array.from({ length: count }, () => [-Infinity, -Infinity, -Infinity]);
    for (let v = 0; v < owners.length; v++) {
      for (let a = 0; a < 3; a++) {
        min[owners[v]][a] = Math.min(min[owners[v]][a], positions[v * 3 + a]);
        max[owners[v]][a] = Math.max(max[owners[v]][a], positions[v * 3 + a]);
      }
    }
    index.balls.push(min.map((low, i) => ({
      centre: [(low[0] + max[i][0]) / 2, (low[1] + max[i][1]) / 2, (low[2] + max[i][2]) / 2] as Vec3,
      radius: Number.isFinite(low[0]) ? Math.hypot(max[i][0] - low[0], max[i][1] - low[1], max[i][2] - low[2]) / 2 : -1,
    })));
    const triangles = new Uint16Array(indices.length / 3);
    for (let t = 0; t < triangles.length; t++) triangles[t] = owners[indices[t * 3]];
    index.owners.push(triangles);
  }
  indexes.set(build, index);
  return index;
}

/** Pieces of a part and of everything that hangs on it, mirrored copies included: what comes along when it is pulled off. */
export function piecesOf(skeleton: PotatoSkeleton, id: string): number[] {
  const ids = new Set(subtreeOf(skeleton.plan, id).map((part) => part.id));
  return skeleton.pieces.flatMap((piece) => (ids.has(piece.part.id) ? [piece.index] : []));
}

/** Ids of the part and of everything that hangs on it. */
export const comesAlong = (plan: PotatoPlan, id: string): string[] => subtreeOf(plan, id).map((part) => part.id);

/**
 * The nearest point under a finger. `except` leaves pieces out, such as those that are being dragged;
 * `details` decides whether eyes, wings and feathers count, which have no skin to put a hole on.
 */
export function pick(build: PotatoBuild, ray: Ray, options: { except?: readonly number[]; details?: boolean } = {}): SkinHit | null {
  const index = indexOf(build);
  const dir = unit(ray.dir);
  const [ox, oy, oz] = ray.from;
  const [dx, dy, dz] = dir;
  const skip = new Set(options.except ?? []);
  let best: SkinHit | null = null;
  const meshes: [Float32Array, Uint32Array][] = [[build.mesh.positions, build.mesh.indices]];
  if (options.details !== false) meshes.push([build.details.positions, build.details.indices]);
  meshes.forEach(([positions, indices], m) => {
    // Only pieces whose ball the ray passes need a closer look.
    const near = index.balls[m].map(({ centre, radius }, piece) => {
      if (radius < 0 || skip.has(piece)) return false;
      const to = sub(centre, ray.from);
      const along = dot(to, dir);
      return dot(to, to) - along * along <= radius * radius && along > -radius;
    });
    const owners = index.owners[m];
    for (let t = 0; t < owners.length; t++) {
      if (!near[owners[t]]) continue;
      const [a, b, c] = [indices[t * 3] * 3, indices[t * 3 + 1] * 3, indices[t * 3 + 2] * 3];
      const [ax, ay, az] = [positions[a], positions[a + 1], positions[a + 2]];
      const [e1x, e1y, e1z] = [positions[b] - ax, positions[b + 1] - ay, positions[b + 2] - az];
      const [e2x, e2y, e2z] = [positions[c] - ax, positions[c + 1] - ay, positions[c + 2] - az];
      const [px, py, pz] = [dy * e2z - dz * e2y, dz * e2x - dx * e2z, dx * e2y - dy * e2x];
      const det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const [tx, ty, tz] = [ox - ax, oy - ay, oz - az];
      const u = (tx * px + ty * py + tz * pz) / det;
      if (u < 0 || u > 1) continue;
      const [qx, qy, qz] = [ty * e1z - tz * e1y, tz * e1x - tx * e1z, tx * e1y - ty * e1x];
      const v = (dx * qx + dy * qy + dz * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const distance = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (distance <= 0 || (best && distance >= best.distance)) continue;
      let normal = unit(cross([e1x, e1y, e1z], [e2x, e2y, e2z]));
      if (dot(normal, dir) > 0) normal = scale(normal, -1);
      const piece = owners[t];
      best = { piece, part: build.skeleton.pieces[piece].part.id, at: [ox + dx * distance, oy + dy * distance, oz + dz * distance], normal, distance, detail: m === 1 };
    }
  });
  return best;
}

/** The part under a finger, or null. Mirrored copies answer with the id of their part. */
export const partAt = (build: PotatoBuild, ray: Ray, except: readonly number[] = []): string | null => pick(build, ray, { except })?.part ?? null;

export interface Socket {
  kind: 'hole' | 'plug';
  /** Id of the free hole, or of the part whose plug or occupied hole this is. */
  id: string;
  /** Piece that carries the hole or owns the plug. */
  piece: number;
  at: Vec3;
  /** Direction in which a part leaves the hole, or in which a plug points. */
  dir: Vec3;
  /** Radius of the ring in metres. */
  radius: number;
  /** A hole in which nothing sits, or the plug of a part that is not plugged in. */
  free: boolean;
}

/** All holes and plugs of a creature. Free ones are what the workshop lights up while a part is dragged. */
export function sockets(skeleton: PotatoSkeleton): Socket[] {
  const list: Socket[] = skeleton.holes.map((hole) => ({ kind: 'hole', id: hole.id, piece: hole.piece, at: hole.at, dir: hole.dir, radius: 0.085, free: true }));
  for (const piece of skeleton.pieces) {
    const radius = piece.def.radius * piece.scale;
    if (piece.joint) list.push({ kind: 'hole', id: piece.id, piece: piece.parent, at: piece.joint.at, dir: piece.joint.dir, radius, free: false });
    list.push({ kind: 'plug', id: piece.id, piece: piece.index, at: piece.origin, dir: rotate(piece.turn, scale(piece.def.axis, -1)), radius, free: piece.parent < 0 && piece.def.kind !== 'body' });
  }
  return list;
}

/**
 * Place of a point on the screen in pixels from the top left, and its depth (below 1 is in front of the far plane,
 * negative `w` is behind the camera). `viewProjection` are the 16 numbers of projection times view, columns first, as three.js keeps them.
 */
export function onScreen(point: Vec3, viewProjection: ArrayLike<number>, width: number, height: number): { x: number; y: number; depth: number; visible: boolean } {
  const m = viewProjection;
  const [x, y, z] = point;
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  const nx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
  const ny = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
  const depth = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
  return { x: (nx * 0.5 + 0.5) * width, y: (0.5 - ny * 0.5) * height, depth, visible: w > 0 && Math.abs(nx) <= 1 && Math.abs(ny) <= 1 && depth < 1 };
}

export interface Snap {
  /** Part that would carry the dropped one, and the hole in the words of the plan. */
  on: string;
  hole: Hole;
  /** Degrees by which the part is turned in the hole so that it stands upright. */
  turn: number;
  /** Free hole that is used up, to be removed from the plan. */
  viaHole: string | null;
  /** Where the plug would sit and the ring would lie in the built creature, for the glow. */
  at: Vec3;
  dir: Vec3;
  piece: number;
}

/** A finger within this distance of a free hole drops its part there, in metres at the hole. */
export const SNAP_RADIUS = 0.3;

/**
 * Where a part would go if the finger let go now: into the nearest free hole close to the line of sight,
 * else onto the skin under the finger in the direction that suits the part. Null where nothing is.
 */
export function bestSnap(build: PotatoBuild, ray: Ray, part: PieceDef, size = 1, except: readonly number[] = []): Snap | null {
  const { skeleton } = build;
  const dir = unit(ray.dir);
  const skip = new Set(except);
  const hit = pick(build, ray, { except, details: false });
  let nearest: { socket: Socket; off: number } | null = null;
  for (const socket of sockets(skeleton)) {
    if (socket.kind !== 'hole' || !socket.free || skip.has(socket.piece)) continue;
    const to = sub(socket.at, ray.from);
    const along = dot(to, dir);
    // Holes on the far side of the creature are not meant.
    if (along <= 0 || (hit && along > hit.distance + 0.5)) continue;
    const off = length(sub(to, scale(dir, along)));
    if (off <= Math.max(SNAP_RADIUS, socket.radius * 2) && (!nearest || off < nearest.off)) nearest = { socket, off };
  }
  if (nearest) {
    const { socket } = nearest;
    const piece = skeleton.pieces[socket.piece];
    const free = skeleton.plan.holes?.find((hole) => hole.id === socket.id);
    if (free) return { on: piece.part.id, hole: { at: free.at, dir: free.dir }, turn: uprightTurn(piece, socket.dir, part), viaHole: socket.id, at: socket.at, dir: socket.dir, piece: piece.index };
  }
  if (!hit) return null;
  const piece = skeleton.pieces[hit.piece];
  const suggested = suggestHole(piece, hit.at, hit.normal, part, size);
  const out = rotate(piece.turn, piece.mirrored ? [-suggested.hole.dir[0], suggested.hole.dir[1], suggested.hole.dir[2]] : suggested.hole.dir);
  return { on: piece.part.id, hole: suggested.hole, turn: suggested.turn, viaHole: null, at: hit.at, dir: out, piece: piece.index };
}

/** A hole in the words of the plan for a point on the skin, for holes that somebody places or moves by hand. */
export const holeFor = (build: PotatoBuild, hit: SkinHit): { on: string; hole: Hole } => {
  const piece = build.skeleton.pieces[hit.piece];
  return { on: piece.part.id, hole: holeAt(piece, hit.at, hit.normal) };
};
