import { SLOT_IDS, SURFACE_IDS, type SlotId, type SurfaceId } from '../catalog';
import { BODY_BLEND, sockets } from '../skeleton/body';
import type { JawJoint, PlacedShape, Skeleton } from '../skeleton/build';

/** Width in metres over which bone and surface weights fade between shapes. */
const BONE_FADE = 0.25;
const SURFACE_FADE: Record<SurfaceId, number> = {
  elephantSkin: 0.35,
  elephantTrunk: 0.35,
  dogFur: 0.35,
  dogLip: 0.1,
  dogNose: 0.05,
  mouthInside: 0.05,
};
/** Rounding of the lips in metres. */
const LIP_ROUNDING = 0.035;
/** Distance in front of the hinge over which the jaws separate completely. */
const HINGE_FADE = 0.1;
const SKIN_FADE = 0.35;
const PART_BLEND = 0.08;

/** Shapes further away than this from the nearest one never influence a point. */
export const INFLUENCE = 0.4;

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

/** Region around the muzzle that is meshed more finely, in world units. */
export const FACE = { min: [-0.32, 1.75, 2.0], max: [0.32, 2.62, 2.95] } as const;

function isOnFace(shape: PlacedShape): boolean {
  if (shape.slot !== 'mouth' && shape.slot !== 'nose' && shape.slot !== 'eyes') return false;
  const points = shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center];
  return points.every((p) => p.every((v, a) => v >= FACE.min[a] - 0.15 && v <= FACE.max[a] + 0.15));
}

/** Removes the opening of the mouth from a distance. */
function carve(distance: number, gap: number): number {
  return gap > LIP_ROUNDING - distance ? distance : -smoothMin(-distance, gap, LIP_ROUNDING);
}

const INSIDE = SURFACE_IDS.indexOf('mouthInside');

interface PartGroup {
  slot: SlotId;
  shapes: number[];
  /** Body shapes this part may fuse with. */
  body: number[];
  /** Index of another part this part sits on, or -1. */
  carrier: number;
  blend: number;
}

/** Shapes that matter in one region, sorted by the group they belong to. */
export interface ActiveShapes {
  all: number[];
  body: number[];
  parts: { index: number; shapes: number[]; body: number[]; carrier: number; carrierShapes: number[]; blend: number }[];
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
  private readonly surface: Int32Array;
  private readonly fades: Float32Array;
  private readonly all: ActiveShapes;
  /** Scratch space for the weights of one vertex. */
  private readonly boneScore: Float32Array;
  private readonly jaw: JawJoint | null;
  /** Shapes of the carrier that a part on top may fuse with; the lower jaw is not among them. */
  private readonly fixed: Uint8Array;
  private readonly radii: Float32Array;
  /** Width of the lips that already belongs to the inside of the mouth. */
  private readonly rim: number;
  private readonly mouth = SLOT_IDS.indexOf('mouth');

  constructor(
    skeleton: Skeleton,
    /** Smallest radius that the grid can still resolve, overall and around the face. */
    minRadius: number,
    faceRadius = minRadius,
  ) {
    this.radii = Float32Array.from(skeleton.shapes, (s) => (isOnFace(s) ? faceRadius : minRadius));
    this.rim = 0.006 + 0.1 * faceRadius;
    this.shapes = skeleton.shapes;
    const jaw = (this.jaw = skeleton.jaw);
    this.fixed = Uint8Array.from(this.shapes, (s) => (jaw && s.bone === jaw.bone ? 0 : 1));
    this.surface = Int32Array.from(this.shapes, (s) => SURFACE_IDS.indexOf(s.surface));
    this.fades = Float32Array.from(this.shapes, (s) => SURFACE_FADE[s.surface]);
    this.boneScore = new Float32Array(skeleton.bones.length);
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
    this.all = this.group(this.shapes.map((_, i) => i));
  }

  /** `active` limits the evaluation to shapes known to matter near the point. */
  distance(x: number, y: number, z: number, active: ActiveShapes = this.all): number {
    const { d, partDistance } = this;
    const { all, parts } = active;
    for (let i = 0; i < all.length; i++) d[all[i]] = shapeDistance(this.shapes[all[i]], x, y, z, this.radii[all[i]]);
    const gap = this.jawGap(y, z);
    let result = carve(this.fuse(active.body, BODY_BLEND), gap);
    for (let p = 0; p < parts.length; p++) partDistance[parts[p].index] = this.fuse(parts[p].shapes, PART_BLEND);
    for (let p = 0; p < parts.length; p++) {
      const part = parts[p];
      const own = partDistance[part.index];
      let base = this.fuse(part.body, BODY_BLEND);
      if (part.carrier >= 0) base = smoothMin(base, this.fuse(part.carrierShapes, PART_BLEND), this.parts[part.carrier].blend);
      const fused = smoothMin(carve(base, gap), own, part.blend);
      result = Math.min(result, part.index === this.mouth ? carve(fused, gap) : fused);
    }
    // Cut everything at the ground so that soles are flat.
    return Math.max(result, -y);
  }

  /** Shapes that can influence any point within `radius` around the given point. */
  activeShapes(x: number, y: number, z: number, radius: number): ActiveShapes {
    this.distance(x, y, z);
    let nearest = Infinity;
    for (const i of this.all.all) nearest = Math.min(nearest, this.d[i]);
    // Tapered and flat shapes grow slightly faster than true distance.
    const limit = nearest + 2.6 * radius + INFLUENCE;
    return this.group(this.all.all.filter((i) => this.d[i] <= limit));
  }

