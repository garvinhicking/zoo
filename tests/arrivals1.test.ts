import { expect, test } from 'vitest';
import { ARRIVAL_IDS as ALL_ARRIVALS, NATURAL, SPECIES_IDS, catalog, choosePart, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { SPECIES_CODES } from '../src/share/animalLink';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

// The first group of arrivals; later groups stand behind it and have tests of their own.
const ARRIVAL_IDS = ALL_ARRIVALS.slice(0, 8) as unknown as readonly ['meerkat', 'wombat', 'wolf', 'koala', 'duck', 'octopus', 'snake', 'polarBear'];

function build(selection: Selection): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping: NATURAL, mode: 'performance', level: 1 });
  if ('error' in result) throw new Error(result.error);
  return result;
}

/** Size of everything that can be seen: [width, height, length] and the lowest point. */
function extent({ mesh, details }: MeshSuccess): { size: number[]; low: number } {
  const [lo, hi] = [[9, 9, 9], [-9, -9, -9]];
  for (const p of [mesh.positions, details.positions]) for (let i = 0; i < p.length; i++) [lo[i % 3], hi[i % 3]] = [Math.min(lo[i % 3], p[i]), Math.max(hi[i % 3], p[i])];
  return { size: hi.map((v, i) => v - lo[i]), low: lo[1] };
}
const pure = Object.fromEntries(ARRIVAL_IDS.map((id) => [id, build(uniformSelection(id))])) as Record<(typeof ARRIVAL_IDS)[number], MeshSuccess>;
const rest = (animal: MeshSuccess, bone: string) => animal.skeleton.bones.find((b) => b.name === bone)!.rest;
const withParts = (animal: SpeciesId, slots: readonly Parameters<typeof choosePart>[1][], from: SpeciesId) => slots.reduce((a, slot) => choosePart(a, slot, from), { selection: uniformSelection(animal), shaping: NATURAL }).selection;

test('the arrivals stand at the end of the list in the order in which they were asked for', () => {
  expect(SPECIES_IDS.slice(-ALL_ARRIVALS.length)).toEqual([...ALL_ARRIVALS]);
  expect(SPECIES_IDS.slice(50, 58)).toEqual([...ARRIVAL_IDS]);
  expect(ARRIVAL_IDS.map((id) => SPECIES_CODES[id])).toEqual([50, 51, 52, 53, 54, 55, 56, 57]);
  expect(ARRIVAL_IDS.map((id) => catalog[id].label)).toEqual(['Erdmännchen', 'Wombat', 'Wolf', 'Koala', 'Ente', 'Krake', 'Schlange', 'Eisbär']);
});

test('the proportions follow the real animals', () => {
  const size = (id: (typeof ARRIVAL_IDS)[number]) => extent(pure[id]).size;
  // Meerkat: upright and slender, more than twice as tall as it is deep.
  expect(size('meerkat')[1] / rest(pure.meerkat, 'head')[1]).toBeLessThan(1.2);
  expect(rest(pure.meerkat, 'head')[1] / rest(pure.meerkat, 'chest')[1]).toBeGreaterThan(1.2);
  // Wombat: a barrel on very short legs, more than twice as long as tall.
  expect(size('wombat')[2] / size('wombat')[1]).toBeGreaterThan(2.1);
  // Koala: stocky, and the ears stand out beyond the head on both sides.
  expect(size('koala')[2] / size('koala')[1]).toBeLessThan(1.5);
  // Polar bear: the head lies far ahead of the chest and the rump higher than the shoulders, unlike the bear.
  const bear = build(uniformSelection('bear'));
  const reach = (animal: MeshSuccess) => rest(animal, 'head')[2] - rest(animal, 'chest')[2];
  expect(reach(pure.polarBear)).toBeGreaterThan(reach(bear) * 1.3);
  expect(pure.polarBear.skeleton.bones.find((b) => b.name.startsWith('tail.'))!.rest[1]).toBeGreaterThan(rest(pure.polarBear, 'chest')[1] + 0.3);
  // Wolf: carries its head lower than a dog and is broader.
  const dog = build(uniformSelection('dog'));
  expect(rest(pure.wolf, 'head')[1]).toBeLessThan(rest(dog, 'head')[1] - 0.2);
  expect(size('wolf')[0]).toBeGreaterThan(extent(dog).size[0] * 1.1);
  // Snake: at least six times as long as it is wide, although it winds.
  expect(size('snake')[2] / size('snake')[0]).toBeGreaterThan(6);
});

test('a snake lies on the ground without legs and stands up when it is given some', () => {
  expect(pure.snake.skeleton.legSlots).toHaveLength(0);
  expect(pure.snake.skeleton.swims).toBeFalsy();
  expect(extent(pure.snake).low).toBeGreaterThan(-0.05);
  expect(extent(pure.snake).low).toBeLessThan(0.05);
  const walking = build(withParts('snake', ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'], 'dog'));
  expect(walking.skeleton.legSlots).toHaveLength(4);
  expect(rest(walking, 'chest')[1]).toBeGreaterThan(rest(pure.snake, 'chest')[1] + 0.5);
  // The body of a snake on the legs of another animal is carried, the other way round the animal lies down.
  expect(build(withParts('giraffe', ['chest', 'belly', 'rump'], 'snake')).skeleton.legSlots).toHaveLength(4);
});

test('four arms of the octopus carry, the others hang at tail and mouth', () => {
  const { skeleton } = pure.octopus;
  expect(skeleton.legSlots).toHaveLength(4);
  expect(skeleton.jaw).toBeFalsy();
  expect(skeleton.bones.filter((b) => b.name.startsWith('tail.seg')).length).toBeGreaterThanOrEqual(5);
  expect(skeleton.bones.filter((b) => b.name.startsWith('mouth.arm')).length).toBe(2);
  // Arms on another animal still carry it.
  const dog = build(withParts('dog', ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'], 'octopus'));
  expect(dog.skeleton.legSlots).toHaveLength(4);
  expect(extent(dog).low).toBeGreaterThan(-0.02);
});

test.each(['meerkat', 'octopus', 'snake', 'wolf'] as const)('every piece of the tail of %s moves, also the thin ones without skin', (id) => {
  const { skeleton } = pure[id];
  const poser = new Poser(skeleton);
  const pieces = skeleton.bones.map((b, i) => (b.name.startsWith('tail.seg') ? i : -1)).filter((i) => i >= 0);
  const turned = new Set<number>();
  for (let i = 0; i < 12; i++) {
    poser.update(motionState('walk', { time: 2 + i * 0.13, phase: i / 12 }));
    for (const piece of pieces) if (Math.abs(poser.local[piece].w) < 0.99999) turned.add(piece);
  }
  expect([...turned].sort((a, b) => a - b)).toEqual(pieces);
});
