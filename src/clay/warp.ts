import type { Skeleton } from '../skeleton/build';
import { AT_STEPS, CLAY_KINDS, MAX_RADIUS, MIN_RADIUS, WAY_STEPS, radiusOf, unpackUp, type Clay, type ClayKind, type ClayStroke } from './clay';

/**
 * Moves the finished skin by the strokes of the clay.
 *
 * Every stroke is a ball of soft clay that travels along a short way and takes along what it touches: fully in its
 * middle, not at all at its edge. The way is walked in steps so small that the ball can never fold the room around it.
 * Space is only ever bent, never torn or turned inside out; that is why a skin that was closed and did not cut itself
 * stays so after any number of strokes, whatever its mesh looks like.
 *
 * - `bulge` and `pull` move the clay by the plain ball.
 * - `dent` pushes in with a ball that raises a low rim around the hole, so most of the mass stays.
 * - `pull` also takes a little mass along the skin: a shallow hollow where the finger started, a low hill where it ends.
 *
 * The ground is a mirror: every ball has a twin below it that pushes the other way. So the plane on which the animal
 * stands stays exactly where it is, soles stay flat, and nothing is kneaded into the ground.
 */

/** Share of the radius that one step of each kind may go; with it the room keeps its orientation, see the test "never folds". */
const STEP: Record<ClayKind, number> = { dent: 0.17, bulge: 0.2, pull: 0.15 };
/** Near the ground two balls add up. */
const STEP_AT_GROUND = 0.5;
/** How much of a dent comes up again as a rim: 5 would be all of it. */
export const RIM = 3.6;
/** Height of the hill that a pull leaves at its end, as a share of the radius. */
export const CARRIED = 0.14;
/**
 * No point of the skin ends further than `REACH` metres from where it was built. Up to `REACH_FREE` nothing holds it
 * back; the kneader stops before that (`Kneader`), so only clay that nobody has kneaded by hand ever gets there.
 */
export const REACH = 2;
export const REACH_FREE = 1.5;

/** A stroke in the measures of the built animal. */
/** The middle of a ball stays this share of its radius above the ground, or as high as it began. */
export const KEEP_ABOVE = 0.45;

export interface Sweep {
  kind: number;
  cx: number; cy: number; cz: number;
  radius: number;
  vx: number; vy: number; vz: number;
  nx: number; ny: number; nz: number;
  steps: number;
  /** Whether the ball can reach the ground. */
  mirror: boolean;
}

export interface PartBox {
  center: [number, number, number];
  half: [number, number, number];
  /** One length for the whole part: radii follow it. */
  scale: number;
  /**
   * Directions of the three sides of the box, for a part that can be plugged in anywhere: nine numbers, the first three
   * are the direction of its first side. Missing for a box along the axes of the world, as all animals have them.
   */
  axes?: readonly number[];
}

/** A direction told in the sides of a box, in the world. */
export function fromBox({ axes }: PartBox, [x, y, z]: readonly number[]): [number, number, number] {
  if (!axes) return [x, y, z];
  return [axes[0] * x + axes[3] * y + axes[6] * z, axes[1] * x + axes[4] * y + axes[7] * z, axes[2] * x + axes[5] * y + axes[8] * z];
}

/** A direction of the world, told in the sides of a box. */
export function toBox({ axes }: PartBox, [x, y, z]: readonly number[]): [number, number, number] {
  if (!axes) return [x, y, z];
  return [axes[0] * x + axes[1] * y + axes[2] * z, axes[3] * x + axes[4] * y + axes[5] * z, axes[6] * x + axes[7] * y + axes[8] * z];
}

/**
 * Box around the shapes of every part that has any. Clay is told in these measures, so it follows a part that grows or
 * moves. Whoever builds bodies in another way only has to give such boxes under the names of its parts.
 */
