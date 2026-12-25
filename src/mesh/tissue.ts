import { catalog, type MuscleDef, type Vec3 } from '../catalog';
import { LEG_SLOTS, type LegSlot, type Skeleton } from '../skeleton/build';
import { legJoints, type Joint } from '../skeleton/joints';
import { toRadius, toWorld } from '../skeleton/frame';
import type { CreatureMesh } from './surfaceNets';

/** Per-vertex data for folds, muscles and swinging parts. */
export interface Tissue {
  /**
   * x: joint index plus the share of the vertex that hangs on this joint (below 1),
   * y: share of the lower bone, z: how strongly the skin is squeezed per radian
   * (negative where it is stretched), w: how far squeezed skin moves outwards.
   */
  fold: Float32Array;
  /** Direction in which the skin rises next to a crease, for lighting. */
  foldSlope: Float32Array;
  /** Two muscles per vertex: index, height, index, height in metres. */
  muscles: Float32Array;
  /** Slope of both muscles on the skin, for lighting. */
  muscleSlopeA: Float32Array;
  muscleSlopeB: Float32Array;
  /** Share that follows the springs of belly and loose skin. */
  sway: Float32Array;
}

export interface PlacedMuscle {
  slot: LegSlot;
  role: MuscleDef['role'];
  from: Vec3;
  to: Vec3;
  /** Height of the bulge and reach across the limb, in metres. */
  height: number;
  reach: number;
  /** Tension at rest. */
  tone: number;
}

export const MAX_MUSCLES = 32;
const SHARE_LIMIT = 0.996;

/** Muscles of all legs; the position in this list is their index everywhere. */
export function legMuscles({ selection, frames, legSlots }: Skeleton): PlacedMuscle[] {
  return legSlots.flatMap((slot) => {
    const frame = frames[slot]!;
    const part = catalog[selection[slot]].parts[slot];
    return (part.muscles ?? []).map((m) => ({
      slot,
      role: m.role,
      from: toWorld(frame, m.from),
      to: toWorld(frame, m.to),
      height: toRadius(frame, m.height),
      reach: toRadius(frame, m.reach),
      tone: part.tone ?? 0,
    }));
  });
}

/**
 * Prepares the mesh for soft deformation. Also replaces the bone weights of the
 * legs: skin is spread by its angle around the hinge instead of its distance.
 * As long as this spread stays in order, the skin cannot pass through itself.
 */
export function buildTissue(skeleton: Skeleton, mesh: CreatureMesh, cell: number): Tissue {
  const { positions, normals, boneIndices, boneWeights } = mesh;
  const count = positions.length / 3;
  const joints: Joint[] = [];
  for (const joint of legJoints(skeleton)) joints[joint.index] = joint;
  const [bellyY, bellyZ] = skeleton.belly;
  const [chestY, chestZ] = skeleton.chest;
  const muscles = legMuscles(skeleton);
  const tissue: Tissue = {
    fold: new Float32Array(count * 4),
    foldSlope: new Float32Array(count * 3),
    muscles: new Float32Array(count * 4),
    muscleSlopeA: new Float32Array(count * 3),
    muscleSlopeB: new Float32Array(count * 3),
    sway: new Float32Array(count * 2),
  };
  /** Leg index per bone, -1 for everything else. */
  const legOf = new Int8Array(skeleton.bones.length).fill(-1);
  for (const slot of skeleton.legSlots) {
    const { upper, lower, foot } = skeleton.legs[slot];
    legOf[upper] = legOf[lower] = legOf[foot] = LEG_SLOTS.indexOf(slot);
  }

  for (let v = 0; v < count; v++) {
    calmMiddle(skeleton, mesh, v, legOf);
    let leg = -1;
    let share = 0;
    for (let k = 0; k < 4; k++) {
      const weight = boneWeights[v * 4 + k];
      if (weight > 0 && legOf[boneIndices[v * 4 + k]] >= 0) {
        leg = legOf[boneIndices[v * 4 + k]];
        share += weight;
      }
    }
    const p: Vec3 = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    const down = normals[v * 3 + 1];
    // Belly and the skin between the front legs hang freely.
    const free = skeleton.pitch > 0.6 ? 0 : 1 - share;
    tissue.sway[v * 2] = free * band(p[2] - bellyZ, -0.9, -0.35, 0.45, 0.85) * step(-0.17, -0.72, p[1] - bellyY) * step(0.35, -0.3, down);
    tissue.sway[v * 2 + 1] = free * band(p[2] - chestZ, 0.05, 0.3, 0.75, 1.2) * step(0.2, -0.35, p[1] - chestY) * step(0.45, -0.2, down);
    if (leg < 0) continue;

    const knee = foldAt(joints[leg * 2], p, cell);
    const ankle = foldAt(joints[leg * 2 + 1], p, cell);
    const { upper, lower, foot } = skeleton.legs[LEG_SLOTS[leg]];
    reweigh(mesh, v, legOf, leg, share, [
      [upper, 1 - knee.lower],
      [lower, knee.lower * (1 - ankle.lower)],
      [foot, knee.lower * ankle.lower],
    ]);
    const isAnkle = Math.abs(ankle.squeeze) > Math.abs(knee.squeeze);
    const chosen = isAnkle ? ankle : knee;
    if (chosen.squeeze !== 0) {
      tissue.fold.set([leg * 2 + (isAnkle ? 1 : 0) + Math.min(share, 1) * SHARE_LIMIT, chosen.lower, chosen.squeeze, chosen.rise], v * 4);
      tissue.foldSlope.set(slope(p, normals, v, (q) => foldAt(joints[leg * 2 + (isAnkle ? 1 : 0)], q, cell).rise * joints[leg * 2].radius), v * 3);
    }

    // Muscles end before a crease, or they would push its sides into each other.
    const outward = normals[v * 3] * Math.sign(skeleton.legs[LEG_SLOTS[leg]].contact[0]);
    const room = step(0, 0.3, share) * step(-0.15, 0.4, outward) * (1 - Math.min(0.85, Math.max(0, chosen.squeeze) * 1.3));
    // The two strongest muscles under this point.
    let first = -1;
    let second = -1;
    let most = 0;
    let next = 0;
    for (let m = 0; m < muscles.length; m++) {
      if (LEG_SLOTS.indexOf(muscles[m].slot) !== leg) continue;
      const height = muscleHeight(muscles[m], p) * room;
      if (height > most) {
        [second, next] = [first, most];
        [first, most] = [m, height];
      } else if (height > next) [second, next] = [m, height];
    }
    if (most > 1e-4) {
      tissue.muscles.set([first, most], v * 4);
      tissue.muscleSlopeA.set(slope(p, normals, v, (q) => muscleHeight(muscles[first], q) * room), v * 3);
    }
    if (next > 1e-4) {
      tissue.muscles.set([second, next], v * 4 + 2);
      tissue.muscleSlopeB.set(slope(p, normals, v, (q) => muscleHeight(muscles[second], q) * room), v * 3);
    }
  }
  return tissue;
}

