import {
  SPECIES_IDS, catalog, choicesFor, hasTwoForms, isBare, isFootSlot, type SlotId, type SpeciesId,
} from '../catalog';

/*
 * Pictures of the choices: one sheet per place of the body and one with the
 * symbols of all species. Both sides of the body share a sheet, and so do all
 * feet and hands. tools/agent/pictures.mjs makes the sheets.
 */
export const SHEETS = [
  'symbols', 'legFront', 'legHind', 'feet', 'tail', 'nose', 'mouth', 'eyes', 'ear', 'chest', 'belly', 'rump', 'head', 'horns', 'wings',
  'hairHead', 'hairFace', 'hairBrows', 'hairArms', 'hairLegs', 'hairBelly', 'hairRump', 'hairTail', 'tongue',
] as const;
export type SheetId = (typeof SHEETS)[number];

/** Width and height of a cell in pixels, multiples of 16 so that no compression block spans two of them. */
export const CELL = { symbols: [96, 96], parts: [192, 128] } as const;
export const COLUMNS = 7;
export const cellSizeOf = (sheet: SheetId): readonly [number, number] => (sheet === 'symbols' ? CELL.symbols : CELL.parts);

const SHARED: Partial<Record<SlotId, SheetId>> = {
  legFrontLeft: 'legFront', legFrontRight: 'legFront', legHindLeft: 'legHind', legHindRight: 'legHind',
  footFrontLeft: 'feet', footFrontRight: 'feet', footHindLeft: 'feet', footHindRight: 'feet', earLeft: 'ear', earRight: 'ear',
};
export const sheetOf = (slot: SlotId): SheetId => SHARED[slot] ?? (slot as SheetId);
/** Place at which the pictures of a sheet are taken. */
export const slotOf = (sheet: Exclude<SheetId, 'symbols'>): SlotId =>
  ({ legFront: 'legFrontLeft', legHind: 'legHindLeft', feet: 'footFrontLeft', ear: 'earLeft' } as Partial<Record<SheetId, SlotId>>)[sheet] ?? (sheet as SlotId);

/** The pictures show the left side of an animal. */
export const isMirrored = (slot: SlotId): boolean => slot.endsWith('Right');

/** Names of all cells in their order: species, feet of the hind legs with `:hind` if they look different. */
export function cellsOf(sheet: SheetId): string[] {
  if (sheet === 'symbols') return [...SPECIES_IDS];
  const slot = slotOf(sheet);
  const species = choicesFor(slot).filter((id) => !isBare(catalog[id].parts[slot]));
  return sheet === 'feet' ? species.flatMap((id) => (hasTwoForms(id) ? [id, `${id}:hind`] : [id])) : species;
}

/** Cell of a choice, or null if the species has nothing at this place. `swapped` as in `choosePart`. */
export function cellFor(slot: SlotId, species: SpeciesId, swapped = false): string | null {
  if (isBare(catalog[species].parts[slot])) return null;
  const hind = isFootSlot(slot) && hasTwoForms(species) && slot.startsWith('footHind') !== swapped;
  return hind ? `${species}:hind` : species;
}

/** Column and row of a cell and the size of its sheet in cells. */
export function placeOf(sheet: SheetId, cell: string): { column: number; row: number; columns: number; rows: number } | null {
  const cells = (known[sheet] ??= cellsOf(sheet));
  const index = cells.indexOf(cell);
  if (index < 0) return null;
  return { column: index % COLUMNS, row: Math.floor(index / COLUMNS), columns: COLUMNS, rows: Math.ceil(cells.length / COLUMNS) };
}
const known: Partial<Record<SheetId, string[]>> = {};