export function partBoxes({ shapes }: Pick<Skeleton, 'shapes'>): Map<string, PartBox> {
  const bounds = new Map<string, { min: number[]; max: number[] }>();
  for (const shape of shapes) {
    let entry = bounds.get(shape.part);
    if (!entry) bounds.set(shape.part, (entry = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }));
    const points = shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center];
    const wide = Math.max(shape.radii[0], shape.radii[1]);
    for (const p of points) {
      for (let a = 0; a < 3; a++) {
        const r = shape.kind === 'capsule' ? wide : shape.radii[a];
        entry.min[a] = Math.min(entry.min[a], p[a] - r);
        entry.max[a] = Math.max(entry.max[a], p[a] + r);
      }
    }
  }
  const boxes = new Map<string, PartBox>();
  for (const [slot, { min, max }] of bounds) {
    const half = [0, 1, 2].map((a) => Math.max(0.04, (max[a] - min[a]) / 2)) as [number, number, number];
    boxes.set(slot, { center: [0, 1, 2].map((a) => (min[a] + max[a]) / 2) as [number, number, number], half, scale: Math.cbrt(half[0] * half[1] * half[2]) });
  }
  return boxes;
}

const clampRadius = (radius: number) => Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, radius));

/** Radius in metres of a stroke on its part. */
export const radiusOn = (box: PartBox, size: number): number => clampRadius(radiusOf(size) * box.scale);

/** A stroke on its part as it is now; null if the animal has no such part. */
export function sweepOf(stroke: ClayStroke, boxes: Map<string, PartBox>): Sweep | null {
  const box = boxes.get(stroke.part);
  if (!box) return null;
  const radius = radiusOn(box, stroke.size);
  const from = fromBox(box, [0, 1, 2].map((a) => (stroke.at[a] / AT_STEPS) * box.half[a]));
  const [cx, cy, cz] = [0, 1, 2].map((a) => box.center[a] + from[a]);
  const [vx, down, vz] = fromBox(box, stroke.way.map((v) => (v / WAY_STEPS) * radius));
  // The ball slides along the ground instead of diving into it; clay below it would be pressed to nothing.
  const vy = Math.max(down, Math.min(cy, KEEP_ABOVE * radius) - cy);
  const [nx, ny, nz] = stroke.kind === 'pull' ? fromBox(box, unpackUp(stroke.up ?? [0, 0])) : [0, 0, 0];
  const length = Math.hypot(vx, vy, vz);
  const lowest = Math.min(cy, cy + vy) - radius;
  const mirror = lowest < 0;
  const step = STEP[stroke.kind] * radius * (mirror ? STEP_AT_GROUND : 1);
  return { kind: CLAY_KINDS.indexOf(stroke.kind), cx, cy, cz, radius, vx, vy, vz, nx, ny, nz, steps: Math.max(1, Math.ceil(length / step)), mirror };
}

export function sweepsOf(skeleton: Pick<Skeleton, 'shapes'>, clay: Clay): Sweep[] {
  const boxes = partBoxes(skeleton);
  return clay.flatMap((stroke) => sweepOf(stroke, boxes) ?? []);
}

/** Squared distance of a point to the way of a ball. */
function toWay(s: Sweep, x: number, y: number, z: number): number {
  const [px, py, pz] = [x - s.cx, y - s.cy, z - s.cz];
  const length2 = s.vx * s.vx + s.vy * s.vy + s.vz * s.vz;
  const t = length2 > 0 ? Math.min(1, Math.max(0, (px * s.vx + py * s.vy + pz * s.vz) / length2)) : 0;
  const [dx, dy, dz] = [px - s.vx * t, py - s.vy * t, pz - s.vz * t];
  return dx * dx + dy * dy + dz * dz;
}

// Scratch space of `step`: what one ball does to one point.
let moveX = 0, moveY = 0, moveZ = 0;
const J = new Float64Array(9);

