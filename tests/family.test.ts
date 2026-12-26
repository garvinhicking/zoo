import { describe, expect, test } from 'vitest';
import { breed } from '../src/breeding/mix';
import { NATURAL, SPECIES_IDS, uniformSelection, type SpeciesId } from '../src/catalog';
import type { Animal } from '../src/save/animal';
import { Ancestry, MAX_RELATIVES, relativesOf, type Family, type Relative } from '../src/save/ancestry';
import { MAX_TEXT, readText, writeText } from '../src/save/animalText';
import { AnimalLibrary, loadCurrent, saveCurrent } from '../src/save/library';
import { Stash } from '../src/save/stash';
import { animalUrl, encodeAnimal, readLink } from '../src/share/animalLink';
import { decodeFamily, encodeFamily, familyUrl } from '../src/share/familyCode';
import { EASY_VERSION, isEasyToScan, qrPath } from '../src/share/qr';

const PAGE = 'https://garvinhicking.github.io/zoo/';
const pure = (species: SpeciesId): Animal => ({ selection: uniformSelection(species), shaping: NATURAL });
const dice = (state = 7) => () => (state = (state * 48271) % 2147483647) / 2147483647;
const founder = (species: SpeciesId, name: string): Relative => ({ name, animal: pure(species), parents: null });
const child = (name: string, a: Relative, b: Relative, random = dice(name.length)): Relative => ({ name, animal: breed(a.animal!, b.animal!, 0.5, random), parents: [a, b] });

/** Someone whose ancestors are all different, over the given number of generations. */
function pedigree(generations: number, make: (i: number) => Relative = (i) => founder(SPECIES_IDS[i % SPECIES_IDS.length], `Ahn ${i}`)): Relative {
  let row = Array.from({ length: 2 ** generations }, (_, i) => make(i));
  for (let g = 0; row.length > 1; g++) row = Array.from({ length: row.length / 2 }, (_, i) => child(`Tier ${g}.${i}`, row[i * 2], row[i * 2 + 1], dice(g * 100 + i + 1)));
  return row[0];
}
const fips = child('Fips', founder('elephant', 'Elefant'), founder('dog', 'Bello'));
const mia = child('Mia', founder('peacock', 'Pfau'), founder('octopus', 'Krake'));
const kira = child('Kira', fips, mia);

class Memory {
  readonly data = new Map<string, string>();
  room = Infinity;
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => {
    const others = [...this.data].reduce((sum, [k, v]) => sum + (k === key ? 0 : v.length), 0);
    if (others + value.length > this.room) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
    this.data.set(key, value);
  };
}

