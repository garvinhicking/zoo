import { Matrix4, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { catalog, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { initialMotion } from '../src/animation/motion';
import { Poser, mouthOpening } from '../src/animation/poser';
import type { DetailLevel, RenderMode } from '../src/mesh/quality';
import { buildSkeleton } from '../src/skeleton/build';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';
import { SAMPLES, elephantWith } from './helpers';

const GRIDS: [RenderMode, DetailLevel][] = [['performance', 1], ['performance', 2], ['performance', 3], ['performance', 5], ['highQuality', 1]];
const isClosed = ({ angle }: ReturnType<typeof mouthOpening>) => angle < -3.4;
const motionOf = (species: SpeciesId) => catalog[species].parts.mouth.motion;

function build(selection: Selection, mode: RenderMode, level: DetailLevel): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, mode, level });
  if ('error' in result) throw new Error(result.error);
  return result;
}

/** First moment at which the mouth is fully closed or fully panting. */
function moment(species: SpeciesId, wanted: (state: ReturnType<typeof mouthOpening>) => boolean): number {
  for (let t = 0; t < 30; t += 0.05) if (wanted(mouthOpening(t, motionOf(species)))) return t;
  throw new Error('never happens');
}

/** Moves vertices like the graphics card does. */
function pose({ skeleton }: MeshSuccess, _selection: Selection, time: number) {
  const poser = new Poser(skeleton);
  poser.update({ ...initialMotion(), time });
  const matrices = skeleton.bones.map((bone, i) =>
    new Matrix4()
      .makeRotationFromQuaternion(poser.worldRotation[i])
      .setPosition(poser.worldPosition[i])
      .multiply(new Matrix4().makeTranslation(-bone.rest[0], -bone.rest[1], -bone.rest[2])),
  );
  return (positions: Float32Array, vertex: number, bones: number[], weights: number[]) => {
    const rest = new Vector3().fromArray(positions, vertex * 3);
    const result = new Vector3();
    bones.forEach((bone, k) => weights[k] > 0 && result.addScaledVector(rest.clone().applyMatrix4(matrices[bone]), weights[k]));
    return result;
  };
}

function posedSkin(data: MeshSuccess, selection: Selection, time: number): Float32Array {
  const { positions, boneIndices, boneWeights } = data.mesh;
  const move = pose(data, selection, time);
  const result = new Float32Array(positions.length);
  for (let v = 0; v < positions.length / 3; v++) {
    const at = v * 4;
    move(positions, v, [...boneIndices.subarray(at, at + 4)], [...boneWeights.subarray(at, at + 4)]).toArray(result, v * 3);
  }
  return result;
}

/** Heights at which a vertical line passes through the skin, with 1 for leaving and -1 for entering from below. */
function crossings(p: Float32Array, indices: Uint32Array, x: number, z: number): { y: number; sign: number }[] {
  const hits: { y: number; sign: number }[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    const [ax, az, bx, bz, cx, cz] = [p[a] - x, p[a + 2] - z, p[b] - x, p[b + 2] - z, p[c] - x, p[c + 2] - z];
    const wa = bx * cz - cx * bz;
    const wb = cx * az - ax * cz;
    const wc = ax * bz - bx * az;
    if ((wa < 0 || wb < 0 || wc < 0) && (wa > 0 || wb > 0 || wc > 0)) continue;
    const sum = wa + wb + wc;
    if (sum !== 0) hits.push({ y: (wa * p[a + 1] + wb * p[b + 1] + wc * p[c + 1]) / sum, sign: sum < 0 ? 1 : -1 });
  }
  return hits.sort((m, n) => m.y - n.y);
}

/** Share of teeth, gums and tongue that a viewer in front, beside or below can see. */
function visibleShare(data: MeshSuccess, selection: Selection, time: number, pieces = /^(mouth\.(jaw|snout|skull)|tongue)/): number {
  const skin = posedSkin(data, selection, time);
  const { indices } = data.mesh;
  const move = pose(data, selection, time);
  const { skeleton, details } = data;
  const inside = skeleton.bones.map(({ name }) => pieces.test(name));
  const directions = [[0, 0, 1], [1, 0, 0], [0.7, 0, 0.7], [0.7, -0.35, 0.6], [0.95, -0.3, 0.1]].map((d) => new Vector3(...d).normalize());
  // Only skin around the mouth can hide something in it.
  const near: number[] = [];
  for (let i = 0; i < indices.length; i += 3) if (skin[indices[i] * 3 + 2] > 1.7 && skin[indices[i] * 3 + 1] > 1.5) near.push(i);
  let seen = 0;
  let total = 0;
  details.bones.forEach((bone, v) => {
    // Tusks are always visible, they lie further outside.
    if (!inside[bone] || v % 2 !== 0 || Math.abs(details.positions[v * 3]) > 0.16) return;
    total++;
    const from = move(details.positions, v, [bone], [1]);
    if (directions.some((d) => !near.some((i) => hitsTriangle(skin, indices, i, from, d)))) seen++;
  });
  return seen / total;
}

