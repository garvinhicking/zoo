import { expect, test } from 'vitest';
import { NATURAL, uniformSelection, type Shaping } from '../src/catalog';
import { breed } from '../src/breeding/mix';
import { CLAY_KINDS, MAX_STROKES, WAY_STEPS, strongest, tidyClay, type Clay, type ClayStroke } from '../src/clay/clay';
import { clayText, packClay, readClayText, unpackClay } from '../src/clay/code';
import { inheritedClay, keptClay } from '../src/clay/inherit';
import { FAR_ENOUGH, NARROWINGS, PIECE } from '../src/clay/knead';
import { KNEAD_PEAK, knead as kneadSound } from '../src/clay/sound';
import { REACH, REACH_FREE, applySweep, partBoxes, piecesOf, sweepOf, sweepsOf, warpPoint, type PartBox } from '../src/clay/warp';
import type { MeshSuccess } from '../src/worker/meshJob';
import { readAnimal, writeAnimal } from '../src/save/animal';
import { readText, writeText } from '../src/save/animalText';
import { encodeAnimal, readLink } from '../src/share/animalLink';
import { clayNotice, sharedUrl } from '../src/share/clayLink';
import { isEasyToScan } from '../src/share/qr';
import { buildAnimal, hitAt, knead, kneadWildly, kneaderFor, pullWithFinger, type Touch } from './kneading';

const BOX: PartBox = { center: [0, 1.2, 0], half: [0.5, 0.5, 0.5], scale: 0.5 };
const boxes = new Map([['belly', BOX] as const]);

