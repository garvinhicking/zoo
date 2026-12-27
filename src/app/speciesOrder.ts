import { QUALITY_ORDER, SPECIES_IDS, catalog, type SpeciesId } from '../catalog';
import { GROUPS } from '../pictures/groups';

export const ORDERS = { name: 'Alphabetisch', group: 'Nach Gattung', added: 'Nach Erstellungsdatum', quality: 'Nach Qualität' } as const;
export type Order = keyof typeof ORDERS;

export interface Section {
  title: string | null;
  species: SpeciesId[];
}

const german = new Intl.Collator('de');

/** All species in the chosen order, split where a heading helps. Within a section the alphabet decides; by quality the best come first. */
export function arrange(order: Order): Section[] {
  const names = [...SPECIES_IDS].sort((a, b) => german.compare(catalog[a].label, catalog[b].label));
  if (order === 'name') return [{ title: null, species: names }];
  // A species that has not been judged yet comes last.
  if (order === 'quality') return [{ title: null, species: [...QUALITY_ORDER, ...names.filter((species) => !QUALITY_ORDER.includes(species))] }];
  const keyOf = (species: SpeciesId): string => catalog[species][order];
  // Groups stand as in every other list, days start with the newest.
  const keys: readonly string[] = order === 'group' ? GROUPS : [...new Set(SPECIES_IDS.map(keyOf))].sort().reverse();
  return keys.map((key) => ({ title: order === 'added' ? key.split('-').reverse().join('.') : key, species: names.filter((species) => keyOf(species) === key) }));
}
