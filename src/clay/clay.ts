
/**
 * Clay: what kneading has left on an animal. It is a list of strokes, each of which belongs to one part of the body and is
 * told in the measures of that part. The skin is made as always and then moved by the strokes, one after the other
 * (`warp.ts`), so they do not depend on the mesh: every level of detail, both modes and every picture show the same form.
 *
 * All values are small whole numbers. That makes the same clay exactly the same wherever it has been: in memory, in a
 * saved animal, in a text and in a link.
 */
export const CLAY_KINDS = ['dent', 'bulge', 'pull'] as const;
export type ClayKind = (typeof CLAY_KINDS)[number];

export interface ClayStroke {
  /**
   * Part that carries the stroke; it goes when that part is exchanged. For the animals of the catalogue this is the name
   * of a place of the body (`SlotId`). It is a plain name on purpose: whatever gives its parts names and boxes
   * (`PartBox`) can be kneaded, also a creature that is built freely.
   */
  part: string;
  kind: ClayKind;
  /** Step of the radius, see `radiusOf`. */
  size: number;
  /** Where the finger began, in 1/`AT_STEPS` of half the box around the part, from its middle. */
  at: readonly [number, number, number];
  /** Way on which the clay below the finger went, in 1/`WAY_STEPS` of the radius. */
  way: readonly [number, number, number];
  /** Only for `pull`: direction away from the skin, see `packUp`. */
  up?: readonly [number, number];
}

export type Clay = readonly ClayStroke[];

declare module '../catalog/types' {
  interface Shaping {
    /** What kneading has changed, see clay/clay.ts. Missing for an animal as it was built. */
    clay?: Clay;
  }
}

/** More strokes than these are not kept; a link of that size is still read by every version of the game. */
export const MAX_STROKES = 160;
export const SIZE_STEPS = 64;
export const AT_STEPS = 256;
export const AT_LIMIT = 32767;
export const WAY_STEPS = 32;
export const WAY_LIMIT = 127;
/** Radii in metres that any stroke keeps to, whatever its part has become. */
export const MIN_RADIUS = 0.1;
export const MAX_RADIUS = 0.9;

/** Radius compared to the size of the part, for a step from 0 to 63. */
export const radiusOf = (size: number): number => 0.08 * 1.07 ** size;
export const sizeFor = (radius: number): number => Math.min(SIZE_STEPS - 1, Math.max(0, Math.round(Math.log(radius / 0.08) / Math.log(1.07))));

/** A direction as two numbers from -127 to 127 (the faces of an octahedron, unfolded). */
export function packUp(x: number, y: number, z: number): [number, number] {
  const sum = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
  let [u, v] = [x / sum, y / sum];
  if (z < 0) [u, v] = [(1 - Math.abs(v)) * (u >= 0 ? 1 : -1), (1 - Math.abs(u)) * (v >= 0 ? 1 : -1)];
  // No -0, which a text would not keep.
  return [Math.round(u * 127) + 0, Math.round(v * 127) + 0];
}

export function unpackUp([a, b]: readonly [number, number]): [number, number, number] {
  let [x, y] = [a / 127, b / 127];
  const z = 1 - Math.abs(x) - Math.abs(y);
  if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1)];
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

/** Names of parts are short and plain, wherever they come from. */
const PART_NAME = /^[A-Za-z][A-Za-z0-9.]{0,31}$/;

const isWhole = (value: unknown, low: number, high: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= low && value <= high;
const isTriple = (value: unknown, limit: number): value is [number, number, number] => Array.isArray(value) && value.length === 3 && value.every((v) => isWhole(v, -limit, limit));

/** A stroke that keeps to all limits, or null. */
export function tidyStroke(value: unknown): ClayStroke | null {
  if (typeof value !== 'object' || value === null) return null;
  const { part, kind, size, at, way, up } = value as Record<string, unknown>;
  if (typeof part !== 'string' || !PART_NAME.test(part) || !(CLAY_KINDS as readonly unknown[]).includes(kind)) return null;
  if (!isWhole(size, 0, SIZE_STEPS - 1) || !isTriple(at, AT_LIMIT) || !isTriple(way, WAY_LIMIT)) return null;
  if (way.every((v) => v === 0)) return null;
  const stroke = { part, kind: kind as ClayKind, size, at: [at[0] + 0, at[1] + 0, at[2] + 0] as const, way: [way[0] + 0, way[1] + 0, way[2] + 0] as const };
  if (kind !== 'pull') return stroke;
  const flat = Array.isArray(up) && up.length === 2 && up.every((v) => isWhole(v, -127, 127)) ? ([up[0] + 0, up[1] + 0] as const) : ([0, 0] as const);
  return { ...stroke, up: flat };
}

/** Whatever of a list is clay, at most `MAX_STROKES` strokes of it; undefined if nothing is left. Never throws. */
export function tidyClay(value: unknown): Clay | undefined {
  if (!Array.isArray(value)) return undefined;
  const strokes: ClayStroke[] = [];
  for (const entry of value) {
    if (strokes.length >= MAX_STROKES) break;
    const stroke = tidyStroke(entry);
    if (stroke) strokes.push(stroke);
  }
  return strokes.length > 0 ? strokes : undefined;
}

/** The given shaping with other clay; none leaves no trace. */
export function withClay<S extends { clay?: Clay }>(shaping: S, clay: Clay | undefined): S {
  const { clay: _clay, ...rest } = shaping;
  return (clay && clay.length > 0 ? { ...rest, clay } : rest) as S;
}

/** How much a stroke changes the picture: the way of its clay times the area that it moves. */
export const strengthOf = ({ size, way }: ClayStroke): number => Math.hypot(way[0], way[1], way[2]) * radiusOf(size) ** 2;

/** The strongest strokes in their old order, for places where not all of them fit. */
export function strongest(clay: Clay, count: number): Clay {
  if (count >= clay.length) return clay;
  const kept = new Set(clay.map((stroke, i) => [strengthOf(stroke), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, Math.max(0, count)).map(([, i]) => i));
  return clay.filter((_, i) => kept.has(i));
}
