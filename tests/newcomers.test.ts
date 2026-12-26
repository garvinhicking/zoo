import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { FOOT_SLOTS, LEG_SLOTS, NATURAL, SPECIES_IDS, canCarry, catalog, choicesFor, footOf, isBare, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { shapeDistance } from '../src/mesh/shapeDistance';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { buildSkeleton, placeOnPart, type Skeleton } from '../src/skeleton/build';
import { spotsOf } from '../src/skeleton/spots';
import { focusOn, overview } from '../src/view/focus';
import { inPose } from '../src/view/posed';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

const NEW: SpeciesId[] = ['kangaroo', 'hedgehog', 'owl', 'flamingo', 'peacock', 'chameleon', 'butterfly', 'lobster'];
const wearing = (body: SpeciesId, other: SpeciesId, ...slots: (keyof Selection)[]): Selection => ({ ...uniformSelection(body), ...Object.fromEntries(slots.map((slot) => [slot, other])) });
const mesh = (selection: Selection, level: 1 | 5 = 1): MeshSuccess => {
  const result = runMeshJob({ id: 1, selection, mode: 'performance', level });
  if ('error' in result) throw new Error(result.error);
  return result;
};
const boneOf = ({ bones }: Skeleton, name: string) => bones.findIndex((b) => b.name === name);
const triangles = ({ mesh: skin, details }: MeshSuccess) => (skin.indices.length + details.indices.length) / 3;

test('each new species brings at least three forms that no other one has', () => {
  for (const species of NEW) {
    const own = Object.entries(catalog[species].parts).filter(([slot, part]) =>
      !isBare(part) && SPECIES_IDS.every((other) => other === species || catalog[other].parts[slot as keyof Selection].traits.form !== part.traits.form));
    expect(own.length, species).toBeGreaterThanOrEqual(3);
  }
});

describe('bent necks', () => {
  test('leave the straight line, all others stay on it', () => {
    for (const species of SPECIES_IDS) {
      const { bones, shapes } = buildSkeleton(uniformSelection(species));
      const [neck, nape, head] = ['neck', 'nape', 'head'].map((name) => new Vector3(...bones.find((b) => b.name === name)!.rest));
      const off = nape.distanceTo(neck.clone().add(head).multiplyScalar(0.5));
      if (!catalog[species].parts.head.head!.neckCurve) expect(off, species).toBeLessThan(1e-9);
      // The pieces follow each other without a gap.
      const pieces = shapes.filter((s) => ['neck', 'nape'].includes(bones[s.bone].name));
      pieces.slice(1).forEach((piece, i) => piece.kind === 'capsule' && expect(piece.from).toEqual((pieces[i] as typeof piece).to));
    }
    expect(buildSkeleton(uniformSelection('flamingo')).shapes.filter((s) => s.part === 'head' && s.kind === 'capsule')).toHaveLength(4);
  });

  test('a mane follows all bends', () => {
    const { details, skeleton } = mesh(wearing('flamingo', 'horse', 'hairHead'));
    const nape = boneOf(skeleton, 'nape');
    expect([...details.bones].filter((bone, i) => bone === nape && details.gloss[i] < 0).length).toBeGreaterThan(30);
  });
});

describe('thin legs', () => {
  const THIN: SpeciesId[] = ['flamingo', 'peacock', 'butterfly', 'lobster'];

  test('are thinner than the grid and carry every kind of foot flat on the ground', () => {
    for (const legs of THIN) for (const foot of ['elephant', 'horse', 'bear', 'human', 'eagle', 'kangaroo', 'lobster'] as const) {
      const selection = { ...wearing('dog', legs, ...LEG_SLOTS), ...Object.fromEntries(FOOT_SLOTS.map((slot) => [slot, foot])) };
      const { skeleton, details } = mesh(selection);
      expect(skeleton.shapes.filter((s) => FOOT_SLOTS.includes(s.part as never)), `${foot} on ${legs}`).toEqual([]);
      for (const slot of skeleton.legSlots) {
        const ys = [...details.bones].flatMap((bone, i) => (bone === skeleton.legs[slot].foot ? [details.positions[i * 3 + 1]] : []));
        expect(Math.min(...ys), `${foot} on ${legs}`).toBeGreaterThan(-0.006);
        expect(Math.min(...ys), `${foot} on ${legs}`).toBeLessThan(0.03);
        // The pincer rises ahead of the wrist instead of lying on the ground, with one finger above the other, so its middle sits higher than that of a foot.
        // Since `modell-qualitaet-7` it rises by 24 degrees and one of the two by 32, with its fingers opened to a V: the middle lies at up to 0.87 m.
        expect(focusOn(skeleton, footOf(slot), 1.5).target.y, `${foot} on ${legs}`).toBeLessThan(foot === 'lobster' ? 0.9 : 0.45);
      }
    }
  });

  test('without a foot they end in a closed stump', () => {
    const { skeleton } = mesh(uniformSelection('flamingo'));
    const bare = buildSkeleton(uniformSelection('flamingo'), { ...NATURAL, removed: ['footHindLeft'] });
    expect(bare.legSlots).toEqual(skeleton.legSlots);
    const low = Math.min(...bare.details.filter((d) => d.slot === 'legHindLeft').flatMap((d) => (d.detail.kind === 'limb' ? d.detail.points.map((p) => placeOnPart(d, p)[1]) : [])));
    expect(low).toBeLessThan(0.08);
  });
});

test('thick details turn their outer side outwards on both sides of the body', () => {
  for (const species of ['frog', 'butterfly', 'lobster', 'flamingo', 'kangaroo', 'chameleon'] as const) {
    const { details: { indices, positions, normals, bones, gloss }, skeleton } = mesh(uniformSelection(species));
    const at = (list: Float32Array, v: number) => new Vector3().fromArray(list, v * 3);
    let wrong = 0;
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = [indices[i], indices[i + 1], indices[i + 2]];
      if (gloss[a] < 0 || !skeleton.bones[bones[a]].name.startsWith('leg')) continue;
      const face = at(positions, b).sub(at(positions, a)).cross(at(positions, c).sub(at(positions, a)));
      if (face.length() > 1e-8 && face.dot(at(normals, a).add(at(normals, b)).add(at(normals, c))) < 0) wrong++;
    }
    expect(wrong, species).toBeLessThan(6);
  }
});