/** Between two legs the skin belongs to the torso; otherwise both would pull it apart. */
function calmMiddle(skeleton: Skeleton, { positions, boneIndices, boneWeights }: CreatureMesh, v: number, legOf: Int8Array): void {
  let taken = 0;
  let hip = -1;
  let free = -1;
  for (let k = 0; k < 4; k++) {
    const bone = boneIndices[v * 4 + k];
    const leg = legOf[bone];
    if (boneWeights[v * 4 + k] === 0) {
      free = k;
      continue;
    }
    if (leg < 0) continue;
    const { upper, contact } = skeleton.legs[LEG_SLOTS[leg]];
    const keep = step(-0.06, 0.14, positions[v * 3] * Math.sign(contact[0]));
    if (keep === 1) continue;
    taken += boneWeights[v * 4 + k] * (1 - keep);
    boneWeights[v * 4 + k] *= keep;
    if (keep === 0) free = k;
    hip = skeleton.bones[upper].parent;
  }
  if (taken === 0) return;
  let slot = -1;
  for (let k = 0; k < 4; k++) if (boneIndices[v * 4 + k] === hip && boneWeights[v * 4 + k] > 0) slot = k;
  if (slot < 0) slot = free;
  if (slot < 0) {
    // All four places are in use: the weakest one makes room.
    slot = 0;
    for (let k = 1; k < 4; k++) if (boneWeights[v * 4 + k] < boneWeights[v * 4 + slot]) slot = k;
    taken += boneWeights[v * 4 + slot];
    boneWeights[v * 4 + slot] = 0;
  }
  if (boneIndices[v * 4 + slot] !== hip) {
    boneIndices[v * 4 + slot] = hip;
    boneWeights[v * 4 + slot] = 0;
  }
  boneWeights[v * 4 + slot] += taken;
}

