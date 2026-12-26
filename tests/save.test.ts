import { describe, expect, test } from 'vitest';
import { NATURAL, SLOT_IDS, uniformSelection } from '../src/catalog';
import { readAnimal, suggestName, writeAnimal, type Animal } from '../src/save/animal';
import { AnimalLibrary, cleanName, loadCurrent, saveCurrent } from '../src/save/library';

const NOW = new Date('2026-12-26T10:00:00Z');
const elephant: Animal = { selection: uniformSelection('elephant'), shaping: NATURAL };
const mixed: Animal = {
  selection: { ...uniformSelection('elephant'), head: 'giraffe', wings: 'dragon', tail: 'dragon' },
  shaping: { removed: ['nose', 'legFrontLeft'], sizes: { head: { length: 1.7, width: 0.5 } }, stance: 2 },
};

function memory(content: Record<string, string> = {}) {
  const data = new Map(Object.entries(content));
  return { data, getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value) };
}
const failing = (name: string) => () => {
  throw Object.assign(new Error('no'), { name });
};
const names = (library: AnimalLibrary) => library.list().animals.map((a) => a.name);
const viaJson = (value: unknown) => JSON.parse(JSON.stringify(value));

describe('format', () => {
  test('an animal survives being written and read', () => {
    for (const animal of [elephant, mixed]) {
      const { replaced, ...read } = readAnimal(viaJson(writeAnimal(animal)))!;
      expect({ ...read, shaping: { ...read.shaping, removed: [...read.shaping.removed].sort() } }).toEqual({ ...animal, shaping: { ...animal.shaping, removed: [...animal.shaping.removed].sort() } });
      expect(replaced).toEqual([]);
    }
  });

  test('unknown species become the most frequent known one', () => {
    const read = readAnimal({ parts: { ...uniformSelection('cat'), tail: 'unicornfish', head: 'constructor', eyes: 7 } })!;
    expect(read.selection).toEqual(uniformSelection('cat'));
    expect(read.replaced.sort()).toEqual(['eyes', 'head', 'tail']);
  });

  test('missing slots and fields are natural', () => {
    expect(readAnimal({ parts: { rump: 'horse' } })).toEqual({ selection: uniformSelection('horse'), shaping: NATURAL, replaced: [] });
  });

  test('animals from the time before feet had their own slot get those of their legs', () => {
    const { footFrontLeft, footFrontRight, footHindLeft, footHindRight, ...parts } = { ...uniformSelection('elephant'), legFrontLeft: 'dog', legHindRight: 'nobody' } as Record<string, string>;
    const read = readAnimal({ version: 1, parts, removed: [], sizes: {} })!;
    expect(read.selection).toMatchObject({ footFrontLeft: 'dog', footFrontRight: 'elephant', footHindRight: 'elephant' });
    expect(read).toMatchObject({ replaced: ['legHindRight'], shaping: NATURAL });
  });

  test('swapped forms are kept only where a species has two of them', () => {
    const selection = { ...uniformSelection('dog'), footHindLeft: 'human', footHindRight: 'human' } as const;
    const swapped = ['footHindLeft', 'footFrontLeft', 'tail', 7];
    const read = readAnimal(viaJson({ ...writeAnimal({ selection, shaping: NATURAL }), swapped }))!;
    expect(read.shaping).toEqual({ ...NATURAL, swapped: ['footHindLeft'] });
    expect(readAnimal(viaJson(writeAnimal(read)))!.shaping).toEqual(read.shaping);
    // A foreign foot gives an animal its name, a foot that belongs to its leg does not count twice.
    expect(suggestName({ selection: { ...selection, legFrontLeft: 'cat', footFrontLeft: 'cat', tail: 'fox', nose: 'fox' }, shaping: NATURAL }, () => false)).toBe('Hund-Mensch');
  });

  test('a pose and weights survive, older animals have none and nonsense is left out', () => {
    const animal: Animal = { selection: uniformSelection('dog'), shaping: { ...NATURAL, pose: { neck: [-20, 5, 0], stepHindLeft: [3.5, 0, -10] }, weights: { tail: -4, belly: 2 } } };
    const stored = viaJson(writeAnimal(animal));
    expect(readAnimal(stored)!.shaping).toEqual(animal.shaping);
    const { pose, weights, ...old } = stored;
    expect(readAnimal(old)!.shaping).toEqual(NATURAL);
    // Values that a slider or an old version may leave behind are cleaned up before they are stored.
    expect(writeAnimal({ ...animal, shaping: { ...NATURAL, pose: { head: [0.3, 0, 0] }, weights: { tail: 0 } } })).toEqual(writeAnimal({ ...animal, shaping: NATURAL }));
    const strange = readAnimal({ ...old, pose: { neck: [999, 'x', null], antenna: [1, 2, 3], head: 7, tail0: [], back: [NaN, 3] }, weights: { head: 99, tail: 'heavy', eyes: 3, wings: 0 } })!;
    expect(strange.shaping).toEqual({ ...NATURAL, pose: { neck: [45, 0, 0], back: [0, 3, 0] }, weights: { head: 4 } });
    for (const nothing of [5, [], null, 'x']) expect(readAnimal({ ...old, pose: nothing, weights: nothing })!.shaping).toEqual(NATURAL);
  });

  test('nonsense in single fields does no harm', () => {
    const read = readAnimal({
      version: 'x', parts: uniformSelection('dog'), stance: 3, environment: 'moon',
      removed: ['head', 'tail', 'tail', 'hands', null], sizes: { head: { length: 99, width: null }, tail: 5, hands: { length: 1 }, nose: { width: -1 } },
    })!;
    expect(read.shaping).toEqual({ removed: ['tail'], sizes: { head: { length: 1.7, width: 1 }, nose: { length: 1, width: 0.5 } } });
  });

  test('unreadable data is recognised', () => {
    for (const data of [null, undefined, 5, 'dog', [], {}, { parts: [] }, { parts: { head: 'nobody' } }, { ...writeAnimal(elephant), version: 2 }]) expect(readAnimal(data)).toBeNull();
  });

  test('suggested names are free and ignore removed parts', () => {
    expect(suggestName(elephant, () => false)).toBe('Elefant');
    expect(suggestName(mixed, () => false)).toBe('Elefant-Drache');
    expect(suggestName(mixed, (name) => ['Elefant-Drache', 'Elefant-Drache 2'].includes(name))).toBe('Elefant-Drache 3');
    const removed = SLOT_IDS.filter((slot) => slot === 'wings' || slot === 'tail');
    expect(suggestName({ ...mixed, shaping: { removed, sizes: {} } }, () => false)).toBe('Elefant-Giraffe');
  });

  test('names are cleaned without cutting an emoji in half', () => {
    expect(cleanName('  Rüssel \n hund ')).toBe('Rüssel hund');
    expect(cleanName('🐘'.repeat(50))).toBe('🐘'.repeat(40));
  });
});

