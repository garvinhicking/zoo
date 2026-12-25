import { SLOT_IDS, SURFACE_IDS, type SlotId } from '../catalog';
import { BODY_BLEND, sockets } from '../skeleton/body';
import type { PlacedShape, Skeleton } from '../skeleton/build';

/** Width in metres over which bone and surface weights fade between shapes. */
const BONE_FADE = 0.25;
const SURFACE_FADE = 0.35;
const PART_BLEND = 0.08;

/** Shapes further away than this from the nearest one never influence a point. */
export const INFLUENCE = 0.5;

/** Polynomial smooth minimum: fuses two distances within the width k. */
export function smoothMin(a: number, b: number, k: number): number {
  if (a === Infinity) return b;
  if (b === Infinity) return a;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** Signed distance to one shape; radii never fall below minRadius. */
export function shapeDistance(s: PlacedShape, x: number, y: number, z: number, minRadius = 0): number {
  if (s.kind === 'capsule') {
    const bx = s.to[0] - s.from[0];
    const by = s.to[1] - s.from[1];
    const bz = s.to[2] - s.from[2];
    const px = x - s.from[0];
    const py = y - s.from[1];
    const pz = z - s.from[2];
    const len2 = bx * bx + by * by + bz * bz;
    const t = len2 > 0 ? Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / len2)) : 0;
    const dx = px - bx * t;
    const dy = py - by * t;
    const dz = pz - bz * t;
    const r = s.radii[0] + (s.radii[1] - s.radii[0]) * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - Math.max(r, minRadius);
  }
  let px = x - s.center[0];
  const py = y - s.center[1];
  let pz = z - s.center[2];
  if (s.yaw !== 0) {
    const c = Math.cos(s.yaw);
    const n = Math.sin(s.yaw);
    const qx = px * c - pz * n;
    pz = px * n + pz * c;
    px = qx;
  }
  if (s.kind === 'disc') {
    const thickness = Math.max(s.radii[0], minRadius);
    const flat = ellipseDistance(py, pz, Math.max(s.radii[1] - thickness, 0.01), Math.max(s.radii[2] - thickness, 0.01));
    return Math.hypot(px, Math.max(flat, 0)) - thickness;
  }
  const rx = Math.max(s.radii[0], minRadius);
  const ry = Math.max(s.radii[1], minRadius);
  const rz = Math.max(s.radii[2], minRadius);
  const ax = px / rx;
  const ay = py / ry;
  const az = pz / rz;
  const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const bx = ax / rx;
  const by = ay / ry;
  const bz = az / rz;
  return (k0 * (k0 - 1)) / Math.sqrt(bx * bx + by * by + bz * bz);
}

function ellipseDistance(x: number, y: number, rx: number, ry: number): number {
  const k0 = Math.hypot(x / rx, y / ry);
  if (k0 < 1e-6) return -Math.min(rx, ry);
  return (k0 * (k0 - 1)) / Math.hypot(x / (rx * rx), y / (ry * ry));
}

interface PartGroup {
  slot: SlotId;
  shapes: number[];
  /** Body shapes this part may fuse with. */
  body: number[];
  /** Index of another part this part sits on, or -1. */
  carrier: number;
  blend: number;
}

/** Distance field of a whole animal. Only connected parts fuse with each other. */
export class CreatureField {
  readonly shapes: readonly PlacedShape[];
  /** Distance per shape from the last call of `distance`. */
  private readonly d: Float64Array;
  private readonly body: number[] = [];
  private readonly parts: PartGroup[];
  private readonly partDistance: Float64Array;
  /** Part index per shape, -1 for the body. */
  private readonly owner: Int32Array;
  private readonly all: number[];

  constructor(
    skeleton: Skeleton,
    private readonly minRadius: number,
  ) {
    this.shapes = skeleton.shapes;
    this.all = this.shapes.map((_, i) => i);
    this.d = new Float64Array(this.shapes.length);
    this.owner = new Int32Array(this.shapes.length);
    this.parts = SLOT_IDS.map((slot) => ({
      slot,
      shapes: [],
      body: [],
      carrier: slot === 'nose' ? SLOT_IDS.indexOf('mouth') : -1,
      blend: sockets[slot].blend,
    }));
    this.partDistance = new Float64Array(this.parts.length);
    this.shapes.forEach((shape, i) => {
      const part = shape.slot ? SLOT_IDS.indexOf(shape.slot) : -1;
      this.owner[i] = part;
      if (part >= 0) {
        this.parts[part].shapes.push(i);
        return;
      }
      this.body.push(i);
      const bone = skeleton.bones[shape.bone].name;
      for (const group of this.parts) if (sockets[group.slot].fuseWith.includes(bone)) group.body.push(i);
    });
  }