  /**
   * Writes the four strongest bones and all surface weights for a surface point.
   * Both sets sum up to 1.
   */
  weights(
    x: number, y: number, z: number, active: ActiveShapes,
    vertex: number, boneIndices: Uint8Array, boneWeights: Float32Array, surfaces: Float32Array,
  ): void {
    this.distance(x, y, z, active);
    const { d, owner, boneScore } = this;
    const { all } = active;
    let nearest = all[0];
    let nearestBody = -1;
    for (let k = 0; k < all.length; k++) {
      const i = all[k];
      if (d[i] < d[nearest]) nearest = i;
      if (owner[i] < 0 && (nearestBody < 0 || d[i] < d[nearestBody])) nearestBody = i;
    }
    const home = owner[nearest];
    // In front of the hinge a point belongs either to the skull or to the jaw.
    let lower = 1;
    let upper = 1;
    if (this.jaw && (home < 0 || home === this.mouth)) {
      const { angle } = this.jaw;
      const dy = y - this.jaw.y;
      const dz = z - this.jaw.z;
      const separate = Math.min(1, Math.max(0, dz / HINGE_FADE));
      // Skin out of reach of the jaw, such as the throat, keeps its bones.
      let grip = 0;
      for (const i of all) if (!this.fixed[i]) grip = Math.max(grip, 1 - (d[i] - d[nearest]) / BONE_FADE);
      // The influence ends softly where the head turns into the neck.
      let beyond = Infinity;
      for (const i of all) if (owner[i] < 0 && !this.parts[this.mouth].body.includes(i)) beyond = Math.min(beyond, d[i]);
      const onHead = Math.min(1, Math.max(0, (beyond - d[nearest]) / 0.15));
      const below = Math.min(1, Math.max(0, 0.5 - (dy * Math.cos(angle / 2) + dz * Math.sin(angle / 2)) / 0.03));
      lower = onHead * (1 - separate * (1 - below));
      upper = 1 - onHead * separate * below * Math.min(1, grip * 3);
    } else if (this.jaw) {
      lower = 0;
    }
    const surfaceBase = vertex * SURFACE_IDS.length;
    let surfaceSum = 0;
    boneScore.fill(0);
    for (let k = 0; k < all.length; k++) {
      const i = all[k];
      const gap = d[i] - d[nearest];
      if (gap >= SKIN_FADE || !this.connected(home, owner[i], i, nearestBody)) continue;
      if (gap < BONE_FADE) {
        const bone = this.shapes[i].bone;
        boneScore[bone] = Math.max(boneScore[bone], (1 - gap / BONE_FADE) ** 2 * (this.fixed[i] ? upper : lower));
      }
      // Small wet areas keep a crisp edge, fur and skin blend widely.
      const fade = Math.min(this.fades[i], this.fades[nearest]);
      if (gap < fade) {
        const w = (1 - gap / fade) ** 2;
        surfaces[surfaceBase + this.surface[i]] += w;
        surfaceSum += w;
      }
    }
    for (let s = 0; s < SURFACE_IDS.length; s++) surfaces[surfaceBase + s] /= surfaceSum;
    if (home < 0 || home === this.mouth) {
      const forward = this.jaw ? Math.min(1, Math.max(0, (z - this.jaw.z) / 0.06)) : 0;
      const depth = forward * (1 - Math.min(1, Math.max(0, (this.jawGap(y, z) - this.rim) / 0.02)));
      for (let s = 0; s < SURFACE_IDS.length; s++) surfaces[surfaceBase + s] *= 1 - depth;
      surfaces[surfaceBase + INSIDE] += depth;
    }

    let sum = 0;
    const base = vertex * 4;
    for (let slot = 0; slot < 4; slot++) {
      let best = 0;
      for (let bone = 1; bone < boneScore.length; bone++) if (boneScore[bone] > boneScore[best]) best = bone;
      if (boneScore[best] === 0) break;
      boneIndices[base + slot] = best;
      boneWeights[base + slot] = boneScore[best];
      sum += boneScore[best];
      boneScore[best] = 0;
    }
    for (let slot = 0; slot < 4; slot++) boneWeights[base + slot] /= sum;
  }

  /** Distance to the wedge between the lips, negative inside of the open mouth. */
  private jawGap(y: number, z: number): number {
    if (!this.jaw) return Infinity;
    const dy = y - this.jaw.y;
    const dz = z - this.jaw.z;
    return Math.max(dy, -(dy * Math.cos(this.jaw.angle) + dz * Math.sin(this.jaw.angle)));
  }

  private group(indices: number[]): ActiveShapes {
    const active = new Set(indices);
    const keep = (list: readonly number[]) => list.filter((i) => active.has(i));
    const parts = this.parts
      .map((part, index) => ({ index, shapes: keep(part.shapes), body: keep(part.body), carrier: part.carrier, carrierShapes: part.carrier >= 0 ? keep(this.parts[part.carrier].shapes).filter((i) => this.fixed[i]) : [], blend: part.blend }))
      .filter((part) => part.shapes.length > 0);
    for (const part of parts) if (!parts.some((other) => other.index === part.carrier)) part.carrier = -1;
    return { all: indices, body: keep(this.body), parts };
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
