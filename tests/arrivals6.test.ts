import { expect, test } from 'vitest';
import { ARRIVAL_IDS, NATURAL, SPECIES_IDS, catalog, choosePart, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { QUALITY_ORDER } from '../src/catalog/quality';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { SPECIES_CODES } from '../src/share/animalLink';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

/** The sixth group of arrivals. */
const GROUP = ['turkey', 'toucan', 'platypus', 'axolotl', 'walrus', 'anteater', 'armadillo', 'skunk'] as const;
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
const size = (id: (typeof GROUP)[number]) => extent(pure[id]).size;

test('the sixth group stands behind the fifth in the order in which it was asked for', () => {
  expect(ARRIVAL_IDS.slice(40, 48)).toEqual([...GROUP]);
  expect(SPECIES_IDS.slice(90, 98)).toEqual([...GROUP]);
  expect(SPECIES_IDS).toHaveLength(98);
  expect(GROUP.map((id) => SPECIES_CODES[id])).toEqual([90, 91, 92, 93, 94, 95, 96, 97]);
  expect(Object.values(SPECIES_CODES)).not.toContain(255);
  expect(GROUP.map((id) => catalog[id].label)).toEqual(['Truthahn', 'Tukan', 'Schnabeltier', 'Axolotl', 'Walross', 'Ameisenbär', 'Gürteltier', 'Stinktier']);
  expect(GROUP.map((id) => catalog[id].group)).toEqual(['Vögel', 'Vögel', 'Kleine Säugetiere', 'Reptilien und Frösche', 'Wassertiere', 'Andere Säugetiere', 'Kleine Säugetiere', 'Kleine Säugetiere']);
  for (const id of GROUP) expect(QUALITY_ORDER, id).toContain(id);
});

test('the proportions follow the real animals', () => {
  // Turkey: the wheel of the tail stands higher than the back and is about as wide as the animal is high to the shoulder.
  expect(extent(pure.turkey).high).toBeGreaterThan(rest(pure.turkey, 'chest')[1] + 0.3);
  expect(size('turkey')[0]).toBeGreaterThan(1.2);
  expect(pure.turkey.skeleton.legSlots).toHaveLength(2);
  // Toucan: the beak reaches as far in front of the head as the trunk is long.
  const trunk = (animal: MeshSuccess) => Math.hypot(...rest(animal, 'chest').map((v, i) => v - rest(animal, 'pelvis')[i]));
  expect(extent(pure.toucan).front - rest(pure.toucan, 'head')[2]).toBeGreaterThan(0.9 * trunk(pure.toucan));
  expect(pure.toucan.skeleton.legSlots).toHaveLength(2);
  // Platypus: low and long, with a bill that is much wider than thick and a paddle behind.
  expect(size('platypus')[2] / size('platypus')[1]).toBeGreaterThan(2.6);
  const blade = (id: (typeof GROUP)[number], slot: 'mouth' | 'tail') => (catalog[id].parts[slot].details ?? []).find((d) => d.kind === 'limb' && d.widths);
  const bill = blade('platypus', 'mouth');
  expect(bill && bill.kind === 'limb' && Math.max(...bill.widths!) / Math.max(...bill.radii)).toBeGreaterThan(2);
  expect(blade('platypus', 'tail')).toBeDefined();
  // Axolotl: lower than a frog is high and several times as long, with a head that is wider than high.
  expect(size('axolotl')[2] / size('axolotl')[1]).toBeGreaterThan(2.4);
  const head = catalog.axolotl.parts.head.shapes.find((shape) => shape.kind === 'ellipsoid');
  expect(head && head.kind === 'ellipsoid' && head.radii[0] / head.radii[1]).toBeGreaterThan(1.2);
  // Walrus: heavier than a seal, and its tusks reach far below the chin.
  const seal = other('seal');
  expect(size('walrus')[1]).toBeGreaterThan(1.15 * extent(seal).size[1]);
  expect(size('walrus')[2]).toBeGreaterThan(1.05 * extent(seal).size[2]);
  const tusks = (catalog.walrus.parts.mouth.details ?? []).flatMap((d) => (d.kind === 'limb' && d.round ? [d] : []));
  expect(tusks).toHaveLength(2);
  expect(Math.min(...tusks[0].points.map((p) => p[1])) - Math.max(...tusks[0].points.map((p) => p[1]))).toBeLessThan(-0.45);
  // Anteater: the snout reaches further in front of the head than the head is long, and half of the animal is tail.
  expect(extent(pure.anteater).front - rest(pure.anteater, 'head')[2]).toBeGreaterThan(0.9);
  expect(rest(pure.anteater, 'pelvis')[2] - extent(pure.anteater).back).toBeGreaterThan(0.33 * size('anteater')[2]);
  // Armadillo: low, with a shell that is wider than the body below it.
  const shell = catalog.armadillo.parts.belly.shapes.find((shape) => shape.kind === 'ellipsoid' && shape.radii[2] > 0.8);
  expect(shell).toBeDefined();
  expect(rest(pure.armadillo, 'chest')[1]).toBeLessThan(rest(other('dog'), 'chest')[1]);
  // Skunk: the tail stands higher above the back than the legs are long.
  expect(extent(pure.skunk).high).toBeGreaterThan(2 * rest(pure.skunk, 'pelvis')[1]);
});

test('a walrus crawls on flippers like a seal, and its parts leave other animals on their legs', () => {
  expect(pure.walrus.skeleton.legSlots).toEqual(build(uniformSelection('seal')).skeleton.legSlots);
  expect(build(withParts('horse', ['mouth', 'tail'], 'walrus')).skeleton.legSlots).toHaveLength(4);
  expect(build(withParts('walrus', LEGS, 'dog')).skeleton.legSlots).toHaveLength(4);
});

test('gills are ears, so that every animal can wear them', () => {
  expect(details('axolotl', 'earLeft', 'sheet')).toBe(3);
  expect(details('axolotl', 'earLeft', 'limb')).toBe(3);
  expect(details('axolotl', 'earRight', 'sheet')).toBe(3);
  const dog = build(withParts('dog', ['earLeft', 'earRight'], 'axolotl'));
  expect(dog.details.indices.length).toBeGreaterThan(other('dog').details.indices.length);
});

test('every species of the group keeps the budget on the fastest devices', () => {
  for (const id of GROUP) {
    const { mesh, details: more } = build(uniformSelection(id), 5);
    expect((mesh.indices.length + more.indices.length) / 3, id).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('markings and thin parts stand as closed details, where the coarse grid cannot blur them', () => {
  // The wheel: fifteen feathers, each with a dark band and a pale rim.
  expect(details('turkey', 'tail', 'sheet')).toBe(45);
  expect(details('turkey', 'head', 'limb')).toBeGreaterThanOrEqual(2);
  // The halves of the big beak, its band and its tip.
  expect(details('toucan', 'mouth', 'limb')).toBeGreaterThanOrEqual(5);
  // The fin seam above and below the tail.
  expect(details('axolotl', 'tail', 'sheet')).toBe(2);
  // The tube of the anteater and the bands of the armadillo.
  expect(details('anteater', 'mouth', 'limb')).toBeGreaterThanOrEqual(2);
  expect(details('armadillo', 'belly', 'tube')).toBe(9);
  // No marking is made of studs: they stand off the skin as spikes.
  for (const id of GROUP) for (const slot of ['head', 'chest', 'belly', 'rump', 'tail'] as const) expect(details(id, slot, 'stud'), `${id} ${slot}`).toBe(0);
});

test('every point of every species of the group is a number in both modes', () => {
  // A power of a negative number in a build form gave points that no test saw and no device drew.
  for (const id of GROUP) for (const mode of ['performance', 'highQuality'] as const) {
    const result = runMeshJob({ id: 1, selection: uniformSelection(id), shaping: NATURAL, mode, level: 1 });
    if ('error' in result) throw new Error(result.error);
    for (const points of [result.mesh.positions, result.details.positions]) expect(points.every(Number.isFinite), `${id} ${mode}`).toBe(true);
  }
});

test('no mouth of the group stands open at rest', () => {
  for (const id of GROUP) expect(catalog[id].parts.mouth.motion.open ?? 0, id).toBeLessThanOrEqual(0);
});
