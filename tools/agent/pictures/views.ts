import { LEG_SLOTS, SLOT_IDS, catalog, followersOf, uniformSelection, type Selection, type Shaping, type SlotId, type SpeciesId } from '../../../src/catalog';
import { isSymbols, slotOf, type PartSheet, type SheetId } from '../../../src/pictures/cells';

/** How the picture of a place is taken. */
export interface PictureView {
  /** Parts in full colour; everything else fades into the background. */
  parts: readonly SlotId[];
  /** Parts that fill the picture. */
  frame: readonly SlotId[];
  /** Degrees around the animal, 0 shows its face and 90 its left side, and from straight above. Of several views the one that shows most of the part wins. */
  angles: readonly (readonly [azimuth: number, polar: number])[];
  /** Height in metres that the picture shows at least, so that a tiny nose still has a face around it. */
  least: number;
}

const VIEWS: Record<PartSheet, readonly [azimuth: number, polar: number, least: number]> = {
  legFront: [60, 82, 0.6],
  legHind: [112, 82, 0.6],
  feet: [50, 68, 0.2],
  tail: [125, 78, 0.6],
  nose: [48, 84, 0.62],
  mouth: [62, 88, 0.7],
  eyes: [36, 82, 0.62],
  ear: [40, 80, 0.75],
  chest: [38, 82, 1.7],
  belly: [90, 86, 1.4],
  rump: [155, 76, 1.5],
  head: [55, 82, 0.6],
  horns: [48, 80, 0.8],
  wings: [62, 72, 0.6],
  hairHead: [72, 76, 0.85],
  hairFace: [52, 90, 0.62],
  hairBrows: [36, 82, 0.5],
  hairArms: [60, 84, 0.7],
  hairLegs: [110, 84, 0.7],
  hairBelly: [82, 92, 0.8],
  hairRump: [150, 80, 0.8],
  hairTail: [130, 82, 0.5],
  tongue: [50, 88, 0.55],
};
/** A wheel shows its eyes to the front. */
const FROM_THE_FRONT = [[42, 78]] as const;
const INTO_THE_MOUTH = [[5, 86], [90, 90], [25, 70], [25, 92], [50, 74], [50, 92], [75, 88]] as const;

const FACE: readonly SlotId[] = ['mouth', 'nose', 'eyes', 'horns', 'hairFace', 'hairBrows'];
/** Nothing of an ear can be seen here, so the picture shows the whole head without one. */
const earless = (species: SpeciesId) => catalog[species].parts.earLeft.shapes.length === 0;
/** Nostrils without a nose of their own are shown together with the beak or muzzle. */
const NOSELESS: readonly SpeciesId[] = ['owl', 'flamingo', 'peacock', 'chameleon', 'chicken', 'eagle', 'penguin', 'ostrich', 'griffin', 'turtle', 'frog', 'triceratops', 'stegosaurus', 'duck', 'snake', 'ladybug', 'swan', 'pterosaur', 'turkey', 'toucan', 'platypus', 'axolotl', 'anteater'];
/** Pale whiskers only stand out from the fur behind them. */
const WHISKERED: readonly SpeciesId[] = ['cat', 'mouse', 'rabbit'];
const LOOSE: readonly SlotId[] = ['wings', 'hairHead', 'hairArms', 'hairLegs', 'hairTail'];
const TRUNKS: readonly SpeciesId[] = ['elephant', 'mammoth'];
/** Folded wings hang down behind the body and cover a short tail from every side. */
const FOLDED_OVER_TAIL: readonly SpeciesId[] = ['bat'];

export const speciesOf = (cell: string): SpeciesId => cell.split(':')[0] as SpeciesId;

export function viewFor(sheet: SheetId, cell: string): PictureView {
  const species = speciesOf(cell);
  if (isSymbols(sheet)) return { parts: SLOT_IDS, frame: ['head', 'earLeft', 'earRight', 'hairHead', ...FACE], angles: [[50, 82]], least: 0.5 };
  const [azimuth, polar, least] = VIEWS[sheet];
  const slot = sheet === 'feet' ? footSlot(cell) : slotOf(sheet);
  // Hair and feet change together with the part below them.
  const parts =
    sheet === 'ear' && earless(species) ? (['head', ...FACE] as const)
    : sheet === 'nose' && NOSELESS.includes(species) ? (['nose', 'mouth'] as const)
    : sheet === 'head' ? ([slot, ...followersOf(slot), 'eyes'] as const)
    : cell === 'human' && sheet === 'hairArms' ? (['hairArms', 'legFrontLeft'] as const) // Down can hardly be seen on its own.
    : sheet === 'hairFace' && WHISKERED.includes(species) ? (['hairFace', 'mouth', 'nose'] as const)
    : sheet === 'hairBrows' ? (['hairBrows', 'eyes'] as const)
    : [slot, ...followersOf(slot)];
  const frame = sheet === 'hairFace' ? (['hairFace'] as const) : sheet === 'belly' ? ([...parts, 'chest', 'rump'] as const) : parts;
  return { parts, frame, angles: sheet === 'tongue' ? INTO_THE_MOUTH : cell === 'peacock' && sheet === 'tail' ? FROM_THE_FRONT : [[azimuth, polar]], least };
}

const walks = (species: SpeciesId, end: 'Front' | 'Hind') => catalog[species].parts[`leg${end}Left`].end !== undefined;

/** Birds only have hind feet; fish borrow a leg to show the fin that they would give to others. */
function footSlot(cell: string): SlotId {
  return cell.endsWith(':hind') || (!walks(speciesOf(cell), 'Front') && walks(speciesOf(cell), 'Hind')) ? 'footHindLeft' : 'footFrontLeft';
}

/** The animal in the picture: its own one, without wings and hair that would cover the part. */
export function animalFor(sheet: SheetId, cell: string): { selection: Selection; shaping: Shaping } {
  const species = speciesOf(cell);
  const selection = uniformSelection(species);
  if (sheet === 'feet' && !walks(species, 'Front') && !walks(species, 'Hind')) for (const slot of LEG_SLOTS) selection[slot] = 'dog';
  const covering: readonly SlotId[] =
    sheet === 'rump' || sheet === 'hairRump' ? [...LOOSE, 'tail']
    : sheet === 'feet' || sheet === 'chest' || sheet === 'belly' ? LOOSE
    : sheet === 'tail' && FOLDED_OVER_TAIL.includes(species) ? ['wings']
    : sheet === 'tongue' || sheet === 'hairFace' ? (TRUNKS.includes(species) ? ['nose'] : [])
    : [];
  return { selection, shaping: { removed: covering, sizes: {} } };
}
