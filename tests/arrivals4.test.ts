import { expect, test } from 'vitest';
import { ARRIVAL_IDS, NATURAL, SPECIES_IDS, catalog, choosePart, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { patternAt, patternChannel, surfaceOf } from '../src/catalog/surfaces';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { SPECIES_CODES } from '../src/share/animalLink';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

/** The fourth group of arrivals. */
const GROUP = ['llama', 'leopard', 'blackPanther', 'bat', 'seahorse', 'swan', 'snail', 'spider'] as const;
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

test('the fourth group stands behind the third in the order in which it was asked for', () => {
  expect(ARRIVAL_IDS.slice(24, 32)).toEqual([...GROUP]);
  expect(SPECIES_IDS.slice(74, 82)).toEqual([...GROUP]);
  expect(GROUP.map((id) => SPECIES_CODES[id])).toEqual([74, 75, 76, 77, 78, 79, 80, 81]);
  expect(GROUP.map((id) => catalog[id].label)).toEqual(['Lama', 'Leopard', 'Schwarzer Panther', 'Fledermaus', 'Seepferdchen', 'Schwan', 'Schnecke', 'Spinne']);
});

test('the proportions follow the real animals', () => {
  const size = (id: (typeof GROUP)[number]) => extent(pure[id]).size;
  // Llama: the head stands far above the back on an upright neck, and the animal is smaller than a camel.
  const camel = other('camel');
  expect(rest(pure.llama, 'head')[1]).toBeGreaterThan(rest(pure.llama, 'chest')[1] + 1.1);
  expect(rest(pure.llama, 'head')[2] - rest(pure.llama, 'chest')[2]).toBeLessThan(0.7);
  expect(rest(pure.llama, 'chest')[1]).toBeLessThan(rest(camel, 'chest')[1] - 0.2);
  // Leopard: deep and low. Its back stands far below that of a cheetah, and the body is wider.
  const cheetah = other('cheetah');
  expect(rest(pure.leopard, 'chest')[1]).toBeLessThan(rest(cheetah, 'chest')[1] - 0.4);
  expect(size('leopard')[1] / size('leopard')[2]).toBeLessThan(0.5);
  // Black panther: the same cat, crouching, with its head no higher than its back.
  expect(rest(pure.blackPanther, 'chest')[1]).toBeLessThan(rest(pure.leopard, 'chest')[1] - 0.15);
  expect(extent(pure.blackPanther).high).toBeLessThan(extent(pure.leopard).high - 0.4);
  // Bat: small beside a llama, with ears that stand far above the head.
  expect(size('bat')[1]).toBeLessThan(0.7 * size('llama')[1]);
  expect(extent(pure.bat).high - rest(pure.bat, 'head')[1]).toBeGreaterThan(0.4);
  // Seahorse: upright, more than twice as high as long, and without any leg.
  expect(size('seahorse')[1] / size('seahorse')[2]).toBeGreaterThan(2);
  expect(pure.seahorse.skeleton.legSlots).toHaveLength(0);
  // Swan: the head stands higher above the breast than that of a duck, on a neck as long as the body is deep.
  const duck = other('duck');
  expect(rest(pure.swan, 'head')[1] - rest(pure.swan, 'chest')[1]).toBeGreaterThan(rest(duck, 'head')[1] - rest(duck, 'chest')[1] + 0.35);
  // Snail: flat on the ground, with a shell that is the highest point and about half of the length.
  expect(extent(pure.snail).low).toBeGreaterThan(-0.08);
  expect(size('snail')[1] / size('snail')[2]).toBeLessThan(0.7);
  // Spider: the hind body is wider and higher than the front body, and the legs stand wider than the body is.
  expect(extent(pure.spider).high).toBeGreaterThan(rest(pure.spider, 'head')[1] + 0.25);
  expect(rest(pure.spider, 'pelvis')[2] - extent(pure.spider).back).toBeGreaterThan(1.2);
  expect(size('spider')[0]).toBeGreaterThan(2);
});

test('a snail crawls on its belly and gives its shell to others', () => {
  expect(pure.snail.skeleton.legSlots).toHaveLength(0);
  expect(pure.snail.skeleton.swims).toBe(false);
  // The shell is the tail: a dog carries it, and a snail on legs stands.
  const dog = build(withParts('dog', ['tail'], 'snail'));
  expect(dog.skeleton.bones.some((b) => b.name === 'tail.seg0')).toBe(true);
  expect(extent(dog).high).toBeGreaterThan(extent(other('dog')).high - 0.05);
  expect(build(withParts('snail', LEGS, 'dog')).skeleton.legSlots).toHaveLength(4);
  // The eyes sit on the tips of the two large feelers.
  expect(catalog.snail.parts.eyes.eye?.stalk).toBeDefined();
});

test('a seahorse floats upright and a bat stands on two feet', () => {
  expect(pure.seahorse.skeleton.swims).toBe(true);
  expect(catalog.seahorse.stance).toBe(4);
  expect(pure.bat.skeleton.legSlots).toHaveLength(2);
  expect(pure.swan.skeleton.legSlots).toHaveLength(2);
  expect(catalog.bat.parts.wings.fold).toBeDefined();
  // The membrane of a bat is one sheet per field between the fingers.
  expect(details('bat', 'wings', 'sheet')).toBeGreaterThanOrEqual(3);
});

test('a spider stands on four legs and brings a second one along with each of them', () => {
  expect(pure.spider.skeleton.legSlots).toHaveLength(4);
  for (const slot of LEGS) {
    const limbs = (catalog.spider.parts[slot].details ?? []).filter((d) => d.kind === 'limb');
    expect(limbs, slot).toHaveLength(4);
    // The second leg follows the thigh of the first one only.
    expect(limbs.filter((d) => d.bone === 'upper'), slot).toHaveLength(3);
  }
  // On a horse the legs still carry.
  expect(build(withParts('horse', LEGS, 'spider')).skeleton.legSlots).toHaveLength(4);
});

test('rosettes are rings: a share of the net channel with the other sign', () => {
  expect(patternChannel('rosettes')).toEqual({ ...patternChannel('net'), sign: -1 });
  expect(surfaceOf(catalog.leopard.parts.chest.surface).pattern?.kind).toBe('rosettes');
  expect(surfaceOf(catalog.blackPanther.parts.chest.surface).pattern?.kind).toBe('rosettes');
  // Open in the middle: there is less colour where the blob is strongest than on its rim.
  let [ring, full, count] = [0, 0, 0];
  for (let y = 1; y < 2; y += 0.013) for (let z = -1; z < 1; z += 0.013) {
    ring += patternAt('rosettes', 0.4, y, z);
    full += patternAt('spots', 0.4, y, z);
    count++;
  }
  expect(ring / count).toBeGreaterThan(0.08);
  expect(ring / count).toBeLessThan(0.4);
  expect(full / count).toBeGreaterThan(0);
});

test('every species of the group keeps the budget on the fastest devices', () => {
  for (const id of GROUP) {
    const { mesh, details: more } = build(uniformSelection(id), 5);
    expect((mesh.indices.length + more.indices.length) / 3, id).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
  }
});

test('markings stand as closed details, where the coarse grid cannot blur them', () => {
  // Spots on the faces of the cats, the lores of the swan, the smile of the snail and the small eyes of the spider.
  expect(details('leopard', 'head', 'stud')).toBeGreaterThanOrEqual(10);
  expect(details('swan', 'head', 'stud')).toBe(4);
  expect(details('snail', 'head', 'stud')).toBeGreaterThanOrEqual(10);
  expect(details('spider', 'head', 'stud')).toBe(6);
  // The rings of the seahorse are tubes around the body.
  expect((['chest', 'belly', 'rump'] as const).reduce((n, slot) => n + details('seahorse', slot, 'tube'), 0)).toBeGreaterThanOrEqual(8);
});
