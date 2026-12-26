import { expect, test } from 'vitest';
import { NATURAL, footOf, partAt, uniformSelection } from '../src/catalog';
import { LEG_LENGTH } from '../src/skeleton/body';
import { buildSkeleton, placeOnPart } from '../src/skeleton/build';
import { toRadius } from '../src/skeleton/frame';
import { manySelections, elephantWith } from './helpers';

test('1,024 combinations give a valid hierarchy with feet on the ground', () => {
  let count = 0;
  for (const selection of manySelections()) {
    count++;
    const { bones, shapes, details, legs, legSlots } = buildSkeleton(selection);
    const problems: string[] = [];
    if (new Set(bones.map((b) => b.name)).size !== bones.length) problems.push('duplicate bone');
    bones.forEach((bone, i) => {
      if (i === 0 ? bone.parent !== -1 : bone.parent < 0 || bone.parent >= i) problems.push(`parent of ${bone.name}`);
      if (!bone.rest.every(Number.isFinite)) problems.push(`position of ${bone.name}`);
    });
    if (shapes.some((s) => !bones[s.bone])) problems.push('shape without bone');
    for (const slot of legSlots) {
      const leg = legs[slot];
      if (Math.abs(leg.contact[1]) > 1e-9) problems.push(`${slot} is off the ground`);
      if (bones[leg.lower].parent !== leg.upper || bones[leg.foot].parent !== leg.lower) problems.push(`${slot} chain`);
      // The lowest shape has to reach the ground, or the leg would hover.
      const lowest = Math.min(
        ...shapes.flatMap((s) =>
          s.slot === slot && s.kind === 'capsule' ? [s.from[1] - s.radii[0], s.to[1] - s.radii[1]] : [],
        ),
        // Hooves are details.
        ...details.flatMap((d) => (d.slot === footOf(slot) && d.detail.kind === 'limb' && d.detail.level ? d.detail.points.map((p) => placeOnPart(d, p)[1]) : [])),
        // Thin legs consist of nothing else.
        ...(partAt(slot, selection, NATURAL).end?.slim ? details : []).flatMap((d) => (d.slot === footOf(slot) && d.detail.kind === 'limb' ? d.detail.points.map((p, i) => placeOnPart(d, p)[1] - toRadius(d.frame, (d.detail as { radii: readonly number[] }).radii[i])) : [])),
      );
      if (lowest > 0.01 * LEG_LENGTH) problems.push(`${slot} hovers by ${lowest}`);
    }
    expect(problems, JSON.stringify(selection)).toEqual([]);
  }
  expect(count).toBe(1024);
});

test('left and right parts mirror each other', () => {
  const { bones } = buildSkeleton(uniformSelection('dog'));
  const at = (name: string) => bones.find((b) => b.name === name)!.rest;
  const [x, y, z] = at('earLeft.tip');
  expect(at('earRight.tip')).toEqual([-x, y, z]);
});

test('swapping one part leaves all other parts untouched', () => {
  const shapesOf = (s: ReturnType<typeof buildSkeleton>) =>
    s.shapes.filter((p) => p.slot !== 'legFrontLeft').map((p) => ({ ...p, bone: s.bones[p.bone].name }));
  const before = buildSkeleton(uniformSelection('elephant'));
  const after = buildSkeleton(elephantWith(['legFrontLeft']));
  expect(shapesOf(after)).toEqual(shapesOf(before));
  expect(after.shapes).not.toEqual(before.shapes);
});

test('the nose sits on the chosen mouth', () => {
  const { bones, frames } = buildSkeleton(elephantWith(['mouth']));
  const trunk = bones.find((b) => b.name === 'nose.seg0')!;
  expect(bones[trunk.parent].name).toBe('mouth.snout');
  expect(frames.nose!.origin[2]).toBeGreaterThan(buildSkeleton(uniformSelection('elephant')).frames.nose!.origin[2]);
});
