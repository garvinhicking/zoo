import { isNewer, isRecord } from '../save/animal';
import { PAIR_KEY } from '../save/ancestry';
import { parse, readCurrent, write, writeCurrent, type AnimalStorage, type CurrentAnimal } from '../save/library';
import { MIXES, type Mix } from './mix';

const VERSION = 1;
const MIX_KEY = 'zoo.breeding.mix';
export type Side = 0 | 1;

/** What the breeding mode remembers, also after a reload. */
export interface PairState {
  /** Whether the mode was open. */
  open: boolean;
  /** The one of both that was being changed on its own. */
  side: Side | null;
  /** Percent of the second parent. */
  share: number;
  animals: readonly (CurrentAnimal | null)[];
}

export function loadPair(storage: Pick<Storage, 'getItem'>): PairState {
  const none: PairState = { open: false, side: null, share: 50, animals: [null, null] };
  try {
    const data = parse(storage.getItem(PAIR_KEY) ?? '');
    if (!isRecord(data) || isNewer(data, VERSION)) return none;
    const animals: unknown[] = Array.isArray(data.animals) ? data.animals : [];
    const share = typeof data.share === 'number' && data.share >= 0 && data.share <= 100 ? Math.round(data.share) : 50;
    return { open: data.open === true, side: data.side === 0 || data.side === 1 ? data.side : null, share, animals: [readCurrent(animals[0]), readCurrent(animals[1])] };
  } catch {
    return none;
  }
}

export const savePair = (storage: AnimalStorage, { animals, ...state }: PairState): 'full' | 'blocked' | null =>
  write(storage, PAIR_KEY, JSON.stringify({ version: VERSION, ...state, animals: animals.map((animal) => animal && writeCurrent(animal)) }));

/** Only the first way to mix exists yet, whatever a newer version has stored. */
export function loadMix(storage: Pick<Storage, 'getItem'>): Mix {
  try {
    const value = storage.getItem(MIX_KEY);
    return MIXES.find((mix) => mix === value && mix !== 'colors') ?? 'parts';
  } catch {
    return 'parts';
  }
}

export const saveMix = (storage: AnimalStorage, mix: Mix): void => void write(storage, MIX_KEY, mix);
