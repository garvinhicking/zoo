import { describe, expect, test } from 'vitest';
import { FOOT_SLOTS, JOINT_IDS, NATURAL, POSE_LIMITS, SLOT_IDS, WEIGHT_SLOTS, hasTwoForms, SPECIES_IDS, isBodySlot, tidyPose, tidyWeights, uniformSelection, type Pose, type Shaping } from '../src/catalog';
import { writeAnimal, type Animal } from '../src/save/animal';
import { JOINT_CODES, SLOT_CODES, SPECIES_CODES, animalUrl, encodeAnimal, isLocalAddress, isSameAnimal, readLink } from '../src/share/animalLink';
import { fromBase32, toBase32 } from '../src/share/code';
import { qrPath } from '../src/share/qr';
import { manySelections } from './helpers';

const PAGE = 'https://garvinhicking.github.io/zoo/';
const mixed: Animal = {
  selection: { ...uniformSelection('elephant'), head: 'giraffe', wings: 'dragon', tail: 'dragon', hairHead: 'giraffe', hairBrows: 'giraffe', hairTail: 'dragon' },
  shaping: { removed: ['nose', 'legFrontLeft'], sizes: { head: { length: 1.7, width: 0.5 } }, stance: 2 },
};
const elephant: Animal = { selection: uniformSelection('elephant'), shaping: NATURAL };
/** All of these have two forms. */
const SECOND = ['human', 'monkey', 'frog', 'trex'] as const;
/** Every slot differs from the others and is changed in every way. */
const largest: Animal = {
  selection: Object.fromEntries(SLOT_IDS.map((slot, i) => [slot, FOOT_SLOTS.includes(slot as never) ? SECOND[i % 4] : SPECIES_IDS[i + 10]])) as Animal['selection'],
  shaping: { removed: SLOT_IDS.filter((slot) => !isBodySlot(slot)), sizes: Object.fromEntries(SLOT_IDS.map((slot, i) => [slot, { length: (170 - i) / 100, width: (50 + i) / 100 }])), stance: 2, swapped: FOOT_SLOTS },
};

/** Foreign feet, one of them removed, and a hand on a hind leg. */
const handHorse: Animal = {
  selection: { ...uniformSelection('horse'), footFrontLeft: 'human', footFrontRight: 'eagle', footHindLeft: 'human', footHindRight: 'frog' },
  shaping: { removed: ['footHindRight'], sizes: { footFrontLeft: { length: 1.4, width: 0.8 } }, swapped: ['footHindLeft'] },
};

/** Hair and tongue of others, some of it removed. */
const shaggyFrog: Animal = {
  selection: { ...uniformSelection('frog'), hairHead: 'lion', hairFace: 'goat', hairBelly: 'mammoth', tongue: 'dragon' },
  shaping: { removed: ['hairBrows', 'hairBelly'], sizes: { hairHead: { length: 1.4, width: 0.8 }, tongue: { length: 1.7, width: 1 } } },
};

/** Sits with a raised paw and a tail as light as a feather. */
const sittingDog: Animal = {
  selection: uniformSelection('dog'),
  shaping: { ...NATURAL, pose: { torso: [-28, 0, 0], body: [0.5, -22, 0], stepFrontLeft: [0, 34, 14], neck: [-10, 30, 0] }, weights: { tail: -4, head: 3 } },
};

/** Parts of all species that came last. */
const youngOwl: Animal = {
  selection: { ...uniformSelection('owl'), wings: 'butterfly', horns: 'butterfly', tail: 'peacock', hairTail: 'peacock', legHindLeft: 'flamingo', footHindLeft: 'flamingo', hairLegs: 'flamingo', footHindRight: 'kangaroo', eyes: 'chameleon', hairRump: 'hedgehog', nose: 'lobster' },
  shaping: NATURAL,
};

/** Parts of all species of the first group of arrivals. */
const octopusWolf: Animal = {
  selection: { ...uniformSelection('wolf'), legFrontLeft: 'octopus', footFrontLeft: 'octopus', legFrontRight: 'octopus', footFrontRight: 'octopus', tail: 'snake', mouth: 'duck', earLeft: 'koala', earRight: 'koala', eyes: 'meerkat', nose: 'wombat', hairLegs: 'polarBear' },
  shaping: NATURAL,
};

