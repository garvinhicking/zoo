import { describe, expect, test } from 'vitest';
import { LEG_SLOTS, NATURAL, SPECIES_IDS, catalog, patternAt, surfaceOf, uniformSelection, type Selection } from '../src/catalog';
import { motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { SoftBody } from '../src/animation/softBody';
import { DETAIL_LEVELS, PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { buildSkeleton } from '../src/skeleton/build';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';
import { manySelections } from './helpers';

function build(selection: Selection, level: 1 | 5 = 1, shaping = NATURAL): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping, mode: 'performance', level });
  if ('error' in result) throw new Error(result.error);
  return result;
}

function problems({ mesh, details, skeleton, paint }: MeshSuccess): string[] {
  const found: string[] = [];
  const count = mesh.positions.length / 3;
  const balance = new Map<number, number>();
  const parent = Int32Array.from({ length: count }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let t = 0; t < mesh.indices.length; t += 3) {
    for (let e = 0; e < 3; e++) {
      const [a, b] = [mesh.indices[t + e], mesh.indices[t + ((e + 1) % 3)]];
      parent[find(a)] = find(b);
      const key = Math.min(a, b) * 1e6 + Math.max(a, b);
      balance.set(key, (balance.get(key) ?? 0) + (a < b ? 1 : -1));
    }
  }
  if ([...balance.values()].some((n) => n !== 0)) found.push('mesh is open');
  if (new Set(parent.map((_, i) => find(i))).size !== 1) found.push('mesh falls apart');
  for (const [name, values] of Object.entries({ ...details, ...paint, positions: mesh.positions, normals: mesh.normals, weights: mesh.surfaceWeights })) {
    if (!values.every(Number.isFinite)) found.push(`${name} not finite`);
  }
  const feet = new Set(LEG_SLOTS.map((slot) => skeleton.legs[slot]?.foot));
  const deepest = [...details.bones].reduce((low, bone, i) => (feet.has(bone) ? Math.min(low, details.positions[i * 3 + 1]) : low), 0);
  if (deepest < -0.008) found.push(`toes reach ${deepest.toFixed(3)} m below the ground`);
  if (details.bones.some((b) => b >= skeleton.bones.length)) found.push('detail on unknown bone');
  // Long tails of low animals are known to reach into the ground.
  const lowest = [...details.bones].reduce((low, bone, i) => (skeleton.bones[bone].name.startsWith('tail') ? low : Math.min(low, details.positions[i * 3 + 1])), 0);
  if (lowest < -0.35) found.push(`details reach ${lowest.toFixed(2)} m below the ground`);
  return found;
}

test.each(SPECIES_IDS)('%s is whole, stands firmly and can walk', (species) => {
  const result = build(uniformSelection(species));
  expect(problems(result)).toEqual([]);
  const { skeleton } = result;
  const { stance, group } = catalog[species];
  // A snake and a snail have no legs and still live on land: they crawl.
  const crawls = species === 'snake' || species === 'snail';
  if (group !== 'Wassertiere' && !crawls) expect(skeleton.legSlots).toHaveLength(stance);
  if (crawls) expect(skeleton.legSlots).toHaveLength(0);
  const poser = new Poser(skeleton);
  const soft = new SoftBody(skeleton);
  for (let i = 0; i < 24; i++) {
    const state = motionState('walk', { time: i * 0.07, phase: i / 24 });
    poser.update(state);
    soft.update(poser, state);
    expect(poser.worldPosition.every((p) => Number.isFinite(p.x + p.y + p.z))).toBe(true);
    for (const slot of skeleton.legSlots) expect(poser.contactPoint(slot).y).toBeGreaterThan(-0.002);
  }
});

test('mixed animals are whole and stay within the triangle budget', () => {
  let k = 0;
  let most = 0;
  for (const selection of manySelections()) {
    // All pure animals and a sample of the wild mixtures, at the finest level.
    if (k++ >= SPECIES_IDS.length && k % 24 !== 0) continue;
    const result = build(selection, 5);
    const triangles = (result.mesh.indices.length + result.details.indices.length) / 3;
    expect(problems(result), JSON.stringify(selection)).toEqual([]);
    expect(triangles, JSON.stringify(selection)).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
    most = Math.max(most, triangles);
  }
  expect(most).toBeGreaterThan(8000);
  expect(DETAIL_LEVELS).toContain(5);
}, 20000);

describe('stance', () => {
  test('any four-legged animal can stand up and gets arms', () => {
    for (const species of ['elephant', 'dog', 'horse', 'cat'] as const) {
      const two = build(uniformSelection(species), 1, { ...NATURAL, stance: 2 });
      expect(two.skeleton.legSlots).toEqual(['legHindLeft', 'legHindRight']);
      expect(problems(two)).toEqual([]);
      const at = (name: string) => two.skeleton.bones.find((b) => b.name === name)!.rest;
      expect(at('chest')[1]).toBeGreaterThan(at('pelvis')[1] + 0.9);
      expect(at('legFrontLeft.foot')[1]).toBeGreaterThan(0.5);
    }
  });

  test('humans, apes and dinosaurs can go down on four legs', () => {
    for (const species of ['human', 'monkey', 'trex'] as const) {
      const four = build(uniformSelection(species), 1, { ...NATURAL, stance: 4 });
      expect(four.skeleton.legSlots).toHaveLength(4);
      expect(problems(four)).toEqual([]);
    }
  });

  test('without hind legs nobody stands on two feet', () => {
    const { stance } = buildSkeleton(uniformSelection('human'), { ...NATURAL, removed: ['legHindLeft', 'legHindRight'] });
    expect(stance).toBe(4);
  });
});

test('patterns cover a sensible part of the skin', () => {
  for (const kind of ['stripes', 'spots', 'net', 'patches', 'bars', 'rosettes'] as const) {
    let sum = 0;
    let count = 0;
    for (let y = 1.2; y < 2.8; y += 0.07) for (let z = -1.5; z < 1.5; z += 0.06) for (const x of [-0.5, 0.5]) {
      const share = patternAt(kind, x, y, z);
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(1);
      sum += share;
      count++;
    }
    expect(sum / count, kind).toBeGreaterThan(0.08);
    expect(sum / count, kind).toBeLessThan(0.7);
  }
  expect(surfaceOf('zebra').pattern?.kind).toBe('stripes');
});
