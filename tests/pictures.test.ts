import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sectionsOf } from '../src/app/sections';
import { ARRIVAL_IDS, SLOT_IDS, SPECIES_IDS, choicesFor, hasTwoForms, isBare, isFootSlot, catalog } from '../src/catalog';
import { BATCHES, SHEETS, cellFor, cellSizeOf, filesOf, pathOf, placeOf, sheetOf } from '../src/pictures/cells';
import { GROUPS } from '../src/pictures/groups';
import { fingerprintOf } from '../tools/agent/pictures/fingerprint';

const FOLDER = new URL('../src/pictures/sheets/', import.meta.url);
const FILES = SHEETS.flatMap(filesOf);
const HOW = 'run "node tools/agent/pictures.mjs" and look at the new pictures';
const read = (path: string) => readFileSync(new URL(path, FOLDER));
const indexOf = (batch: string) => JSON.parse(read(`${batch}/index.json`).toString()) as Record<string, Record<string, string>>;

const sizeInBytes = (path: string) => statSync(new URL(path, FOLDER)).size;
const sizes = (count: number) => Array.from({ length: Math.ceil(count / 8) }, (_, i) => Math.min(8, count - i * 8));

/** Width and height from the header of a lossy WebP file. */
function sizeOf(file: Buffer): [number, number] {
  expect(file.toString('latin1', 8, 16)).toBe('WEBPVP8 ');
  return [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
}

describe('pictures of the choices', () => {
  it('exist for every species and place and are up to date', () => {
    const batches = [...new Set(FILES.map(({ batch }) => batch))];
    const index = Object.fromEntries(batches.map((batch) => [batch, indexOf(batch)]));
    const outdated = FILES.flatMap(({ sheet, batch, cells }) => cells.filter((cell) => index[batch][sheet]?.[cell] !== fingerprintOf(sheet, cell)).map((cell) => `${batch}/${sheet}/${cell}`));
    expect(outdated, HOW).toEqual([]);
    for (const { sheet, batch, cells } of FILES) expect(Object.keys(index[batch][sheet]), `order of ${batch}/${sheet}: ${HOW}`).toEqual(cells);
    const there = (readdirSync(FOLDER, { recursive: true }) as string[]).filter((path) => /\.\w+$/.test(path)).sort();
    expect(there, HOW).toEqual([...FILES.map(pathOf), ...batches.map((batch) => `${batch}/index.json`)].sort());
  });

  it('lie in small files of the expected size', () => {
    for (const file of FILES) {
      const content = read(pathOf(file));
      const [width, height] = cellSizeOf(file.sheet);
      expect(sizeOf(content), pathOf(file)).toEqual([width * file.columns, height * file.rows]);
      // Sixteen feet of the richest kind need 23 KB; a file that is much larger holds up all pictures next to it.
      expect(content.length, pathOf(file)).toBeLessThan(30_000);
    }
  });

  it('load quickly wherever somebody looks, however many species there are', () => {
    // The widest list shows seven boxes, and one screen before and after them is loaded as well.
    const SIGHT = 21;
    for (const slot of SLOT_IDS) {
      const cells = sectionsOf(choicesFor(slot), (id) => catalog[id].group, GROUPS).flatMap(({ items }) => items);
      for (let from = 0; from === 0 || from <= cells.length - SIGHT; from++) {
        const files = new Set(cells.slice(from, from + SIGHT).flatMap((id) => [['symbols', id] as const, [sheetOf(slot), cellFor(slot, id)] as const]).flatMap(([sheet, cell]) => {
          const place = cell && placeOf(sheet, cell);
          return place ? [pathOf(place.file)] : [];
        }));
        const bytes = [...files].reduce((sum, path) => sum + sizeInBytes(path), 0);
        // One second on a slow connection of 2 Mbit/s.
        expect(bytes, `${slot} from ${cells[from]}`).toBeLessThan(250_000);
      }
    }
  });

  it('of new species never touch the files of older ones', () => {
    const [first, arrivals] = [SPECIES_IDS.length - ARRIVAL_IDS.length, ARRIVAL_IDS.length];
    expect(BATCHES.flatMap(({ species }) => species)).toEqual(SPECIES_IDS);
    expect(BATCHES.map(({ species }) => species.length)).toEqual([...sizes(first), ...sizes(arrivals)]);
  });

  it('belong to every choice, except where a species has nothing', () => {
    for (const slot of SLOT_IDS) {
      for (const species of choicesFor(slot)) {
        for (const swapped of isFootSlot(slot) && hasTwoForms(species) ? [false, true] : [false]) {
          const cell = cellFor(slot, species, swapped);
          expect(cell === null, `${slot} ${species}`).toBe(isBare(catalog[species].parts[slot]));
          if (cell !== null) expect(placeOf(sheetOf(slot), cell), `${slot} ${species}`).not.toBeNull();
        }
      }
    }
  });

  it('show the hand of a human at a hind leg and the foot at a front leg when the other form is chosen', () => {
    expect([cellFor('footFrontLeft', 'human'), cellFor('footFrontLeft', 'human', true)]).toEqual(['human', 'human:hind']);
    expect([cellFor('footHindRight', 'human'), cellFor('footHindRight', 'human', true)]).toEqual(['human:hind', 'human']);
    expect(cellFor('footHindLeft', 'dog')).toBe('dog');
  });
});
