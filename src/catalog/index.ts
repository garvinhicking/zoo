import { arrivals1 } from './arrivals1';
import { arrivals2 } from './arrivals2';
import { arrivals3 } from './arrivals3';
import { arrivals4 } from './arrivals4';
import { arrivals5 } from './arrivals5';
import { arrivals6 } from './arrivals6';
import { dog } from './dog';
import { elephant } from './elephant';
import { mammoth } from './mammoth';
import { newcomers } from './newcomers';
import { moreSpecies } from './species';
import {
  CARRIER, FOOT_SLOTS, SLOT_IDS, SPECIES_IDS, followersOf, isExtraSlot, isFootSlot, legOf,
  type Catalog, type FootSlot, type LegSlot, type PartDef, type Selection, type Shaping, type SlotId, type SpeciesId,
} from './types';

export * from './pose';
export * from './quality';
export * from './surfaces';
export * from './types';

export const catalog: Catalog = { elephant, dog, mammoth, ...moreSpecies, ...newcomers, ...arrivals1, ...arrivals2, ...arrivals3, ...arrivals4, ...arrivals5, ...arrivals6 };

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

/** Whether a foot, hair or tongue is simply the one that belongs to the part on which it sits. */
export function followsCarrier(slot: SlotId, selection: Selection, { swapped }: Shaping): boolean {
  const carrier = CARRIER[slot];
  return carrier !== undefined && selection[slot] === selection[carrier] && !swapped?.includes(slot as FootSlot);
}

/** Whether a species has nothing at a slot, such as an elephant without a beard. */
export const isBare = ({ shapes, details, hair, tongue, eye }: PartDef): boolean => shapes.length === 0 && !details?.length && !hair && !tongue && !eye;

/** Species to choose from; hair and tongues are only offered by those that have some. */
export const choicesFor = (slot: SlotId, data: Catalog = catalog): SpeciesId[] => SPECIES_IDS.filter((species) => !isExtraSlot(slot) || !isBare(data[species].parts[slot]));

/** Whether the body offers a place for this part: feet need a leg, a tongue needs a mouth. */
export function canCarry(slot: SlotId, selection: Selection, { removed }: Shaping, data: Catalog = catalog): boolean {
  const ends = (leg: LegSlot) => !removed.includes(leg) && data[selection[leg]].parts[leg].end !== undefined;
  if (isFootSlot(slot)) return ends(legOf(slot));
  if (slot === 'hairArms') return ends('legFrontLeft') || ends('legFrontRight');
  if (slot === 'hairLegs') return ends('legHindLeft') || ends('legHindRight');
  // Insects have a mouth, but no room in it.
  if (slot === 'tongue') return !removed.includes('mouth') && data[selection.mouth].parts.mouth.bed !== undefined;
  return slot !== 'hairFace' || !removed.includes('mouth');
}

/** Exchanges one part. Feet, hair and tongue follow the part below them until they get a form of their own. */
export function choosePart<A extends { selection: Selection; shaping: Shaping }>(animal: A, slot: SlotId, species: SpeciesId, swapped = false): { selection: Selection; shaping: Shaping } {
  const { shaping } = animal;
  const selection = { ...animal.selection, [slot]: species };
  for (const follower of followersOf(slot)) if (followsCarrier(follower, animal.selection, shaping)) selection[follower] = species;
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