/** Adds the push of one ball at one place to `move` and its slope to `J`. */
function push(kind: number, qx: number, qy: number, qz: number, radius: number, dx: number, dy: number, dz: number, nx: number, ny: number, nz: number): void {
  const r2 = radius * radius;
  const u = (qx * qx + qy * qy + qz * qz) / r2;
  if (u >= 1) return;
  const k = 1 - u;
  let f: number;
  /** Slope of f is `slope` times q. */
  let slope: number;
  if (kind === 0) {
    f = k * k * k * (1 - RIM * u);
    slope = (-2 * k * k * (3 * (1 - RIM * u) + RIM * k)) / r2;
  } else {
    // Flat in the middle, so that whatever is pulled out ends round and not in a point.
    const w = 1 - u * u;
    f = w * w * w;
    slope = (-12 * u * w * w) / r2;
  }
  moveX += dx * f;
  moveY += dy * f;
  moveZ += dz * f;
  const [bx, by, bz] = [slope * qx, slope * qy, slope * qz];
  J[0] += dx * bx; J[1] += dx * by; J[2] += dx * bz;
  J[3] += dy * bx; J[4] += dy * by; J[5] += dy * bz;
  J[6] += dz * bx; J[7] += dz * by; J[8] += dz * bz;
  if (kind !== 2) return;
  // The share of the step along the skin carries mass: less behind the ball, more ahead of it.
  const along = dx * nx + dy * ny + dz * nz;
  const [tx, ty, tz] = [dx - nx * along, dy - ny * along, dz - nz * along];
  const tq = tx * qx + ty * qy + tz * qz;
  const w = 1 - u * u;
  const a = (12 * CARRIED * u * w * w) / radius;
  const g = a * tq;
  moveX += nx * g;
  moveY += ny * g;
  moveZ += nz * g;
  const b = (24 * CARRIED * w * (1 - 5 * u * u) * tq) / (radius * r2);
  const [gx, gy, gz] = [a * tx + b * qx, a * ty + b * qy, a * tz + b * qz];
  J[0] += nx * gx; J[1] += nx * gy; J[2] += nx * gz;
  J[3] += ny * gx; J[4] += ny * gy; J[5] += ny * gz;
  J[6] += nz * gx; J[7] += nz * gy; J[8] += nz * gz;
}

/**
 * Lets one stroke act on points `from` to `to`. `rest` holds where they were built, which bounds how far they can go.
 * Normals are turned with the skin and stay of length 1. Returns how many points have moved. `only` names the points
 * to look at, for a stroke that is tried again and again while a finger holds it.
 */
export function applySweep(s: Sweep, positions: Float32Array, normals: Float32Array, rest: Float32Array, from = 0, to = positions.length / 3, only?: Uint32Array, onlyCount = 0): number {
  const r2 = s.radius * s.radius;
  const [dx, dy, dz] = [s.vx / s.steps, s.vy / s.steps, s.vz / s.steps];
  let count = 0;
  const end = only ? onlyCount : to;
  for (let k = only ? 0 : from; k < end; k++) {
    const i = only ? only[k] : k;
    const at = i * 3;
    let [x, y, z] = [positions[at], positions[at + 1], positions[at + 2]];
    if (toWay(s, x, y, z) >= r2 && !(s.mirror && toWay(s, x, -y, z) < r2)) continue;
    let [nx, ny, nz] = [normals[at], normals[at + 1], normals[at + 2]];
    let touched = false;
    for (let step = 0; step < s.steps; step++) {
      const [cx, cy, cz] = [s.cx + dx * step, s.cy + dy * step, s.cz + dz * step];
      moveX = moveY = moveZ = 0;
      J[0] = J[4] = J[8] = 1;
      J[1] = J[2] = J[3] = J[5] = J[6] = J[7] = 0;
      push(s.kind, x - cx, y - cy, z - cz, s.radius, dx, dy, dz, s.nx, s.ny, s.nz);
      if (s.mirror) push(s.kind, x - cx, y + cy, z - cz, s.radius, dx, -dy, dz, s.nx, -s.ny, s.nz);
      if (moveX === 0 && moveY === 0 && moveZ === 0) continue;
      x += moveX;
      y += moveY;
      z += moveZ;
      // Normals follow with the transposed inverse, which is the matrix of cofactors but for its length.
      const [mx, my, mz] = [
        (J[4] * J[8] - J[5] * J[7]) * nx + (J[5] * J[6] - J[3] * J[8]) * ny + (J[3] * J[7] - J[4] * J[6]) * nz,
        (J[2] * J[7] - J[1] * J[8]) * nx + (J[0] * J[8] - J[2] * J[6]) * ny + (J[1] * J[6] - J[0] * J[7]) * nz,
        (J[1] * J[5] - J[2] * J[4]) * nx + (J[2] * J[3] - J[0] * J[5]) * ny + (J[0] * J[4] - J[1] * J[3]) * nz,
      ];
      const length = Math.hypot(mx, my, mz);
      if (length > 1e-9) [nx, ny, nz] = [mx / length, my / length, mz / length];
      touched = true;
    }
    if (!touched) continue;
    positions[at] = x;
    // Rounding must not lift a sole or sink it.
    positions[at + 1] = rest[at + 1] <= 0 ? rest[at + 1] : Math.max(0, y);
    positions[at + 2] = z;
    normals[at] = nx;
    normals[at + 1] = ny;
    normals[at + 2] = nz;
    count++;
  }
  return count;
}

