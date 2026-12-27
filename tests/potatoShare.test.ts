import { describe, expect, it } from 'vitest';
import { SPECIES_IDS, type Vec3 } from '../src/catalog';
import { compactPlan, fromPlane, fromSquare, isSamePlan, toPlane, toSquare } from '../src/potato/compact';
import { CREATURES, Sketch, randomPlan } from '../src/potato/creatures';
import { MAX_DEPTH, MAX_PIECES, readPlan } from '../src/potato/foreign';
import { addHole, checkPlan, countPieces, repairPlan, startPlan, type PotatoPlan } from '../src/potato/plan';
import { MAX_SHELVED, PotatoShelf, SHELF_KEY, describePotato, readOwnPotato, suggestPotatoName } from '../src/potato/shelf';
import { buildPotatoSkeleton, toWorld } from '../src/potato/skeleton';
import { workshopFromJson, workshopToJson } from '../src/potato/store';
import { Workshop } from '../src/potato/workshop';
import { AnimalLibrary, LIBRARY_KEY } from '../src/save/library';
import { readText } from '../src/save/animalText';
import { readPotatoText, writePotatoText } from '../src/save/potatoText';
import { SECTION, SPECIES_CODES, animalUrl, readLink, sealLink, unsealLink } from '../src/share/animalLink';
import { BLOCK, NO_SPECIES, encodePotato, potatoUrl, readPotatoLink } from '../src/share/potatoLink';
import { isEasyToScan, qrPath } from '../src/share/qr';
import { uniformSelection } from '../src/catalog';

const ADDRESS = 'https://garvinhicking.github.io/zoo/';
const plans = (): [string, PotatoPlan][] => [
  ...Object.entries(CREATURES).map(([name, make]): [string, PotatoPlan] => [name, make()]),
  ...[3, 8, 15, 30, 60].flatMap((count) => [1, 2, 3, 4].map((seed): [string, PotatoPlan] => [`random ${count}/${seed}`, randomPlan(seed * 31 + count, count)])),
];
/** The same dice every time. */
const dice = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

function storage(full = false) {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (full) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      values.set(key, value);
    },
  };
}

describe('rounding of creatures', () => {
  it('keeps every direction within half a degree and never rounds twice', () => {
    const roll = dice(7);
    const some: Vec3[] = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
    for (let i = 0; i < 4000; i++) {
      const [x, y, z] = [roll() * 2 - 1, roll() * 2 - 1, i % 5 === 0 ? 0 : roll() * 2 - 1];
      const length = Math.hypot(x, y, z);
      if (length > 0.1) some.push([x / length, y / length, z / length]);
    }
    for (const dir of some) {
      const code = toSquare(dir);
      const back = fromSquare(...code);
      expect(Math.hypot(...back.map((value, a) => value - dir[a])), `${dir}`).toBeLessThan(0.009);
      expect(toSquare(back), `${dir}`).toEqual(code);
    }
    for (let step = 0; step < 1024; step++) expect(toPlane(fromPlane(step))).toBe(step);
  });

  it('cannot be seen and is done once and for all', () => {
    for (const [name, plan] of plans()) {
      const once = compactPlan(plan);
      expect(checkPlan(once), name).toEqual([]);
      expect(compactPlan(once), name).toEqual(once);
      const [before, after] = [buildPotatoSkeleton(plan), buildPotatoSkeleton(once)];
      expect(after.pieces.length, name).toBe(before.pieces.length);
      before.pieces.forEach((piece, i) => {
        const other = after.pieces[i];
        // Everything a part consists of, not only its plug: a part that spins in its hole would show here.
        for (const p of [piece.def.plug, piece.def.center, add(piece.def.center, [piece.def.reach, 0, 0]), add(piece.def.center, [0, 0, piece.def.reach])]) {
          const moved = Math.hypot(...toWorld(piece, p).map((value, a) => value - toWorld(other, p)[a]));
          // Legs on legs on legs pass on what is missing.
          expect(moved, `${name} ${piece.id}`).toBeLessThan(0.05);
        }
      });
    }
  });

  it('does not let a leg spin that stands on a back', () => {
    for (const [x, z] of [[0.012, 0.002], [0.002, 0.012], [-0.01, 0.009]]) {
      const length = Math.hypot(x, 1, z);
      const dir: Vec3 = [x / length, 1 / length, z / length];
      const plan = repairPlan({ parts: [{ id: '0', kind: 'body', species: 'horse' }, { id: '1', kind: 'legFront', species: 'horse', on: '0', at: [0.1, 0.5, 0.2], dir }] });
      const [before, after] = [plan, compactPlan(plan)].map((one) => buildPotatoSkeleton(one));
      const [leg, same] = [before.pieces[1], after.pieces[1]];
      const toe = add(leg.def.center, [0, 0, 0.5]);
      expect(Math.hypot(...toWorld(leg, toe).map((value, a) => value - toWorld(same, toe)[a])), `${dir}`).toBeLessThan(0.04);
    }
  });

  it('neither swallows a mirrored copy nor makes one', () => {
    for (const x of [0.0195, 0.0201, 0.021, 0.0224, 0.0226, 0.03]) for (const lean of [0, 0.049, 0.051, 0.06]) {
      const plan = repairPlan({ parts: [{ id: '0', kind: 'body', species: 'cow' }, { id: '1', kind: 'eye', species: 'frog', on: '0', mirror: true, at: [x, 0.4, 0.3], dir: [lean, Math.sqrt(1 - lean * lean), 0] }] });
      expect(countPieces(compactPlan(plan)), `${x} ${lean}`).toBe(countPieces(plan));
    }
  });
});

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