describe('library', () => {
  test('saves, renames, deletes and restores in place', () => {
    const library = new AnimalLibrary(memory());
    for (const name of ['A', 'B', 'C']) expect(library.save(name, mixed, NOW)).toEqual({ ok: true });
    expect(names(library)).toEqual(['C', 'B', 'A']);
    expect(library.list().animals[0]).toMatchObject({ savedAt: NOW, animal: { selection: mixed.selection } });
    expect(library.rename('B', 'a')).toEqual({ ok: false, problem: 'taken' });
    expect(library.rename('nobody', 'X')).toEqual({ ok: false, problem: 'missing' });
    expect(library.rename('B', 'b')).toEqual({ ok: true });
    const removed = library.remove('b');
    expect(names(library)).toEqual(['C', 'A']);
    expect(removed.ok && removed.undo && library.restore(removed.undo)).toEqual({ ok: true });
    expect(names(library)).toEqual(['C', 'b', 'A']);
  });

  test('an overwritten animal can be brought back', () => {
    const library = new AnimalLibrary(memory());
    library.save('Tier', elephant, NOW);
    const outcome = library.save('tier', mixed, NOW);
    expect(library.list().animals.map((a) => a.animal!.selection.head)).toEqual(['giraffe']);
    if (outcome.ok) library.restore(outcome.undo!);
    expect(library.list().animals.map((a) => [a.name, a.animal!.selection.head])).toEqual([['Tier', 'elephant']]);
  });

  test('newer animals and unknown fields outlive changes', () => {
    const newer = { name: 'Neu', animal: { version: 9, parts: {} }, place: 'moon' };
    const storage = memory({ 'zoo.animals': JSON.stringify({ version: 1, animals: [newer, { name: 'Alt', animal: writeAnimal(elephant), mood: 'good' }] }) });
    const library = new AnimalLibrary(storage);
    expect(library.list().animals.map((a) => a.animal === null)).toEqual([true, false]);
    library.rename('Alt', 'Älter');
    expect(JSON.parse(storage.data.get('zoo.animals')!).animals).toEqual([newer, { name: 'Älter', animal: writeAnimal(elephant), mood: 'good' }]);
  });

  test('missing and repeated names become unique', () => {
    const library = new AnimalLibrary(memory({ 'zoo.animals': JSON.stringify({ animals: [{}, { name: 3 }, { name: 'A' }, { name: 'a', savedAt: 'never' }] }) }));
    expect(names(library)).toEqual(['Ohne Namen', 'Ohne Namen 2', 'A', 'a 2']);
  });

  test('a damaged list is backed up before it is replaced', () => {
    for (const text of ['{"animals":[', '[]', '{"animals":5}', '{"animals":[null]}']) {
      const storage = memory({ 'zoo.animals': text });
      const library = new AnimalLibrary(storage);
      expect(library.list()).toEqual({ animals: [], problem: 'damaged' });
      expect(library.save('A', elephant, NOW)).toEqual({ ok: true });
      expect(storage.data.get('zoo.animals.damaged')).toBe(text);
      expect(library.list().problem).toBeNull();
    }
  });

  test('a newer list is never overwritten', () => {
    const text = '{"version":2,"animals":{}}';
    const storage = memory({ 'zoo.animals': text });
    expect(new AnimalLibrary(storage).save('A', elephant, NOW)).toEqual({ ok: false, problem: 'newer' });
    expect(storage.data.get('zoo.animals')).toBe(text);
  });

  test('full and blocked storage are reported', () => {
    const storage = memory();
    new AnimalLibrary(storage).save('A', elephant, NOW);
    const full = new AnimalLibrary({ ...storage, setItem: failing('QuotaExceededError') });
    expect(full.save('B', elephant, NOW)).toEqual({ ok: false, problem: 'full' });
    expect(full.remove('A')).toEqual({ ok: false, problem: 'full' });
    expect(names(full)).toEqual(['A']);
    const blocked = new AnimalLibrary({ getItem: failing('SecurityError'), setItem: failing('SecurityError') });
    expect(blocked.list()).toEqual({ animals: [], problem: 'blocked' });
    expect(blocked.save('B', elephant, NOW)).toEqual({ ok: false, problem: 'blocked' });
  });
});

test('the current animal is remembered', () => {
  const storage = memory();
  expect(loadCurrent(storage)).toBeNull();
  saveCurrent(storage, { animal: elephant, name: 'Rudi' });
  expect(loadCurrent(storage)).toEqual({ animal: elephant, name: 'Rudi' });
  for (const text of ['', 'null', '{"animal":7}']) expect(loadCurrent(memory({ 'zoo.current': text }))).toBeNull();
  const blocked = { getItem: failing('SecurityError'), setItem: failing('SecurityError') };
  expect(loadCurrent(blocked)).toBeNull();
  expect(() => saveCurrent(blocked, { animal: elephant, name: null })).not.toThrow();
});