function hitsTriangle(p: Float32Array, indices: Uint32Array, i: number, from: Vector3, d: Vector3): boolean {
  const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
  const [e1x, e1y, e1z] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
  const [e2x, e2y, e2z] = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
  const [hx, hy, hz] = [d.y * e2z - d.z * e2y, d.z * e2x - d.x * e2z, d.x * e2y - d.y * e2x];
  const det = e1x * hx + e1y * hy + e1z * hz;
  if (det === 0) return false;
  const [sx, sy, sz] = [from.x - p[a], from.y - p[a + 1], from.z - p[a + 2]];
  const u = (sx * hx + sy * hy + sz * hz) / det;
  if (u < 0 || u > 1) return false;
  const [qx, qy, qz] = [sy * e1z - sz * e1y, sz * e1x - sx * e1z, sx * e1y - sy * e1x];
  const v = (d.x * qx + d.y * qy + d.z * qz) / det;
  if (v < 0 || u + v > 1) return false;
  return (e2x * qx + e2y * qy + e2z * qz) / det > 1e-4;
}

describe.each(GRIDS)('dog mouth in %s, level %i', (mode, level) => {
  const selection = uniformSelection('dog');
  const data = build(selection, mode, level);
  const { skeleton, mesh } = data;
  const hinge = skeleton.jaw!;
  const panting = moment('dog', ({ pant }) => pant > 0.98);
  const closed = moment('dog', isClosed);

  test('air separates the jaws while the mouth is open', () => {
    const skin = posedSkin(data, selection, panting);
    for (const forward of [0.3, 0.42]) {
      const hits = crossings(skin, mesh.indices, 0.011, hinge.z + forward).filter((h) => h.y > 1.6);
      expect(hits.map((h) => h.sign)).toEqual([-1, 1, -1, 1]);
      expect(hits[2].y - hits[1].y).toBeGreaterThan(0.06);
    }
  });

  test('closed lips touch over their whole width and barely press into each other', () => {
    const skin = posedSkin(data, selection, closed);
    for (const x of [0.011, 0.06, 0.09]) {
      for (const forward of [0.2, 0.35, 0.45]) {
        const hits = crossings(skin, mesh.indices, x, hinge.z + forward).filter((h) => h.y > 1.6);
        const top = hits.filter((h) => h.sign === 1)[0].y;
        const bottom = hits.filter((h) => h.sign === -1).slice(-1)[0].y;
        expect(bottom - top, `gap at ${x}/${forward}`).toBeLessThan(0.012);
        expect(top - bottom, `overlap at ${x}/${forward}`).toBeLessThan(0.05);
      }
    }
  });

  test('no tooth, gum or tongue can be seen while the mouth is closed', () => {
    // A single point may touch the line between the lips.
    expect(visibleShare(data, selection, closed)).toBeLessThan(0.015);
    expect(visibleShare(data, selection, panting)).toBeGreaterThan(0.15);
  });

  test('the tongue is clearly visible and rests on the lower jaw', () => {
    expect(visibleShare(data, selection, panting, /tongue\.t[12]/)).toBeGreaterThan(0.35);
    const skin = posedSkin(data, selection, panting);
    const move = pose(data, selection, panting);
    const { positions, bones } = data.details;
    const root = skeleton.bones.findIndex((b) => b.name === 'tongue.t1');
    let lowest = new Vector3(0, Infinity, 0);
    bones.forEach((bone, v) => {
      if (bone !== root) return;
      const at = move(positions, v, [bone], [1]);
      if (at.y < lowest.y) lowest = at;
    });
    const floor = crossings(skin, mesh.indices, 0.011, lowest.z).filter((h) => h.sign === 1 && h.y > 1.6)[0].y;
    expect(lowest.y - floor).toBeLessThan(0.04);
    expect(lowest.y - floor).toBeGreaterThan(-0.05);
  });
});

describe('elephant mouth', () => {
  // A trunk hangs in front of the mouth, so look at it with a short nose.
  const selection = elephantWith(['nose']);
  const data = build(selection, 'highQuality', 1);

  test('opens far enough to show the inside from the side and closes completely', () => {
    const open = moment('elephant', ({ angle }) => angle > 9);
    expect(visibleShare(data, selection, open)).toBeGreaterThan(0.03);
    expect(visibleShare(data, selection, moment('elephant', isClosed))).toBeLessThan(0.01);
  });
});

