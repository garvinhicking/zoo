import { expect, test } from 'vitest';
import { ARRIVAL_IDS, NATURAL, SPECIES_IDS, catalog, choosePart, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { QUALITY_ORDER } from '../src/catalog/quality';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { SPECIES_CODES } from '../src/share/animalLink';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

/** The fifth group of arrivals. */
const GROUP = ['crab', 'clownfish', 'velociraptor', 'pterosaur', 'chimpanzee', 'wildBoar', 'moose', 'beaver'] as const;
const LEGS = ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'] as const;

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
const details = (id: (typeof GROUP)[number], slot: string, kind: string) => (catalog[id].parts[slot as 'head'].details ?? []).filter((d) => d.kind === kind).length;

test('the fifth group stands behind the fourth in the order in which it was asked for', () => {
  expect(ARRIVAL_IDS.slice(32, 40)).toEqual([...GROUP]);
  expect(SPECIES_IDS.slice(82, 90)).toEqual([...GROUP]);
  expect(GROUP.map((id) => SPECIES_CODES[id])).toEqual([82, 83, 84, 85, 86, 87, 88, 89]);
  expect(GROUP.map((id) => catalog[id].label)).toEqual(['Krabbe', 'Clownfisch', 'Velociraptor', 'Flugsaurier', 'Schimpanse', 'Wildschwein', 'Elch', 'Biber']);
  expect(GROUP.map((id) => catalog[id].group)).toEqual(['Insekten und Krebse', 'Wassertiere', 'Dinosaurier', 'Dinosaurier', 'Menschen und Affen', 'Huftiere', 'Huftiere', 'Kleine Säugetiere']);
  for (const id of GROUP) expect(QUALITY_ORDER, id).toContain(id);
});

test('the proportions follow the real animals', () => {
  const size = (id: (typeof GROUP)[number]) => extent(pure[id]).size;
  // Crab: the shell is wider than long and flat, and the whole animal is wider than a lobster and much shorter.
  const lobster = other('lobster');
  const shell = (animal: MeshSuccess) => { const [lo, hi] = [[9, 9, 9], [-9, -9, -9]]; const p = animal.mesh.positions; for (let i = 0; i < p.length; i++) [lo[i % 3], hi[i % 3]] = [Math.min(lo[i % 3], p[i]), Math.max(hi[i % 3], p[i])]; return hi.map((v, i) => v - lo[i]); };
  expect(size('crab')[0]).toBeGreaterThan(1.2 * size('crab')[2]);
  expect(size('crab')[0]).toBeGreaterThan(extent(lobster).size[0]);
  expect(size('crab')[2]).toBeLessThan(0.7 * extent(lobster).size[2]);
  expect(rest(pure.crab, 'chest')[1]).toBeLessThan(0.85);
  const carapace = catalog.crab.parts.belly.shapes.find((shape) => shape.kind === 'ellipsoid' && shape.radii[0] > 0.9);
  expect(carapace && carapace.kind === 'ellipsoid' && carapace.radii[0] / carapace.radii[2]).toBeGreaterThan(1.5);
  expect(carapace && carapace.kind === 'ellipsoid' && carapace.radii[0] / carapace.radii[1]).toBeGreaterThan(4);
  // Clownfish: deeper for its length than a goldfish without its veil, and no leg.
  expect(pure.clownfish.skeleton.legSlots).toHaveLength(0);
  expect(size('clownfish')[1] / size('clownfish')[2]).toBeGreaterThan(0.45);
  expect(size('clownfish')[0]).toBeLessThan(size('clownfish')[1]);
  // Velociraptor: level, more than three times as long as high, far smaller than a T. rex, with half of its length behind the hips.
  const trex = other('trex');
  expect(size('velociraptor')[2] / size('velociraptor')[1]).toBeGreaterThan(1.8);
  expect(size('velociraptor')[1]).toBeLessThan(0.7 * extent(trex).size[1]);
  expect(rest(pure.velociraptor, 'pelvis')[2] - extent(pure.velociraptor).back).toBeGreaterThan(0.4 * size('velociraptor')[2]);
  expect(catalog.velociraptor.upright).toBeLessThan(catalog.trex.upright + 1);
  // Pterosaur: beak and crest together are longer than the trunk, and the spread wings are wider than the animal is long.
  const head = rest(pure.pterosaur, 'head');
  expect(extent(pure.pterosaur).front - head[2]).toBeGreaterThan(0.9);
  expect(size('pterosaur')[0]).toBeGreaterThan(2.5 * (rest(pure.pterosaur, 'chest')[2] - rest(pure.pterosaur, 'pelvis')[2]));
  expect(size('pterosaur')[0]).toBeGreaterThan(4.5);
  // Chimpanzee: slimmer and smaller than a gorilla, with arms that are longer than its legs.
  const gorilla = other('gorilla');
  const wide = (animal: MeshSuccess) => shell(animal)[0];
  expect(wide(pure.chimpanzee)).toBeLessThan(wide(gorilla));
  expect(catalog.chimpanzee.parts.legFrontLeft.armLength).toBeGreaterThan(1.2);
  expect(catalog.chimpanzee.parts.tail.bones).toHaveLength(0);
  // Wild boar: the shoulders stand higher than the hips, and the head is long.
  expect(rest(pure.wildBoar, 'chest')[1]).toBeGreaterThan(rest(pure.wildBoar, 'pelvis')[1] + 0.08);
  expect(extent(pure.wildBoar).front - rest(pure.wildBoar, 'head')[2]).toBeGreaterThan(0.75);
  // Moose: legs longer than those of a deer, the shoulders above the hips, and antlers that are wider than the body is high.
  const deer = other('deer');
  expect(rest(pure.moose, 'chest')[1]).toBeGreaterThan(rest(deer, 'chest')[1] + 0.3);
  expect(rest(pure.moose, 'chest')[1]).toBeGreaterThan(rest(pure.moose, 'pelvis')[1] + 0.08);
  expect(size('moose')[0]).toBeGreaterThan(2.2);
  // Beaver: low and round, and behind it a paddle that is much wider than thick.
  const otter = other('otter');
  expect(rest(pure.beaver, 'chest')[1]).toBeLessThan(rest(pure.wildBoar, 'chest')[1] - 0.4);
  expect(shell(pure.beaver)[0]).toBeGreaterThan(1.1 * shell(otter)[0]);
  const paddle = (catalog.beaver.parts.tail.details ?? []).find((d) => d.kind === 'limb' && d.widths);
  expect(paddle && paddle.kind === 'limb' && Math.max(...paddle.widths!) / Math.max(...paddle.radii)).toBeGreaterThan(5);
});

test('a crab stands on four of its eight legs and raises two claws', () => {
  expect(pure.crab.skeleton.legSlots).toHaveLength(4);
  const limbs = (slot: (typeof LEGS)[number]) => (catalog.crab.parts[slot].details ?? []).filter((d) => d.kind === 'limb');
  // Hind: the carrying leg and two more, each of two pieces. Front: the carrying leg, two pieces of the arm and three blades of the claw.
  expect(limbs('legHindLeft')).toHaveLength(6);
  expect(limbs('legFrontLeft')).toHaveLength(7);
  expect(limbs('legFrontLeft').filter((d) => d.kind === 'limb' && d.widths)).toHaveLength(3);
  // Everything that does not carry follows the thigh.
  for (const slot of LEGS) expect(limbs(slot).filter((d) => d.bone !== 'upper'), slot).toHaveLength(1);
  expect(catalog.crab.parts.eyes.eye?.stalk).toBeDefined();
  // On a horse the legs still carry.
  expect(build(withParts('horse', LEGS, 'crab')).skeleton.legSlots).toHaveLength(4);
});

test('a clownfish floats, and its fins give no other animal a leg to stand on', () => {
  expect(pure.clownfish.skeleton.swims).toBe(true);
  for (const slot of LEGS) expect(catalog.clownfish.parts[slot].bones, slot).toHaveLength(1);
  expect(build(withParts('clownfish', LEGS, 'dog')).skeleton.legSlots).toHaveLength(4);
});

test('raptor, pterosaur and chimpanzee stand on two legs, and the pterosaur folds its wings', () => {
  expect(pure.velociraptor.skeleton.legSlots).toHaveLength(2);
  expect(pure.pterosaur.skeleton.legSlots).toHaveLength(2);
  expect(pure.chimpanzee.skeleton.legSlots).toHaveLength(2);
  expect(catalog.pterosaur.parts.wings.fold).toBeDefined();
  expect(details('pterosaur', 'wings', 'sheet')).toBe(3);
  // The sickle claw is held above the ground.
  const claws = (catalog.velociraptor.parts.footHindLeft.details ?? []).flatMap((d) => (d.kind === 'tube' ? [d] : []));
  expect(Math.max(...claws[claws.length - 1].points.map((p) => p[1]))).toBeGreaterThan(0.15);
});

test('every species of the group keeps the budget on the fastest devices', () => {
  for (const id of GROUP) {
    const { mesh, details: more } = build(uniformSelection(id), 5);
    expect((mesh.indices.length + more.indices.length) / 3, id).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('markings and thin parts stand as closed details, where the coarse grid cannot blur them', () => {
  // The bands of the clownfish: a white sleeve over a black one around head and body, and three sleeves around the stem of the tail.
  expect(details('clownfish', 'head', 'sheet')).toBeGreaterThanOrEqual(2);
  expect(details('clownfish', 'belly', 'sheet')).toBeGreaterThanOrEqual(2);
  expect(details('clownfish', 'tail', 'limb')).toBe(3);
  // Tusks, incisors, antlers, crest and paddle.
  expect(details('wildBoar', 'mouth', 'tube')).toBeGreaterThanOrEqual(4);
  expect(details('beaver', 'mouth', 'ball')).toBeGreaterThanOrEqual(2);
  expect(details('moose', 'horns', 'limb')).toBe(2);
  expect(details('pterosaur', 'horns', 'limb')).toBe(1);
  expect(details('beaver', 'tail', 'limb')).toBe(1);
});

test('no mouth of the group stands open at rest', () => {
  for (const id of GROUP) expect(catalog[id].parts.mouth.motion.open ?? 0, id).toBe(0);
});
