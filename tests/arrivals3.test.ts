import { expect, test } from 'vitest';
import { ARRIVAL_IDS, NATURAL, SPECIES_IDS, catalog, choosePart, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { SPECIES_CODES } from '../src/share/animalLink';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

/** The third group of arrivals. */
const GROUP = ['seal', 'sloth', 'otter', 'redPanda', 'bee', 'ladybug', 'guineaPig', 'hamster'] as const;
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

test('the third group stands behind the second in the order in which it was asked for', () => {
  expect(ARRIVAL_IDS.slice(16, 24)).toEqual([...GROUP]);
  expect(SPECIES_IDS.slice(66, 74)).toEqual([...GROUP]);
  expect(GROUP.map((id) => SPECIES_CODES[id])).toEqual([66, 67, 68, 69, 70, 71, 72, 73]);
  expect(GROUP.map((id) => catalog[id].label)).toEqual(['Robbe', 'Faultier', 'Otter', 'Roter Panda', 'Biene', 'Marienkäfer', 'Meerschweinchen', 'Hamster']);
});

test('the proportions follow the real animals', () => {
  const size = (id: (typeof GROUP)[number]) => extent(pure[id]).size;
  // Seal: a spindle on the ground that is far longer than high, with the head carried above the shoulders.
  expect(extent(pure.seal).low).toBeGreaterThan(-0.08);
  expect(rest(pure.seal, 'chest')[1]).toBeLessThan(0.75);
  expect(rest(pure.seal, 'head')[1]).toBeGreaterThan(rest(pure.seal, 'chest')[1] + 0.5);
  expect(size('seal')[2] / size('seal')[1]).toBeGreaterThan(2.2);
  // Sloth: higher than long, with arms that reach the ground from shoulders far above the hips, and no tail to speak of.
  expect(size('sloth')[1]).toBeGreaterThan(size('sloth')[2]);
  expect(rest(pure.sloth, 'chest')[1]).toBeGreaterThan(rest(pure.sloth, 'pelvis')[1] + 0.8);
  // Otter: three times as long as high, lower than a fox, with a tail that is more than half of the rest.
  const fox = other('fox');
  expect(size('otter')[2] / size('otter')[1]).toBeGreaterThan(3);
  expect(rest(pure.otter, 'chest')[1]).toBeLessThan(rest(fox, 'chest')[1] - 0.3);
  expect(rest(pure.otter, 'pelvis')[2] - extent(pure.otter).back).toBeGreaterThan(0.5 * (extent(pure.otter).front - rest(pure.otter, 'pelvis')[2]));
  // Red panda: lower than a fox, with a tail about as long as the body.
  expect(rest(pure.redPanda, 'chest')[1]).toBeLessThan(rest(fox, 'chest')[1] - 0.15);
  expect(rest(pure.redPanda, 'pelvis')[2] - extent(pure.redPanda).back).toBeGreaterThan(1.9);
  // Bee: the hind body is thicker than the chest, and the wings reach further than the body is long when they are spread.
  const beeTail = catalog.bee.parts.tail.details!.filter((d) => d.kind === 'sheet').flatMap((d) => (d.kind === 'sheet' ? d.rows.flat() : []));
  expect(Math.max(...beeTail.map((p) => p[0]))).toBeGreaterThan(catalog.bee.parts.chest.shapes[0].kind === 'ellipsoid' ? catalog.bee.parts.chest.shapes[0].radii[0] : 9);
  // Ladybird: the dome is more than half as high as it is long and wider than the body below it.
  const shell = catalog.ladybug.parts.wings.details!.find((d) => d.kind === 'sheet')!;
  expect(shell.kind === 'sheet' && shell.rows.length).toBeGreaterThanOrEqual(11);
  expect(size('ladybug')[0]).toBeGreaterThan(1.3);
  expect(size('ladybug')[1] / size('ladybug')[2]).toBeGreaterThan(0.5);
  // Guinea pig: a loaf without a tail, twice as long as high. Hamster: shorter and rounder, with a head as wide as the body.
  expect(pure.guineaPig.skeleton.bones.some((b) => b.name.startsWith('tail.seg'))).toBe(false);
  expect(size('guineaPig')[2] / size('guineaPig')[1]).toBeGreaterThan(1.9);
  expect(size('hamster')[2]).toBeLessThan(size('guineaPig')[2] * 0.92);
  expect(size('hamster')[1] / size('hamster')[2]).toBeGreaterThan(size('guineaPig')[1] / size('guineaPig')[2] + 0.06);
});

test('a seal lies on its belly, because its flippers have two bones, and swims with the fins of a whale', () => {
  expect(pure.seal.skeleton.legSlots).toHaveLength(0);
  expect(pure.seal.skeleton.swims).toBe(false);
  expect(catalog.seal.parts.legFrontLeft.bones).toHaveLength(2);
  expect(catalog.seal.parts.legFrontLeft.standing).toBe(false);
  // A dog with its flippers lies down as well; on the fins of an orca the seal floats, on legs it stands.
  const flippered = build(withParts('dog', LEGS, 'seal')).skeleton;
  expect([flippered.legSlots.length, flippered.swims]).toEqual([0, false]);
  expect(build(withParts('seal', LEGS, 'orca')).skeleton.swims).toBe(true);
  expect(build(withParts('seal', LEGS, 'dog')).skeleton.legSlots).toHaveLength(4);
});

test('insects stand on four legs, carry a third pair and fold their wings', () => {
  for (const id of ['bee', 'ladybug'] as const) {
    expect(pure[id].skeleton.legSlots, id).toHaveLength(4);
    expect(details(id, 'belly', 'limb'), id).toBe(2);
    expect(pure[id].skeleton.bones.some((b) => b.name === 'wings.armL'), id).toBe(true);
    expect(catalog[id].parts.wings.fold, id).toBeDefined();
  }
  // The wing cases sit at the flank and close without giving way to the body below them.
  expect(catalog.ladybug.parts.wings.fold).toMatchObject({ low: true, fit: 0 });
  // All of a wing of the bee hangs on its first bone, so that the beat does not roll it up.
  expect(new Set(catalog.bee.parts.wings.details!.flatMap((d) => (d.kind === 'sheet' ? d.bones ?? [d.bone] : [d.bone])))).toEqual(new Set(['arm']));
});

test('a sloth takes smaller steps than any animal of its build', () => {
  for (const slot of LEGS) expect(catalog.sloth.parts[slot].motion.amplitude).toBeLessThan(0.5 * catalog.gorilla.parts[slot].motion.amplitude);
});

test('every species of the group keeps the budget on the fastest devices', () => {
  for (const id of GROUP) {
    const { mesh, details: more } = build(uniformSelection(id), 5);
    expect((mesh.indices.length + more.indices.length) / 3, id).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('markings stand as closed details, where the coarse grid cannot blur them', () => {
  // Eye stripes and smile of the sloth, mask of the red panda and the rings of its tail.
  expect(details('redPanda', 'head', 'stud')).toBeGreaterThanOrEqual(40);
  expect(details('sloth', 'head', 'stud')).toBeGreaterThanOrEqual(20);
  expect(details('redPanda', 'tail', 'limb')).toBeGreaterThanOrEqual(6);
  // Bands of the bee: one sheet per band and per gap. Ladybird: two cases with four spots each, and the white patches of the head.
  expect(details('bee', 'tail', 'sheet')).toBeGreaterThanOrEqual(8);
  expect(details('ladybug', 'wings', 'sheet')).toBe(6);
  expect(details('ladybug', 'head', 'stud')).toBe(2);
});

test('patches of the guinea pig come from the coat, which the shader draws with a sharp rim', () => {
  const coats = (['chest', 'rump'] as const).map((slot) => catalog.guineaPig.parts[slot].surface);
  expect(new Set(coats).size).toBe(2);
});
