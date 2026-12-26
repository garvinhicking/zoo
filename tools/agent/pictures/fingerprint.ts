import { CARRIER, surfaceOf, type SlotId } from '../../../src/catalog';
import { cellSizeOf, type SheetId } from '../../../src/pictures/cells';
import { buildSkeleton, type Skeleton } from '../../../src/skeleton/build';
import { animalFor, viewFor } from './views';

/** Raise this when all pictures should be taken again although no animal has changed, for example after a change of the materials. */
const STYLE = 1;

const skeletons = new Map<string, Skeleton>();

/**
 * Short text that changes with everything from which a picture arises: the
 * finished shapes, details, hair and surfaces of the part and the view on it.
 * Materials, light and mesher do not count, see STYLE.
 */
export function fingerprintOf(sheet: SheetId, cell: string): string {
  const animal = animalFor(sheet, cell);
  const key = JSON.stringify(animal);
  let skeleton = skeletons.get(key);
  if (!skeleton) skeletons.set(key, (skeleton = buildSkeleton(animal.selection, animal.shaping)));
  const view = viewFor(sheet, cell);
  const parts = new Set<SlotId>(view.parts);
  // Hair and tongues follow the body below them.
  const below = new Set(view.parts.flatMap((slot) => CARRIER[slot] ?? []));
  const shapes = skeleton.shapes.filter(({ part }) => parts.has(part) || below.has(part));
  const hair = skeleton.hair.filter(({ slot }) => parts.has(slot));
  const surfaces = [...new Set([...shapes.map(({ surface }) => surface), ...hair.map(({ def }) => def.surface)])].sort();
  const facts = {
    style: [STYLE, cellSizeOf(sheet), view],
    shapes: shapes.map(({ bone, ...shape }) => shape),
    details: skeleton.details.filter(({ slot }) => parts.has(slot)).map(({ detail, frame, turn }) => [detail, frame, turn]),
    hair: hair.map(({ def, length, width }) => [def, length, width]),
    tongue: parts.has('tongue') && skeleton.tongue,
    surfaces: surfaces.map(surfaceOf),
  };
  return hash(JSON.stringify(facts, (_, value) => (typeof value === 'number' ? Math.round(value * 1e4) / 1e4 : value)));
}

/** 53 bits are plenty to notice a change. */
function hash(text: string): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
