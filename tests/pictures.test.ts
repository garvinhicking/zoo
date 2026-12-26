import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SLOT_IDS, choicesFor, hasTwoForms, isBare, isFootSlot, catalog } from '../src/catalog';
import { SHEETS, cellFor, cellSizeOf, cellsOf, placeOf, sheetOf, type SheetId } from '../src/pictures/cells';
import { fingerprintOf } from '../tools/agent/pictures/fingerprint';

const FOLDER = new URL('../src/pictures/sheets/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('index.json', FOLDER), 'utf8')) as Record<SheetId, Record<string, string>>;
const HOW = 'run "node tools/agent/pictures.mjs" and look at the new pictures';

/** Width and height from the header of a lossy WebP file. */
function sizeOf(file: Buffer): [number, number] {
  expect(file.toString('latin1', 8, 16)).toBe('WEBPVP8 ');
  return [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
}

describe('pictures of the choices', () => {
  it('exist for every species and place and are up to date', () => {
    const outdated = SHEETS.flatMap((sheet) => cellsOf(sheet).filter((cell) => index[sheet]?.[cell] !== fingerprintOf(sheet, cell)).map((cell) => `${sheet}/${cell}`));
    expect(outdated, HOW).toEqual([]);
    for (const sheet of SHEETS) expect(Object.keys(index[sheet]), `order of ${sheet}: ${HOW}`).toEqual(cellsOf(sheet));
  });

  it('lie in sheets of the expected size that load quickly', () => {
    let total = 0;
    for (const sheet of SHEETS) {
      const file = readFileSync(new URL(`${sheet}.webp`, FOLDER));
      const [width, height] = cellSizeOf(sheet);
      const { columns, rows } = placeOf(sheet, cellsOf(sheet)[0])!;
      expect(sizeOf(file), sheet).toEqual([width * columns, height * rows]);
      expect(file.length, sheet).toBeLessThan(150_000);
      total += file.length;
    }
    expect(total).toBeLessThan(2_000_000);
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