describe('links of creatures', () => {
  it('carry every creature there and back without a change', () => {
    for (const [name, plan] of plans()) {
      const code = encodePotato(plan, `Wesen ${name}`);
      const read = readPotatoLink(`#${code}`);
      if (!read?.ok) throw new Error(`${name}: ${JSON.stringify(read)}`);
      expect(read.plan, name).toEqual(compactPlan(plan));
      expect([read.name, read.replaced], name).toEqual([`Wesen ${name}`, false]);
      // Handed on again it stays the same to the letter.
      expect(encodePotato(read.plan, read.name), name).toBe(code);
    }
  });

  it('carry free holes', () => {
    const plan = addHole(CREATURES.dog(), '1', { at: [0.1, -0.4, 0.05], dir: [1, 0, 0] }).plan;
    const read = readPotatoLink(encodePotato(plan));
    expect(read?.ok && read.plan.holes).toHaveLength(1);
    expect(read?.ok && isSamePlan(read.plan, compactPlan(plan))).toBe(true);
  });

  it('stay readable for ever', () => {
    // Never change this text: it stands for all links that are out in the world.
    const read = readPotatoLink(OLD_LINK);
    if (!read?.ok) throw new Error(`unreadable, now ${encodePotato(CREATURES.headOnTail(), 'Kati')}`);
    expect(read.name).toBe('Kati');
    expect(read.plan.parts.map(({ kind, species, mirror, scale }) => [kind, species, mirror ?? false, scale ?? 1])).toEqual([
      ['body', 'crocodile', false, 1], ['legFront', 'crocodile', true, 1], ['legHind', 'crocodile', true, 1], ['head', 'crocodile', false, 1], ['tail', 'crocodile', false, 1], ['head', 'dog', false, 0.8],
    ]);
    expect(read.plan.parts[5].on).toBe('4');
    expect(encodePotato(CREATURES.headOnTail(), 'Kati')).toBe(OLD_LINK);
  });

  it('ask older versions of the game to renew themselves', () => {
    // What a version reads that knows nothing of section 12.
    expect(readLink(encodePotato(CREATURES.dog(), 'Bello'))).toEqual({ ok: false, problem: 'newer' });
    expect(Object.values(SPECIES_CODES)).not.toContain(NO_SPECIES);
    // And the other way round: an animal is no creature.
    expect(readPotatoLink(animalUrl(ADDRESS, { selection: uniformSelection('dog'), shaping: { removed: [], sizes: {} } }, 'Bello').join(''))).toBeNull();
    expect(readPotatoLink('#modelle')).toBeNull();
  });

  it('may know more about a creature than this version', () => {
    const code = encodePotato(CREATURES.dog(), 'Bello');
    const sections = unsealLink(code, 9999) as Map<number, Uint8Array>;
    // A pose and something of which nobody has heard yet.
    const more = sealLink([...sections].map(([number, content]) => [number, number === SECTION.potato ? [...content, BLOCK.pose, 3, 1, 2, 3, 77, 1, 9] : [...content]]));
    expect(more).not.toBe(code);
    expect(readPotatoLink(more)).toEqual(readPotatoLink(code));
    const plan = CREATURES.dog();
    // Since the change `kartoffel-uebernehmen` pose and weights are known; whatever else comes is still dropped.
    expect(readPlan({ ...plan, pose: { '1~1': { upper: [5, 0, 0] } }, mood: { 1: 2 } })).toEqual({ ok: true, plan, replaced: false });
  });

  it('are recognised as the creature from which they were made', () => {
    const all = plans();
    for (const [i, [name, plan]] of all.entries()) {
      expect(isSamePlan(plan, compactPlan(plan)), name).toBe(true);
      expect(isSamePlan(plan, all[(i + 1) % all.length][1]), name).toBe(false);
      const other = repairPlan({ ...plan, parts: plan.parts.map((part, k) => (k === plan.parts.length - 1 ? { ...part, turn: (part.turn ?? 0) + 30, ...(k === 0 && { scale: 2 }) } : part)) });
      expect(isSamePlan(plan, other), name).toBe(false);
    }
  });

  it('never break the game, whatever happens to them', () => {
    const code = encodePotato(CREATURES.threeHeads(), 'Drei');
    const roll = dice(3);
    for (let i = 0; i < 300; i++) {
      const at = 6 + Math.floor(roll() * (code.length - 6));
      const broken = i % 3 === 0 ? code.slice(0, at) : code.slice(0, at) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[Math.floor(roll() * 32)] + code.slice(at + 1);
      const read = readPotatoLink(broken);
      if (read?.ok) expect(checkPlan(read.plan)).toEqual([]);
    }
    expect(readPotatoLink(`tier1-${'A'.repeat(30_000)}`)).toBeNull();
  });

  it('fit into a code that is easy to scan up to 30 parts and more', () => {
    const easy = (plan: PotatoPlan) => isEasyToScan(...potatoUrl(ADDRESS, plan, 'Mein allerliebstes Wesen'));
    for (const [name, plan] of plans()) if (plan.parts.length <= 30) expect(easy(plan), `${name} ${plan.parts.length}`).toBe(true);
    expect(easy(randomPlan(3, 120))).toBe(false);
    const [base, data] = potatoUrl(ADDRESS, CREATURES.dog(), 'Bello');
    expect(qrPath(data, base).size - 8).toBeLessThanOrEqual(53);
  });
});