function random(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

/** Where three points close to each other go: the volume between them tells whether room was turned inside out. */
function orientation(stroke: ClayStroke, p: [number, number, number]): number {
  const sweep = sweepOf(stroke, boxes)!;
  const e = 1e-6;
  const corners = [p, [p[0] + e, p[1], p[2]], [p[0], p[1] + e, p[2]], [p[0], p[1], p[2] + e]];
  const positions = new Float64Array(12);
  corners.forEach((corner, i) => {
    positions.set(sweepExact(sweep, new Float64Array(corner)), i * 3);
  });
  const d = (i: number, a: number) => positions[i * 3 + a] - positions[a];
  return (d(1, 0) * (d(2, 1) * d(3, 2) - d(2, 2) * d(3, 1)) - d(1, 1) * (d(2, 0) * d(3, 2) - d(2, 2) * d(3, 0)) + d(1, 2) * (d(2, 0) * d(3, 1) - d(2, 1) * d(3, 0))) / e ** 3;
}

/** The sweep works on Float32Array; an array with 64 bits measures small differences. */
function sweepExact(sweep: NonNullable<ReturnType<typeof sweepOf>>, point: Float64Array): Float64Array {
  const positions = point as unknown as Float32Array;
  const normals = new Float64Array([0, 1, 0]) as unknown as Float32Array;
  const rest = new Float64Array(point) as unknown as Float32Array;
  applySweep(sweep, positions, normals, rest);
  return point;
}

test('never folds: a stroke of any kind keeps the orientation of the room, also at the ground', () => {
  const next = random(11);
  // Clay that is pressed onto the ground gets as thin as one likes, but never turns over.
  const least = { high: Infinity, low: Infinity };
  for (let i = 0; i < 4000; i++) {
    const kind = CLAY_KINDS[i % 3];
    const low = i % 2 === 0;
    // As long as the longest piece that the kneader makes.
    const raw = [0, 1, 2].map(() => next() * 2 - 1);
    const length = (next() * PIECE * WAY_STEPS) / Math.hypot(...raw);
    const way = raw.map((v) => Math.round(v * length)) as [number, number, number];
    const stroke: ClayStroke = { part: 'belly', kind, size: 20 + Math.floor(next() * 30), at: [0, low ? -560 : 600, 0], way, ...(kind === 'pull' && { up: [Math.round((next() * 2 - 1) * 127), Math.round((next() * 2 - 1) * 127)] as const }) };
    const sweep = sweepOf(stroke, boxes)!;
    for (let k = 0; k < 12; k++) {
      const t = next();
      const p: [number, number, number] = [
        sweep.cx + sweep.vx * t + (next() * 2 - 1) * sweep.radius,
        Math.max(0.0005, sweep.cy + sweep.vy * t + (next() * 2 - 1) * sweep.radius),
        sweep.cz + sweep.vz * t + (next() * 2 - 1) * sweep.radius,
      ];
      least[low ? 'low' : 'high'] = Math.min(least[low ? 'low' : 'high'], orientation(stroke, p));
    }
  }
  expect(least.high).toBeGreaterThan(0.002);
  expect(least.low).toBeGreaterThan(0);
});

// --- whole animals --------------------------------------------------------------

const ELEPHANT = uniformSelection('elephant');
/** A bump on the trunk, a dent in the belly, a pulled ear, a pulled tail and something at a foot. */
const TOUCHES: readonly Touch[] = [
  { kind: 'bulge', part: 'nose', where: [0, 0.2, 0], from: [0, 0, 1], hold: 1.2 },
  { kind: 'dent', part: 'belly', from: [0.2, 0.1, 1], hold: 1.5, radius: 0.42 },
  { kind: 'pull', part: 'earLeft', from: [0.3, 0, 1], way: [0.1, 0.5, 0.2] },
  { kind: 'pull', part: 'rump', from: [0, 1, 0], way: [0, 0.6, 0], radius: 0.42 },
  { kind: 'pull', part: 'footFrontLeft', from: [0, 0.3, 1], way: [0.1, -0.3, 0.4] },
  { kind: 'bulge', part: 'head', from: [0, 1, 0.2], hold: 0.8 },
];

function volumeOf({ mesh }: MeshSuccess): number {
  const { positions: p, indices } = mesh;
  let volume = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    volume += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  return Math.abs(volume) / 6;
}

/**
 * Area in square metres of the triangles of the skin that clay has turned over, so that they would be holes seen from outside:
 * their face looks against the way in which the clay turns the face they had before.
 */
function turnedOver({ mesh, unkneaded, skeleton }: MeshSuccess, clay: Clay): number {
  const { indices, positions: p } = mesh;
  const r = unkneaded?.positions ?? p;
  const sweeps = sweepsOf(skeleton, clay);
  const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const faceOf = (q: Float32Array, a: number, b: number, c: number) => cross([q[b] - q[a], q[b + 1] - q[a + 1], q[b + 2] - q[a + 2]], [q[c] - q[a], q[c + 1] - q[a + 1], q[c + 2] - q[a + 2]]);
  const e = 1e-3;
  let turned = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    if ([a, b, c].every((v) => p[v] === r[v] && p[v + 1] === r[v + 1] && p[v + 2] === r[v + 2])) continue;
    const middle = [0, 1, 2].map((k) => (r[a + k] + r[b + k] + r[c + k]) / 3) as [number, number, number];
    const here = warpPoint(sweeps, middle);
    const columns = [0, 1, 2].map((k) => warpPoint(sweeps, middle.map((v, j) => v + (j === k ? e : 0)) as [number, number, number]).map((v, j) => v - here[j]));
    const before = faceOf(r, a, b, c);
    const turns = [cross(columns[1], columns[2]), cross(columns[2], columns[0]), cross(columns[0], columns[1])];
    const expected = [0, 1, 2].map((k) => before[0] * turns[0][k] + before[1] * turns[1][k] + before[2] * turns[2][k]);
    const now = faceOf(p, a, b, c);
    if (now[0] * expected[0] + now[1] * expected[1] + now[2] * expected[2] < 0) turned += Math.hypot(...now) / 2;
  }
  return turned;
}

const finite = (values: Float32Array) => values.every((v) => Number.isFinite(v));
const farthest = (a: Float32Array, b: Float32Array) => a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0);

const plain = buildAnimal(ELEPHANT);
const kneadedLive = buildAnimal(ELEPHANT);
const { clay: CLAY, missed } = knead(kneadedLive, TOUCHES);
const shaped = (clay: Clay): Shaping => ({ ...NATURAL, clay });

test('an animal without clay is built as before', () => {
  expect(plain.unkneaded).toBeUndefined();
  const empty = buildAnimal(ELEPHANT, shaped([]));
  expect(empty.unkneaded).toBeUndefined();
  expect(farthest(empty.mesh.positions, plain.mesh.positions)).toBe(0);
});

