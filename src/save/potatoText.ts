import { MAX_TEXT } from './animalText';
import { readPlan, type PlanProblem } from '../potato/foreign';
import type { PotatoPlan } from '../potato/plan';
import { prunePlan } from '../potato/posture';
import { cleanText } from '../share/animalLink';

/** Marked like the text of an animal, but as version 2: a game that knows no creatures says that it is too old, not that the text is wrong. */
const KIND = 'tier';
const VERSION = 2;

export type ReadPotatoText = { ok: true; plan: PotatoPlan; name: string | null; replaced: boolean } | { ok: false; problem: PlanProblem };

export const writePotatoText = (plan: PotatoPlan, name: string | null): string => JSON.stringify({ zoo: KIND, version: VERSION, name, potato: prunePlan(plan) });

/** Null if the text is about anything but a creature; `readText` then says what is wrong with it. Never throws. */
export function readPotatoText(text: string): ReadPotatoText | null {
  if (text.length > MAX_TEXT) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const { zoo, version, name, potato } = data as Record<string, unknown>;
  if (zoo !== KIND || potato === undefined) return null;
  if (typeof version === 'number' && version > VERSION) return { ok: false, problem: 'newer' };
  const read = readPlan(potato);
  return read.ok ? { ...read, name: (typeof name === 'string' && cleanText(name.slice(0, 1000))) || null } : read;
}