/** Indices of the points that a stroke can move, written to `out`; returns their number. */
export function reachOf(s: Sweep, positions: Float32Array, out: Uint32Array, from = 0, to = positions.length / 3): number {
  const r2 = s.radius * s.radius;
  let count = 0;
  for (let i = from; i < to; i++) {
    const [x, y, z] = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    if (toWay(s, x, y, z) < r2 || (s.mirror && toWay(s, x, -y, z) < r2)) out[count++] = i;
  }
  return count;
}

/**
 * Small things on the skin, such as eyes, teeth, claws and single hairs: clay carries each of them along as a whole and
 * turns it with the skin below, but does not bend it. Larger ones, such as tusks and feathers, are kneaded like skin.
 */
export interface Pieces {
  /** For every point of the details the number of its piece, or -1 if it is kneaded on its own. */
  of: Int32Array;
  /** Points of piece p: `points[first[p]]` up to `points[first[p + 1] - 1]`. */
  first: Uint32Array;
  points: Uint32Array;
}

/** Things up to this many metres across keep their form. */
export const WHOLE = 0.3;

export function piecesOf(positions: Float32Array, indices: ArrayLike<number>): Pieces {
  const count = positions.length / 3;
  const parent = new Int32Array(count).map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let i = 0; i < indices.length; i += 3) {
    const a = find(indices[i]);
    for (const other of [indices[i + 1], indices[i + 2]]) {
      const b = find(other);
      if (a !== b) parent[b] = a;
    }
  }
  // Extent of every connected thing.
  const low = new Float32Array(count * 3).fill(Infinity);
  const high = new Float32Array(count * 3).fill(-Infinity);
  const members = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const root = find(i);
    members[root]++;
    for (let a = 0; a < 3; a++) {
      const v = positions[i * 3 + a];
      if (v < low[root * 3 + a]) low[root * 3 + a] = v;
      if (v > high[root * 3 + a]) high[root * 3 + a] = v;
    }
  }
  const of = new Int32Array(count).fill(-1);
  const number = new Int32Array(count).fill(-1);
  const sizes: number[] = [];
  for (let i = 0; i < count; i++) {
    const root = find(i);
    if (number[root] === -1) {
      const across = Math.hypot(high[root * 3] - low[root * 3], high[root * 3 + 1] - low[root * 3 + 1], high[root * 3 + 2] - low[root * 3 + 2]);
      number[root] = across <= WHOLE && members[root] > 1 ? sizes.push(members[root]) - 1 : -2;
    }
    if (number[root] >= 0) of[i] = number[root];
  }
  const first = new Uint32Array(sizes.length + 1);
  for (let p = 0; p < sizes.length; p++) first[p + 1] = first[p] + sizes[p];
  const points = new Uint32Array(first[sizes.length]);
  const filled = first.slice(0, sizes.length);
  for (let i = 0; i < count; i++) if (of[i] >= 0) points[filled[of[i]]++] = i;
  return { of, first, points };
}