test('kneading changes the skin where the finger is, and the worker builds what the finger has made', () => {
  expect(missed).toBe(0);
  expect(CLAY.length).toBe(TOUCHES.length);
  const built = buildAnimal(ELEPHANT, shaped(CLAY));
  expect(farthest(kneadedLive.mesh.positions, plain.mesh.positions)).toBeGreaterThan(0.15);
  expect(farthest(built.mesh.positions, kneadedLive.mesh.positions)).toBeLessThan(1e-5);
  expect(farthest(built.mesh.normals, kneadedLive.mesh.normals)).toBeLessThan(1e-4);
  expect(farthest(built.details.positions, kneadedLive.details.positions)).toBeLessThan(1e-5);
  expect(farthest(built.unkneaded!.positions, plain.mesh.positions)).toBe(0);
});

test('clay is soft: no numbers that are none, normals of length one, no triangle turned over, volume within limits', () => {
  const before = volumeOf(plain);
  for (const touch of TOUCHES) {
    const data = buildAnimal(ELEPHANT);
    const { clay } = knead(data, [touch]);
    const change = volumeOf(data) / before - 1;
    // A dent takes a little away and a bulge adds; a pull only moves clay along.
    if (touch.kind === 'dent') expect(change).toBeGreaterThan(-0.03), expect(change).toBeLessThan(0.002);
    if (touch.kind === 'bulge') expect(change).toBeGreaterThan(0), expect(change).toBeLessThan(0.06);
    if (touch.kind === 'pull') expect(Math.abs(change)).toBeLessThan(0.05);
    expect(turnedOver(data, clay)).toBe(0);
  }
  for (const data of [kneadedLive]) {
    for (const values of [data.mesh.positions, data.mesh.normals, data.details.positions, data.details.normals]) expect(finite(values)).toBe(true);
    const { normals } = data.mesh;
    for (let i = 0; i < normals.length; i += 3) expect(Math.hypot(normals[i], normals[i + 1], normals[i + 2])).toBeCloseTo(1, 3);
    expect(turnedOver(data, CLAY)).toBe(0);
    expect(Math.abs(volumeOf(data) / before - 1)).toBeLessThan(0.12);
  }
});

test('the same form at every level of detail: each point of skin and details goes where the clay sends it', () => {
  for (const [mode, level] of [['performance', 1], ['performance', 5], ['highQuality', 1]] as const) {
    const data = buildAnimal(ELEPHANT, shaped(CLAY), mode, level);
    const sweeps = sweepsOf(data.skeleton, CLAY);
    expect(sweeps.length).toBe(CLAY.length);
    const pieces = piecesOf(data.unkneaded!.detailPositions, data.details.indices);
    for (const [now, rest, loose] of [[data.mesh.positions, data.unkneaded!.positions, null], [data.details.positions, data.unkneaded!.detailPositions, pieces.of]] as const) {
      const step = Math.max(1, Math.floor(now.length / 3 / 4000));
      for (let i = 0; i < now.length / 3; i += step) {
        if (loose && loose[i] >= 0) continue;
        const goal = warpPoint(sweeps, [rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]]);
        for (let a = 0; a < 3; a++) expect(Math.abs(now[i * 3 + a] - goal[a])).toBeLessThan(1e-5);
      }
    }
    // Eyes, claws and single hairs go along as a whole: their middle goes where the clay sends it, their form stays.
    const [now, rest] = [data.details.positions, data.unkneaded!.detailPositions];
    const at = (values: Float32Array, i: number) => [values[i * 3], values[i * 3 + 1], values[i * 3 + 2]] as [number, number, number];
    let moved = 0;
    expect(pieces.first.length).toBeGreaterThan(4);
    for (let p = 0; p + 1 < pieces.first.length; p++) {
      const points = Array.from(pieces.points.subarray(pieces.first[p], pieces.first[p + 1]));
      const middle = (values: Float32Array) => [0, 1, 2].map((a) => points.reduce((sum, i) => sum + values[i * 3 + a], 0) / points.length) as [number, number, number];
      const goal = warpPoint(sweeps, middle(rest));
      const here = middle(now);
      if (Math.hypot(here[0] - middle(rest)[0], here[1] - middle(rest)[1], here[2] - middle(rest)[2]) > 0.01) moved++;
      // The feet stand on the ground, which holds the lowest points of a claw.
      if (points.some((i) => now[i * 3 + 1] < 1e-6)) continue;
      for (let a = 0; a < 3; a++) expect(Math.abs(here[a] - goal[a])).toBeLessThan(2e-4);
      for (let k = 1; k < points.length; k += 3) {
        const [a, b] = [points[k - 1], points[k]];
        expect(Math.abs(Math.hypot(...at(now, a).map((v, j) => v - at(now, b)[j])) - Math.hypot(...at(rest, a).map((v, j) => v - at(rest, b)[j])))).toBeLessThan(1e-4);
      }
    }
    expect(moved).toBeGreaterThan(0);
    expect(turnedOver(data, CLAY)).toBe(0);
  }
});

