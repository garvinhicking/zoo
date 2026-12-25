import { expect, test } from 'vitest';
import { SURFACE_IDS, uniformSelection } from '../src/catalog';
import { reportRows, reportText } from '../src/app/report';
import { meshCreature } from '../src/mesh/surfaceNets';
import { buildDetails } from '../src/mesh/details';
import { CreatureField } from '../src/mesh/field';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { skinTexturePixels } from '../src/render/skinTexture';
import { buildSkeleton } from '../src/skeleton/build';
import { runMeshJob } from '../src/worker/meshJob';
import { SAMPLES } from './helpers';

test.each(SAMPLES)('details of %s belong to valid bones and stay visible', (_name, selection) => {
  const skeleton = buildSkeleton(selection);
  const cell = 0.12;
  const mesh = meshCreature(skeleton, cell);
  const details = buildDetails(skeleton, mesh, 8);
  const vertices = details.positions.length / 3;
  expect(details.bones).toHaveLength(vertices);
  expect(details.bones.every((b) => b < skeleton.bones.length)).toBe(true);
  expect(details.indices.every((i) => i < vertices)).toBe(true);
  expect(details.positions.every(Number.isFinite) && details.normals.every(Number.isFinite)).toBe(true);

  // Every bone with details needs some of them outside of the body, but none may float.
  const field = new CreatureField(skeleton, cell * 0.95);
  const outside = new Map<number, number>();
  const gaps = new Map<number, number>();
  for (let i = 0; i < vertices; i++) {
    const [x, y, z] = details.positions.subarray(i * 3, i * 3 + 3);
    const bone = details.bones[i];
    outside.set(bone, Math.max(outside.get(bone) ?? -1, field.distance(x, y, z)));
    let gap = Infinity;
    for (let m = 0; m < mesh.positions.length; m += 3) {
      gap = Math.min(gap, Math.hypot(mesh.positions[m] - x, mesh.positions[m + 1] - y, mesh.positions[m + 2] - z));
    }
    gaps.set(bone, Math.min(gaps.get(bone) ?? Infinity, gap));
  }
  // The mesh is slightly smaller than the field at this resolution.
  for (const [bone, distance] of outside) expect(distance, skeleton.bones[bone].name).toBeGreaterThan(-0.2 * cell);
  for (const [bone, gap] of gaps) expect(gap, skeleton.bones[bone].name).toBeLessThan(cell);
});

test('a whole animal stays within the performance budget at every sample', () => {
  for (const [name, selection] of SAMPLES) {
    const result = runMeshJob({ id: 1, selection, mode: 'performance', level: 5 });
    if ('error' in result) throw new Error(result.error);
    const triangles = (result.mesh.indices.length + result.details.indices.length) / 3;
    expect(triangles, name).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('the dog nose stays black and shiny instead of fading into the fur', () => {
  const skeleton = buildSkeleton(uniformSelection('dog'));
  const mesh = meshCreature(skeleton, 0.05);
  const tip = skeleton.bones.find((b) => b.name === 'nose.tip')!.rest;
  const nose = SURFACE_IDS.indexOf('dogNose');
  let front = -1;
  for (let i = 0; i < mesh.positions.length / 3; i++) {
    const [x, y, z] = mesh.positions.subarray(i * 3, i * 3 + 3);
    if (Math.hypot(x - tip[0], y - tip[1]) < 0.06 && z > tip[2]) front = Math.max(front, mesh.surfaceWeights[i * SURFACE_IDS.length + nose]);
  }
  expect(front).toBeGreaterThan(0.95);
});

test('eyelids turn around the centre of the eyeball', () => {
  const skeleton = buildSkeleton(uniformSelection('dog'));
  const { positions, bones } = buildDetails(skeleton, meshCreature(skeleton, 0.1), 8);
  const lid = skeleton.bones.findIndex((b) => b.name === 'eyes.leftLid');
  const [cx, cy, cz] = skeleton.bones[lid].rest;
  const radii: number[] = [];
  bones.forEach((b, i) => {
    if (b === lid) radii.push(Math.hypot(positions[i * 3] - cx, positions[i * 3 + 1] - cy, positions[i * 3 + 2] - cz));
  });
  expect(Math.max(...radii) - Math.min(...radii)).toBeLessThan(1e-4);
});

test('the skin texture repeats without a seam', () => {
  const size = 64;
  const pixels = skinTexturePixels(size);
  const difference = (a: number, b: number) => {
    let sum = 0;
    for (let y = 0; y < size; y++) sum += Math.abs(pixels[(y * size + a) * 4 + 2] - pixels[(y * size + b) * 4 + 2]);
    return sum / size;
  };
  expect(difference(size - 1, 0)).toBeLessThan(3 * difference(20, 21) + 4);
});

test('the report contains every measured value', () => {
  const result = { single: { averageFps: 59.94, p95: 17.2 }, triangles: 7000, buildMs: 625.4, maxAnimals: 16 };
  const results = [{ mode: 'performance' as const, ...result }, { mode: 'highQuality' as const, ...result, maxAnimals: 2 }];
  expect(reportRows(results).map((r) => r.slice(1))).toEqual([
    ['59,9', '59,9'], ['17,2', '17,2'], ['7000', '7000'], ['625', '625'], ['16 oder mehr', '2'],
  ]);
  expect(reportText(results, 'Silk 138')).toContain('Umbaudauer (ms): Performance 625 | High Quality 625');
});