/** Parts of all species of the second group of arrivals. */
const parrotOrca: Animal = {
  selection: { ...uniformSelection('orca'), wings: 'parrot', tail: 'parrot', legHindLeft: 'gorilla', footHindLeft: 'gorilla', legHindRight: 'cheetah', footHindRight: 'cheetah', earLeft: 'squirrel', earRight: 'donkey', eyes: 'raccoon', hairBelly: 'whale', mouth: 'whale' },
  shaping: NATURAL,
};

/** Parts of all species of the third group of arrivals. */
const ladybugSeal: Animal = {
  selection: { ...uniformSelection('seal'), wings: 'ladybug', tail: 'bee', legHindLeft: 'sloth', footHindLeft: 'sloth', legHindRight: 'otter', footHindRight: 'otter', earLeft: 'guineaPig', earRight: 'redPanda', eyes: 'hamster', hairArms: 'sloth', horns: 'bee' },
  shaping: NATURAL,
};

/** Parts of all species of the fourth group of arrivals. */
const snailSwan: Animal = {
  selection: { ...uniformSelection('swan'), wings: 'bat', tail: 'snail', legHindLeft: 'spider', footHindLeft: 'spider', legHindRight: 'llama', footHindRight: 'llama', earLeft: 'bat', earRight: 'llama', eyes: 'blackPanther', hairBelly: 'spider', horns: 'seahorse', nose: 'snail', mouth: 'leopard' },
  shaping: NATURAL,
};

/** Parts of all species of the fifth group of arrivals. */
const crabBeaver: Animal = {
  selection: { ...uniformSelection('beaver'), legFrontLeft: 'crab', legFrontRight: 'crab', footFrontLeft: 'crab', footFrontRight: 'crab', tail: 'clownfish', legHindLeft: 'velociraptor', footHindLeft: 'velociraptor', legHindRight: 'moose', footHindRight: 'moose', wings: 'pterosaur', horns: 'moose', earLeft: 'chimpanzee', earRight: 'wildBoar', mouth: 'wildBoar', eyes: 'crab', hairHead: 'wildBoar', hairFace: 'moose', nose: 'chimpanzee' },
  shaping: NATURAL,
};

/** Parts of all species of the sixth group of arrivals. */
const toucanSkunk: Animal = {
  selection: { ...uniformSelection('skunk'), legFrontLeft: 'walrus', legFrontRight: 'walrus', footFrontLeft: 'walrus', footFrontRight: 'walrus', tail: 'turkey', legHindLeft: 'anteater', footHindLeft: 'anteater', legHindRight: 'platypus', footHindRight: 'platypus', wings: 'toucan', earLeft: 'axolotl', earRight: 'armadillo', mouth: 'toucan', eyes: 'axolotl', hairFace: 'walrus', hairTail: 'anteater', nose: 'armadillo', belly: 'armadillo', head: 'turkey' },
  shaping: NATURAL,
};

/** Every joint moved as far as it goes and every part weighted. */
const everywhere = {
  pose: Object.fromEntries(JOINT_IDS.map((joint, i) => [joint, POSE_LIMITS[joint].map((range) => range[i % 2] || range[0] || range[1])])) as Pose,
  weights: Object.fromEntries(WEIGHT_SLOTS.map((slot, i) => [slot, i % 2 ? 4 : -4])),
};

const read = (text: string) => {
  const link = readLink(text);
  if (!link?.ok) throw new Error(`Not readable: ${text}`);
  const { replaced, ...animal } = link.animal;
  return { animal, name: link.name, replaced };
};
const sorted = ({ selection, shaping }: Animal): Animal => ({ selection, shaping: { ...shaping, removed: SLOT_IDS.filter((slot) => shaping.removed.includes(slot)) } });
/** Link with the given sections and a valid checksum. */
function craft(...bytes: number[]): string {
  let sum = 0xffff;
  for (const byte of bytes) {
    sum ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) sum = sum & 0x8000 ? ((sum << 1) ^ 0x1021) & 0xffff : sum << 1;
  }
  return `#tier1-${toBase32(new Uint8Array([...bytes, sum >> 8, sum & 255]))}`;
}

