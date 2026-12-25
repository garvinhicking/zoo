import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SLOT_IDS, SPECIES_IDS, catalog, findMissingParts, type SlotId, type SpeciesId } from '../src/catalog';

const SPEC = [
  'openspec/specs/merkmalskatalog/spec.md',
  'openspec/changes/prototype-elefant-hund/specs/merkmalskatalog/spec.md',
].find((path) => existsSync(path))!;

const HEADINGS: Record<SpeciesId, string> = {
  elephant: 'Merkmale des Elefanten',
  dog: 'Merkmale des Hundes',
};
const ROWS: Record<string, SlotId[]> = {
  Vorderbeine: ['legFrontLeft', 'legFrontRight'],
  Hinterbeine: ['legHindLeft', 'legHindRight'],
  Schwanz: ['tail'],
  'Rüssel/Nase': ['nose'],
  'Schnauze/Mund': ['mouth'],
  Augen: ['eyes'],
  Ohren: ['earLeft', 'earRight'],
};

function specTable(heading: string): string[][] {
  const section = readFileSync(SPEC, 'utf8').split('### Requirement: ').find((s) => s.startsWith(heading));
  if (!section) throw new Error(`Spec section not found: ${heading}`);
  return section
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

test('every species provides all ten slots', () => {
  expect(SLOT_IDS).toHaveLength(10);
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
  const rows = specTable(HEADINGS[species]);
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
