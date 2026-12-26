import { dog } from './dog';
import { elephant } from './elephant';
import { moreSpecies } from './species';
import {
  FOOT_SLOTS, SLOT_IDS, SPECIES_IDS, footOf, isFootSlot, isLegSlot, legOf,
  type Catalog, type FootSlot, type PartDef, type Selection, type Shaping, type SlotId, type SpeciesId,
} from './types';

export * from './surfaces';
export * from './types';

export const catalog: Catalog = { elephant, dog, ...moreSpecies };

export function uniformSelection(species: SpeciesId): Selection {
  return Object.fromEntries(SLOT_IDS.map((slot) => [slot, species])) as Selection;
}

const otherEnd = (slot: FootSlot): FootSlot => FOOT_SLOTS[(FOOT_SLOTS.indexOf(slot) + 2) % 4];

/** Whether hands and feet of a species differ, so that both are offered at every leg. */
export const hasTwoForms = (species: SpeciesId, data: Catalog = catalog): boolean =>
  data[species].parts.footFrontLeft.traits.form !== data[species].parts.footHindLeft.traits.form;

/** The part at a slot; feet may have the form of the other end of their species. */
export function partAt(slot: SlotId, selection: Selection, shaping: Shaping, data: Catalog = catalog): PartDef {
  const other = isFootSlot(slot) && shaping.swapped?.includes(slot);
  return data[selection[slot]].parts[other ? otherEnd(slot) : slot];
}

/** Whether a foot is simply the one that belongs to its leg. */
export const followsLeg = (slot: FootSlot, selection: Selection, { swapped }: Shaping): boolean => selection[slot] === selection[legOf(slot)] && !swapped?.includes(slot);

/** Whether there is a leg that can carry this foot. */
export const canCarry = (slot: FootSlot, selection: Selection, { removed }: Shaping, data: Catalog = catalog): boolean =>
  !removed.includes(legOf(slot)) && data[selection[legOf(slot)]].parts[legOf(slot)].end !== undefined;

/** Exchanges one part. A foot follows its leg until it gets a form of its own. */
export function choosePart<A extends { selection: Selection; shaping: Shaping }>(animal: A, slot: SlotId, species: SpeciesId, swapped = false): { selection: Selection; shaping: Shaping } {
  const { shaping } = animal;
  const selection = { ...animal.selection, [slot]: species };
  if (isLegSlot(slot) && followsLeg(footOf(slot), animal.selection, shaping)) selection[footOf(slot)] = species;
  if (!isFootSlot(slot)) return { selection, shaping };
  const { swapped: before = [], ...rest } = shaping;
  const list = FOOT_SLOTS.filter((other) => (other === slot ? swapped && hasTwoForms(species) : before.includes(other)));
  return { selection, shaping: list.length > 0 ? { ...rest, swapped: list } : rest };
}

type PartialCatalog = Partial<Record<SpeciesId, { parts: Partial<Record<SlotId, unknown>> }>>;

export function findMissingParts(data: PartialCatalog): { species: SpeciesId; slot: SlotId }[] {
  return SPECIES_IDS.flatMap((species) =>
    SLOT_IDS.filter((slot) => !data[species]?.parts[slot]).map((slot) => ({ species, slot })),
  );
}