  /** `active` limits the evaluation to shapes known to matter near the point. */
  distance(x: number, y: number, z: number, active: readonly number[] = this.all): number {
    const { d, parts, partDistance } = this;
    d.fill(Infinity);
    for (let i = 0; i < active.length; i++) {
      d[active[i]] = shapeDistance(this.shapes[active[i]], x, y, z, this.minRadius);
    }
    let result = this.fuse(this.body, BODY_BLEND);
    for (let p = 0; p < parts.length; p++) partDistance[p] = this.fuse(parts[p].shapes, PART_BLEND);
    for (let p = 0; p < parts.length; p++) {
      if (partDistance[p] === Infinity) continue;
      const part = parts[p];
      let base = this.fuse(part.body, BODY_BLEND);
      if (part.carrier >= 0) base = smoothMin(base, partDistance[part.carrier], parts[part.carrier].blend);
      result = Math.min(result, smoothMin(base, partDistance[p], part.blend));
    }
    // Cut everything at the ground so that soles are flat.
    return Math.max(result, -y);
  }

  /** Shapes that can influence any point within `radius` around the given point. */
  activeShapes(x: number, y: number, z: number, radius: number): number[] {
    const nearest = this.distance(x, y, z);
    // Tapered and flat shapes grow slightly faster than true distance.
    const limit = Math.abs(nearest) + 3 * radius + INFLUENCE;
    return this.all.filter((i) => this.d[i] <= limit);
  }

  /**
   * Writes the four strongest bones and all surface weights for a surface point.
   * Both sets sum up to 1.
   */
  weights(
    x: number, y: number, z: number, active: readonly number[],
    vertex: number, boneIndices: Uint8Array, boneWeights: Float32Array, surfaces: Float32Array,
  ): void {
    this.distance(x, y, z, active);
    const { d, owner } = this;
    let nearest = active[0];
    let nearestBody = -1;
    for (const i of active) {
      if (d[i] < d[nearest]) nearest = i;
      if (owner[i] < 0 && (nearestBody < 0 || d[i] < d[nearestBody])) nearestBody = i;
    }
    const home = owner[nearest];

    const perBone = new Map<number, number>();
    const surfaceBase = vertex * SURFACE_IDS.length;
    let surfaceSum = 0;
    for (const i of active) {
      if (!this.connected(home, owner[i], i, nearestBody)) continue;
      const gap = d[i] - d[nearest];
      if (gap < BONE_FADE) {
        const w = (1 - gap / BONE_FADE) ** 2;
        const bone = this.shapes[i].bone;
        perBone.set(bone, Math.max(perBone.get(bone) ?? 0, w));
      }
      if (gap < SURFACE_FADE) {
        const w = (1 - gap / SURFACE_FADE) ** 2;
        surfaces[surfaceBase + SURFACE_IDS.indexOf(this.shapes[i].surface)] += w;
        surfaceSum += w;
      }
    }
    for (let s = 0; s < SURFACE_IDS.length; s++) surfaces[surfaceBase + s] /= surfaceSum;

    const strongest = [...perBone].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = strongest.reduce((acc, [, w]) => acc + w, 0);
    strongest.forEach(([bone, w], i) => {
      boneIndices[vertex * 4 + i] = bone;
      boneWeights[vertex * 4 + i] = w / sum;
    });
  }

  /** Whether shape i may influence a point that belongs to the group `home`. */
  private connected(home: number, other: number, i: number, nearestBody: number): boolean {
    if (home === other) return true;
    if (home < 0) return this.parts[other].body.includes(nearestBody);
    if (other < 0) return this.parts[home].body.includes(i);
    return this.parts[home].carrier === other || this.parts[other].carrier === home;
  }

  private fuse(indices: readonly number[], k: number): number {
    let result = Infinity;
    for (let i = 0; i < indices.length; i++) result = smoothMin(result, this.d[indices[i]], k);
    return result;
  }
}
