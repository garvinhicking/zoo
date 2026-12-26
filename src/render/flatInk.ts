import { PATTERN_KINDS, surfaceOf, type SurfaceId } from '../catalog';

/** Surfaces that may meet at one vertex. */
export const CHANNELS = 4;
/** A surface with less weight at every corner of a triangle never shows there. */
const RELEVANT = 0.25;
/** Bits of a mask. More surfaces than that never meet in one animal; the last ones would share a bit. */
const BITS = 32;

/** Weights of the surfaces, packed so that a graphics card can find the strongest one per pixel. */
export interface Ink {
  /** Four per vertex. */
  weights: Float32Array;
  /** Surface that belongs to each weight; it is the same at all corners of a triangle wherever the weight counts. */
  slots: Uint8Array;
}

/**
 * Every surface gets one of four channels, so that surfaces which meet have different ones. Then the weights can be
 * interpolated across a triangle, and colours stay flat with a sharp edge between them, however coarse the mesh is.
 */
export function packInk(surfaceWeights: Float32Array, count: number, indices: Uint32Array): Ink {
  const vertices = surfaceWeights.length / count;
  const masks = new Uint32Array(vertices);
  const area = new Float64Array(count);
  for (let v = 0; v < vertices; v++) {
    for (let s = 0; s < count; s++) {
      const weight = surfaceWeights[v * count + s];
      area[s] += weight;
      if (weight > RELEVANT) masks[v] |= 1 << s % BITS;
    }
  }
  // Surfaces at a vertex and all of its neighbours.
  const around = new Uint32Array(vertices);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i], indices[i + 1], indices[i + 2]];
    const mask = masks[a] | masks[b] | masks[c];
    around[a] |= mask;
    around[b] |= mask;
    around[c] |= mask;
  }
  const meetings = new Uint32Array(count * count);
  const present: number[] = [];
  const collect = (mask: number) => {
    present.length = 0;
    for (let s = 0; s < count; s++) if (mask & (1 << s % BITS)) present.push(s);
  };
  for (let v = 0; v < vertices; v++) {
    if ((around[v] & (around[v] - 1)) === 0) continue;
    collect(around[v]);
    for (const s of present) for (const t of present) meetings[s * count + t]++;
  }
  // The largest surfaces choose first; each takes the channel in which it meets the others least. Later rounds settle what is left.
  const channel = new Int8Array(count).fill(-1);
  const order = Array.from(area.keys()).sort((a, b) => area[b] - area[a]);
  for (let round = 0; round < 4; round++) {
    for (const s of order) {
      const clashes = [0, 0, 0, 0];
      for (let t = 0; t < count; t++) if (t !== s && channel[t] >= 0) clashes[channel[t]] += meetings[s * count + t];
      const least = Math.min(...clashes);
      if (channel[s] < 0 || clashes[channel[s]] > least) channel[s] = clashes.indexOf(least);
    }
  }
  const weights = new Float32Array(vertices * CHANNELS);
  const slots = new Uint8Array(vertices * CHANNELS);
  const held = new Float32Array(CHANNELS);
  for (let v = 0; v < vertices; v++) {
    collect(around[v]);
    held.fill(-1);
    for (const s of present) {
      const c = channel[s];
      const weight = surfaceWeights[v * count + s];
      // Two in one channel are rare: the stronger one stays.
      if (weight <= held[c]) continue;
      held[c] = weight;
      weights[v * CHANNELS + c] = weight;
      slots[v * CHANNELS + c] = s;
    }
  }
  return { weights, slots };
}

/** Texels per surface: colour, colour of the underside, both with the kind of the pattern (0 is none), and colour of the pattern. */
export const PALETTE_WIDTH = 3;

/** Plain colours of all surfaces as they appear on the screen, without any light. */
export function paletteOf(surfaces: readonly SurfaceId[]): Uint8Array<ArrayBuffer> {
  const texels = new Uint8Array(surfaces.length * PALETTE_WIDTH * 4);
  surfaces.forEach((id, s) => {
    const { color, under = color, pattern } = surfaceOf(id);
    const kind = pattern ? PATTERN_KINDS.indexOf(pattern.kind) + 1 : 0;
    [[color, kind], [under, kind], [pattern?.color ?? 0, 0]].forEach(([hex, extra], k) => texels.set([(hex >> 16) & 255, (hex >> 8) & 255, hex & 255, extra], (s * PALETTE_WIDTH + k) * 4));
  });
  return texels;
}