test('the ground stays the ground: soles keep flat and nothing goes below', () => {
  const lowest = (data: MeshSuccess) => data.mesh.positions.reduce((low, v, i) => (i % 3 === 1 ? Math.min(low, v) : low), Infinity);
  const data = buildAnimal(ELEPHANT);
  const floor = lowest(data);
  const { clay } = knead(data, [
    { kind: 'pull', part: 'footFrontLeft', from: [0, 0.2, 1], way: [0.2, -0.8, 0.3] },
    { kind: 'dent', part: 'footHindLeft', from: [0, 0.1, 1], hold: 2 },
    { kind: 'bulge', part: 'footFrontRight', from: [0, 0.1, -1], hold: 2 },
  ]);
  expect(lowest(data)).toBeGreaterThanOrEqual(Math.min(0, floor) - 1e-6);
  expect(turnedOver(data, clay)).toBe(0);
});

test('undo is exact: taking strokes away again leaves every number as it was', () => {
  const data = buildAnimal(ELEPHANT);
  const kneader = kneaderFor(data);
  const steps: Clay[] = [kneader.clay];
  const pictures = [data.mesh.positions.slice()];
  for (const touch of TOUCHES) {
    knead(data, [touch], kneader);
    steps.push(kneader.clay);
    pictures.push(data.mesh.positions.slice());
  }
  for (let i = steps.length - 2; i >= 0; i--) {
    kneader.set(steps[i]);
    expect(farthest(data.mesh.positions, pictures[i])).toBe(0);
  }
  expect(farthest(data.mesh.normals, plain.mesh.normals)).toBe(0);
  expect(farthest(data.details.positions, plain.details.positions)).toBe(0);
  // And forth again.
  kneader.set(steps[steps.length - 1]);
  expect(farthest(data.mesh.positions, pictures[pictures.length - 1])).toBe(0);
  // A stroke that is given up leaves nothing.
  const hit = kneader.pick([0, 1.5, 8], [0, 0, -1])!;
  kneader.begin('pull', hit, 0.4);
  kneader.drag([0.3, 0.4, 0]);
  expect(farthest(data.mesh.positions, pictures[pictures.length - 1])).toBeGreaterThan(0.05);
  kneader.cancel();
  expect(farthest(data.mesh.positions, pictures[pictures.length - 1])).toBe(0);
});

test('too much kneading stays soft: thirty strokes at one place, and a whole animal full of them', () => {
  const data = buildAnimal(ELEPHANT);
  const kneader = kneaderFor(data);
  for (let i = 0; i < 30; i++) knead(data, [{ kind: CLAY_KINDS[i % 3], part: 'belly', from: [0.1, 0.2, 1], hold: 2, way: [0.3, 0.5, 0.6] }], kneader);
  const next = random(5);
  const parts = ['head', 'nose', 'belly', 'rump', 'chest', 'legFrontLeft', 'legHindRight', 'tail', 'earRight', 'footHindLeft'] as const;
  for (let i = 0; i < 400 && !kneader.full; i++) {
    knead(data, [{ kind: CLAY_KINDS[i % 3], part: parts[i % parts.length], where: [next() - 0.5, next() - 0.5, 0], from: [next() - 0.5, next() - 0.2, i % 2 ? 1 : -1], hold: 3 * next(), way: [next() - 0.5, next() - 0.5, next() - 0.5], radius: 0.25 + 0.4 * next() }], kneader);
  }
  expect(kneader.full).toBe(true);
  expect(kneader.clay.length).toBe(MAX_STROKES);
  for (const values of [data.mesh.positions, data.mesh.normals, data.details.positions, data.details.normals]) expect(finite(values)).toBe(true);
  // No point goes farther than the kneader lets it, however often it is pulled.
  let far = 0;
  for (let i = 0; i < data.mesh.positions.length; i += 3) far = Math.max(far, Math.hypot(data.mesh.positions[i] - plain.mesh.positions[i], data.mesh.positions[i + 1] - plain.mesh.positions[i + 1], data.mesh.positions[i + 2] - plain.mesh.positions[i + 2]));
  expect(far).toBeLessThanOrEqual(FAR_ENOUGH + 1e-4);
  // The worker makes the same of it.
  const built = buildAnimal(ELEPHANT, shaped(kneader.clay));
  expect(farthest(built.mesh.positions, data.mesh.positions)).toBeLessThan(1e-4);
  // Smoothing all of it leads back.
  kneader.set([]);
  expect(farthest(data.mesh.positions, plain.mesh.positions)).toBe(0);
});