/** Position of a skin point in the fold of a joint. */
export function foldAt(joint: Joint, p: Vec3, cell: number): { lower: number; squeeze: number; rise: number } {
  const y = p[1] - joint.pivot[1];
  const z = p[2] - joint.pivot[2];
  const distance = Math.hypot(y, z);
  if (distance < 1e-6) return { lower: 0.5, squeeze: 0, rise: 0 };
  let angle = angleOf(joint, y / distance, z / distance);
  const inner = angle <= joint.angle;
  const span = inner ? joint.angle : Math.PI * 2 - joint.angle;
  if (!inner) angle = Math.PI * 2 - angle;
  const u = angle / span;
  const width = joint.to - joint.from;
  const t = Math.min(1, Math.max(0, (u - joint.from) / width));
  // Between a straight and an eased ramp: no kinks, but still gently sloped.
  let lower = 0.5 * t + 0.5 * t * t * (3 - 2 * t);
  let squeeze = t > 0 && t < 1 ? (0.5 + 3 * t * (1 - t)) / (width * span) : 0;
  // The slope starts at half its mean value; let it fade in for smooth shading.
  squeeze *= Math.min(1, t * 12, (1 - t) * 12);

  // Skin of the torso close to a bent knee must not follow the lower leg.
  const above = y * joint.up[0] + z * joint.up[1];
  if (above > 0) {
    const thickness = joint.radius + (joint.radiusAbove - joint.radius) * Math.min(1, above / joint.length);
    const beside = Math.hypot(y - joint.up[0] * above, z - joint.up[1] * above, p[0] - joint.pivot[0]);
    const keep = 1 - step(1.4, 3, beside / thickness);
    lower *= keep;
    squeeze *= keep;
  }
  // All directions meet where the hinge passes through the skin, so folds fade out before.
  const spread = step(0.1, 0.75, distance / joint.radius);
  squeeze *= spread;
  if (!inner) return { lower, squeeze: -squeeze, rise: 0.35 * joint.softness * spread };
  // The crease itself stays in place while the skin beside it rises.
  const crease = Math.max(0.2, (1.1 * cell) / (Math.max(distance, joint.radius * 0.5) * span));
  const middle = (joint.from + joint.to) / 2;
  const groove = Math.exp(-(((u - middle) / crease) ** 2));
  return { lower, squeeze, rise: joint.softness * spread * (1.25 - 1.15 * groove) };
}

function angleOf(joint: Joint, y: number, z: number): number {
  const angle = Math.atan2(joint.up[0] * z - joint.up[1] * y, joint.up[0] * y + joint.up[1] * z) * joint.turn;
  return angle < 0 ? angle + Math.PI * 2 : angle;
}

/**
 * Spindle: highest in the middle, fading towards both ends and to the sides.
 * Seen from the side only, so that a muscle always lies right under the skin,
 * no matter how wide the torso around the thigh is.
 */
export function muscleHeight({ from, to, height, reach }: PlacedMuscle, p: Vec3): number {
  const [dy, dz] = [to[1] - from[1], to[2] - from[2]];
  const [py, pz] = [p[1] - from[1], p[2] - from[2]];
  const t = (py * dy + pz * dz) / (dy * dy + dz * dz);
  if (t <= 0 || t >= 1) return 0;
  const away = Math.hypot(py - dy * t, pz - dz * t) / reach;
  if (away >= 1) return 0;
  return height * Math.sin(Math.PI * t) ** 1.5 * (1 - away * away) ** 2;
}

/** Gradient of a height along the skin; its part along the normal is irrelevant for lighting. */
function slope(p: Vec3, normals: Float32Array, v: number, height: (p: Vec3) => number): number[] {
  const e = 0.008;
  const g = [0, 1, 2].map((a) => {
    const shift = (d: number): Vec3 => [p[0] + (a === 0 ? d : 0), p[1] + (a === 1 ? d : 0), p[2] + (a === 2 ? d : 0)];
    return (height(shift(e)) - height(shift(-e))) / (2 * e);
  });
  const n = [normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2]];
  const along = g[0] * n[0] + g[1] * n[1] + g[2] * n[2];
  return g.map((value, a) => value - along * n[a]);
}

/** Distributes the share of one leg to its three bones and keeps all other bones. */
function reweigh({ boneIndices, boneWeights }: CreatureMesh, v: number, legOf: Int8Array, leg: number, share: number, parts: [number, number][]): void {
  const entries: [number, number][] = [];
  for (let k = 0; k < 4; k++) {
    const bone = boneIndices[v * 4 + k];
    const weight = boneWeights[v * 4 + k];
    if (weight > 0 && legOf[bone] !== leg) entries.push([bone, weight]);
  }
  for (const [bone, part] of parts) if (part > 1e-4) entries.push([bone, part * share]);
  entries.sort((a, b) => b[1] - a[1]);
  entries.length = Math.min(entries.length, 4);
  const sum = entries.reduce((total, [, weight]) => total + weight, 0);
  for (let k = 0; k < 4; k++) {
    boneIndices[v * 4 + k] = entries[k]?.[0] ?? 0;
    boneWeights[v * 4 + k] = (entries[k]?.[1] ?? 0) / sum;
  }
}

/** Smooth change from 0 at `a` to 1 at `b`, in either direction. */
function step(a: number, b: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function band(value: number, a: number, b: number, c: number, d: number): number {
  return step(a, b, value) * step(d, c, value);
}
