import { boneName, placeOnPart, type PlacedShape, type Skeleton } from '../skeleton/build';
import { toRadius } from '../skeleton/frame';
import { random } from './colors';

/**
 * Shape of the ground. It repeats along the walking direction; `along` is the
 * position on the ground, which is the world position plus the walked distance.
 */
export interface Terrain {
  readonly period: number;
  /** Nothing to compute: the height is 0 everywhere. */
  readonly flat: boolean;
  height(x: number, along: number): number;
  /** Height of the path itself. The world sinks by it, so that the animal stays in the picture. */
  base(travel: number): number;
  /** Water carries every animal, whatever its feet do. */
  readonly afloat: boolean;
  /** Metres by which floating animals rise and sink. */
  readonly swell: number;
  readonly medium: Medium;
  /** Height of whatever could be in the way of a body above the path, compared to `base`. */
  readonly ridge: number;
}

/** Land, on the water or below it: movements in water are slower and need no ground. */
export type Medium = 'land' | 'surface' | 'under';

const FLAT = { period: 48, flat: true, height: () => 0, base: () => 0, afloat: false, swell: 0, medium: 'land', ridge: 0 } as const;
/** Ground of the overview and of all measurements. */
export const LEVEL: Terrain = FLAT;
export const LAND: Terrain = { ...FLAT, swell: 0.035 };
export const SEABED: Terrain = { ...FLAT, swell: 0.12, medium: 'under' };
export const SEA: Terrain = { ...FLAT, afloat: true, swell: 0.05, medium: 'surface' };

export const wrap = (value: number, period: number): number => ((((value + period / 2) % period) + period) % period) - period / 2;

// --- stones ----------------------------------------------------------------

/** Flat stone with straight edges and slanted sides. */
export interface Stone {
  x: number;
  z: number;
  height: number;
  /** Outline: direction of each edge and its distance from the middle, counterclockwise from above. */
  edges: readonly { nx: number; nz: number; distance: number }[];
  shade: number;
}

/** Width of the slanted side of a stone. */
export const BEVEL = 0.16;
const STONE_PERIOD = 36;

export const STONES: readonly Stone[] = (() => {
  const next = random(4711);
  const stones: Stone[] = [];
  const add = (x: number, z: number, radius: number, height: number) => {
    const turn = next() * Math.PI;
    const edges = Array.from({ length: 7 }, (_, i) => {
      const angle = turn + ((i + 0.3 * next()) / 7) * Math.PI * 2;
      return { nx: Math.cos(angle), nz: Math.sin(angle), distance: radius * (0.86 + 0.22 * next()) };
    });
    stones.push({ x, z, height, edges, shade: next() });
  };
  const rows = 29;
  for (let row = 0; row < rows; row++) {
    for (let lane = 0; lane < 3; lane++) {
      add((lane - 1) * 1.24 + (row % 2 ? 0.3 : -0.3) + 0.16 * (next() - 0.5), ((row + 0.2 * (next() - 0.5)) / rows) * STONE_PERIOD, 0.6 + 0.08 * next(), 0.1 + 0.15 * next());
    }
    if (row % 2) add((row % 4 === 1 ? 1 : -1) * (3.1 + 3.4 * next()), (row / rows) * STONE_PERIOD, 0.6 + 0.5 * next(), 0.15 + 0.3 * next());
  }
  return stones;
})();

function stoneHeight({ x, z, height, edges }: Stone, px: number, along: number): number {
  const dx = px - x;
  const dz = wrap(along - z, STONE_PERIOD);
  if (dx * dx + dz * dz > 2.6) return 0;
  let inside = Infinity;
  for (const { nx, nz, distance } of edges) inside = Math.min(inside, distance - nx * dx - nz * dz);
  return inside <= 0 ? 0 : height * Math.min(1, inside / BEVEL);
}

/** Stones near each metre of the path, so that a look-up only checks a few. */
const nearby: readonly (readonly Stone[])[] = Array.from({ length: STONE_PERIOD }, (_, i) => STONES.filter(({ z }) => Math.abs(wrap(z - i - 0.5, STONE_PERIOD)) < 1.9));

export const STEPPING_STONES: Terrain = {
  ...LAND,
  period: STONE_PERIOD,
  flat: false,
  height(x, along) {
    let height = 0;
    const cell = Math.floor((((along % STONE_PERIOD) + STONE_PERIOD) % STONE_PERIOD));
    for (const stone of nearby[Math.min(cell, STONE_PERIOD - 1)]) height = Math.max(height, stoneHeight(stone, x, along));
    return height;
  },
  // Middle between the ground and the highest stones.
  base: () => 0.09,
  ridge: 0.16,
};