// --- pulling far ------------------------------------------------------------------

/** How far the stroke of Build 105 went at the back of the elephant with the middle finger, in metres; it ended there however far the finger went. */
const REACHED_BEFORE = 0.44;

test('a pull goes far: more than twice as far as it used to, thinner towards its end, and still skin', () => {
  expect(FAR_ENOUGH).toBeLessThan(REACH_FREE);
  for (const [mode, level] of [['performance', 3], ['highQuality', 1]] as const) {
    const data = buildAnimal(ELEPHANT, undefined, mode, level);
    const built = data.mesh.positions.slice();
    const kneader = kneaderFor(data);
    const hit = hitAt(kneader, data, { part: 'rump', where: [0, 0.9, 0], from: [0, 0.4, 1] })!;
    const view = [0, -0.4, -1].map((v) => v / Math.hypot(0.4, 1)) as [number, number, number];
    expect(pullWithFinger(kneader, hit, [0, 2.5, 0], 0.42, view)).toBe(true);
    const far = (now: Float32Array) => {
      let most = 0;
      for (let i = 0; i < now.length; i += 3) most = Math.max(most, Math.hypot(now[i] - built[i], now[i + 1] - built[i + 1], now[i + 2] - built[i + 2]));
      return most;
    };
    const reached = far(data.mesh.positions);
    expect(reached).toBeGreaterThan(2 * REACHED_BEFORE);
    expect(reached).toBeLessThanOrEqual(FAR_ENOUGH + 1e-4);
    // The way is made of a few pieces, each with a ball no wider than the one before.
    const { clay } = kneader;
    expect(clay.length).toBeGreaterThan(1);
    expect(clay.length).toBeLessThanOrEqual(2 + NARROWINGS + 1);
    for (let i = 1; i < clay.length; i++) expect(clay[i].size).toBeLessThanOrEqual(clay[i - 1].size);
    expect(clay[clay.length - 1].size).toBeLessThan(clay[0].size);
    expect(turnedOver(data, clay)).toBe(0);
    // The worker makes the same of it, and does not have to hold anything back.
    const again = buildAnimal(ELEPHANT, shaped(clay), mode, level);
    expect(farthest(again.mesh.positions, data.mesh.positions)).toBeLessThan(1e-5);
    // Pulling at its end once more does not tear it either.
    const tip = kneader.pick([hit.point[0], hit.point[1] + reached - 0.05, hit.point[2] + 8], [0, 0, -1]);
    if (tip) pullWithFinger(kneader, tip, [0.4, 1.5, 0], 0.28, [0, 0, -1]);
    expect(far(data.mesh.positions)).toBeLessThanOrEqual(FAR_ENOUGH + 1e-4);
    expect(turnedOver(data, kneader.clay)).toBe(0);
  }
});

