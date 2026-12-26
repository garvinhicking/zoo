import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SLOT_IDS, SPECIES_IDS, catalog, findMissingParts, type SlotId, type SpeciesId } from '../src/catalog';

/** Specs of open changes come first, because they describe what is being built. */
const CHANGES = 'openspec/changes';
const SPECS = [
  ...readdirSync(CHANGES).map((change) => `${CHANGES}/${change}/specs/merkmalskatalog/spec.md`),
  'openspec/specs/merkmalskatalog/spec.md',
].filter((path) => existsSync(path));

const headingOf = (species: SpeciesId): string =>
  species === 'elephant' ? 'Merkmale des Elefanten' : species === 'dog' ? 'Merkmale des Hundes' : `Merkmale: ${catalog[species].label}`;
const ROWS: Record<string, SlotId[]> = {
  Vorderbeine: ['legFrontLeft', 'legFrontRight'],
  Hinterbeine: ['legHindLeft', 'legHindRight'],
  Vorderfüße: ['footFrontLeft', 'footFrontRight'],
  Hinterfüße: ['footHindLeft', 'footHindRight'],
  Schwanz: ['tail'],
  'Rüssel/Nase': ['nose'],
  'Schnauze/Mund': ['mouth'],
  Augen: ['eyes'],
  Ohren: ['earLeft', 'earRight'],
  Brust: ['chest'],
  Bauch: ['belly'],
  Po: ['rump'],
  Kopf: ['head'],
  Hörner: ['horns'],
  Flügel: ['wings'],
  Kopfhaare: ['hairHead'],
  Gesichtshaare: ['hairFace'],
  Augenbrauen: ['hairBrows'],
  Armhaare: ['hairArms'],
  Beinhaare: ['hairLegs'],
  Bauchhaare: ['hairBelly'],
  'Po-Haare': ['hairRump'],
  Schwanzhaare: ['hairTail'],
  Zunge: ['tongue'],
};

function specTable(heading: string): string[][] {
  const section = SPECS.flatMap((path) => readFileSync(path, 'utf8').split('### Requirement: ')).find((s) => s.startsWith(`${heading}\n`));
  if (!section) throw new Error(`Spec section not found: ${heading}`);
  return section
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

test('every species provides all slots', () => {
  expect(SLOT_IDS).toHaveLength(29);
  expect(findMissingParts(catalog)).toEqual([]);
});

test('a missing part is reported with species and slot', () => {
  const { tail: _tail, ...parts } = catalog.dog.parts;
  expect(findMissingParts({ ...catalog, dog: { parts } })).toEqual([{ species: 'dog', slot: 'tail' }]);
});

test('slots match the spec', () => {
  expect(specTable('Körperstellen').map(([id]) => id.replace(/`/g, ''))).toEqual([...SLOT_IDS]);
});

test.each(SPECIES_IDS)('traits of %s match the spec', (species) => {
  const rows = specTable(headingOf(species));
  const covered = rows.flatMap(([name, form, surface, motion]) => {
    const slots = ROWS[name];
    expect(slots, `unknown spec row "${name}"`).toBeDefined();
    for (const slot of slots) {
      expect(catalog[species].parts[slot].traits, `${species}/${slot}`).toEqual({ form, surface, motion });
    }
    return slots;
  });
  expect([...covered].sort()).toEqual([...SLOT_IDS].sort());
});