const centre = new Float64Array(3);
function centreOf(pieces: Pieces, piece: number, positions: Float32Array): void {
  centre[0] = centre[1] = centre[2] = 0;
  const [from, to] = [pieces.first[piece], pieces.first[piece + 1]];
  for (let k = from; k < to; k++) {
    const at = pieces.points[k] * 3;
    centre[0] += positions[at];
    centre[1] += positions[at + 1];
    centre[2] += positions[at + 2];
  }
  centre[0] /= to - from;
  centre[1] /= to - from;
  centre[2] /= to - from;
}

/**
 * Indices of the points of details that a stroke moves, written to `out`: first those that are kneaded on their own,
 * then piece by piece those that go as a whole, which depends on the middle of the piece alone.
 */
export function reachOfDetails(s: Sweep, positions: Float32Array, pieces: Pieces, out: Uint32Array): { loose: number; all: number } {
  const r2 = s.radius * s.radius;
  let count = 0;
  for (let i = 0; i < pieces.of.length; i++) {
    if (pieces.of[i] >= 0) continue;
    const [x, y, z] = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    if (toWay(s, x, y, z) < r2 || (s.mirror && toWay(s, x, -y, z) < r2)) out[count++] = i;
  }
  const loose = count;
  for (let p = 0; p + 1 < pieces.first.length; p++) {
    centreOf(pieces, p, positions);
    if (!(toWay(s, centre[0], centre[1], centre[2]) < r2 || (s.mirror && toWay(s, centre[0], -centre[1], centre[2]) < r2))) continue;
    for (let k = pieces.first[p]; k < pieces.first[p + 1]; k++) out[count++] = pieces.points[k];
  }
  return { loose, all: count };
}

/** Width in metres over which the turn of the skin below a piece is measured. */
const PROBE = 0.02;
const probes = new Float32Array(12);
const probeNormals = new Float32Array(12);
const probeRest = new Float32Array(12).fill(1);

/** Lets one stroke act on the points of details that `reachOfDetails` has found. */
export function applySweepToDetails(s: Sweep, positions: Float32Array, normals: Float32Array, rest: Float32Array, pieces: Pieces, only: Uint32Array, loose: number, all: number): void {
  applySweep(s, positions, normals, rest, 0, 0, only, loose);
  for (let k = loose; k < all; ) {
    const piece = pieces.of[only[k]];
    const [from, to] = [pieces.first[piece], pieces.first[piece + 1]];
    k += to - from;
    centreOf(pieces, piece, positions);
    const [cx, cy, cz] = centre;
    for (let q = 0; q < 4; q++) {
      probes[q * 3] = cx + (q === 1 ? PROBE : 0);
      probes[q * 3 + 1] = cy + (q === 2 ? PROBE : 0);
      probes[q * 3 + 2] = cz + (q === 3 ? PROBE : 0);
    }
    if (applySweep(s, probes, probeNormals, probeRest) === 0) continue;
    // The turn of the skin: the three directions as the clay bends them, made square again one after the other.
    const [wx, wy, wz] = [probes[0], probes[1], probes[2]];
    let [ax, ay, az] = [probes[3] - wx, probes[4] - wy, probes[5] - wz];
    let [bx, by, bz] = [probes[6] - wx, probes[7] - wy, probes[8] - wz];
    const aLength = Math.hypot(ax, ay, az) || 1;
    [ax, ay, az] = [ax / aLength, ay / aLength, az / aLength];
    const along = bx * ax + by * ay + bz * az;
    [bx, by, bz] = [bx - ax * along, by - ay * along, bz - az * along];
    const bLength = Math.hypot(bx, by, bz) || 1;
    [bx, by, bz] = [bx / bLength, by / bLength, bz / bLength];
    const [ex, ey, ez] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    for (let m = from; m < to; m++) {
      const at = pieces.points[m] * 3;
      const [x, y, z] = [positions[at] - cx, positions[at + 1] - cy, positions[at + 2] - cz];
      positions[at] = wx + ax * x + bx * y + ex * z;
      const height = wy + ay * x + by * y + ey * z;
      positions[at + 1] = rest[at + 1] <= 0 ? rest[at + 1] : Math.max(0, height);
      positions[at + 2] = wz + az * x + bz * y + ez * z;
      const [nx, ny, nz] = [normals[at], normals[at + 1], normals[at + 2]];
      normals[at] = ax * nx + bx * ny + ex * nz;
      normals[at + 1] = ay * nx + by * ny + ey * nz;
      normals[at + 2] = az * nx + bz * ny + ez * nz;
    }
  }
}