test('wild kneading stays skin: no heap of folded triangles, nothing below the ground, the same in the worker', () => {
  for (const [species, seed] of [['elephant', 1], ['dog', 2]] as const) {
    const selection = uniformSelection(species);
    const data = buildAnimal(selection);
    const floor = data.mesh.positions.reduce((low, v, i) => (i % 3 === 1 ? Math.min(low, v) : low), Infinity);
    const kneader = kneadWildly(data, random(seed));
    expect(kneader.clay.length).toBe(MAX_STROKES);
    for (const values of [data.mesh.positions, data.mesh.normals, data.details.positions, data.details.normals]) expect(finite(values)).toBe(true);
    expect(data.mesh.positions.reduce((low, v, i) => (i % 3 === 1 ? Math.min(low, v) : low), Infinity)).toBeGreaterThanOrEqual(Math.min(0, floor) - 1e-6);
    // With the limits of Build 105 a quarter of a square metre of skin lay turned over after this; a wider sample is in the design of `fimo-weiter-ziehen`.
    expect(turnedOver(data, kneader.clay)).toBeLessThan(0.1);
    const again = buildAnimal(selection, shaped(kneader.clay));
    expect(farthest(again.mesh.positions, data.mesh.positions)).toBeLessThan(1e-4);
    expect(farthest(again.details.positions, data.details.positions)).toBeLessThan(1e-4);
  }
});

test('clay that was kneaded before keeps its form: the numbers of Build 105', () => {
  const strokes: ClayStroke[] = [
    { part: 'belly', kind: 'pull', size: 30, at: [0, 200, 100], way: [10, 70, -20], up: [20, 100] },
    { part: 'belly', kind: 'dent', size: 34, at: [120, -40, 0], way: [-30, 5, 8] },
    { part: 'belly', kind: 'bulge', size: 26, at: [-60, 90, 180], way: [4, 20, 40] },
    { part: 'belly', kind: 'pull', size: 40, at: [0, -500, 0], way: [60, -90, 30], up: [0, 0] },
  ];
  const sweeps = strokes.map((stroke) => sweepOf(stroke, boxes)!);
  const points: [number, number, number][] = [[0, 1.6, 0.2], [0.25, 1.1, 0], [-0.1, 1.4, 0.35], [0.1, 0.15, 0.05], [0.02, 1.75, 0.1]];
  const before = [[0.095152, 2.266064, 0.009694], [-0.109209, 1.159868, 0.095789], [-0.06943, 1.546261, 0.638639], [1.24961, 0.15, 0.878022], [0.106297, 2.345571, -0.062595]];
  points.forEach((point, i) => warpPoint(sweeps, point).forEach((value, a) => expect(value).toBeCloseTo(before[i][a], 5)));
  // And the bytes of a link are read as before.
  const read = unpackClay(packClay(strokes.map((stroke) => ({ ...stroke, part: 'belly' }))));
  expect(read).toEqual(strokes);
});

// --- keeping and sharing --------------------------------------------------------

test('clay survives the memory, the text and the link, stroke by stroke', () => {
  const animal = { selection: ELEPHANT, shaping: shaped(CLAY) };
  expect(readAnimal(JSON.parse(JSON.stringify(writeAnimal(animal))))?.shaping.clay).toEqual(CLAY);
  const text = readText(writeText(animal, 'Knut', null));
  expect(text.ok && text.animal.shaping.clay).toEqual(CLAY);
  const link = readLink(`#${encodeAnimal(animal, 'Knut')}`);
  expect(link?.ok && link.animal.shaping.clay).toEqual(CLAY);
  expect(unpackClay(packClay(CLAY))).toEqual(CLAY);
  expect(readClayText(clayText(CLAY))).toEqual(CLAY);
  // 11 bytes for a dent or a bulge, 13 for a pull.
  expect(packClay(CLAY).length).toBe(CLAY.reduce((sum, { kind }) => sum + (kind === 'pull' ? 13 : 11), 0));
  // Animals without clay are told as ever.
  const smooth = { selection: ELEPHANT, shaping: NATURAL };
  expect('clay' in writeAnimal(smooth)).toBe(false);
  expect(encodeAnimal(animal).length).toBeGreaterThan(encodeAnimal(smooth).length);
  expect(readLink(`#${encodeAnimal(smooth)}`)).toMatchObject({ ok: true, animal: { shaping: {} } });
});

