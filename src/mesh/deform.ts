import { DRIFT_TEXEL, HAIR_TEXEL, JOINT_TEXELS, SWAY_TEXEL } from '../animation/softBody';
import type { Tissue } from './tissue';

/** Flattened muscles lose less height than tense ones gain. */
export const FLATTENING = 0.6;
/** Skin is never squeezed further than to this share of its length. */
export const MAX_SQUEEZE = 0.34;
/** Squeezed skin also moves sideways along the hinge. */
export const SIDEWAYS = 0.55;

export type Point = [number, number, number];

/**
 * Soft deformation of one vertex, the reference for the shader in
 * render/softSkin.ts. `blend` applies the bone matrices: with w = 1 to a point,
 * with w = 0 to a direction.
 */
export function deformVertex(
  tissue: Tissue, v: number, position: Point, normal: Point, data: Float32Array,
  blend: (p: Point, w: 0 | 1) => Point,
): { position: Point; normal: Point } {
  const { fold, muscles } = tissue;
  const joint = Math.floor(fold[v * 4]);
  const share = fold[v * 4] - joint;
  const bend = data[joint * 8 + 3];
  // Length that the skin keeps here, 1 when nothing is squeezed.
  const kept = Math.min(1.6, Math.max(MAX_SQUEEZE, 1 - bend * fold[v * 4 + 2]));
  const gain = (1 / Math.sqrt(kept) - 1) * share;

  const height = (k: 0 | 2) => {
    const tension = data[JOINT_TEXELS * 4 + muscles[v * 4 + k]];
    return tension > 0 ? tension : tension * FLATTENING;
  };
  const a = height(0);
  const b = height(2);
  const lift = a * muscles[v * 4 + 1] + b * muscles[v * 4 + 3];
  const p: Point = [position[0] + normal[0] * lift, position[1] + normal[1] * lift, position[2] + normal[2] * lift];
  const n: Point = [0, 1, 2].map(
    (k) => normal[k] - a * tissue.muscleSlopeA[v * 3 + k] - b * tissue.muscleSlopeB[v * 3 + k] - gain * tissue.foldSlope[v * 3 + k],
  ) as Point;

  const q = blend(p, 1);
  if (share > 0) {
    const pivot = data.subarray(joint * 8, joint * 8 + 3);
    const axis = data.subarray(joint * 8 + 4, joint * 8 + 7);
    const d = [q[0] - pivot[0], q[1] - pivot[1], q[2] - pivot[2]];
    const along = d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2];
    // Averaging two turned positions cuts the corner; this restores the radius.
    const lower = fold[v * 4 + 1];
    const cut = Math.sqrt(1 - 2 * lower * (1 - lower) * (1 - Math.cos(bend)));
    const radial = (1 - share + share / cut) * (1 + gain * fold[v * 4 + 3]);
    const lateral = 1 + gain * SIDEWAYS * Math.max(0, fold[v * 4 + 3]);
    for (let k = 0; k < 3; k++) {
      const side = axis[k] * along;
      q[k] = pivot[k] + (d[k] - side) * radial + side * lateral;
    }
  }
  for (let s = 0; s < 2; s++) {
    const weight = tissue.sway[v * 2 + s];
    for (let k = 0; k < 3; k++) q[k] += data[(SWAY_TEXEL + s) * 4 + k] * weight;
  }
  const m = blend(n, 0);
  const length = Math.hypot(m[0], m[1], m[2]) || 1;
  return { position: q, normal: [m[0] / length, m[1] / length, m[2] / length] };
}

/** Movable hair of a vertex: see `DetailMesh`. */
export interface HairData {
  hair: Float32Array;
  guard: Float32Array;
  sway: Float32Array;
}

/**
 * Where a vertex of a lock is before its bones move it, the reference for the
 * shader in render/softSkin.ts. Whatever would push it into the skin is taken
 * away, so that locks slide along the body instead.
 */
export function pullHair({ hair, guard }: HairData, v: number, p: Point, data: Float32Array): Point {
  const [reach, anchor, phase, gap] = hair.subarray(v * 4, v * 4 + 4);
  if (reach === 0) return p;
  const at = (HAIR_TEXEL + anchor) * 4;
  const [angle, drift] = data.subarray(DRIFT_TEXEL * 4, DRIFT_TEXEL * 4 + 2);
  const pull = [
    (data[at] + drift * Math.sin(angle + phase)) * reach,
    (data[at + 1] + drift * 0.6 * Math.sin(angle * 0.83 + phase * 1.7)) * reach,
    (data[at + 2] + drift * Math.cos(angle * 0.71 + phase)) * reach,
  ];
  const n = guard.subarray(v * 3, v * 3 + 3);
  const into = Math.min(0, pull[0] * n[0] + pull[1] * n[1] + pull[2] * n[2] + gap);
  return [p[0] + pull[0] - n[0] * into, p[1] + pull[1] - n[1] * into, p[2] + pull[2] - n[2] * into];
}
