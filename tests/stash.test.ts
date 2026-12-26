import { expect, test } from 'vitest';
import { NATURAL, uniformSelection, type SpeciesId } from '../src/catalog';
import { writeAnimal } from '../src/save/animal';
import type { CurrentAnimal } from '../src/save/library';
import { MAX_KEPT, Stash } from '../src/save/stash';

function memory(data: Record<string, string> = {}) {
  const map = new Map(Object.entries(data));
  return { map, getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => void map.set(key, value) };
}
const own = (tail: SpeciesId, name: string | null = null): CurrentAnimal => ({ animal: { selection: { ...uniformSelection('elephant'), tail }, shaping: NATURAL }, name });
const tails = (stash: Stash) => stash.list().map(({ animal }) => animal.selection.tail);

test('several replaced animals outlive a reload, the newest first', () => {
  const storage = memory();
  const stash = new Stash(storage);
  expect([stash.announced, stash.list()]).toEqual([false, []]);
  stash.keep(own('dog', 'Rudi'));
  stash.keep(own('lion'));
  stash.keep(own('dog'));
  expect(tails(new Stash(storage))).toEqual(['dog', 'lion']);
  expect(new Stash(storage).announced).toBe(true);
});

test('closing the notice keeps the animals, the next one is announced again', () => {
  const stash = new Stash(memory());
  stash.keep(own('dog'));
  stash.dismiss();
  expect([stash.announced, tails(stash)]).toEqual([false, ['dog']]);
  stash.keep(own('lion'));
  expect(stash.announced).toBe(true);
});

test('a quiet one neither announces itself nor takes the place of an announced one', () => {
  const stash = new Stash(memory());
  stash.keep(own('dog'), true);
  expect(stash.announced).toBe(false);
  stash.keep(own('lion'));
  stash.keep(own('cat'), true);
  expect([stash.announced, tails(stash)]).toEqual([true, ['lion', 'cat', 'dog']]);
});

test('a dropped animal takes its notice along', () => {
  const stash = new Stash(memory());
  for (const tail of ['dog', 'lion', 'cat'] as const) stash.keep(own(tail));
  stash.drop(own('dog').animal);
  expect([stash.announced, tails(stash)]).toEqual([true, ['cat', 'lion']]);
  stash.drop(own('cat').animal);
  expect([stash.announced, tails(stash)]).toEqual([false, ['lion']]);
});

test('the oldest go when there are too many', () => {
  const stash = new Stash(memory());
  const species = ['dog', 'cat', 'fox', 'lion', 'tiger', 'bear', 'giraffe', 'zebra', 'horse', 'cow'] as SpeciesId[];
  for (const tail of species) stash.keep(own(tail));
  expect(tails(stash)).toEqual([...species].reverse().slice(0, MAX_KEPT));
});

test('the single animal of older versions is still there, foreign data does no harm', () => {
  const { animal } = own('dog');
  const old = new Stash(memory({ 'zoo.replaced': JSON.stringify({ name: 'Rudi', animal: writeAnimal(animal) }) }));
  expect([old.announced, old.list()]).toEqual([true, [{ animal, name: 'Rudi' }]]);
  for (const text of ['', 'null', '[]', '{"animals":[null,7,{}]}', '{"animals":3}']) {
    const stash = new Stash(memory({ 'zoo.replaced': text }));
    expect([stash.announced, stash.list()]).toEqual([false, []]);
    stash.keep(own('lion'));
    expect(tails(stash)).toEqual(['lion']);
  }
  const newer = { name: 'Neu', animal: { version: 9 } };
  const storage = memory({ 'zoo.replaced': JSON.stringify({ animals: [newer], told: true }) });
  new Stash(storage).keep(own('lion'));
  expect(JSON.parse(storage.map.get('zoo.replaced')!).animals[1]).toEqual(newer);
});

test('without storage the animals last until reload', () => {
  const refuse = () => { throw new Error('blocked'); };
  const stash = new Stash({ getItem: refuse, setItem: refuse });
  stash.keep(own('dog'));
  expect([stash.announced, tails(stash)]).toEqual([true, ['dog']]);
});

test('a notice that has faded away is not shown again, but the animal keeps its place in front', () => {
  const storage = memory();
  const stash = new Stash(storage);
  stash.keep(own('dog'));
  expect(stash.fresh).toBe(true);
  stash.mute();
  const later = new Stash(storage);
  expect([later.fresh, later.announced]).toEqual([false, true]);
  // An animal that somebody has sent goes behind it without a word.
  later.keep(own('lion'), true);
  expect([tails(later), later.fresh]).toEqual([['dog', 'lion'], false]);
  // The next own one is news again.
  later.keep(own('cat'));
  expect([tails(later), later.fresh]).toEqual([['cat', 'dog', 'lion'], true]);
  later.dismiss();
  expect([later.fresh, later.announced]).toEqual([false, false]);
});