test('broken clay never breaks an animal', () => {
  const next = random(3);
  for (let i = 0; i < 3000; i++) {
    const bytes = Array.from({ length: Math.floor(next() * 40) }, () => Math.floor(next() * 256));
    const clay = unpackClay(bytes);
    if (clay) expect(tidyClay(clay)).toEqual(clay);
  }
  for (const bad of [null, 7, 'x', {}, [null], [{ part: 'belly' }], [{ part: 'belly', kind: 'melt', size: 3, at: [0, 0, 0], way: [1, 0, 0] }], [{ part: '<b>', kind: 'dent', size: 3, at: [0, 0, 0], way: [1, 0, 0] }],
    [{ part: 'belly', kind: 'dent', size: 1e9, at: [NaN, 0, 0], way: [1, 0, 0] }]]) {
    expect(tidyClay(bad) ?? []).toEqual([]);
  }
  for (const text of [5, '', '!!!', 'AAAA', 'A'.repeat(9000)]) expect(readClayText(text)).toBeUndefined();
  const many = Array.from({ length: 500 }, () => CLAY[0]);
  expect(tidyClay(many)!.length).toBe(MAX_STROKES);
  // A stored animal with nonsense as clay is still an animal.
  const stored = { ...writeAnimal({ selection: ELEPHANT, shaping: NATURAL }), clay: '%%%' };
  expect(readAnimal(stored)?.shaping.clay).toBeUndefined();
  // The worst that a stranger can send: every stroke as long and as large as numbers allow, on parts that exist or not.
  const hostile: Clay = Array.from({ length: MAX_STROKES }, (_, i) => ({ part: i % 7 === 0 ? 'wing9' : 'belly', kind: CLAY_KINDS[i % 3], size: 63, at: [i % 2 ? 32767 : 90, 60, i % 5 === 0 ? -32767 : 0], way: [127, i % 2 ? -127 : 127, 127], ...(i % 3 === 2 && { up: [127, -127] as const }) }));
  expect(tidyClay(JSON.parse(JSON.stringify(hostile)))).toEqual(hostile);
  const data = buildAnimal(ELEPHANT, shaped(hostile));
  for (const values of [data.mesh.positions, data.mesh.normals, data.details.positions, data.details.normals]) expect(finite(values)).toBe(true);
  let far = 0;
  for (let i = 0; i < data.mesh.positions.length; i += 3) far = Math.max(far, Math.hypot(data.mesh.positions[i] - plain.mesh.positions[i], data.mesh.positions[i + 1] - plain.mesh.positions[i + 1], data.mesh.positions[i + 2] - plain.mesh.positions[i + 2]));
  expect(far).toBeLessThanOrEqual(REACH + 1e-4);
});

test('clay belongs to its part: it goes with an exchanged part and comes with an inherited one', () => {
  const kneaded = { selection: ELEPHANT, shaping: shaped(CLAY) };
  const withDogHead = { selection: { ...ELEPHANT, head: 'dog' as const }, shaping: kneaded.shaping };
  const kept = keptClay(kneaded, withDogHead)!;
  expect(kept).toEqual(CLAY.filter(({ part }) => part !== 'head'));
  expect(keptClay(kneaded, kneaded)).toEqual(CLAY);
  // A part that is only taken off or made larger keeps its clay.
  expect(keptClay(kneaded, { selection: ELEPHANT, shaping: { ...kneaded.shaping, removed: ['tail'], sizes: { nose: { length: 1.4, width: 1 } } } })).toEqual(CLAY);
  // The box of a part grows with the part, and the clay with it.
  const long = buildAnimal(ELEPHANT, { ...shaped(CLAY), sizes: { nose: { length: 1.4, width: 1.2 } } });
  const [before, after] = [partBoxes(plain.skeleton).get('nose')!, partBoxes(long.skeleton).get('nose')!];
  expect(after.scale).toBeGreaterThan(before.scale * 1.05);
  expect(sweepsOf(long.skeleton, CLAY)[0].radius).toBeGreaterThan(sweepsOf(plain.skeleton, CLAY)[0].radius * 1.05);
  // Strokes on a part that is gone do nothing and stay.
  expect(sweepsOf(buildAnimal(ELEPHANT, { ...shaped(CLAY), removed: ['tail', 'earLeft'] }).skeleton, CLAY).length).toBe(CLAY.filter(({ part }) => part !== 'earLeft' && part !== 'tail').length);

  const dog = { selection: uniformSelection('dog'), shaping: shaped([{ part: 'head', kind: 'bulge', size: 30, at: [0, 200, 0], way: [0, 30, 0] }, { part: 'tail', kind: 'dent', size: 20, at: [0, 0, 0], way: [9, 0, 0] }]) };
  for (const share of [0.2, 0.5, 0.8]) {
    for (let seed = 1; seed < 12; seed++) {
      const child = breed(kneaded, dog, share, random(seed));
      for (const stroke of child.shaping.clay ?? []) {
        const from = child.selection[stroke.part as keyof typeof child.selection];
        expect((from === 'dog' ? dog : kneaded).shaping.clay).toContainEqual(stroke);
      }
      const expected = [...CLAY.filter(({ part }) => child.selection[part as keyof typeof child.selection] === 'elephant'), ...dog.shaping.clay!.filter(({ part }) => child.selection[part as keyof typeof child.selection] === 'dog')];
      expect(child.shaping.clay ?? []).toEqual(expected);
    }
  }
  expect(breed(kneaded, dog, 0, random(1)).shaping.clay).toEqual(CLAY);
  expect(inheritedClay(kneaded, dog, () => true)).toEqual(dog.shaping.clay);
});

