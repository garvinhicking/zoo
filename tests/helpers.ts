import { NATURAL, SLOT_IDS, SPECIES_IDS, choosePart, uniformSelection, type Selection, type SlotId } from '../src/catalog';

/** 1,024 combinations spread evenly over all species; the first ones are pure animals. */
export function* manySelections(): Generator<Selection> {
  let state = 7;
  const next = () => (state = (state * 48271) % 2147483647) % SPECIES_IDS.length;
  for (let k = 0; k < 1024; k++) {
    yield k < SPECIES_IDS.length ? uniformSelection(SPECIES_IDS[k]) : (Object.fromEntries(SLOT_IDS.map((slot) => [slot, SPECIES_IDS[next()]])) as Selection);
  }
}

/** Exchanges parts like a player does, so feet follow their legs. */
export function elephantWith(dogSlots: SlotId[]): Selection {
  return dogSlots.reduce((selection, slot) => choosePart({ selection, shaping: NATURAL }, slot, 'dog').selection, uniformSelection('elephant'));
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
