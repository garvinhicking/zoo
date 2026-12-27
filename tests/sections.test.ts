import { describe, expect, it } from 'vitest';
import { Places, centred, sectionAt, sectionsOf } from '../src/app/sections';
import { SPECIES_IDS, catalog } from '../src/catalog';
import { GROUPS, GROUP_FACES } from '../src/pictures/groups';

/** 112 made-up animals in eight groups of very different size, mixed as they arrive in the game. */
const CROWD = Array.from({ length: 112 }, (_, i) => ({ id: i, group: ['mammals', 'mammals', 'hoofed', 'birds', 'mammals', 'fish', 'mammals', i % 4 ? 'reptiles' : 'apes', i % 2 ? 'dinosaurs' : 'insects'][(i * 5) % 9] }));
const ORDER = ['mammals', 'hoofed', 'apes', 'birds', 'reptiles', 'fish', 'dinosaurs', 'insects'];

describe('sections of a long list', () => {
  it('hold every item once, together with its group and in the old order', () => {
    const sections = sectionsOf(CROWD, ({ group }) => group, ORDER);
    expect(sections.map(({ group }) => group)).toEqual(ORDER);
    expect(sectionsOf(CROWD.filter(({ group }) => /fish|birds/.test(group)).reverse(), ({ group }) => group, ORDER).map(({ group }) => group)).toEqual(['birds', 'fish']);
    expect(sections.flatMap(({ items }) => items).map(({ id }) => id).sort((a, b) => a - b)).toEqual(CROWD.map(({ id }) => id));
    for (const { group, items } of sections) {
      expect(items.every((item) => item.group === group)).toBe(true);
      expect(items.map(({ id }) => id)).toEqual(items.map(({ id }) => id).sort((a, b) => a - b));
    }
  });

  it('keep all places when more animals arrive', () => {
    const [before, after] = [CROWD.slice(0, 58), CROWD].map((list) => sectionsOf(list, ({ group }) => group, ORDER));
    before.forEach(({ group, items }, i) => {
      expect(after[i].group).toBe(group);
      expect(after[i].items.slice(0, items.length)).toEqual(items);
    });
  });

  it('get their turn one after the other while somebody scrolls, down to the last short one', () => {
    const size = 152;
    for (const room of [300, 700, 1000]) {
      let start = 0;
      const starts = sectionsOf(CROWD, ({ group }) => group, ORDER).map(({ items }) => { const at = start; start += items.length * size; return at; });
      const most = start - room;
      const seen: number[] = [];
      for (let at = 0; at <= most; at += 20) seen.push(sectionAt(starts, { at, room, most }));
      seen.push(sectionAt(starts, { at: most, room, most }));
      expect(seen[0]).toBe(0);
      expect(seen[seen.length - 1]).toBe(starts.length - 1);
      expect(new Set(seen).size).toBe(starts.length);
      seen.forEach((index, i) => expect(index).toBeGreaterThanOrEqual(seen[i - 1] ?? 0));
    }
    expect(sectionAt([0, 100], { at: 0, room: 500, most: 0 }), 'everything fits').toBe(0);
  });

  it('bring an entry to the middle without leaving the list', () => {
    const window = { at: 0, room: 700, most: 16000 };
    expect(centred(8000, 144, window)).toBe(8000 + 72 - 350);
    expect([centred(0, 144, window), centred(16600, 144, window)]).toEqual([0, 16000]);
  });

  it('are found again where they were left, unless something else is chosen by now', () => {
    const places = new Places();
    expect(places.get('tail', 'dog')).toBeNull();
    places.put('tail', 420, 'dog');
    places.put('ear', 7, null);
    expect([places.get('tail', 'dog'), places.get('tail', 'cat'), places.get('ear', null)]).toEqual([420, null, 7]);
  });

  it('have a face that belongs to the group', () => {
    for (const [group, species] of Object.entries(GROUP_FACES)) expect(catalog[species].group).toBe(group);
    expect(new Set(SPECIES_IDS.map((id) => catalog[id].group))).toEqual(new Set(GROUPS));
  });
  it('hold every species exactly once, the mammals in three groups', () => {
    const sections = sectionsOf(SPECIES_IDS, (id) => catalog[id].group, GROUPS);
    expect(sections.map(({ group }) => group)).toEqual(GROUPS);
    expect(sections.flatMap(({ items }) => items).sort()).toEqual([...SPECIES_IDS].sort());
    const names = Object.fromEntries(sections.map(({ group, items }) => [group, items.map((id) => catalog[id].label)]));
    expect(GROUPS.slice(0, 3)).toEqual(['Raubtiere', 'Kleine Säugetiere', 'Andere Säugetiere']);
    // The order inside a group is the one in which the species came into the game.
    expect(names.Raubtiere).toEqual(['Hund', 'Katze', 'Fuchs', 'Löwe', 'Tiger', 'Bär', 'Panda', 'Wolf', 'Eisbär', 'Gepard', 'Leopard', 'Schwarzer Panther']);
    expect(names['Kleine Säugetiere']).toEqual(['Maus', 'Hase', 'Igel', 'Erdmännchen', 'Eichhörnchen', 'Waschbär', 'Otter', 'Roter Panda', 'Meerschweinchen', 'Hamster', 'Fledermaus', 'Biber', 'Schnabeltier', 'Gürteltier', 'Stinktier']);
    expect(names['Andere Säugetiere']).toEqual(['Elefant', 'Mammut', 'Känguru', 'Wombat', 'Koala', 'Faultier', 'Ameisenbär']);
  });
});