describe('old links', () => {
  // Links that people have already sent. They must stay readable: never change these texts, only add new ones.
  test.each<[string, Animal, string | null]>([
    ['tier1-AECBAAAAADMRC', elephant, null],
    ['tier1-AEDRAAAQUASRCJICAIQQAAYDBWVDEBABAICRGR3SYO3MHH3UMVZCARTJOBZSB4E7SCMKSNA', sorted(mixed), 'Größter Fips 🐘'],
    ['tier1-AEERICQAAAHRMGAWDUBAGAAABABQGEEMKADAGAAAAQCQSSDBNZSHAZTFOJSNDXY', handHorse, 'Handpferd'],
    ['tier1-AEFB2HIAAAYBEBAPFESQEBAAABAAEAYGCSGFAHFKMQCQYWTPOR2GK3DGOJXXGY3I3TDA', shaggyFrog, 'Zottelfrosch'],
    ['tier1-AEDB2AIAAAAAABYPEIFQABAAADFQYAOU4T3B4RA4BADB2EBAAAAHABIIKNUXI6TIOVXGJIF5', sittingDog, 'Sitzhund'],
    ['tier1-AEIR2LFUYAGA2LJOGEXTAMBNFIWSWLQFBNCXK3DFNZTGC3DUMVZA44I', youngOwl, 'Eulenfalter'],
    ['tier1-AEIR2NHTAMBQCNZXHAZTMMRVGU3TOOIFBJFXEYLLMVXHO33MMZU3C', octopusWolf, 'Krakenwolf'],
    ['tier1-AEIR2QO4QMGAEOR4HNAD6PJ6HM5DYQAFBVIGC4DBM5SWSZLON5ZGGYK6LE', parrotOrca, 'Papageienorca'],
    ['tier1-AEIR2QU4YOGAAQ2EIZEUQRKGI5BUIQYFBNF4HJDGMVZHE33CMJS577Y', ladybugSeal, 'Käferrobbe'],
    ['tier1-AEJR2T74YMGAEUKKKBIEWTCNJJHE2UKKKECQ6U3DNBXGKY3LMVXHGY3IO5QW5SMK', snailSwan, 'Schneckenschwan'],
    ['tier1-AEMB2WP7YM7QAUSSKRMFGVSXKJLFOWCVKJJFIWCXLACQYS3SMFRGEZLOMJUWEZLSVHRQ', crabBeaver, 'Krabbenbiber'],
    ['tier1-AEMR2YP7VMXQQXS6L5OFUYC3LVOWAYC2LNPF4X24LZPQKDCUOVVWC3TTORUW423FOI5SC', toucanSkunk, 'Tukanstinker'],
  ])('%s', (text, animal, name) => {
    expect(read(text)).toEqual({ animal, name, replaced: [] });
  });

  test('numbers never change, new ones are only appended', () => {
    const species = 'elephant dog cat fox lion tiger bear panda mouse rabbit horse zebra cow pig sheep goat deer giraffe camel rhino hippo monkey human chicken eagle penguin ostrich crocodile turtle frog goldfish shark dolphin trex triceratops brachiosaurus stegosaurus dragon unicorn pegasus griffin mammoth kangaroo hedgehog owl flamingo peacock chameleon butterfly lobster meerkat wombat wolf koala duck octopus snake polarBear gorilla parrot cheetah squirrel donkey raccoon whale orca seal sloth otter redPanda bee ladybug guineaPig hamster llama leopard blackPanther bat seahorse swan snail spider crab clownfish velociraptor pterosaur chimpanzee wildBoar moose beaver turkey toucan platypus axolotl walrus anteater armadillo skunk';
    const slots = 'legFrontLeft legFrontRight legHindLeft legHindRight tail nose mouth eyes earLeft earRight chest belly rump head horns wings footFrontLeft footFrontRight footHindLeft footHindRight hairHead hairFace hairBrows hairArms hairLegs hairBelly hairRump hairTail tongue';
    const joints = 'body torso back neck nape head tail0 tail1 tail2 trunk0 trunk1 trunk2 earLeft earRight wingLeft wingRight wingTipLeft wingTipRight stepFrontLeft stepFrontRight stepHindLeft stepHindRight kneeFrontLeft kneeFrontRight kneeHindLeft kneeHindRight armLeft armRight elbowLeft elbowRight finFrontLeft finFrontRight finHindLeft finHindRight';
    for (const [codes, first] of [[SPECIES_CODES, species], [SLOT_CODES, slots], [JOINT_CODES, joints]] as [Record<string, number>, string][]) {
      const byCode = Object.entries(codes).sort((a, b) => a[1] - b[1]);
      expect(byCode.slice(0, first.split(' ').length).map(([id]) => id).join(' ')).toBe(first);
      expect(new Set(Object.values(codes)).size).toBe(byCode.length);
      expect(byCode.every(([, code]) => Number.isInteger(code) && code >= 0 && code < 256)).toBe(true);
    }
  });

  test('every property of a stored animal has its place in the link', () => {
    // If this fails, add a section to animalLink.ts, a check to isSameAnimal's test and a fixture above.
    expect(Object.keys(writeAnimal({ ...largest, shaping: { ...largest.shaping, ...everywhere } })).sort()).toEqual(['parts', 'pose', 'removed', 'sizes', 'stance', 'swapped', 'version', 'weights']);
  });

  test('parts that did not exist yet follow the rules for old animals', () => {
    // Made when there were only 14 slots: no horns and no wings.
    const { animal, replaced } = read(craft(1, 5, 14, 1, 1, 0, 17));
    expect(animal.selection).toEqual({ ...uniformSelection('dog'), legFrontLeft: 'giraffe', footFrontLeft: 'giraffe', hairArms: 'giraffe' });
    expect(replaced).toEqual([]);
  });
});

