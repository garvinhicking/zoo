import { describe, expect, test } from 'vitest';
import { PoseCheck } from '../src/animation/fit';
import { breed, breedAnother, carries } from '../src/breeding/mix';
import { blendNames } from '../src/breeding/names';
import { FOOT_SLOTS, LEG_SLOTS, NATURAL, SLOT_IDS, SPECIES_IDS, catalog, footOf, uniformSelection, type SpeciesId } from '../src/catalog';
import type { Animal } from '../src/save/animal';
import { isSameAnimal } from '../src/share/animalLink';
import { buildSkeleton } from '../src/skeleton/build';

const pure = (species: SpeciesId): Animal => ({ selection: uniformSelection(species), shaping: NATURAL });
/** Numbers from 0 to 1 that are the same in every run. */
const dice = (state = 7) => () => (state = (state * 48271) % 2147483647) / 2147483647;
const shaped: Animal = {
  selection: { ...uniformSelection('dog'), tail: 'crocodile', footHindLeft: 'human' },
  shaping: { removed: ['earLeft'], sizes: { legFrontLeft: { length: 1.6, width: 0.6 }, legFrontRight: { length: 1.6, width: 0.6 }, head: { length: 1, width: 1.4 } }, stance: 2, swapped: ['footHindLeft'], pose: { head: [20, 0, 10] }, weights: { tail: 4 } },
};
const giraffe = pure('giraffe');
const difference = (child: Animal, parent: Animal) => SLOT_IDS.filter((slot) => child.selection[slot] !== parent.selection[slot]).length;

