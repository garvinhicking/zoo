import { describe, expect, test } from 'vitest';
import { uniformSelection } from '../src/catalog';
import { buildDetails } from '../src/mesh/details';
import { CreatureField } from '../src/mesh/field';
import { DETAIL_LEVELS, PERFORMANCE_TRIANGLE_LIMIT, cellSize } from '../src/mesh/quality';
import { meshCreature, type CreatureMesh } from '../src/mesh/surfaceNets';
import { LEG_SLOTS, buildSkeleton } from '../src/skeleton/build';
import { SAMPLES, elephantWith } from './helpers';

const COARSE = cellSize('performance', 1);

/** Directed edges without a matching opposite edge; none in a closed mesh. */
function openEdges({ indices }: CreatureMesh): number {
  const balance = new Map<string, number>();
  for (let i = 0; i < indices.length; i += 3) {
    for (let e = 0; e < 3; e++) {
      const a = indices[i + e];
      const b = indices[i + ((e + 1) % 3)];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      balance.set(key, (balance.get(key) ?? 0) + (a < b ? 1 : -1));
    }
  }
  return [...balance.values()].filter((n) => n !== 0).length;
}

function componentCount({ indices, positions }: CreatureMesh): number {
  const parent = Array.from({ length: positions.length / 3 }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let i = 0; i < indices.length; i += 3) {
    parent[find(indices[i])] = find(indices[i + 1]);
    parent[find(indices[i + 1])] = find(indices[i + 2]);
  }
  return new Set(parent.map((_, i) => find(i))).size;
}

function volume({ indices, positions: p }: CreatureMesh): number {
  let sum = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    sum +=
      p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) +
      p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) +
      p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  return sum / 6;
}

describe.each(SAMPLES)('%s', (_name, selection) => {
  const skeleton = buildSkeleton(selection);
  const mesh = meshCreature(skeleton, COARSE);
  const vertices = mesh.positions.length / 3;
  const details = buildDetails(skeleton, mesh, 8, COARSE);

  test('is one closed surface facing outwards', () => {
    expect(openEdges(mesh)).toBe(0);
    expect(componentCount(mesh)).toBe(1);
    expect(volume(mesh)).toBeGreaterThan(3);
    expect(mesh.indices.every((i) => i < vertices)).toBe(true);
  });

  test('all four feet stand on the ground', () => {
    const shoulder = 2.9;
    for (const slot of LEG_SLOTS) {
      const [cx, , cz] = skeleton.legs[slot].contact;
      let lowest = Infinity;
      for (let i = 0; i < vertices; i++) {
        const [x, y, z] = mesh.positions.subarray(i * 3, i * 3 + 3);
        if (Math.hypot(x - cx, z - cz) < 0.35) lowest = Math.min(lowest, y);
      }
      // On the coarsest grid narrow paws rest on their toes.
      for (let i = 0; i < details.bones.length; i++) if (details.bones[i] === skeleton.legs[slot].foot) lowest = Math.min(lowest, details.positions[i * 3 + 1]);
      expect(Math.abs(lowest), slot).toBeLessThan(0.01 * shoulder);
    }
  });

  test('bone and surface weights are normalised', () => {
    const problems: string[] = [];
    for (let i = 0; i < vertices; i++) {
      const bones = mesh.boneWeights.subarray(i * 4, i * 4 + 4);
      const surfaces = mesh.surfaceWeights.subarray(i * skeleton.surfaces.length, (i + 1) * skeleton.surfaces.length);
      if (Math.abs(bones.reduce((a, b) => a + b, 0) - 1) > 1e-5) problems.push(`bones of ${i}`);
      if (Math.abs(surfaces.reduce((a, b) => a + b, 0) - 1) > 1e-5) problems.push(`surfaces of ${i}`);
    }
    expect(problems).toEqual([]);
    expect(mesh.boneIndices).toHaveLength(vertices * 4);
    expect(mesh.boneIndices.every((b) => b < skeleton.bones.length)).toBe(true);
    expect(mesh.normals.every(Number.isFinite)).toBe(true);
  });
});

test('fur fades into skin at the seam', () => {
  const skeleton = buildSkeleton(elephantWith(['legFrontLeft']));
  const mesh = meshCreature(skeleton, COARSE);
  const fur = skeleton.surfaces.indexOf('dogFur');
  const shares = Array.from({ length: mesh.positions.length / 3 }, (_, i) => mesh.surfaceWeights[i * skeleton.surfaces.length + fur]);
  expect(shares.some((s) => s === 1)).toBe(true);
  expect(shares.some((s) => s > 0.2 && s < 0.8)).toBe(true);
  expect(shares.some((s) => s === 0)).toBe(true);
});

test('legs never move the opposite leg', () => {
  const { bones } = buildSkeleton(uniformSelection('elephant'));
  const mesh = meshCreature(buildSkeleton(uniformSelection('elephant')), COARSE);
  for (let i = 0; i < mesh.positions.length / 3; i++) {
    if (mesh.positions[i * 3 + 1] > 0.6) continue;
    const slots = new Set<string>();
    for (let b = 0; b < 4; b++) {
      if (mesh.boneWeights[i * 4 + b] > 0) slots.add(bones[mesh.boneIndices[i * 4 + b]].name.split('.')[0]);
    }
    expect(slots.size).toBe(1);
  }
});

test('skipping far shapes does not change the field near the surface', () => {
  for (const [name, selection] of SAMPLES) {
    const skeleton = buildSkeleton(selection);
    const field = new CreatureField(skeleton, COARSE);
    const { positions } = meshCreature(skeleton, COARSE);
    let worst = 0;
    for (let i = 0; i < positions.length; i += 21) {
      const [x, y, z] = positions.subarray(i, i + 3);
      const active = field.activeShapes(x + 0.3, y - 0.3, z + 0.3, 0.52);
      worst = Math.max(worst, Math.abs(field.distance(x, y, z, active) - field.distance(x, y, z)));
    }
    expect(worst, name).toBeLessThan(1e-6);
  }
});

test('detail levels add triangles and respect the performance budget', () => {
  // The elephant has the largest surface; see the ears and pillar legs.
  const skeleton = buildSkeleton(uniformSelection('elephant'));
  const counts = DETAIL_LEVELS.map((level) => meshCreature(skeleton, cellSize('performance', level)).indices.length / 3);
  for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThan(counts[i - 1]);
  // Keep room for eyes, tusks, nails and teeth.
  expect(counts[4]).toBeLessThan(PERFORMANCE_TRIANGLE_LIMIT * 0.78);
  expect(cellSize('highQuality', 1)).toBeLessThan(cellSize('performance', 5));

  const high = [1, 2].map((level) => meshCreature(skeleton, cellSize('highQuality', level as 1 | 2)).indices.length / 3);
  expect(high[0]).toBeGreaterThan(counts[4]);
  expect(high[1]).toBeGreaterThan(high[0]);
});