describe('newer links', () => {
  test('unknown sections and slots are skipped, unknown species replaced', () => {
    const { animal, replaced } = read(craft(1, 9, 34, 1, 16, 0, 0, 0, 2, 250, 9, 99, 2, 7, 7, 3, 6, 33, 90, 90, 4, 120, 80));
    expect(animal.selection).toEqual(uniformSelection('dog'));
    expect(replaced).toEqual(['tail']);
    expect(animal.shaping.sizes).toEqual({ tail: { length: 1.2, width: 0.8 } });
  });

  test('only a newer version is refused', () => {
    expect(readLink('#tier2-AAAA')).toEqual({ ok: false, problem: 'newer' });
    expect(readLink(craft(1, 4, 16, 250, 0, 0))).toEqual({ ok: false, problem: 'newer' });
  });
});

describe('there and back', () => {
  test('all species and wild mixtures', () => {
    let state = 11;
    const next = (n: number) => (state = (state * 48271) % 2147483647) % n;
    for (const selection of manySelections()) {
      const swapped = FOOT_SLOTS.filter((slot) => hasTwoForms(selection[slot]) && next(2) === 0);
      const shaping: Shaping = {
        removed: SLOT_IDS.filter((slot) => !isBodySlot(slot) && next(4) === 0),
        sizes: Object.fromEntries(SLOT_IDS.filter(() => next(3) === 0).map((slot) => [slot, { length: (50 + next(121)) / 100, width: (50 + next(50)) / 100 }])),
        ...(next(2) && { stance: next(2) ? 2 : 4 }),
        ...(swapped.length > 0 && { swapped }),
      };
      const pose = tidyPose(Object.fromEntries(JOINT_IDS.filter(() => next(3) === 0).map((joint) => [joint, POSE_LIMITS[joint].map(([low, high]) => (next(3) ? low + ((high - low) * next(100)) / 99 : 0))])) as unknown as Pose);
      const weights = tidyWeights(Object.fromEntries(WEIGHT_SLOTS.map((slot) => [slot, next(9) - 4])));
      Object.assign(shaping, pose && { pose }, weights && { weights });
      expect(read(`#${encodeAnimal({ selection, shaping })}`)).toEqual({ animal: { selection, shaping }, name: null, replaced: [] });
    }
  });

  test('names stay text and lose only what could garble the page', () => {
    for (const name of ['Fips', 'Größe', '<img src=x onerror=alert(1)>', '"&%#/', '🐘'.repeat(40)]) expect(read(encodeAnimal(elephant, name)).name).toBe(name);
    expect(read(encodeAnimal(elephant, 'a\u202eb\u0000 c\n d')).name).toBe('ab c d');
    expect(read(encodeAnimal(elephant, 'x'.repeat(500))).name).toHaveLength(40);
    expect(read(encodeAnimal(elephant, ' \u200e')).name).toBeNull();
  });

  test('the same animal gives the same text, however it was built', () => {
    const { removed, sizes } = mixed.shaping;
    expect(isSameAnimal(mixed, { ...mixed, shaping: { stance: 2, sizes: { tail: { length: 1, width: 1 }, ...sizes }, removed: [...removed].reverse() } })).toBe(true);
    expect(isSameAnimal(mixed, { ...mixed, shaping: { ...mixed.shaping, stance: 4 } })).toBe(false);
    expect(isSameAnimal(mixed, { ...mixed, shaping: { ...mixed.shaping, removed: ['nose'] } })).toBe(false);
    expect(isSameAnimal(mixed, { ...mixed, shaping: { ...mixed.shaping, sizes: {} } })).toBe(false);
    const hand: Animal = { selection: { ...uniformSelection('dog'), footHindLeft: 'human' }, shaping: NATURAL };
    expect(isSameAnimal(hand, { ...hand, shaping: { ...NATURAL, swapped: ['footHindLeft'] } })).toBe(false);
    expect(isSameAnimal(sittingDog, { ...sittingDog, shaping: { ...sittingDog.shaping, weights: { tail: -4 } } })).toBe(false);
    expect(isSameAnimal(sittingDog, { ...sittingDog, shaping: { ...NATURAL, weights: sittingDog.shaping.weights } })).toBe(false);
    expect(isSameAnimal(elephant, { ...elephant, shaping: { ...NATURAL, pose: { head: [0.2, 0, 0] }, weights: { tail: 0 } } })).toBe(true);
  });

  test('links are short and survive messengers', () => {
    expect(encodeAnimal(elephant).length).toBeLessThanOrEqual(24);
    const text = encodeAnimal(largest, '🐘'.repeat(40));
    expect(text).toMatch(/^tier1-[A-Z2-7]+$/);
    expect(text.length).toBeLessThanOrEqual(500);
    for (const changed of [`#${text}`, text.toLowerCase(), text.replace('-', '%2D'), `${text}.`, `${text})`, `${text}&utm_source=x`]) expect(read(changed).animal).toEqual(sorted(largest));
  });
});