// --- mountain path -----------------------------------------------------------

/** Grid of the mountain side; heights between its nodes are linear, exactly like the drawn triangles. */
export const SLOPE_COLUMNS = [-17, -13, -9.5, -7, -5, -3.4, -2.2, -1.1, 0, 1.1, 2.2, 3.4, 5, 7, 10, 14, 17] as const;
export const SLOPE_ROWS = 32;
const SLOPE_PERIOD = 48;
const CLIMB = 1.15;
export const slopeFloor = -3.2;

const pathHeight = (along: number) => CLIMB * Math.sin((along / SLOPE_PERIOD) * Math.PI * 2);

const slopeNodes = (() => {
  const next = random(99);
  const nodes = new Float32Array(SLOPE_COLUMNS.length * SLOPE_ROWS);
  for (let row = 0; row < SLOPE_ROWS; row++) {
    SLOPE_COLUMNS.forEach((x, column) => {
      const away = Math.max(0, Math.abs(x) - 2.2);
      const outer = Math.abs(x) >= 17;
      const side = x < 0 ? 0.24 * away ** 1.15 : -0.2 * away ** 1.1;
      nodes[row * SLOPE_COLUMNS.length + column] = outer ? slopeFloor : pathHeight((row / SLOPE_ROWS) * SLOPE_PERIOD) + side + (next() - 0.5) * (0.09 + 0.24 * Math.min(4, away));
    });
  }
  return nodes;
})();

export const slopeNode = (column: number, row: number): number => slopeNodes[(((row % SLOPE_ROWS) + SLOPE_ROWS) % SLOPE_ROWS) * SLOPE_COLUMNS.length + column];

export const MOUNTAIN_PATH: Terrain = {
  ...LAND,
  period: SLOPE_PERIOD,
  flat: false,
  height(x, along) {
    const last = SLOPE_COLUMNS.length - 2;
    let column = 0;
    while (column < last && x > SLOPE_COLUMNS[column + 1]) column++;
    const u = Math.min(1, Math.max(0, (x - SLOPE_COLUMNS[column]) / (SLOPE_COLUMNS[column + 1] - SLOPE_COLUMNS[column])));
    const position = (along / SLOPE_PERIOD) * SLOPE_ROWS;
    const row = Math.floor(position);
    const v = position - row;
    const [a, b, c, d] = [slopeNode(column, row), slopeNode(column + 1, row), slopeNode(column, row + 1), slopeNode(column + 1, row + 1)];
    // Both triangles share the diagonal from b to c.
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  },
  base: pathHeight,
  ridge: 0.05,
};

// --- feet --------------------------------------------------------------------

/** Area of a sole around the point that touches the ground. */
export interface Sole {
  front: number;
  back: number;
  side: number;
  /** Share of the slope that the ankle follows; a long foot would tear the leg away. */
  give: number;
}

/** How a sole rests: height of its contact point and slope of the sole along both axes. */
export interface Rest {
  y: number;
  /** Rise per metre towards the left side. */
  across: number;
  /** Rise per metre towards the front. */
  along: number;
}

const STEEPEST = Math.tan((20 * Math.PI) / 180);
const clamp = (value: number) => Math.min(STEEPEST, Math.max(-STEEPEST, value));

/** Puts a flat sole onto uneven ground: it leans with the ground and nothing pokes through it. */
export function restOn(terrain: Terrain, x: number, along: number, { front, back, side, give }: Sole, out: Rest): Rest {
  out.y = out.across = out.along = 0;
  if (terrain.flat) return out;
  let [ahead, behind, left, right] = [0, 0, 0, 0];
  for (let i = 0; i < 9; i++) {
    const dx = (Math.floor(i / 3) - 1) * side;
    const dz = [-back, 0, front][i % 3];
    const h = (samples[i] = terrain.height(x + dx, along + dz));
    if (dz > 0) ahead += h / 3;
    if (dz < 0) behind += h / 3;
    if (dx > 0) left += h / 3;
    if (dx < 0) right += h / 3;
  }
  out.along = give * clamp((ahead - behind) / (front + back));
  out.across = give * clamp((left - right) / (2 * side));
  // The lean comes from averages. Where a single high corner lies on its low side, as on a sole that bridges two
  // stones, it would lift the middle above the highest ground below the sole: lean less, until a level sole would not lie lower.
  let [highest, share] = [-Infinity, 1];
  for (let i = 0; i < 9; i++) highest = Math.max(highest, samples[i]);
  for (let i = 0; i < 9; i++) {
    const rise = out.across * (Math.floor(i / 3) - 1) * side + out.along * [-back, 0, front][i % 3];
    if (rise < 0) share = Math.min(share, (highest - samples[i]) / -rise);
  }
  out.along *= share;
  out.across *= share;
  out.y = -Infinity;
  for (let i = 0; i < 9; i++) {
    const dx = (Math.floor(i / 3) - 1) * side;
    const dz = [-back, 0, front][i % 3];
    out.y = Math.max(out.y, samples[i] - out.across * dx - out.along * dz);
  }
  return out;
}
const samples = new Float64Array(9);