describe('ancestors in the storage', () => {
  test('a tree comes back after a reload, each animal is kept once', () => {
    const storage = new Memory();
    const ancestry = new Ancestry(storage);
    const parents = ancestry.add(kira.parents!);
    expect(ancestry.keep(parents)).toBeNull();
    expect(new AnimalLibrary(storage).save('Kira', kira.animal!, new Date(), parents).ok).toBe(true);
    const [saved] = new AnimalLibrary(storage).list().animals;
    expect(new Ancestry(storage).family(saved.parents)).toEqual(kira.parents);
    // A sister adds nothing at all.
    const before = storage.getItem('zoo.ancestors');
    const again = new Ancestry(storage);
    expect(again.keep(again.add(kira.parents!))).toBeNull();
    expect(storage.getItem('zoo.ancestors')).toBe(before);
  });

  test('somebody who is an ancestor on both sides is one and the same', () => {
    const bello = founder('dog', 'Bello');
    const [a, b] = [child('A', bello, founder('cat', 'Mimi')), child('B', bello, founder('cow', 'Emma'))];
    const ancestry = new Ancestry(new Memory());
    const family = ancestry.family(ancestry.add([a, b]))!;
    expect(relativesOf(family)).toHaveLength(5);
    expect(family[0]!.parents![0]).toBe(family[1]!.parents![0]);
    // Even a child with its own parent.
    const [own] = [child('C', a, bello)];
    expect(relativesOf(ancestry.family(ancestry.add(own.parents!)))).toHaveLength(3);
  });

  test('what nobody needs any more is cleared away, everything else stays', () => {
    const storage = new Memory();
    const ancestry = new Ancestry(storage);
    const library = new AnimalLibrary(storage);
    const stored = () => Object.keys(JSON.parse(storage.getItem('zoo.ancestors')!).animals).length;
    const keep = (relative: Relative, put: (parents: ReturnType<Ancestry['add']>) => void) => {
      const parents = ancestry.add(relative.parents!);
      expect(ancestry.keep(parents)).toBeNull();
      put(parents);
    };
    keep(fips, (parents) => library.save('Fips', fips.animal!, new Date(), parents));
    keep(mia, (parents) => saveCurrent(storage, { animal: mia.animal!, name: 'Mia', parents }));
    expect(stored()).toBe(4);
    const other = child('Otto', founder('cow', 'Emma'), founder('pig', 'Rosa'));
    keep(other, (parents) => new Stash(storage).keep({ animal: other.animal!, name: 'Otto', parents }));
    expect(stored()).toBe(6);
    library.remove('Fips');
    keep(child('Neu', founder('fox', 'Fuchs'), founder('owl', 'Eule')), (parents) => library.save('Neu', pure('fox'), new Date(), parents));
    expect(stored()).toBe(6);
    expect(new Ancestry(storage).family(loadCurrent(storage)!.parents)).toEqual(mia.parents);
    expect(new Ancestry(storage).family(new Stash(storage).list()[0].parents)).toEqual(other.parents);
    // An unreadable list could need any of them.
    storage.setItem('zoo.animals', '{"broken');
    keep(child('Noch', founder('cat', 'Mimi'), founder('owl', 'Eule')), () => {});
    expect(stored()).toBe(7);
  });

  test('a full or blocked storage is reported and spoils nothing', () => {
    const storage = new Memory();
    const ancestry = new Ancestry(storage);
    const first = ancestry.add(fips.parents!);
    expect(ancestry.keep(first)).toBeNull();
    const before = storage.getItem('zoo.ancestors');
    storage.room = before!.length + 10;
    const parents = ancestry.add(kira.parents!);
    expect(ancestry.keep(parents, first)).toBe('full');
    expect(storage.getItem('zoo.ancestors')).toBe(before);
    // Until the page is left, the tree is there all the same.
    expect(ancestry.family(parents)).toEqual(kira.parents);
    const refuse = () => { throw new Error('blocked'); };
    const blocked = new Ancestry({ getItem: refuse, setItem: refuse });
    const lineage = blocked.add(kira.parents!);
    expect(blocked.keep(lineage)).toBe('blocked');
    expect(blocked.family(lineage)).toEqual(kira.parents);
  });

  test('broken and newer data', () => {
    for (const text of ['', '[]', '{"animals":7}', '{"animals":{"abcdefgh":3}}', '{"animals":{"abcdefgh":{"parents":["abcdefgh","abcdefgh"]}}}']) {
      const storage = new Memory();
      storage.setItem('zoo.ancestors', text);
      const ancestry = new Ancestry(storage);
      expect(() => ancestry.family(['abcdefgh', null])).not.toThrow();
      const parents = ancestry.add(fips.parents!);
      expect(ancestry.keep(parents)).toBeNull();
      expect(new Ancestry(storage).family(parents)).toEqual(fips.parents);
    }
    const storage = new Memory();
    storage.setItem('zoo.ancestors', '{"version":2,"animals":{}}');
    const ancestry = new Ancestry(storage);
    expect(ancestry.keep(ancestry.add(fips.parents!))).toBe('newer');
    expect(storage.getItem('zoo.ancestors')).toBe('{"version":2,"animals":{}}');
  });

  test('animals without parents and from older versions stay as they are', () => {
    const storage = new Memory();
    saveCurrent(storage, { animal: pure('dog'), name: 'Bello' });
    expect(storage.getItem('zoo.current')).not.toContain('parents');
    expect(loadCurrent(storage)).toEqual({ animal: pure('dog'), name: 'Bello' });
    for (const parents of ['x', [1, 2], ['<b>', null], ['a', 'b', 'c'], [null, null]]) {
      storage.setItem('zoo.current', JSON.stringify({ ...JSON.parse(storage.getItem('zoo.current')!), parents }));
      expect(loadCurrent(storage)).toEqual({ animal: pure('dog'), name: 'Bello' });
    }
  });

  test('a very old family keeps its nearest ancestors', () => {
    let line = fips;
    for (let i = 0; i < 400; i++) line = child(`Nr. ${i}`, line, founder(SPECIES_IDS[i % 50], `Partner ${i}`), dice(i + 1));
    const ancestry = new Ancestry(new Memory());
    const parents = ancestry.add(line.parents!);
    expect(ancestry.keep(parents)).toBeNull();
    const family = ancestry.family(parents)!;
    expect(relativesOf(family)).toHaveLength(MAX_RELATIVES);
    expect(family[0]!.name).toBe('Nr. 398');
    const text = writeText(line.animal!, 'Alt', family);
    expect(text.length).toBeLessThan(MAX_TEXT / 2);
    expect(readText(text)).toMatchObject({ ok: true, family });
  });
});