describe('damaged links', () => {
  test('every shortened or changed link is recognised', () => {
    const text = encodeAnimal(mixed, 'Fips');
    // Without the last letter only padding may be missing.
    for (let length = 4; length < text.length - 1; length++) expect(readLink(text.slice(0, length))).toMatchObject({ ok: false });
    for (let i = 6; i < text.length - 1; i++) expect(readLink(text.slice(0, i) + (text[i] === 'A' ? 'Q' : 'A') + text.slice(i + 1))).toEqual({ ok: false, problem: 'damaged' });
  });

  test('nonsense never throws', () => {
    for (const text of ['#tier', '#tier1', '#tier1-', '#tier1-A', '#tier1-!!!', '#tier-ABC', '#tier99999-A', '#tier1-%', `#tier1-${'A'.repeat(100000)}`]) expect(readLink(text)).toEqual({ ok: false, problem: 'damaged' });
    let state = 5;
    const next = (n: number) => (state = (state * 48271) % 2147483647) % n;
    // A valid checksum does not make the content trustworthy.
    for (let i = 0; i < 5000; i++) {
      const bytes = Array.from({ length: next(30) }, () => next(i % 2 ? 256 : 12));
      const link = readLink(craft(...(i % 3 ? [1, 4, 16, 1, 0, 0] : []), ...bytes));
      if (!link?.ok) continue;
      for (const { length, width } of Object.values(link.animal.shaping.sizes)) for (const value of [length, width]) expect(value >= 0.5 && value <= 1.7).toBe(true);
      expect(link.animal.shaping.removed.some(isBodySlot)).toBe(false);
      expect(Object.values(link.animal.selection).every((id) => SPECIES_IDS.includes(id))).toBe(true);
    }
  });

  test('strictly checked content', () => {
    const parts = [1, 4, 16, 1, 0, 0];
    expect(readLink(craft(...parts))).toMatchObject({ ok: true });
    for (const bad of [[...parts, ...parts], [...parts, 3, 2, 1, 100], [...parts, 2, 2, 0, 4], [...parts, 4, 9, 2], [...parts, 5, 1, 255], [1, 3, 16, 1, 0], [1, 5, 8, 1, 0, 3, 3], [2, 1, 1], [...parts, 5, 255, 255, 255, 255], [...parts, 7, 3, 8, 1, 7], [...parts, 7, 4, 8, 0, 1, 1], [...parts, 7, 6, 8, 1, 7, 1, 2, 3, 4], [...parts, 8, 2, 8, 1], [...parts, 8, 4, 8, 1, 8, 8], [...parts, 8, 3, 4, 16, 8]]) {
      expect(readLink(craft(...bad)), String(bad)).toEqual({ ok: false, problem: 'damaged' });
    }
  });

  test('other addresses are none of its business', () => {
    for (const text of ['', '#', '#modelle', '#x=tier1-A']) expect(readLink(text)).toBeNull();
  });
});

