import { SPECIES_IDS, catalog, type SpeciesId } from '../catalog';

export const ORDERS = { name: 'Alphabetisch', group: 'Nach Gattung', added: 'Nach Erstellungsdatum' } as const;
export type Order = keyof typeof ORDERS;

export interface Section {
  title: string | null;
  species: SpeciesId[];
}

const german = new Intl.Collator('de');

/** All species in the chosen order, split where a heading helps. Within a section the alphabet decides. */
export function arrange(order: Order): Section[] {
  const names = [...SPECIES_IDS].sort((a, b) => german.compare(catalog[a].label, catalog[b].label));
  if (order === 'name') return [{ title: null, species: names }];
  const keyOf = (species: SpeciesId): string => catalog[species][order];
  // Groups follow the list of animals, days start with the newest.
  const keys = [...new Set(SPECIES_IDS.map(keyOf))];
  if (order === 'added') keys.sort().reverse();
  return keys.map((key) => ({ title: order === 'added' ? key.split('-').reverse().join('.') : key, species: names.filter((species) => keyOf(species) === key) }));
}
