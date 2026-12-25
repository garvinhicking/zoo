import { SLOT_IDS, uniformSelection, type Selection, type SlotId, type SpeciesId } from '../src/catalog';

/** 1,024 combinations spread evenly over all possible ones; the first is all elephant, the last all dog. */
export function* manySelections(): Generator<Selection> {
  const all = 2 ** SLOT_IDS.length;
  for (let k = 0; k < 1024; k++) {
    const bits = k === 1023 ? all - 1 : (k * 6151) % all;
    yield Object.fromEntries(
      SLOT_IDS.map((slot, i) => [slot, bits & (1 << i) ? 'dog' : 'elephant']),
    ) as Selection;
  }
}

export function elephantWith(dogSlots: SlotId[]): Selection {
  const selection = uniformSelection('elephant');
  for (const slot of dogSlots) selection[slot] = 'dog' satisfies SpeciesId;
  return selection;
}

/** Small set that covers both species, mixed legs and every mouth/nose pairing. */
export const SAMPLES: [string, Selection][] = [
  ['elephant', uniformSelection('elephant')],
  ['dog parts', uniformSelection('dog')],
  ['trunk on dog snout', elephantWith(['mouth', 'tail', 'legFrontLeft', 'earLeft'])],
  // Most triangles of all: tusks are gone, but trunk, big ears and teeth are present.
  ['elephant with dog mouth', elephantWith(['mouth'])],
  ['elephant head and legs on dog torso', elephantWith(['chest', 'belly', 'rump', 'legHindLeft', 'tail'])],
  ['dog head on elephant', elephantWith(['head', 'mouth'])],
  ['dog nose on elephant mouth', elephantWith(['nose', 'eyes', 'legHindRight', 'earRight'])],
];
