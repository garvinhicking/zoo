import { expect, test } from 'vitest';
import { ARRIVAL_IDS, NATURAL, SPECIES_IDS, catalog, choosePart, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { SPECIES_CODES } from '../src/share/animalLink';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

/** The second group of arrivals. */
const GROUP = ['gorilla', 'parrot', 'cheetah', 'squirrel', 'donkey', 'raccoon', 'whale', 'orca'] as const;

function build(selection: Selection, level: 1 | 5 = 1): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping: NATURAL, mode: 'performance', level });
  if ('error' in result) throw new Error(result.error);
  return result;
}

/** Size of everything that can be seen: [width, height, length], and its lowest, highest, hindmost and foremost point. */
function extent({ mesh, details }: MeshSuccess): { size: number[]; low: number; high: number; back: number; front: number } {
  const [lo, hi] = [[9, 9, 9], [-9, -9, -9]];
  for (const p of [mesh.positions, details.positions]) for (let i = 0; i < p.length; i++) [lo[i % 3], hi[i % 3]] = [Math.min(lo[i % 3], p[i]), Math.max(hi[i % 3], p[i])];
  return { size: hi.map((v, i) => v - lo[i]), low: lo[1], high: hi[1], back: lo[2], front: hi[2] };
}
const pure = Object.fromEntries(GROUP.map((id) => [id, build(uniformSelection(id))])) as Record<(typeof GROUP)[number], MeshSuccess>;
const other = (id: SpeciesId) => build(uniformSelection(id));
const rest = (animal: MeshSuccess, bone: string) => animal.skeleton.bones.find((b) => b.name === bone)!.rest;
const withParts = (animal: SpeciesId, slots: readonly Parameters<typeof choosePart>[1][], from: SpeciesId) => slots.reduce((a, slot) => choosePart(a, slot, from), { selection: uniformSelection(animal), shaping: NATURAL }).selection;

test('the second group stands behind the first in the order in which it was asked for', () => {
  expect(ARRIVAL_IDS.slice(8, 16)).toEqual([...GROUP]);
  expect(SPECIES_IDS.slice(58, 66)).toEqual([...GROUP]);
  expect(GROUP.map((id) => SPECIES_CODES[id])).toEqual([58, 59, 60, 61, 62, 63, 64, 65]);
  expect(GROUP.map((id) => catalog[id].label)).toEqual(['Gorilla', 'Papagei', 'Gepard', 'Eichhörnchen', 'Esel', 'Waschbär', 'Buckelwal', 'Orca']);
});

test('the proportions follow the real animals', () => {
  const size = (id: (typeof GROUP)[number]) => extent(pure[id]).size;
  // Gorilla: far broader than a monkey, no tail, and its shoulders stand above its hips.
  const monkey = other('monkey');
  expect(size('gorilla')[0]).toBeGreaterThan(extent(monkey).size[0] * 1.05);
  expect(pure.gorilla.skeleton.bones.some((b) => b.name.startsWith('tail.seg'))).toBe(false);
  expect(rest(pure.gorilla, 'chest')[1]).toBeGreaterThan(rest(pure.gorilla, 'pelvis')[1] + 0.3);
  // Parrot: the tail reaches further behind the feet than the body is deep, and the bird stands upright.
  expect(-extent(pure.parrot).back).toBeGreaterThan(1.6);
  expect(rest(pure.parrot, 'head')[1]).toBeGreaterThan(rest(pure.parrot, 'pelvis')[1] + 1);
  // Cheetah: narrower and lighter than a tiger on longer legs, with a small head.
  const tiger = other('tiger');
  expect(size('cheetah')[0]).toBeLessThan(extent(tiger).size[0] * 0.75);
  expect(rest(pure.cheetah, 'chest')[1]).toBeGreaterThan(rest(tiger, 'chest')[1] + 0.3);
  // Squirrel: the tail stands up behind the back, about as high as the head.
  const tail = pure.squirrel.skeleton.bones.filter((b) => b.name.startsWith('tail.seg')).map((b) => b.rest[1]);
  expect(Math.max(...tail)).toBeGreaterThan(rest(pure.squirrel, 'head')[1] - 0.45);
  expect(size('squirrel')[1] / size('squirrel')[2]).toBeGreaterThan(0.85);
  // Donkey: lower than a horse, with ears more than twice as long.
  const horse = other('horse');
  expect(rest(pure.donkey, 'chest')[1]).toBeLessThan(rest(horse, 'chest')[1] - 0.2);
  expect(extent(pure.donkey).high - rest(pure.donkey, 'head')[1]).toBeGreaterThan((extent(horse).high - rest(horse, 'head')[1]) * 1.5);
  // Raccoon: low, and the rump is carried higher than the shoulders.
  expect(rest(pure.raccoon, 'pelvis')[1]).toBeGreaterThan(rest(pure.raccoon, 'chest')[1]);
  expect(size('raccoon')[1]).toBeLessThan(2.1);
  // Humpback whale: the largest of the swimmers, with flippers that span far more than the body is wide. Orca: a fin as high as the body.
  const dolphin = other('dolphin');
  expect(size('whale')[2]).toBeGreaterThan(size('orca')[2] * 1.2);
  expect(size('orca')[2]).toBeGreaterThan(extent(dolphin).size[2]);
  expect(size('whale')[0]).toBeGreaterThan(size('orca')[0] * 1.4);
  expect(size('orca')[1]).toBeGreaterThan(extent(dolphin).size[1] * 1.35);
});

test('whales swim on one bone for each fin and keep doing so with the parts of others', () => {
  for (const id of ['whale', 'orca'] as const) {
    expect(pure[id].skeleton.legSlots).toHaveLength(0);
    expect(pure[id].skeleton.swims).toBe(true);
  }
  // On legs a whale stands, and a dog with its fins swims.
  expect(build(withParts('whale', ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'], 'dog')).skeleton.legSlots).toHaveLength(4);
  expect(build(withParts('dog', ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'], 'orca')).skeleton.legSlots).toHaveLength(0);
});

test('every species of the group keeps the budget on the fastest devices', () => {
  for (const id of GROUP) {
    const { mesh, details } = build(uniformSelection(id), 5);
    expect((mesh.indices.length + details.indices.length) / 3, id).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('markings stand as closed details on the skin, where the coarse grid cannot blur them', () => {
  const marks = (id: (typeof GROUP)[number], slot: string, kind: string) => (catalog[id].parts[slot as 'head'].details ?? []).filter((d) => d.kind === kind).length;
  // Rings of the tails, the mask of the raccoon, the eye patch of the orca, the face of the macaw and the tear stripes of the cheetah.
  expect(marks('raccoon', 'tail', 'limb')).toBeGreaterThanOrEqual(5);
  expect(marks('cheetah', 'tail', 'limb')).toBeGreaterThanOrEqual(4);
  for (const id of ['raccoon', 'orca', 'parrot', 'cheetah'] as const) expect(marks(id, 'head', 'stud'), id).toBeGreaterThanOrEqual(20);
});