test('the jaw moves neither the upper jaw nor any nose', () => {
  for (const [name, selection] of [...SAMPLES, ['trunk', elephantWith(['mouth'])] as const]) {
    const { skeleton, mesh } = build(selection, 'performance', 3);
    const { bone, y, z, angle } = skeleton.jaw!;
    let upper = 0;
    for (let v = 0; v < mesh.positions.length / 3; v++) {
      const share = [0, 1, 2, 3].reduce((sum, k) => sum + (mesh.boneIndices[v * 4 + k] === bone ? mesh.boneWeights[v * 4 + k] : 0), 0);
      const dy = mesh.positions[v * 3 + 1] - y;
      const dz = mesh.positions[v * 3 + 2] - z;
      const above = dy * Math.cos(angle / 2) + dz * Math.sin(angle / 2) > 0.02;
      const onNose = [0, 1, 2, 3].some((k) => mesh.boneWeights[v * 4 + k] > 0.5 && skeleton.bones[mesh.boneIndices[v * 4 + k]].name.startsWith('nose.'));
      if ((above && dz > 0.11) || onNose) upper = Math.max(upper, share);
    }
    expect(upper, name).toBeLessThan(1e-6);
  }
});

test('a few striking teeth stand out from a coarse row', () => {
  const dog = catalog.dog.parts.mouth.details!;
  const teeth = dog.flatMap((d) => (d.kind === 'teeth' ? [d] : []));
  const canines = teeth.filter((d) => d.shape === 'canine');
  const rows = teeth.filter((d) => d.shape === 'row');
  expect(canines.map((d) => d.bone).sort()).toEqual(['jaw', 'jaw', 'snout', 'snout']);
  expect(rows.map((d) => d.bone).sort()).toEqual(['jaw', 'snout']);
  expect(Math.min(...canines.map((d) => Math.abs(d.length)))).toBeGreaterThan(1.8 * Math.max(...rows.map((d) => Math.abs(d.length))));

  const elephant = catalog.elephant.parts.mouth.details!;
  expect(elephant.filter((d) => d.kind === 'tube' && !d.gum)).toHaveLength(2);
  expect(elephant.filter((d) => d.kind === 'teeth' && d.shape === 'row')).toHaveLength(4);
});

test.each(['dog', 'elephant'] as const)('the tongue of the %s lies between the lower teeth', (species) => {
  const details = catalog[species].parts.mouth.details!;
  const tongue = buildSkeleton(uniformSelection(species)).details.find((d) => d.slot === 'tongue')!.detail;
  const row = details.find((d) => d.kind === 'teeth' && d.shape === 'row' && d.bone === 'jaw')!;
  if (tongue.kind !== 'tongue' || row.kind !== 'teeth') throw new Error('unexpected detail');
  const [back, front] = row.points;
  tongue.points.forEach(([, , z], i) => {
    if (z > front[2] || z < back[2]) return;
    const x = front[0] + ((back[0] - front[0]) * (z - front[2])) / (back[2] - front[2]);
    expect(tongue.widths[i]).toBeLessThanOrEqual(x + 0.005);
  });
});

test('a panting tongue reaches over the lower front teeth and rests inside otherwise', () => {
  const selection = uniformSelection('dog');
  const data = build(selection, 'highQuality', 1);
  const { skeleton, details } = data;
  const reach = (time: number) => {
    const move = pose(data, selection, time);
    let tongue = -Infinity;
    let teeth = -Infinity;
    details.bones.forEach((bone, v) => {
      const { name } = skeleton.bones[bone];
      if (name.startsWith('tongue.')) tongue = Math.max(tongue, move(details.positions, v, [bone], [1]).z);
      if (name === 'mouth.jaw') teeth = Math.max(teeth, move(details.positions, v, [bone], [1]).z);
    });
    return tongue - teeth;
  };
  expect(reach(moment('dog', ({ pant }) => pant > 0.98))).toBeGreaterThan(0.02);
  expect(reach(moment('dog', isClosed))).toBeLessThan(0);
});

test('species open their mouths differently, without sudden movements', () => {
  const angles = (species: SpeciesId) => Array.from({ length: 60 * 40 }, (_, i) => mouthOpening(i / 60, motionOf(species)).angle);
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const dog = angles('dog');
  const elephant = angles('elephant');
  expect(Math.max(...dog)).toBeGreaterThan(18);
  expect(Math.max(...elephant)).toBeLessThan(10);
  expect(mean(dog)).toBeGreaterThan(2 * mean(elephant));
  for (const values of [dog, elephant]) {
    for (let i = 1; i < values.length; i++) expect(Math.abs(values[i] - values[i - 1])).toBeLessThan(1.2);
  }
});
