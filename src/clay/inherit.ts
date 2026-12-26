import { SLOT_IDS, type Selection, type Shaping, type SlotId } from '../catalog';
import { MAX_STROKES, type Clay } from './clay';

interface Shaped {
  selection: Selection;
  shaping: Shaping;
}

/** What a part looks like before anybody kneads it. */
const formOf = ({ selection, shaping }: Shaped, slot: SlotId): string => `${selection[slot]}${shaping.swapped?.some((foot) => foot === slot) ? '*' : ''}`;

/** Parts whose clay is gone once `before` has become `after`, because they have been exchanged. A part that is only taken off keeps its clay for the day it comes back. */
export function reshapedParts(before: Shaped, after: Shaped): SlotId[] {
  const kneaded = new Set((before.shaping.clay ?? []).map(({ part }) => part));
  return SLOT_IDS.filter((slot) => kneaded.has(slot)).filter((slot) => formOf(before, slot) !== formOf(after, slot));
}

/** The clay of `before` that still has its part in `after`. */
export function keptClay(before: Shaped, after: Shaped): Clay | undefined {
  const gone = reshapedParts(before, after);
  const clay = (before.shaping.clay ?? []).filter(({ part }) => !(gone as string[]).includes(part));
  return clay.length > 0 ? clay : undefined;
}

/** Clay of a child: every part brings along what its parent had kneaded into it, first parent first. */
export function inheritedClay(first: Shaped, second: Shaped, fromSecond: (slot: SlotId) => boolean): Clay | undefined {
  const clay = [...(first.shaping.clay ?? []).filter(({ part }) => !fromSecond(part as SlotId)), ...(second.shaping.clay ?? []).filter(({ part }) => fromSecond(part as SlotId))].slice(0, MAX_STROKES);
  return clay.length > 0 ? clay : undefined;
}
