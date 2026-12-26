import { catalog, type SpeciesId } from '../catalog';
import { isSamePlan } from './compact';
import { readOwnPlan } from './foreign';
import { countPieces, type PotatoPlan } from './plan';

/** A creature with the name under which it was saved or received. */
export interface OwnPotato {
  plan: PotatoPlan;
  name: string | null;
}

export const SHELF_KEY = 'zoo.potato.kept';
export const MAX_SHELVED = 8;

/** Reads `{ name, potato }`, as the list of animals and the shelf store it; null if this version finds no creature in it. */
export function readOwnPotato(data: unknown): OwnPotato | null {
  if (typeof data !== 'object' || data === null) return null;
  const { name, potato } = data as { name?: unknown; potato?: unknown };
  const plan = readOwnPlan(potato);
  return plan && { plan, name: typeof name === 'string' && name !== '' ? name : null };
}

/**
 * Creatures of the workshop that something else has replaced, overwritten or deleted, the newest first. Animals have a
 * stash of their own, so neither pushes the other out. Every call reads the storage again; what it does not take lasts until the page is left.
 */
export class PotatoShelf {
  private memory: unknown[] | null = null;

  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'>) {}

  list(): OwnPotato[] {
    return this.read().flatMap((raw) => readOwnPotato(raw) ?? []);
  }

  keep({ plan, name }: OwnPotato): void {
    if (plan.parts.length > 0) this.write([{ name, potato: plan }, ...this.without(plan)].slice(0, MAX_SHELVED));
  }

  drop(plan: PotatoPlan): void {
    const all = this.read();
    const others = this.without(plan);
    if (others.length < all.length) this.write(others);
  }

  private without(plan: PotatoPlan): unknown[] {
    return this.read().filter((raw) => {
      const own = readOwnPotato(raw);
      return !own || !isSamePlan(own.plan, plan);
    });
  }

  private read(): unknown[] {
    if (this.memory) return this.memory;
    try {
      const data: unknown = JSON.parse(this.storage.getItem(SHELF_KEY) ?? '[]');
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  private write(potatoes: unknown[]): void {
    try {
      this.storage.setItem(SHELF_KEY, JSON.stringify(potatoes));
      this.memory = null;
    } catch {
      this.memory = potatoes;
    }
  }
}

/** Species of a creature, the most frequent first. */
export function speciesOfPlan({ parts }: PotatoPlan): SpeciesId[] {
  const count = new Map<SpeciesId, number>();
  for (const { species } of parts) count.set(species, (count.get(species) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).map(([species]) => species);
}

/** A free name such as "Kartoffel-Pferd 2", so that saving needs no typing. */
export function suggestPotatoName(plan: PotatoPlan, isTaken: (name: string) => boolean = () => false): string {
  const [species] = speciesOfPlan(plan);
  const base = species ? `Kartoffel-${catalog[species].label}` : 'Kartoffel';
  let name = base;
  for (let i = 2; isTaken(name); i++) name = `${base} ${i}`;
  return name;
}

/** Tells in a list that this is no animal of the catalog, and how large it is. */
export function describePotato(plan: PotatoPlan): string {
  const pieces = countPieces(plan);
  const species = speciesOfPlan(plan).map((id) => catalog[id].label);
  return `Kartoffel-Wesen, ${pieces} ${pieces === 1 ? 'Teil' : 'Teile'}: ${species.slice(0, 2).join(', ')}${species.length > 2 ? ' …' : ''}`;
}

export { isSamePlan };
