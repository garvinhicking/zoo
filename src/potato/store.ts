import { repairPlan } from './plan';
import type { Joint } from './skin';
import type { WorkshopMemory } from './workshop';

/** What the potato mode keeps in the browser: the creature that is being built and the choices of the settings. */
type Reads = Pick<Storage, 'getItem'>;
type Writes = Pick<Storage, 'setItem'>;

const KEY = 'zoo.potato';
const JOINT_KEY = 'zoo.potato.joint';
const SOUND_KEY = 'zoo.potato.sound';
const OPEN_KEY = 'zoo.potato.open';

const read = (storage: Reads, key: string): string | null => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const write = (storage: Writes, key: string, value: string): boolean => {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    // Private browsing may forbid storage; everything then lasts until the page is left.
    return false;
  }
};

/** The creature as text. Anything that cannot be read gives an empty workshop, never an error. */
export function workshopToJson({ plan, both, hinted, cleared, name, clearedName }: WorkshopMemory): string {
  return JSON.stringify({ version: 1, plan, both, hinted, ...(name ? { name } : {}), ...(cleared ? { cleared, ...(clearedName ? { clearedName } : {}) } : {}) });
}

export function workshopFromJson(text: string | null): WorkshopMemory {
  try {
    const given = JSON.parse(text ?? 'null') as { plan?: unknown; both?: unknown; hinted?: unknown; cleared?: unknown; name?: unknown; clearedName?: unknown } | null;
    const cleared = repairPlan(given?.cleared);
    const nameOf = (value: unknown) => (typeof value === 'string' && value ? value.slice(0, 40) : null);
    const [name, clearedName] = [nameOf(given?.name), nameOf(given?.clearedName)];
    return {
      plan: repairPlan(given?.plan), both: given?.both !== false, hinted: given?.hinted === true, ...(name ? { name } : {}),
      ...(cleared.parts.length > 0 ? { cleared, ...(clearedName ? { clearedName } : {}) } : {}),
    };
  } catch {
    return { plan: repairPlan(null), both: true, hinted: false };
  }
}

export const loadWorkshop = (storage: Reads): WorkshopMemory => workshopFromJson(read(storage, KEY));
export const saveWorkshop = (storage: Writes, memory: WorkshopMemory): boolean => write(storage, KEY, workshopToJson(memory));

/** Parts grow together unless somebody wants to see the plugs. */
export const loadJoint = (storage: Reads): Joint => (read(storage, JOINT_KEY) === 'plugged' ? 'plugged' : 'soft');
export const saveJoint = (storage: Writes, joint: Joint): boolean => write(storage, JOINT_KEY, joint);

export const loadSound = (storage: Reads): boolean => read(storage, SOUND_KEY) !== 'no';
export const saveSound = (storage: Writes, on: boolean): boolean => write(storage, SOUND_KEY, on ? 'yes' : 'no');

/** Whether the mode was open when the page was left. */
export const loadOpen = (storage: Reads): boolean => ['yes', 'own'].includes(read(storage, OPEN_KEY) ?? '');
/** Whether the creature stood in the normal mode of the game then, instead of lying on the bench. */
export const loadStanding = (storage: Reads): boolean => read(storage, OPEN_KEY) === 'own';
export const saveOpen = (storage: Writes, open: boolean, standing = false): boolean => write(storage, OPEN_KEY, open ? (standing ? 'own' : 'yes') : 'no');