describe('address', () => {
  test.each([
    [PAGE, `${PAGE}#`],
    [`${PAGE}#`, `${PAGE}#`],
    [`${PAGE}#modelle`, `${PAGE}#`],
    [`${PAGE}#${encodeAnimal(mixed, 'Alt')}`, `${PAGE}#`],
    [`${PAGE}index.html?a=1&b=%20#modelle`, `${PAGE}index.html?a=1&b=%20#`],
    ['http://user:secret@192.168.1.20:5173/', 'http://192.168.1.20:5173/#'],
  ])('%s', (address, base) => {
    expect(animalUrl(address, elephant, null)).toEqual([`${base}tier1-`, encodeAnimal(elephant).slice(6)]);
  });

  test('addresses that others cannot reach', () => {
    expect(['localhost', '127.0.0.1', '[::1]', ''].every(isLocalAddress)).toBe(true);
    expect(['garvinhicking.github.io', '192.168.1.20', 'localhost.example'].some(isLocalAddress)).toBe(false);
  });
});

test('even the largest animal fits into a code that is easy to scan', () => {
  const modules = (animal: Animal, name: string | null) => {
    const [base, data] = animalUrl(PAGE, animal, name);
    return qrPath(data, base).size - 8;
  };
  expect(modules(mixed, 'Fips')).toBeLessThanOrEqual(41);
  expect(modules(largest, 'Ein Name mit genau vierzig Buchstaben ok')).toBeLessThanOrEqual(61);
  expect(modules(largest, '🐘'.repeat(40))).toBeLessThanOrEqual(77);
  // Joints and weights need more room, but even all of them at once stay readable.
  const posed: Animal = { selection: uniformSelection('dog'), shaping: { ...NATURAL, ...everywhere } };
  expect(modules(sittingDog, 'Sitzhund')).toBeLessThanOrEqual(41);
  expect(modules(posed, 'Fips')).toBeLessThanOrEqual(61);
  expect(modules({ ...largest, shaping: { ...largest.shaping, ...everywhere } }, 'Ein Name mit genau vierzig Buchstaben ok')).toBeLessThanOrEqual(77);
  expect(() => qrPath('A'.repeat(5000))).toThrow();
});

test('letters and bytes match in both directions', () => {
  for (let length = 0; length < 12; length++) {
    const bytes = Uint8Array.from({ length }, (_, i) => (i * 97 + 31) & 255);
    expect(fromBase32(toBase32(bytes))).toEqual(bytes);
  }
});
