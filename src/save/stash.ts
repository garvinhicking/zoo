import { isSameAnimal } from '../share/animalLink';
import { isRecord, type Animal } from './animal';
import { readCurrent, writeCurrent, type AnimalStorage, type CurrentAnimal } from './library';

/** Before several animals were kept, this place held a single one. */
export const STASH_KEY = 'zoo.replaced';
export const MAX_KEPT = 8;

interface State {
  /** The newest comes first. Entries that this version cannot read stay as they are. */
  animals: unknown[];
  /** Whether people should still be told that an animal was replaced. */
  told: boolean;
  /** The notice about it has been there for its time. The animal keeps its place in front all the same. */
  seen?: boolean;
}

/** Own animals that were replaced before anybody has saved them. Every call reads the storage again, because another tab may have changed it. */
export class Stash {
  /** What counts as soon as the storage does not take it any more. */
  private memory: State | null = null;

  constructor(private readonly storage: AnimalStorage) {}

  /** Animals that can be fetched back, the newest first. */
  list(): CurrentAnimal[] {
    return this.read().animals.flatMap((raw) => readCurrent(raw) ?? []);
  }

  /** Whether the notice about the newest one is still wanted. */
  get announced(): boolean {
    return !this.read().told && this.list().length > 0;
  }

  /** Whether the notice about the newest one has not been seen yet. */
  get fresh(): boolean {
    return !this.read().seen && this.announced;
  }

  /** The notice has faded away without an answer. */
  mute(): void {
    if (this.fresh) this.write({ ...this.read(), seen: true });
  }

  /** Closes the notice. The animals stay. */
  dismiss(): void {
    this.write({ ...this.read(), told: true });
  }

  /** A quiet one gives no notice and does not take the place of an animal whose notice is still open. */
  keep(own: CurrentAnimal, quiet = false): void {
    const { announced } = this;
    const { seen } = this.read();
    const others = this.without(own.animal);
    const at = quiet && announced && others.length > 0 ? 1 : 0;
    others.splice(at, 0, writeCurrent(own));
    this.write({ animals: others.slice(0, MAX_KEPT), told: quiet ? !announced : false, ...(quiet && seen && { seen }) });
  }

  drop(animal: Animal): void {
    const state = this.read();
    const animals = this.without(animal, state);
    // The notice is about the newest one and must not stand for another.
    if (animals.length < state.animals.length) this.write({ ...state, animals, told: state.told || animals[0] !== state.animals[0] });
  }

  private without(animal: Animal, { animals } = this.read()): unknown[] {
    return animals.filter((raw) => {
      const kept = readCurrent(raw);
      return !kept || !isSameAnimal(kept.animal, animal);
    });
  }

  private read(): State {
    if (this.memory) return this.memory;
    try {
      const data: unknown = JSON.parse(this.storage.getItem(STASH_KEY) ?? 'null');
      if (!isRecord(data)) return { animals: [], told: true };
      return Array.isArray(data.animals) ? { animals: data.animals, told: data.told === true, ...(data.seen === true && { seen: true }) } : { animals: [data], told: false };
    } catch {
      return { animals: [], told: true };
    }
  }

  private write(state: State): void {
    try {
      this.storage.setItem(STASH_KEY, JSON.stringify(state));
      this.memory = null;
    } catch {
      this.memory = state;
    }
  }
}
