import { SLOT_IDS, uniformSelection, type Selection, type SlotId, type SpeciesId } from '../src/catalog';

export function* allSelections(): Generator<Selection> {
  for (let bits = 0; bits < 2 ** SLOT_IDS.length; bits++) {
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
  ['dog nose on elephant mouth', elephantWith(['nose', 'eyes', 'legHindRight', 'earRight'])],
];