test('eyes on stalks stand clear of any head and look out of their own skin', () => {
  for (const eyes of ['chameleon', 'lobster'] as const) for (const body of [eyes, 'elephant', 'human', 'frog', 'mouse'] as const) {
    const { skeleton } = mesh(wearing(body, eyes, 'eyes'));
    const [x, y, z] = skeleton.bones[boneOf(skeleton, 'eyes.left')].rest;
    const skull = skeleton.shapes.filter((s) => s.bone === boneOf(skeleton, 'head'));
    expect(Math.min(...skull.map((s) => shapeDistance(s, x, y, z))), `${eyes} on ${body}`).toBeGreaterThan(0.04);
    const lid = skeleton.bones[boneOf(skeleton, 'eyes.leftLid')].rest;
    expect(Math.hypot(lid[0] - x, lid[1] - y, lid[2] - z), `${eyes} on ${body}`).toBeLessThan(0.16);
  }
});

test('a mouth without jaw offers no place for a tongue, but one for a beard', () => {
  for (const mouth of ['butterfly', 'lobster'] as const) {
    const selection = { ...wearing('dog', mouth, 'mouth'), hairFace: 'goat' as const };
    expect(canCarry('tongue', selection, NATURAL)).toBe(false);
    expect(canCarry('hairFace', selection, NATURAL)).toBe(true);
    const result = mesh(selection);
    expect(result.skeleton.tongue).toBeNull();
    expect(spotsOf(result.skeleton).hairFace).toBeDefined();
    expect([...result.details.gloss].filter((g) => g < 0).length).toBeGreaterThan(30);
  }
  expect(choicesFor('tongue')).not.toContain('butterfly');
  expect(canCarry('tongue', uniformSelection('dog'), NATURAL)).toBe(true);
});

test('spines cover the back of any animal within the budget', () => {
  for (const body of ['hedgehog', 'elephant', 'human', 'crocodile', 'goldfish'] as const) {
    const result = mesh(wearing(body, 'hedgehog', 'hairRump'), 5);
    const { details, skeleton } = result;
    const spine = skeleton.bones[boneOf(skeleton, 'spine')].rest[1];
    const above = [...details.gloss].filter((g, i) => g < 0 && details.positions[i * 3 + 1] > spine).length;
    expect(above, body).toBeGreaterThan(400);
    expect(triangles(result), body).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('the camera sees raised wings as they stand', () => {
  const skeleton = buildSkeleton(uniformSelection('butterfly'));
  const poser = new Poser(skeleton);
  poser.update(motionState('stand'));
  const view = overview(inPose(skeleton), 1.5);
  const tip = poser.worldPosition[boneOf(skeleton, 'wings.tipL')];
  expect(tip.y).toBeGreaterThan(skeleton.chest[0] + 0.8);
  // Inside of the visible height at the distance of the camera.
  expect(tip.y - view.target.y).toBeLessThan(view.distance * Math.tan(0.305) * 0.95);
  // Everybody else is seen as built.
  const eagle = buildSkeleton(uniformSelection('eagle'));
  expect(inPose(eagle)).toBe(eagle);
});

test('feelers sway, horns do not', () => {
  const turn = (species: SpeciesId) => {
    const skeleton = buildSkeleton(uniformSelection(species));
    const poser = new Poser(skeleton);
    const base = boneOf(skeleton, 'horns.base');
    let most = 0;
    for (let t = 0; t < 3; t += 0.1) {
      poser.update(motionState('stand', { time: t }));
      most = Math.max(most, 2 * Math.acos(Math.min(1, Math.abs(poser.local[base].w))));
    }
    return most * (180 / Math.PI);
  };
  expect(turn('butterfly')).toBeGreaterThan(2);
  expect(turn('butterfly')).toBeLessThan(15);
  expect(turn('deer')).toBe(0);
});