describe('family in a link', () => {
  test('there and back', () => {
    const shaped = { ...founder('human', '🐘 <b>'), animal: { selection: uniformSelection('human'), shaping: { removed: ['tail'], sizes: { head: { length: 1.2, width: 0.8 } }, stance: 4, pose: { head: [10, 0, -5] }, weights: { tail: 3 } } } } as Relative;
    const nameless: Relative = { name: null, animal: pure('cat'), parents: null };
    const forgotten: Relative = { name: 'Uroma', animal: null, parents: null };
    const bello = founder('dog', 'Hund');
    const families: Family[] = [
      kira.parents!, [shaped, nameless], [forgotten, null], [null, bello], [bello, bello], child('C', child('A', bello, shaped), bello).parents!, pedigree(5).parents!,
      [{ name: 'Waise', animal: shaped.animal, parents: [forgotten, null] }, founder('cow', 'Hund')],
    ];
    for (const family of families) {
      const link = readLink(encodeAnimal(kira.animal!, 'Kira', encodeFamily(family)));
      if (!link?.ok) throw new Error('Not readable');
      expect(link.name).toBe('Kira');
      const read = decodeFamily(link.family)!;
      expect(read).toEqual(family);
      expect(relativesOf(read)).toHaveLength(relativesOf(family).length);
    }
  });

  test('versions without families see the same animal', () => {
    // They skip every section that they do not know, so nothing else may change.
    const plain = readLink(encodeAnimal(kira.animal!, 'Kira'));
    const { family, ...rest } = readLink(encodeAnimal(kira.animal!, 'Kira', encodeFamily(kira.parents))) as { family: Uint8Array };
    expect(family.length).toBeGreaterThan(0);
    expect(rest).toEqual(plain);
    // The longest text that they accept.
    expect(encodeAnimal(kira.animal!, 'Kira', encodeFamily(kira.parents)).length).toBeLessThan(4096);
  });

  test('a link that people have already sent', () => {
    const link = readLink(FIXTURE);
    if (!link?.ok) throw new Error('Not readable');
    expect(link).toMatchObject({ name: 'Kira', animal: { ...kira.animal, replaced: [] } });
    expect(decodeFamily(link.family)).toEqual(kira.parents);
  });

  test('nonsense gives no family and never an error', () => {
    const good = encodeFamily(kira.parents);
    const next = dice(5);
    for (let i = 0; i < 6000; i++) {
      const bytes = i % 2 ? good.map((byte) => (next() < 0.05 ? Math.floor(next() * 256) : byte)) : Array.from({ length: Math.floor(next() * 40) }, () => Math.floor(next() * (i % 4 ? 8 : 256)));
      const family = decodeFamily(Uint8Array.from(bytes));
      for (const { animal } of relativesOf(family)) if (animal) expect(Object.values(animal.selection).every((id) => SPECIES_IDS.includes(id))).toBe(true);
    }
    for (let length = 0; length < good.length; length++) expect(decodeFamily(Uint8Array.from(good.slice(0, length)))).toBeNull();
    // Someone who is his own father.
    expect(decodeFamily(Uint8Array.from([29, 1, 1, 0, 32, 1, 0]))).toBeNull();
    expect(decodeFamily(Uint8Array.from([29, 2, 1, 0, 32 + 12, 2, 2, 0, 0, 0, 0, 0, 32 + 12, 1, 1, 0, 0, 0, 0, 0]))).toBeNull();
  });
});