const OLD_LINK = 'tier1-AEBQD7YAAUCEWYLUNEGCWAJJDAQ3AEAGACQAAFASHM426757YJAJKGRXM7674KAF53SY7NQAL43BN7RMJIJOSFMZXDYJ4';

describe('creatures from somebody else', () => {
  const part = (id: string, on: string | undefined, more: object = {}) => ({ id, kind: on === undefined ? 'body' : 'legFront', species: 'dog', ...(on === undefined ? {} : { on, at: [0.1, -0.2, 0], dir: [0, -1, 0] }), ...more });
  const problem = (data: unknown) => {
    const read = readPlan(data);
    return read.ok ? 'fine' : read.problem;
  };

  it('are refused when they do not hang together', () => {
    for (const data of [null, 7, 'x', [], {}, { parts: [] }, { parts: 'x' }, { parts: [null] }, { parts: [part('0', '1'), part('1', '0')] }, { parts: [part('0', undefined, { kind: 'head' })] }]) expect(problem(data), JSON.stringify(data)).toBe('damaged');
    // Circles, a carrier that is not there, the same id twice, ids that are no ids.
    expect(problem({ parts: [part('0', undefined), part('1', '2'), part('2', '1')] })).toBe('damaged');
    expect(problem({ parts: [part('0', undefined), part('1', '1')] })).toBe('damaged');
    expect(problem({ parts: [part('0', undefined), part('1', '9')] })).toBe('damaged');
    expect(problem({ parts: [part('0', undefined), part('0', '0')] })).toBe('damaged');
    expect(problem({ parts: [part('<b>', undefined)] })).toBe('damaged');
    expect(problem({ parts: [part('0', undefined), part('1', '0')] })).toBe('fine');
  });

  it('are refused when they are too much for a tablet', () => {
    const chain = (length: number, more: object = {}) => ({ parts: Array.from({ length }, (_, i) => part(i.toString(36), i === 0 ? undefined : (i - 1).toString(36), more)) });
    expect(problem(chain(MAX_DEPTH))).toBe('fine');
    expect(problem(chain(MAX_DEPTH + 5))).toBe('large');
    expect(problem({ parts: Array.from({ length: MAX_PIECES + 1 }, (_, i) => part(i.toString(36), i === 0 ? undefined : '0')) })).toBe('large');
    // Few parts whose copies double with every step.
    expect(problem(chain(30, { mirror: true, at: [0.3, -0.2, 0] }))).toBe('large');
    expect(problem({ version: 99, parts: [part('0', undefined)] })).toBe('newer');
  });

  it('lose what is unknown and get numbers within limits', () => {
    const read = readPlan({
      version: 1, onload: 'alert(1)', parts: [
        part('0', undefined, { species: 'yeti', scale: 1e9, title: '<img onerror=alert(1)>' }), part('1', '0', { at: [1e9, Number.NaN, -400], dir: [0, 0, 0], scale: -4, turn: 1e7 }),
        part('2', '0', { kind: 'wing', species: 'phoenix' }), part('3', '0', { kind: 'rocket' }), part('4', '3'), part('5', '0', { species: 'snake' }),
      ],
    });
    if (!read.ok) throw new Error(read.problem);
    expect(read.replaced).toBe(true);
    expect(read.plan.parts.map(({ id, species }) => [id, species])).toEqual([['0', 'dog'], ['1', 'dog'], ['2', 'eagle'], ['5', 'dog']]);
    expect(checkPlan(read.plan)).toEqual([]);
    expect(Math.hypot(...read.plan.parts[1].at!)).toBeLessThan(4);
    expect(JSON.stringify(read.plan)).not.toMatch(/alert|onload|title/);
    expect(problem({ parts: [part('0', undefined, { species: 'yeti' })] })).toBe('newer');
    // What was built here is left as it is.
    for (const [name, plan] of plans()) expect(readPlan(JSON.parse(JSON.stringify(plan))), name).toEqual({ ok: true, plan, replaced: false });
  });

  it('come as text as well, exactly as they were', () => {
    for (const plan of [CREATURES.nineLegs(), CREATURES.parts25()]) expect(readPotatoText(writePotatoText(plan, 'Neunbein'))).toEqual({ ok: true, plan, name: 'Neunbein', replaced: false });
    const text = writePotatoText(CREATURES.dog(), '<b>Bello</b>\u202e');
    expect(readPotatoText(text)).toMatchObject({ ok: true, name: '<b>Bello</b>' });
    // An older game says that the text is newer than itself; everything else is not for this reader.
    expect(readText(text)).toEqual({ ok: false, problem: 'newer' });
    for (const other of ['', '{', '[]', '{"zoo":"tier","version":1,"animal":{}}', '{"zoo":"haus","potato":{}}']) expect(readPotatoText(other), other).toBeNull();
    expect(readPotatoText('{"zoo":"tier","version":3,"potato":{}}')).toEqual({ ok: false, problem: 'newer' });
    expect(readPotatoText('{"zoo":"tier","version":2,"potato":{"parts":7}}')).toEqual({ ok: false, problem: 'damaged' });
  });
});