describe('children', () => {
  test('at both ends of the slider the child is exactly one parent', () => {
    for (const [a, b] of [[shaped, giraffe], [giraffe, shaped]]) {
      expect(breed(a, b, 0)).toEqual(a);
      expect(breed(a, b, 1)).toEqual(b);
    }
  });

  test('every part comes from one of both, as a whole', () => {
    const next = dice();
    for (let i = 0; i < 300; i++) {
      const child = breed(shaped, giraffe, next(), next);
      for (const slot of SLOT_IDS) {
        const from = [shaped, giraffe].filter(({ selection, shaping }) => selection[slot] === child.selection[slot] && shaping.removed.includes(slot) === child.shaping.removed.includes(slot) && !!shaping.swapped?.some((foot) => foot === slot) === !!child.shaping.swapped?.some((foot) => foot === slot));
        expect(from.length, slot).toBeGreaterThan(0);
      }
      // A foot has the same parent as its leg.
      for (const leg of LEG_SLOTS) expect(child.selection[leg] === 'giraffe').toBe(child.selection[footOf(leg)] === 'giraffe');
      expect(child.selection.tongue === 'giraffe').toBe(child.selection.mouth === 'giraffe');
    }
  });

  test('no place is forgotten: each one comes from the second parent now and then', () => {
    const next = dice();
    const second = new Set(Array.from({ length: 200 }, () => breed(pure('lion'), pure('frog'), 0.5, next)).flatMap(({ selection }) => SLOT_IDS.filter((slot) => selection[slot] === 'frog')));
    expect(SLOT_IDS.filter((slot) => !second.has(slot))).toEqual([]);
  });

  test('the slider decides how many parts come from whom', () => {
    const next = dice();
    const [lion, frog] = [pure('lion'), pure('frog')];
    const average = [0.05, 0.25, 0.5, 0.75, 0.95].map((share) => {
      const counts = Array.from({ length: 60 }, () => difference(breed(lion, frog, share, next), lion));
      // Both parents are always to be seen.
      expect(Math.min(...counts)).toBeGreaterThan(0);
      expect(Math.max(...counts)).toBeLessThan(SLOT_IDS.length);
      return counts.reduce((sum, count) => sum + count, 0) / counts.length / SLOT_IDS.length;
    });
    [0.05, 0.25, 0.5, 0.75, 0.95].forEach((share, i) => expect(Math.abs(average[i] - share), String(average)).toBeLessThan(0.1));
  });

  test('every time another child', () => {
    const next = dice();
    const seen = new Set<string>();
    let last: Animal | null = null;
    for (let i = 0; i < 40; i++) {
      const child = breedAnother(pure('lion'), pure('frog'), 0.5, last, next);
      if (last) expect(isSameAnimal(child, last)).toBe(false);
      seen.add(JSON.stringify(child));
      last = child;
    }
    expect(seen.size).toBeGreaterThan(35);
    // Two of the same kind cannot have anything else.
    expect(breedAnother(pure('dog'), pure('dog'), 0.5, pure('dog'), next)).toEqual(pure('dog'));
  });

  test('sizes, pose and weights lie in between', () => {
    const next = dice();
    for (let i = 0; i < 50; i++) {
      const { sizes, pose, weights } = breed(shaped, giraffe, 0.5, next).shaping;
      expect(sizes.legFrontLeft!.length).toBeGreaterThan(1);
      expect(sizes.legFrontLeft!.length).toBeLessThan(1.6);
      expect(sizes.legFrontRight).toEqual(sizes.legFrontLeft);
      expect(sizes.tail).toBeUndefined();
      expect(pose!.head).toEqual([10, 0, 5]);
      expect(weights!.tail).toBe(2);
    }
  });

  test('both of a pair mostly look alike', () => {
    const next = dice();
    const odd = Array.from({ length: 400 }, () => breed(pure('lion'), pure('elephant'), 0.5, next)).filter(({ selection }) => selection.earLeft !== selection.earRight).length;
    expect(odd).toBeGreaterThan(5);
    expect(odd).toBeLessThan(60);
  });

  test('children of the strangest couples keep their legs together, stand on the ground and can hold their pose', () => {
    const next = dice(3);
    const strange: SpeciesId[] = ['snake', 'giraffe', 'octopus', 'peacock', 'goldfish', 'human', 'lobster', 'mammoth', 'butterfly', 'shark', 'frog', 'kangaroo'];
    for (const a of strange) for (const b of strange) {
      const child = breed(pure(a), pure(b), 0.2 + 0.6 * next(), next);
      const legs = LEG_SLOTS.filter((leg) => carries(child, leg)).length;
      // Two are those of a bird.
      expect([0, 2, 4], `${a} ${b}`).toContain(legs);
      const skeleton = buildSkeleton(child.selection, child.shaping);
      expect(skeleton.legSlots.length, `${a} ${b}`).toBe(legs === 0 ? 0 : skeleton.stance);
      if (legs === 2) expect(skeleton.stance).toBe(2);
      expect(skeleton.bones.every(({ rest }) => rest.every(Number.isFinite))).toBe(true);
      expect(new PoseCheck(skeleton).fits({}), `${a} ${b}`).toBeDefined();
      expect(FOOT_SLOTS.every((foot) => child.selection[foot])).toBe(true);
    }
  });
});

describe('names of children', () => {
  test('begin like one parent and end like the other', () => {
    const next = dice();
    for (let i = 0; i < 20; i++) expect(blendNames('Elefant', 'Giraffe', next)).toMatch(/^E.*(affe|ffe)$/);
    expect(blendNames('Fips 2', 'Meine tolle Kuh', next)).toMatch(/^F/);
  });

  test('every couple gets a name that can be spoken', () => {
    const next = dice();
    for (const a of SPECIES_IDS) for (const b of SPECIES_IDS) {
      const name = blendNames(catalog[a].label, catalog[b].label, next);
      expect(name, name).toMatch(/^\p{Lu}[\p{L}-]{2,22}$/u);
      expect(name).not.toMatch(/(.)\1\1/i);
    }
  });

  test('strange names do no harm', () => {
    for (const [a, b] of [['', ''], ['123', '<b>'], ['🐘', '🐘'], ['X', 'Y'], ['Brrr', 'Pst']]) expect(blendNames(a, b).length).toBeGreaterThan(0);
    expect(blendNames('A'.repeat(40), 'Be'.repeat(20)).length).toBeLessThanOrEqual(40);
  });
});