describe('codes that a phone can read', () => {
  const shown = (relative: Relative) => {
    const [base, data] = familyUrl(PAGE, relative.animal!, relative.name, relative.parents);
    const link = readLink(`tier1-${data}`);
    if (!link?.ok) throw new Error('Not readable');
    return { modules: qrPath(data, base).size - 8, family: decodeFamily(link.family) };
  };

  test('the quick answer agrees with the drawn code', () => {
    for (const prefix of [PAGE, `${PAGE}index.html?a=1&b=%20#tier1-`]) {
      let length = 1;
      while (isEasyToScan(prefix, 'A'.repeat(length + 1))) length++;
      expect(qrPath('A'.repeat(length), prefix).size - 8).toBe(17 + 4 * EASY_VERSION);
      expect(qrPath('A'.repeat(length + 1), prefix).size - 8).toBeGreaterThan(17 + 4 * EASY_VERSION);
    }
  });

  test('parents and grandparents are complete, older ones at least named as far as there is room', () => {
    expect(shown(kira)).toMatchObject({ family: kira.parents });
    for (const generations of [3, 4, 5, 7]) {
      const old = pedigree(generations);
      const { modules, family } = shown(old);
      expect(modules).toBeLessThanOrEqual(17 + 4 * EASY_VERSION);
      const [told, all] = [relativesOf(family), relativesOf(old.parents)];
      expect(told.slice(0, 6).map(({ animal }) => animal)).toEqual(all.slice(0, 6).map(({ animal }) => animal));
      expect(told.map(({ name }) => name)).toEqual(all.slice(0, told.length).map(({ name }) => name));
      if (generations === 3) expect(told).toHaveLength(14);
    }
  });

  test('if even the grandparents are too much, they are shortened before the parents', () => {
    const wild = (i: number): Relative => {
      const next = dice(i + 90);
      const selection = Object.fromEntries(Object.keys(uniformSelection('dog')).map((slot) => [slot, SPECIES_IDS[Math.floor(next() * SPECIES_IDS.length)]])) as Animal['selection'];
      const sizes = Object.fromEntries(Object.keys(selection).map((slot) => [slot, { length: 0.5 + Math.floor(next() * 100) / 100, width: 1.2 }]));
      return { name: `Ein sehr langer Name für Großeltern ${i}`, animal: { selection, shaping: { removed: [], sizes } }, parents: null };
    };
    const old = child('Kind', child('Mama', wild(1), wild(2)), child('Papa', wild(3), wild(4)));
    const { modules, family } = shown(old);
    expect(modules).toBeLessThanOrEqual(17 + 4 * EASY_VERSION);
    expect(family!.map((parent) => parent?.name)).toEqual(['Mama', 'Papa']);
    // Nobody without a family gets a longer link than before.
    expect(familyUrl(PAGE, old.animal!, 'Kind', null)).toEqual(animalUrl(PAGE, old.animal!, 'Kind'));
  });
});