describe('creatures in the list of own animals', () => {
  const animal = { selection: uniformSelection('dog'), shaping: { removed: [], sizes: {} } };
  const now = new Date('2026-12-26T22:00:00Z');

  it('stand beside animals under one set of names', () => {
    const store = storage();
    const library = new AnimalLibrary(store);
    const plan = CREATURES.threeHeads();
    expect(library.save('Bello', animal, now)).toEqual({ ok: true });
    expect(library.savePotato('Drei', plan, now)).toEqual({ ok: true });
    expect(library.list().animals.map(({ name, animal: own, potato }) => [name, own !== null, potato !== undefined])).toEqual([['Drei', false, true], ['Bello', true, false]]);
    expect(library.list().animals[0].potato).toEqual(plan);
    expect(library.rename('Drei', 'bello')).toEqual({ ok: false, problem: 'taken' });
    expect(library.rename('Drei', 'Trio')).toEqual({ ok: true });
    // Overwritten and brought back, whichever of both it was.
    const over = library.savePotato('Bello', CREATURES.oneLeg(), now);
    expect(over.ok && over.undo).toBeTruthy();
    if (over.ok) library.restore(over.undo!);
    expect(library.list().animals.map(({ name, animal: own }) => [name, own !== null])).toEqual([['Trio', false], ['Bello', true]]);
    const gone = library.remove('Trio');
    expect(gone.ok && readOwnPotato(gone.undo!.entry)).toEqual({ name: 'Trio', plan });
  });

  it('leave what cannot be read where it is', () => {
    const store = storage();
    store.values.set(LIBRARY_KEY, JSON.stringify({ version: 1, animals: [{ name: 'Neu', potato: { version: 9, parts: [] } }, { name: 'Leer', potato: { parts: [] } }, { name: 'Alt', potato: { parts: [{ kind: 'body', species: 'cow' }] } }] }));
    const library = new AnimalLibrary(store);
    expect(library.list().animals.map(({ potato }) => potato?.parts.length)).toEqual([undefined, undefined, 1]);
    library.remove('Alt');
    expect(store.values.get(LIBRARY_KEY)).toContain('"version":9');
    expect(new AnimalLibrary(storage(true)).savePotato('X', startPlan('cow'), now)).toEqual({ ok: false, problem: 'full' });
  });

  it('are kept when something else takes their place', () => {
    const store = storage();
    const shelf = new PotatoShelf(store);
    shelf.keep({ plan: startPlan('cow'), name: null });
    shelf.keep({ plan: CREATURES.dog(), name: 'Bello' });
    // The same creature moves to the front instead of standing there twice, however its parts are called.
    shelf.keep({ plan: compactPlan(startPlan('cow')), name: 'Kuh' });
    expect(new PotatoShelf(store).list().map(({ name }) => name)).toEqual(['Kuh', 'Bello']);
    shelf.drop(startPlan('cow'));
    expect(shelf.list().map(({ name }) => name)).toEqual(['Bello']);
    shelf.keep({ plan: repairPlan(null), name: 'nichts' });
    for (const species of SPECIES_IDS.slice(0, 12)) shelf.keep({ plan: startPlan(species), name: species });
    expect(shelf.list()).toHaveLength(MAX_SHELVED);
    for (const rubbish of ['', '{', '7', '[null, 3, {"potato":7}]']) {
      store.values.set(SHELF_KEY, rubbish);
      expect(shelf.list()).toEqual([]);
    }
    const locked = new PotatoShelf(storage(true));
    locked.keep({ plan: startPlan('cow'), name: 'Kuh' });
    expect(locked.list()).toHaveLength(1);
  });

  it('keep their names through changes, steps back and a reload', () => {
    const ws = new Workshop();
    ws.add('body', 'cow');
    expect(ws.name).toBeNull();
    ws.name = 'Kuh';
    ws.add('head', 'lion');
    expect(ws.name).toBe('Kuh');
    ws.load(CREATURES.threeHeads(), 'Drei');
    expect([ws.name, ws.plan.parts.length]).toEqual(['Drei', 7]);
    // A preview, such as a part in a hand, still belongs to it.
    ws.lift('1');
    expect(ws.name).toBe('Drei');
    ws.cancel();
    ws.undo();
    expect([ws.name, ws.plan.parts.length]).toEqual(['Kuh', 2]);
    ws.redo();
    const again = new Workshop(workshopFromJson(workshopToJson(ws.memory)));
    expect(again.name).toBe('Drei');
    again.clear();
    expect(again.name).toBeNull();
    const later = new Workshop(workshopFromJson(workshopToJson(again.memory)));
    later.undo();
    expect(later.name).toBe('Drei');
    later.clear();
    later.add('body', 'pig');
    expect(later.name).toBeNull();
  });

  it('get a name and a description without typing', () => {
    const sketch = new Sketch('horse');
    sketch.add('0', 'legFront', 'horse', 'natural', { mirror: true });
    sketch.add('0', 'head', 'lion', 'natural');
    expect(suggestPotatoName(sketch.plan)).toBe('Kartoffel-Pferd');
    expect(suggestPotatoName(sketch.plan, (name) => name === 'Kartoffel-Pferd')).toBe('Kartoffel-Pferd 2');
    expect(describePotato(sketch.plan)).toBe('Kartoffel-Wesen, 4 Teile: Pferd, Löwe');
  });
});
