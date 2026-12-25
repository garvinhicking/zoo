import { dog } from './dog';
import { elephant } from './elephant';
import { moreSpecies } from './species';
import { SLOT_IDS, SPECIES_IDS, type Catalog, type Selection, type SlotId, type SpeciesId } from './types';

export * from './surfaces';
export * from './types';

export const catalog: Catalog = { elephant, dog, ...moreSpecies };

export function uniformSelection(species: SpeciesId): Selection {
  return Object.fromEntries(SLOT_IDS.map((slot) => [slot, species])) as Selection;
}

type PartialCatalog = Partial<Record<SpeciesId, { parts: Partial<Record<SlotId, unknown>> }>>;

export function findMissingParts(data: PartialCatalog): { species: SpeciesId; slot: SlotId }[] {
  return SPECIES_IDS.flatMap((species) =>
    SLOT_IDS.filter((slot) => !data[species]?.parts[slot]).map((slot) => ({ species, slot })),
  );
}