test('a code that a phone can read: ancestors give way first, then the weakest strokes', () => {
  const address = 'https://garvinhicking.github.io/zoo/';
  const few = { selection: ELEPHANT, shaping: shaped(CLAY) };
  const all = sharedUrl(address, few, 'Knut', null);
  expect([all.told, all.strokes, clayNotice(all)]).toEqual([CLAY.length, CLAY.length, '']);
  expect(readLink(`#${all.url[0].split('#')[1]}${all.url[1]}`)).toMatchObject({ ok: true, animal: { shaping: { clay: CLAY } } });

  const next = random(9);
  const much: Clay = Array.from({ length: 120 }, (_, i) => ({ ...CLAY[i % CLAY.length], way: [Math.round(next() * 60), Math.round(next() * 60) - 30, i] as const }));
  const some = sharedUrl(address, { selection: ELEPHANT, shaping: shaped(much) }, 'Knut', null);
  expect(isEasyToScan(...some.url)).toBe(true);
  expect(some.strokes).toBe(120);
  expect(some.told).toBeGreaterThan(20);
  expect(some.told).toBeLessThan(45);
  expect(clayNotice(some)).toMatch(/Als Text bleibt alles erhalten/);
  const read = readLink(`#${some.url[0].split('#')[1]}${some.url[1]}`);
  expect(read?.ok && read.animal.shaping.clay).toEqual(strongest(much, some.told));
  // The strongest strokes are kept in their order.
  const order = strongest(much, 10).map((stroke) => much.indexOf(stroke));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  // The text holds everything.
  const text = readText(writeText({ selection: ELEPHANT, shaping: shaped(much) }, 'Knut', null));
  expect(text.ok && text.animal.shaping.clay).toEqual(much);

  // Parents of a kneaded animal: their own clay is never told, and they leave before a stroke of the child does.
  const parent = { name: 'Mama', animal: { selection: uniformSelection('dog'), shaping: shaped(much) }, parents: null };
  const family = sharedUrl(address, few, 'Knut', [parent, { name: 'Papa', animal: few, parents: null }]);
  expect(family.told).toBe(CLAY.length);
  expect(isEasyToScan(...family.url)).toBe(true);
  const child = readLink(`#${family.url[0].split('#')[1]}${family.url[1]}`);
  expect(child?.ok && child.animal.shaping.clay).toEqual(CLAY);
  expect(child?.ok && child.family).toBeTruthy();
  expect(clayNotice({ url: all.url, strokes: 5, told: 0 })).toMatch(/glatt/);
});

test('the sound of kneading is quiet and short', () => {
  for (const strength of [0, 0.3, 1, NaN]) {
    const sound = kneadSound(strength);
    expect(finite(sound)).toBe(true);
    expect(sound.length).toBeLessThan(0.25 * 32000);
    expect(sound.reduce((most, v) => Math.max(most, Math.abs(v)), 0)).toBeLessThanOrEqual(KNEAD_PEAK + 1e-6);
    expect(Math.abs(sound[0]) + Math.abs(sound[sound.length - 1])).toBeLessThan(0.01);
  }
});