describe('animals as text', () => {
  test('there and back with the whole tree', () => {
    for (const relative of [kira, pedigree(5), founder('dog', 'Bello'), child('Inzucht', kira, fips)]) {
      expect(readText(writeText(relative.animal!, relative.name, relative.parents))).toEqual({ ok: true, animal: relative.animal, name: relative.name, family: relative.parents, replaced: false });
    }
    // Typed by hand, in any layout.
    expect(readText(JSON.stringify(JSON.parse(writeText(kira.animal!, 'Kira', kira.parents)), null, 4))).toMatchObject({ ok: true, name: 'Kira' });
  });

  test('foreign text is refused with a reason', () => {
    const good = JSON.parse(writeText(kira.animal!, 'Kira', kira.parents));
    const because = (text: string) => {
      const read = readText(text);
      return read.ok ? 'ok' : read.problem;
    };
    expect(because(' \n')).toBe('empty');
    expect(because('x'.repeat(MAX_TEXT + 1))).toBe('long');
    for (const text of ['Hallo', '{', '<script>alert(1)</script>', '['.repeat(500_000), JSON.stringify(good).slice(0, -5)]) expect(because(text)).toBe('json');
    for (const text of ['null', '3', '[]', '{}', '"tier"', '{"zoo":"other"}', '{"name":"x","version":3}']) expect(because(text)).toBe('other');
    expect(because(JSON.stringify({ ...good, version: 2 }))).toBe('newer');
    expect(because(JSON.stringify({ ...good, animal: { ...good.animal, version: 9 } }))).toBe('newer');
    for (const animal of [null, 3, [], {}, { parts: [] }]) expect(because(JSON.stringify({ ...good, animal }))).toBe('animal');
    const everyone = Array.from({ length: MAX_RELATIVES + 1 }, () => ({ name: 'x' }));
    for (const change of [{ ancestors: 3 }, { ancestors: undefined }, { ancestors: everyone }, { parents: 7 }, { parents: [0] }, { parents: [0, 99] }, { parents: [0, -1] }, { parents: [0.5, 1] }, { parents: ['0', 1] }, { ancestors: [{ parents: [1, null] }, { parents: [0, null] }] }]) {
      expect(because(JSON.stringify({ ...good, ...change })), JSON.stringify(change).slice(0, 60)).toBe('family');
    }
  });

  test('nothing but known fields gets in', () => {
    const good = JSON.parse(writeText(kira.animal!, 'Kira', kira.parents));
    const evil = JSON.stringify({
      ...good, name: '<img src=x onerror=alert(1)>\u202e\u0000', onload: 'alert(1)',
      animal: { ...good.animal, parts: { ...good.animal.parts, tail: 'constructor', extra: '<b>' }, sizes: { head: { length: 1e9, width: 'x' }, extra: 1 }, pose: { head: [1e99, null, 'x'], constructor: [1, 2, 3] }, weights: { tail: 1e9 } },
    }).replace('"animal":{', '"animal":{"__proto__":{"polluted":1},');
    const read = readText(evil);
    if (!read.ok) throw new Error(read.problem);
    expect(read.name).toBe('<img src=x onerror=alert(1)>');
    expect(read.replaced).toBe(true);
    expect(Object.keys(read)).toEqual(['ok', 'animal', 'name', 'family', 'replaced']);
    expect(read.animal.shaping.sizes).toEqual({ head: { length: 1.7, width: 1 } });
    expect(read.animal.shaping.weights).toEqual({ tail: 4 });
    expect(Object.keys(read.animal.shaping.pose!)).toEqual(['head']);
    expect(({} as { polluted?: number }).polluted).toBeUndefined();
    expect(Object.keys(read.animal.selection)).toHaveLength(29);
  });
});

// Never change this text: somebody may have sent it already.
const FIXTURE = 'tier1-AEKR2AE62QHA2NZXG43S4LROFY3TONZXG43TOBIEJNUXEYIJFMOQMAICFUBQJHWUBYGQABCGNFYHGLIFAYP2HHYNAABU22LBAYAAKAIFIJSWY3DPAYXAMN77R4';
