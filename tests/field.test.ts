import { expect, test } from 'vitest';
import { uniformSelection } from '../src/catalog';
import { CreatureField, smoothMin } from '../src/mesh/field';
import { shapeDistance } from '../src/mesh/shapeDistance';
import { buildSkeleton, type PlacedShape } from '../src/skeleton/build';

const base = { bone: 0, surface: 'dogFur', slot: null, part: 'head' } as const;

test('capsule distance', () => {
  const capsule: PlacedShape = { ...base, kind: 'capsule', from: [0, 0, 0], to: [0, 2, 0], radii: [0.5, 0.5] };
  expect(shapeDistance(capsule, 2, 1, 0)).toBeCloseTo(1.5);
  expect(shapeDistance(capsule, 0, 3, 0)).toBeCloseTo(0.5);
  expect(shapeDistance(capsule, 0, 1, 0)).toBeCloseTo(-0.5);
  expect(shapeDistance(capsule, 2, 1, 0, 1)).toBeCloseTo(1);
});

test('ellipsoid and disc are zero on their surface', () => {
  const ellipsoid: PlacedShape = { ...base, kind: 'ellipsoid', center: [1, 0, 0], radii: [1, 2, 3], yaw: 0, pitch: 0 };
  expect(shapeDistance(ellipsoid, 2, 0, 0)).toBeCloseTo(0);
  expect(shapeDistance(ellipsoid, 1, 2, 0)).toBeCloseTo(0);
  expect(shapeDistance(ellipsoid, 1, 0, 0)).toBeLessThan(0);

  const disc: PlacedShape = { ...base, kind: 'disc', center: [0, 0, 0], radii: [0.1, 1, 2], yaw: Math.PI / 2, pitch: 0 };
  // A quarter turn moves the long radius from Z to X.
  expect(shapeDistance(disc, 2, 0, 0)).toBeCloseTo(0);
  expect(shapeDistance(disc, 0, 0, 0.1)).toBeCloseTo(0);
  expect(shapeDistance(disc, 0, 1, 0)).toBeCloseTo(0);
});

test('smooth minimum only fuses nearby distances', () => {
  expect(smoothMin(1, 1, 0.4)).toBeCloseTo(0.9);
  expect(smoothMin(1, 2, 0.4)).toBe(1);
  expect(smoothMin(Infinity, 2, 0.4)).toBe(2);
  expect(smoothMin(Infinity, Infinity, 0.4)).toBe(Infinity);
});

test('parts fuse with their socket but not with unrelated parts', () => {
  const skeleton = buildSkeleton(uniformSelection('elephant'));
  const point = [0, 1, 0] as const;
  const place = (slots: [PlacedShape['slot'], number][]) =>
    new CreatureField(
      {
        ...skeleton,
        shapes: slots.map(([slot, x]) => ({
          ...base,
          bone: skeleton.bones.findIndex((b) => b.name === 'head'),
          slot,
          kind: 'capsule',
          from: [x, 1, 0],
          to: [x, 1, 0],
          radii: [0.1, 0.1],
        })),
      },
      0,
    ).distance(...point);

  // Two balls with a gap of 4 cm: fused pairs get closer to the middle.
  const gap = 0.02;
  expect(place([['nose', -0.12], ['legFrontLeft', 0.12]])).toBeCloseTo(gap);
  expect(place([['earLeft', -0.12], ['mouth', 0.12]])).toBeCloseTo(gap);
  expect(place([['nose', -0.12], [null, 0.12]])).toBeLessThan(gap - 0.01);
  expect(place([['nose', -0.12], ['mouth', 0.12]])).toBeLessThan(gap - 0.01);
});
