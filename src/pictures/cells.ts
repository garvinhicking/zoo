import {
  ARRIVAL_IDS, SPECIES_IDS, catalog, choicesFor, hasTwoForms, isBare, isFootSlot, type SlotId, type SpeciesId,
} from '../catalog';
import { GROUP_FACES } from './groups';

/*
 * Pictures of the choices. There is one sheet per place of the body, one with
 * the symbols of all species and one with the faces of their groups. Both sides
 * of the body share a sheet, and so do all feet and hands. Every sheet is cut
 * into one small file per batch of eight species, so that only what can be seen
 * is loaded and new species only bring new files. tools/agent/pictures.mjs
 * makes them.
 */
export const SHEETS = [
  'groups', 'symbols', 'legFront', 'legHind', 'feet', 'tail', 'nose', 'mouth', 'eyes', 'ear', 'chest', 'belly', 'rump', 'head', 'horns', 'wings',
  'hairHead', 'hairFace', 'hairBrows', 'hairArms', 'hairLegs', 'hairBelly', 'hairRump', 'hairTail', 'tongue',
] as const;
export type SheetId = (typeof SHEETS)[number];
export type PartSheet = Exclude<SheetId, 'symbols' | 'groups'>;

/** Width and height of a cell in pixels, multiples of 16 so that no compression block spans two of them. */
export const CELL = { symbols: [96, 96], parts: [192, 128] } as const;
/** Cells next to each other in a file. */
const COLUMNS = 4;
/** Whether a sheet shows whole animals instead of a part. */
export const isSymbols = (sheet: SheetId): sheet is 'symbols' | 'groups' => sheet === 'symbols' || sheet === 'groups';
export const cellSizeOf = (sheet: SheetId): readonly [number, number] => (isSymbols(sheet) ? CELL.symbols : CELL.parts);

const SHARED: Partial<Record<SlotId, SheetId>> = {
  legFrontLeft: 'legFront', legFrontRight: 'legFront', legHindLeft: 'legHind', legHindRight: 'legHind',
  footFrontLeft: 'feet', footFrontRight: 'feet', footHindLeft: 'feet', footHindRight: 'feet', earLeft: 'ear', earRight: 'ear',
};
export const sheetOf = (slot: SlotId): SheetId => SHARED[slot] ?? (slot as SheetId);
/** Place at which the pictures of a sheet are taken. */
export const slotOf = (sheet: PartSheet): SlotId =>
  ({ legFront: 'legFrontLeft', legHind: 'legHindLeft', feet: 'footFrontLeft', ear: 'earLeft' } as Partial<Record<SheetId, SlotId>>)[sheet] ?? (sheet as SlotId);

/** The pictures show the left side of an animal. */
export const isMirrored = (slot: SlotId): boolean => slot.endsWith('Right');

/** Species per batch: as many as a group of new ones has. */
export const BATCH = 8;
const slices = <T>(list: readonly T[], name: string) =>
  Array.from({ length: Math.ceil(list.length / BATCH) }, (_, i) => ({ name: `${name}${i + 1}`, species: list.slice(i * BATCH, (i + 1) * BATCH) }));
/** Species whose pictures lie in the same folder. Later ones never move into an older batch, because both lists are only ever appended to. */
export const BATCHES: readonly { name: string; species: readonly SpeciesId[] }[] = [
  ...slices(SPECIES_IDS.filter((id) => !(ARRIVAL_IDS as readonly SpeciesId[]).includes(id)), 'first'),
  ...slices(ARRIVAL_IDS, 'arrivals'),
];

/** One picture file. */
export interface Sheet {
  sheet: SheetId;
  /** Folder in src/pictures/sheets. */
  batch: string;
  /** Names of its cells in their order: species, feet of the hind legs with `:hind` if they look different. */
  cells: readonly string[];
  columns: number;
  rows: number;
}
const fileOf = (sheet: SheetId, batch: string, cells: readonly string[]): Sheet =>
  ({ sheet, batch, cells, columns: Math.min(COLUMNS, cells.length), rows: Math.ceil(cells.length / COLUMNS) });
export const pathOf = ({ sheet, batch }: Pick<Sheet, 'sheet' | 'batch'>): string => `${batch}/${sheet}.webp`;

/** The files of a sheet. Batches without anything at this place have none. */
export function filesOf(sheet: SheetId): Sheet[] {
  if (sheet === 'groups') return [fileOf(sheet, 'groups', Object.values(GROUP_FACES))];
  const cells = (species: readonly SpeciesId[]): readonly string[] => {
    if (sheet === 'symbols') return species;
    const slot = slotOf(sheet as PartSheet);
    const there = choicesFor(slot).filter((id) => species.includes(id) && !isBare(catalog[id].parts[slot]));
    return sheet === 'feet' ? there.flatMap((id) => (hasTwoForms(id) ? [id, `${id}:hind`] : [id])) : there;
  };
  return BATCHES.map(({ name, species }) => fileOf(sheet, name, cells(species))).filter((file) => file.cells.length > 0);
}

/** Cell of a choice, or null if the species has nothing at this place. `swapped` as in `choosePart`. */
export function cellFor(slot: SlotId, species: SpeciesId, swapped = false): string | null {
  if (isBare(catalog[species].parts[slot])) return null;
  const hind = isFootSlot(slot) && hasTwoForms(species) && slot.startsWith('footHind') !== swapped;
  return hind ? `${species}:hind` : species;
}

/** Where a cell lies: its file, column and row. */
export function placeOf(sheet: SheetId, cell: string): { file: Sheet; column: number; row: number } | null {
  let places = known.get(sheet);
  if (!places) {
    places = new Map(filesOf(sheet).flatMap((file) => file.cells.map((name, i) => [name, { file, column: i % COLUMNS, row: Math.floor(i / COLUMNS) }] as const)));
    known.set(sheet, places);
  }
  return places.get(cell) ?? null;
}
const known = new Map<SheetId, Map<string, { file: Sheet; column: number; row: number }>>();