/** Where a point of the built animal is after all strokes. */
export function warpPoint(sweeps: readonly Sweep[], point: readonly [number, number, number]): [number, number, number] {
  const positions = Float32Array.from(point);
  const normals = new Float32Array([0, 1, 0]);
  const rest = Float32Array.from(point);
  for (const sweep of sweeps) applySweep(sweep, positions, normals, rest);
  return [positions[0], positions[1], positions[2]];
}

/** Skin and details of an animal, as far as clay moves them. */
export interface Kneadable {
  mesh: { positions: Float32Array; normals: Float32Array };
  details: { positions: Float32Array; normals: Float32Array; indices: ArrayLike<number> };
}

/** The places and normals that an animal had before it was kneaded. */
export interface Unkneaded {
  positions: Float32Array;
  normals: Float32Array;
  detailPositions: Float32Array;
  detailNormals: Float32Array;
}

export const unkneadedOf = ({ mesh, details }: Kneadable): Unkneaded => ({
  positions: mesh.positions.slice(), normals: mesh.normals.slice(), detailPositions: details.positions.slice(), detailNormals: details.normals.slice(),
});

/** Kneads a finished animal in place. `rest` is how it was built. */
export function kneadAll(target: Kneadable, rest: Unkneaded, sweeps: readonly Sweep[], pieces = piecesOf(rest.detailPositions, target.details.indices)): void {
  if (sweeps.length === 0) return;
  const reached = new Uint32Array(rest.detailPositions.length / 3);
  for (const sweep of sweeps) {
    applySweep(sweep, target.mesh.positions, target.mesh.normals, rest.positions);
    const { loose, all } = reachOfDetails(sweep, target.details.positions, pieces, reached);
    applySweepToDetails(sweep, target.details.positions, target.details.normals, rest.detailPositions, pieces, reached, loose, all);
  }
  holdBack(target.mesh.positions, rest.positions);
  holdBack(target.details.positions, rest.detailPositions);
}

/** Brings back whatever has gone too far. Returns the longest way that any point has gone before. */
function holdBack(positions: Float32Array, rest: Float32Array): number {
  let longest = 0;
  for (let at = 0; at < positions.length; at += 3) {
    const [dx, dy, dz] = [positions[at] - rest[at], positions[at + 1] - rest[at + 1], positions[at + 2] - rest[at + 2]];
    const far = Math.hypot(dx, dy, dz);
    if (far > longest) longest = far;
    if (!(far > REACH_FREE)) continue;
    const kept = (REACH_FREE + (REACH - REACH_FREE) * Math.tanh((far - REACH_FREE) / (REACH - REACH_FREE))) / far;
    positions[at] = rest[at] + dx * kept;
    positions[at + 1] = rest[at + 1] + dy * kept;
    positions[at + 2] = rest[at + 2] + dz * kept;
  }
  return longest;
}