/** Sole of a foot from everything on its bone: toes and hooves are details, not shapes. */
export function soleOf({ shapes, details, bones }: Pick<Skeleton, 'shapes' | 'details' | 'bones'>, foot: number, [x, , z]: readonly [number, number, number], ankle: number): Sole {
  let [front, back, side] = [0.08, 0.08, 0.06];
  for (const shape of shapes) {
    if (shape.bone !== foot) continue;
    const points = shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center];
    points.forEach((p, i) => {
      const [rx, rz] = shape.kind === 'capsule' ? [shape.radii[i], shape.radii[i]] : [shape.radii[0], shape.radii[2]];
      front = Math.max(front, p[2] + rz - z);
      back = Math.max(back, z - p[2] + rz);
      side = Math.max(side, Math.abs(p[0] - x) + rx);
    });
  }
  for (const placed of details) {
    const { detail, frame, slot } = placed;
    if (detail.kind !== 'limb' || bones[foot].name !== boneName(slot, detail.bone)) continue;
    detail.points.forEach((point, i) => {
      const p = placeOnPart(placed, point);
      const r = toRadius(frame, detail.radii[i]);
      front = Math.max(front, p[2] + r - z);
      back = Math.max(back, z - p[2] + r);
      side = Math.max(side, Math.abs(p[0] - x) + r);
    });
  }
  // The rim of a sole is rounded.
  return { front: Math.min(0.5, front * 0.8), back: Math.min(0.4, back * 0.8), side: Math.min(0.32, side * 0.75), give: Math.min(1, 0.2 / Math.max(0.01, ankle)) };
}

// --- waterline ---------------------------------------------------------------

/** Height of the water around a floating animal: half of its torso is wet and its mouth stays dry. */
export function waterline(shapes: readonly PlacedShape[], swims: boolean): number {
  const range = (parts: readonly string[]) => {
    let [low, high] = [Infinity, -Infinity];
    for (const shape of shapes) {
      if (!parts.includes(shape.part)) continue;
      const radius = shape.kind === 'capsule' ? Math.max(...shape.radii) : shape.radii[1];
      for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
        low = Math.min(low, p[1] - radius);
        high = Math.max(high, p[1] + radius);
      }
    }
    return [low, high];
  };
  const [low, high] = range(['chest', 'belly', 'rump']);
  // Swimmers show only their back.
  if (swims) return low + 0.68 * (high - low);
  const [chin] = range(['mouth', 'eyes']);
  return Math.max(low + 0.15 * (high - low), Math.min(low + 0.5 * (high - low), Number.isFinite(chin) ? Math.max(chin, low + 0.3 * (high - low)) : Infinity));
}

/** Outline of the body at the surface of the water, for the ripples around it. */
export interface Hull {
  z: number;
  halfWidth: number;
  halfLength: number;
}

export function hullAt(shapes: readonly PlacedShape[], level: number): Hull {
  let [front, back, side] = [-Infinity, Infinity, 0.2];
  for (const shape of shapes) {
    if (!['chest', 'belly', 'rump'].includes(shape.part)) continue;
    const [ry, rz] = shape.kind === 'capsule' ? [Math.max(...shape.radii), Math.max(...shape.radii)] : [shape.radii[1], shape.radii[2]];
    for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
      const share = 1 - ((p[1] - level) / ry) ** 2;
      if (share <= 0) continue;
      front = Math.max(front, p[2] + rz * Math.sqrt(share));
      back = Math.min(back, p[2] - rz * Math.sqrt(share));
      side = Math.max(side, Math.abs(p[0]) + (shape.kind === 'capsule' ? ry : shape.radii[0]) * Math.sqrt(share));
    }
  }
  if (front <= back) return { z: 0, halfWidth: side, halfLength: 0.5 };
  return { z: (front + back) / 2, halfWidth: side, halfLength: (front - back) / 2 };
}
