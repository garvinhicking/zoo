import { growths as g, hair, tongue } from './build/hair';
import type { ArrivalId, HairSlot, PartDef } from './types';

/* Hair, brows and tongue of the species of the later groups, see `extras.ts`. */

const STIFF = 'Federt kaum';
const WOLF = 0x7d7a74;
const WOLF_PALE = 0xd9d3c6;
const POLAR = 0xf1eee2;
const GORILLA = 0x2c2a2d;
const SQUIRREL = 0xb04e1b;
const DONKEY_DARK = 0x3a3432;
const [SLOTH, SLOTH_TIP] = [0x85825f, 0xa3a077];
const [LLAMA, LLAMA_TIP] = [0xa9683a, 0xc98a58];
const CHIMP = 0x2e2a2b;
const BOAR = 0x3a2e26;
const MOOSE = 0x4a3428;
const [SKUNK, SKUNK_WHITE] = [0x1e1c1e, 0xf6f3ec];
const ANTEATER = 0x6e645c;
const close = (parts: ReturnType<typeof g.shag>) => parts.map((part) => ({ ...part, lift: 0.08, droop: 0.8 }));
const whiskers = (length: number) => hair('Kurze Tasthaare', 'Feine dunkle Haare', 0x2b1d14, undefined, g.whiskers(length, 0x2b1d14, 0.005), STIFF);

export const ARRIVAL_EXTRAS: Record<ArrivalId, Partial<Record<HairSlot | 'tongue', PartDef>>> = {
  meerkat: {
    // Single dark hairs that lie across the back: fine bars on the hind back only, which a pattern of the coat cannot draw.
    hairBelly: hair('Feine dunkle Querstreifen auf dem hinteren Rücken', 'Kurzes Fell', 0x6a4a30, undefined, [{ place: 'torso', along: [0.42, 0.98], rows: 8, around: [2, 84], columns: 9, length: 0.2, comb: [1, -0.5, 0], lift: 0.02, droop: 0, soft: 0.05, fine: 0.015 }], 'Liegt an'),
    hairFace: whiskers(0.16), tongue: tongue('Schmal und rosa', { width: 0.8, reach: 0.07, every: 9 }) },
  wombat: { hairFace: whiskers(0.2), tongue: tongue('Breit und kurz', { reach: 0.07, every: 12 }) },
  wolf: {
    // Lies close to the neck: a collar that stands off looks like the spines of a hedgehog.
    hairHead: hair('Dichte Halskrause', 'Langes graues Fell', 0x9a968e, 0xaeaaa1, [{ place: 'neck', along: [0.0, 0.95], rows: 5, around: [0, 180], columns: 9, length: [0.14, 0.2], comb: [0.2, -0.5, -0.9], lift: 0.12, droop: 0.7, soft: 0.4, full: 2.6 }]),
    hairFace: hair('Heller Backenbart, Tasthaare', 'Dichtes helles Fell', WOLF_PALE, undefined, [...g.cheeks(0.15), ...g.whiskers(0.24, 0x2b1d14, 0.005)]),
    hairRump: hair('Dichte Hosen', 'Graues Fell', WOLF, WOLF_PALE, g.breeches(0.16)),
    hairTail: hair('Buschig, dunkle Spitze', 'Dichtes Fell', WOLF, undefined, [...g.brush(0.2, 0.2, 0.8, 4), ...g.brush(0.18, 0.8, 1.03, 2).map((part) => ({ ...part, color: 0x2f2c2a }))]),
    tongue: tongue('Lang und breit', { habit: 'pant', reach: 0.15, every: 10 }, 'Hechelt, hängt dabei über die Zähne'),
  },
  koala: {
    hairBelly: hair('Flauschiger weißer Latz', 'Weiches Fell', 0xe6e3dc, 0xffffff, g.fringe(0.08, 4, 140).map((part) => ({ ...part, lift: 0.06 }))),
    // No tongue: the small mouth lies hidden below the large nose and never opens far enough to show one.
  },
  duck: { tongue: tongue('Breit und flach', { reach: 0.03, every: 12, color: 0xd87f7c }, 'Seiht Wasser durch den Schnabel') },
  octopus: {},
  snake: { tongue: tongue('Lang, dünn und gespalten', { tip: 'forked', habit: 'flick', width: 0.55, reach: 0.34, every: 3.2, color: 0xc23a4a }, 'Züngelt', 'Dunkelrot, feucht') },
  polarBear: {
    hairArms: hair('Dichtes Fell bis über die Tatzen', 'Dichtes weißes Fell', POLAR, 0xfbf9f2, close(g.shag(0.1, [0.35, 0.95]))),
    hairLegs: hair('Dichtes Fell bis über die Tatzen', 'Dichtes weißes Fell', POLAR, 0xfbf9f2, close(g.shag(0.1, [0.35, 0.95]))),
    hairBelly: hair('Zotteliger Bauch', 'Dichtes weißes Fell', POLAR, 0xfbf9f2, close(g.fringe(0.1, 5, 140))),
    tongue: tongue('Breit, blauschwarz', { reach: 0.14, every: 11, color: 0x6a5a78 }, 'Leckt sich gelegentlich das Maul', 'Dunkel, feucht'),
  },
  gorilla: {
    // Short and close to the skull: the high crown is a shape of the head, hair only roughens it.
    hairHead: hair('Kurzer, dichter Schopf auf dem hohen Scheitel', 'Schwarzes Fell', GORILLA, 0x4a474a, g.tuft(0.09).map((part) => ({ ...part, lift: 0.14 }))),
    hairArms: hair('Langes, zotteliges Armfell', 'Schwarzes Fell', GORILLA, 0x4a474a, g.shag(0.2, [0.05, 0.82]).map((part) => ({ ...part, lift: 0.1, droop: 0.7 }))),
    hairLegs: hair('Dichtes Beinfell', 'Schwarzes Fell', GORILLA, 0x4a474a, g.shag(0.13, [0.05, 0.8]).map((part) => ({ ...part, lift: 0.1 }))),
    hairRump: hair('Struppig', 'Schwarzes Fell', GORILLA, 0x4a474a, g.breeches(0.12)),
    tongue: tongue('Breit und rosa', { reach: 0.09, every: 10 }),
  },
  parrot: { tongue: tongue('Dick, rund und dunkel', { width: 1.1, reach: 0.05, every: 9, color: 0x5a4648 }, 'Tastet und hält Körner fest', 'Dunkel, trocken') },
  cheetah: { hairFace: hair('Schnurrhaare', 'Lange, feine Tasthaare', 0xf3efe6, undefined, g.whiskers(0.34), STIFF), tongue: tongue('Schmal und rau', { width: 0.9, reach: 0.12, every: 9 }) },
  squirrel: {
    hairFace: whiskers(0.3),
    hairTail: hair('Sehr buschig, lange Haare stehen rundum ab', 'Langes rotbraunes Fell', SQUIRREL, 0xd98a4a, g.brush(0.24, 0.12, 1.02, 7).map((part) => ({ ...part, columns: 7 }))),
    tongue: tongue('Winzig', { width: 0.8, reach: 0.05, every: 10 }),
  },
  donkey: {
    hairHead: hair('Kurze, dunkle Stehmähne', 'Kurz und borstig', DONKEY_DARK, 0x6a625c, g.upright(0.17, 22), STIFF),
    // Single dark hairs that lie on the coat: the stripe along the back and the bar across the shoulders, which a pattern cannot draw.
    hairBelly: hair('Dunkles Schulterkreuz und Aalstrich auf dem Rücken', 'Kurzes dunkles Fell', DONKEY_DARK, undefined, [
      { place: 'torso', along: [-0.2, 1.1], rows: 14, around: [0, 0], columns: 1, mirror: false, length: 0.3, comb: [0, 0, -1], lift: 0.02, droop: 0, soft: 0.05, fine: 0.034 },
      { place: 'torso', along: [0.0, 0.05], rows: 2, around: [4, 72], columns: 6, length: 0.27, comb: [1, -1, 0], lift: 0.02, droop: 0, soft: 0.05, fine: 0.034 },
    ], 'Liegt an'),
    hairTail: hair('Dunkle Quaste', 'Langes dunkles Haar', DONKEY_DARK, undefined, g.tassel(0.34)),
    tongue: tongue('Lang und schmal', { reach: 0.13, every: 13 }),
  },
  raccoon: { hairFace: hair('Weißer Backenbart, Tasthaare', 'Dichtes helles Fell', 0xe9e5dc, undefined, [...g.cheeks(0.12).map((part) => ({ ...part, lift: 0.12, droop: 0.7 })), ...g.whiskers(0.26)]), tongue: tongue('Schmal und rosa', { width: 0.85, reach: 0.08, every: 9 }) },
  whale: {
    // The grooves of the throat: dark lines that run from the chin to the belly and follow the skin.
    hairBelly: hair('Lange Kehlfurchen von der Kehle bis zum Bauch', 'Dunkle Rillen in heller Haut', 0x59626b, undefined, [{ place: 'torso', along: [-0.3, 0.52], rows: 9, around: [118, 180], columns: 5, length: 0.42, comb: [0, 0, -1], lift: 0.02, droop: 0, soft: 0.05, fine: 0.016 }], 'Dehnen sich beim Fressen'),
    tongue: tongue('Riesig und weich', { width: 1.2, reach: 0.3, every: 14, color: 0xd98a8e }, 'Drückt das Wasser durch die Barten'),
  },
  orca: { tongue: tongue('Breit und rosa', { reach: 0.14, every: 12 }) },
  seal: {
    hairFace: hair('Viele lange, helle Schnurrhaare und Tasthaare über den Augen', 'Dicke, steife Tasthaare', 0xf3efe6, undefined, [
      ...g.whiskers(0.36, 0xf3efe6, 0.008).map((part) => ({ ...part, rows: 2, columns: 5, along: [0.62, 0.92] as const })),
      ...g.brows(0.1, 0.5).map((part) => ({ ...part, rows: 3, fine: 0.006, lift: 0.7 })),
    ], STIFF),
    tongue: tongue('Breit und rosa', { reach: 0.08, every: 11 }),
  },
  sloth: {
    hairHead: hair('Zottiger Schopf, der in die Stirn fällt', 'Langes, grobes Fell', SLOTH, SLOTH_TIP, [
      { place: 'crown', along: [40, 88], rows: 4, around: [50, 180], columns: 6, length: 0.13, comb: [0.15, -0.5, 0.9], lift: 0.2, droop: 0.7, soft: 0.4, full: 2.2 },
      { place: 'neck', along: [0.0, 0.9], rows: 4, around: [0, 150], columns: 7, length: 0.2, comb: [0.2, -0.8, -0.5], lift: 0.14, droop: 0.9, soft: 0.5, full: 2.3 },
    ]),
    hairArms: hair('Langes, zottiges Armfell, das herabhängt', 'Langes, grobes Fell', SLOTH, SLOTH_TIP, g.shag(0.26, [0.04, 0.9]).map((part) => ({ ...part, lift: 0.12, droop: 0.9, soft: 0.6 }))),
    hairLegs: hair('Zottiges Beinfell', 'Langes, grobes Fell', SLOTH, SLOTH_TIP, g.shag(0.18, [0.04, 0.85]).map((part) => ({ ...part, lift: 0.12, droop: 0.9 }))),
    hairBelly: hair('Zotteln rund um Rücken und Bauch', 'Langes, grobes Fell mit grünem Schimmer', SLOTH, SLOTH_TIP, [{ place: 'torso', along: [0.0, 0.95], rows: 6, around: [20, 180], columns: 7, length: [0.2, 0.26], comb: [0.2, -1, -0.3], lift: 0.12, droop: 0.9, soft: 0.6, full: 2.3 }]),
    hairRump: hair('Zottig', 'Langes, grobes Fell', SLOTH, SLOTH_TIP, g.breeches(0.2)),
    tongue: tongue('Lang und schmal', { width: 0.8, reach: 0.1, every: 16 }, 'Leckt sich sehr langsam das Maul'),
  },
  otter: {
    hairFace: hair('Viele lange, steife Schnurrhaare', 'Dicke, helle Tasthaare', 0xf3efe6, undefined, g.whiskers(0.34, 0xf3efe6, 0.0075).map((part) => ({ ...part, rows: 2, columns: 5, along: [0.6, 0.92] as const })), STIFF),
    tongue: tongue('Schmal und rosa', { width: 0.9, reach: 0.08, every: 9 }),
  },
  redPanda: {
    hairFace: hair('Weißer Backenbart, weiße Schnurrhaare', 'Dichtes weißes Fell', 0xf6f0e4, undefined, [...g.cheeks(0.12).map((part) => ({ ...part, lift: 0.12, droop: 0.7 })), ...g.whiskers(0.26)]),
    hairTail: hair('Sehr buschig', 'Langes rostrotes Fell', 0xb8491b, 0xd9773a, g.brush(0.14, 0.1, 0.9, 5).map((part) => ({ ...part, lift: 0.1 }))),
    tongue: tongue('Schmal und rosa', { width: 0.85, reach: 0.08, every: 9 }),
  },
  bee: {
    hairHead: hair('Weicher Flaum im Nacken', 'Kurze, feine Haare', 0xd9a02a, 0xf0c860, [{ place: 'neck', along: [0.1, 1.2], rows: 3, around: [0, 140], columns: 5, length: 0.06, comb: [0.2, 0, -1], lift: 0.3, droop: 0.3, soft: 0.5, full: 2.2 }]),
    hairBelly: hair('Dichter, weicher Pelz rund um die Brust', 'Kurze, feine Haare', 0xc9921f, 0xf0c860, [{ place: 'torso', along: [0.05, 0.95], rows: 5, around: [0, 180], columns: 7, length: 0.075, comb: [0.2, 0.2, -1], lift: 0.5, droop: 0.2, soft: 0.5, full: 2.4 }]),
    // No tongue: the mouth has no jaw that could open; the bee drinks with its trunk.
  },
  ladybug: {},
  guineaPig: { hairFace: whiskers(0.24), tongue: tongue('Winzig', { width: 0.8, reach: 0.05, every: 10 }) },
  hamster: { hairFace: hair('Lange, helle Schnurrhaare', 'Feine Tasthaare', 0xf3efe6, undefined, g.whiskers(0.3), STIFF), tongue: tongue('Winzig', { width: 0.9, reach: 0.13, every: 10 }) },
  llama: {
    hairHead: hair('Wollschopf zwischen den Ohren und dichte Wolle rund um den Hals', 'Dichte rotbraune Wolle', LLAMA, LLAMA_TIP, [
      ...g.wool(0.2).map((part) => ({ ...part, along: [50, 88] as const })),
      { place: 'neck', along: [0.1, 1.05], rows: 6, around: [0, 180], columns: 5, length: 0.24, comb: [0.4, -0.2, -0.7], lift: 0.35, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 },
    ], STIFF),
    hairBrows: hair('Lange, dunkle Wimpern', 'Feine dunkle Haare', 0x1a1412, undefined, g.lashes(0.07), STIFF),
    hairBelly: hair('Dichtes Vlies', 'Dichte rotbraune Wolle', LLAMA, LLAMA_TIP, g.fleece(0.3), STIFF),
    hairRump: hair('Dichtes Vlies', 'Dichte rotbraune Wolle', LLAMA, LLAMA_TIP, g.fleeceRump(0.3), STIFF),
    hairArms: hair('Wollige Manschetten bis zum Knie', 'Dichte rotbraune Wolle', LLAMA, LLAMA_TIP, [{ place: 'limb', along: [0.06, 0.44], rows: 3, around: [-180, 180], columns: 5, length: 0.22, comb: [0, -1, -0.2], lift: 0.3, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 }], STIFF),
    hairLegs: hair('Wollige Hosen bis zum Knie', 'Dichte rotbraune Wolle', LLAMA, LLAMA_TIP, [{ place: 'limb', along: [0.06, 0.46], rows: 3, around: [-180, 180], columns: 5, length: 0.24, comb: [0, -1, -0.2], lift: 0.3, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 }], STIFF),
    hairTail: hair('Wolliger Puschel', 'Dichte Wolle', LLAMA, LLAMA_TIP, [{ place: 'tail', along: [0.3, 1.0], rows: 2, around: [0, 180], columns: 3, length: 0.16, comb: [0, 0, 0], lift: 0.4, droop: 0.2, soft: 0.1, full: 2.3, stout: 0.75, puff: 0.6 }], STIFF),
    tongue: tongue('Lang und schmal', { reach: 0.1, every: 12 }),
  },
  leopard: { hairFace: hair('Lange weiße Schnurrhaare', 'Feine, steife Tasthaare', 0xf3efe6, undefined, g.whiskers(0.36), STIFF), tongue: tongue('Breit und rau', { reach: 0.13, every: 9 }) },
  blackPanther: { hairFace: hair('Lange helle Schnurrhaare', 'Feine, steife Tasthaare', 0xe6e2da, undefined, g.whiskers(0.36), STIFF), tongue: tongue('Breit und rau, rosa', { reach: 0.13, every: 8 }) },
  bat: {
    hairHead: hair('Flauschiger Kragen rund um den Hals', 'Weiches, helles Fell', 0xb98a5c, 0xd9b88a, [{ place: 'neck', along: [0.2, 1.15], rows: 3, around: [0, 180], columns: 7, length: 0.1, comb: [0.3, -0.5, -0.6], lift: 0.4, droop: 0.4, soft: 0.5, full: 2.3 }]),
    hairBelly: hair('Weicher Pelz rundum', 'Weiches braunes Fell', 0x7a5236, 0xa87a52, [{ place: 'torso', along: [0.0, 1.0], rows: 4, around: [0, 180], columns: 6, length: 0.09, comb: [0.2, -0.6, -0.7], lift: 0.35, droop: 0.4, soft: 0.5, full: 2.3 }]),
    tongue: tongue('Winzig und rosa', { width: 0.8, reach: 0.05, every: 9 }),
  },
  // No tongue for the three without a jaw: seahorse, snail and spider have mouths that cannot open.
  seahorse: {},
  swan: { tongue: tongue('Schmal und fest', { width: 0.8, reach: 0.03, every: 13, color: 0xd87f7c }, 'Seiht Wasserpflanzen durch den Schnabel') },
  snail: {},
  spider: {
    hairBelly: hair('Kurzer, weicher Pelz auf dem Vorderkörper', 'Kurze, feine Haare', 0x8b6a4a, 0xc9a57a, [{ place: 'torso', along: [0.0, 0.6], rows: 3, around: [0, 150], columns: 6, length: 0.06, comb: [0.3, 0.5, -0.3], lift: 0.5, droop: 0.2, soft: 0.5, full: 2.3 }]),
    hairTail: hair('Dichter, weicher Pelz rund um den Hinterleib', 'Kurze, feine Haare', 0x8b6a4a, 0xc9a57a, g.brush(0.09, 0.1, 0.95, 5).map((part) => ({ ...part, columns: 7, lift: 0.4, droop: 0.2 }))),
  },
  // No tongue for crab and clownfish: their mouths have no jaw that could open.
  crab: {},
  clownfish: {},
  velociraptor: {
    hairHead: hair('Kurzer Federschopf am Hinterkopf, liegt nach hinten', 'Schmale Federn mit blauen Spitzen', 0x7a4a26, 0x3f8fb0, [{ place: 'crown', along: [30, 86], rows: 4, around: [120, 180], columns: 3, length: 0.17, comb: [0.1, 0.25, -1], lift: 0.25, droop: 0.1, soft: 0.12, full: 2.6, stout: 0.5 }], STIFF),
    tongue: tongue('Schmal und spitz', { tip: 'pointed', width: 0.7, reach: 0.1, every: 11, color: 0xd9787c }),
  },
  pterosaur: { tongue: tongue('Schmal und fest', { width: 0.7, reach: 0.04, every: 13, color: 0xd87f7c }, 'Schluckt Fische im Ganzen') },
  chimpanzee: {
    hairHead: hair('Kurzes Fell auf dem Scheitel, weißer Bart am Kinn', 'Schwarzes Fell', CHIMP, 0x4c4647, [
      ...g.tuft(0.07).map((part) => ({ ...part, lift: 0.14 })),
      ...g.beard(0.07).map((part) => ({ ...part, color: 0xe6e0d6 })),
    ]),
    hairArms: hair('Langes, struppiges Armfell', 'Schwarzes Fell', CHIMP, 0x4c4647, g.shag(0.15, [0.05, 0.84]).map((part) => ({ ...part, lift: 0.1, droop: 0.7 }))),
    hairLegs: hair('Struppiges Beinfell', 'Schwarzes Fell', CHIMP, 0x4c4647, g.shag(0.11, [0.05, 0.8]).map((part) => ({ ...part, lift: 0.1 }))),
    hairRump: hair('Struppig', 'Schwarzes Fell', CHIMP, 0x4c4647, g.breeches(0.1)),
    tongue: tongue('Breit und rosa', { reach: 0.09, every: 9 }),
  },
  wildBoar: {
    hairHead: hair('Hoher Borstenkamm vom Scheitel über den Nacken', 'Lange, steife dunkle Borsten', BOAR, 0x8a7460, g.upright(0.2, 16), STIFF),
    // The comb runs on along the back: it stands highest above the shoulders.
    hairBelly: hair('Borstenkamm auf dem Rücken, über den Schultern am höchsten', 'Lange, steife dunkle Borsten', BOAR, 0x8a7460, [
      { place: 'torso', along: [-0.25, 0.55], rows: 12, around: [-5, 5], columns: 1, mirror: false, length: 0.24, comb: [0, 0.3, -1], lift: 0.8, droop: 0, soft: 0.12, full: 2.6 },
      { place: 'torso', along: [0.55, 1.05], rows: 7, around: [-5, 5], columns: 1, mirror: false, length: 0.13, comb: [0, 0.2, -1], lift: 0.6, droop: 0, soft: 0.12, full: 2.6 },
    ], STIFF),
    hairFace: hair('Struppiger Backenbart', 'Dunkle Borsten', 0x4e3d30, 0x7a6654, g.cheeks(0.1).map((part) => ({ ...part, lift: 0.14, droop: 0.6 }))),
    hairTail: hair('Dunkle Quaste', 'Lange Borsten', BOAR, undefined, g.tassel(0.2)),
    tongue: tongue('Lang und breit', { reach: 0.12, every: 11 }),
  },
  moose: {
    hairFace: hair('Kehlbart, der wie eine Glocke unter dem Kinn hängt', 'Langes dunkles Fell', MOOSE, undefined, g.beard(0.26)),
    tongue: tongue('Lang und breit', { reach: 0.14, every: 12 }),
  },
  beaver: {
    hairFace: hair('Kurze, helle Schnurrhaare', 'Steife Tasthaare', 0xf3efe6, undefined, g.whiskers(0.22), STIFF),
    tongue: tongue('Klein und rosa', { width: 0.85, reach: 0.05, every: 11 }),
  },
  turkey: {
    // The beard: a tuft of stiff, dark bristles that hangs from the middle of the breast.
    hairBelly: hair('Borstiger Bart mitten auf der Brust', 'Steife, dunkle Borsten', 0x2a2220, undefined, [{ place: 'torso', along: [-0.42, -0.3], rows: 2, around: [150, 180], columns: 2, length: 0.34, comb: [0, -1, 0.25], lift: 0.3, droop: 0.6, soft: 0.3, full: 1.6, stout: 0.12 }]),
    tongue: tongue('Schmal und spitz', { tip: 'pointed', width: 0.7, reach: 0.03, every: 13, color: 0xd87f7c }),
  },
  // The tongue of a toucan never leaves the closed halves of the beak, so it has none to choose; its beak still has room for one.
  toucan: {},
  platypus: { tongue: tongue('Kurz und breit', { reach: 0.04, every: 13 }) },
  axolotl: { tongue: tongue('Kurz und breit', { reach: 0.04, every: 14, color: 0xe58a9c }) },
  walrus: {
    hairFace: hair('Dichter Schnurrbart aus dicken, hellen Borsten', 'Steife, helle Borsten', 0xf2e6cc, undefined, [{ place: 'snout', along: [0.5, 0.95], rows: 3, around: [70, 150], columns: 5, length: 0.2, comb: [0.5, -0.7, 0.5], lift: 0.6, droop: 0.1, soft: 0.05, fine: 0.011 }], STIFF),
    tongue: tongue('Dick und kräftig', { reach: 0.06, every: 13 }),
  },
  anteater: {
    hairTail: hair('Sehr lange Haare, die nach oben und unten wie eine Fahne abstehen', 'Langes, grobes Fell', ANTEATER, 0x4a403a, [
      { place: 'tail', along: [0.02, 1.03], rows: 11, around: [0, 180], columns: 5, length: [0.4, 0.56], comb: [0, -0.45, -0.9], lift: 0.4, droop: 0.7, soft: 0.6, full: 2.5 },
    ]),
    hairLegs: hair('Zottiges Beinfell', 'Langes, grobes Fell', 0x3a322e, undefined, g.shag(0.14, [0.06, 0.7]).map((part) => ({ ...part, lift: 0.1, droop: 0.7 }))),
    tongue: tongue('Sehr lang und dünn wie ein Wurm', { tip: 'round', habit: 'flick', width: 0.6, reach: 0.5, every: 3.5, color: 0xd9788a }, 'Schnellt weit heraus und leckt Ameisen auf', 'Rosa, klebrig'),
  },
  armadillo: { tongue: tongue('Lang, schmal und klebrig', { width: 0.7, reach: 0.12, every: 9 }) },
  skunk: {
    // The white of the stripes is long hair as well: it dyes the skin below it and lies over the black flanks.
    hairBelly: hair('Lange weiße Haare auf den beiden Rückenstreifen', 'Langes weißes Fell', SKUNK_WHITE, undefined, [{ place: 'torso', along: [-0.3, 1.1], rows: 9, around: [14, 42], columns: 2, length: 0.2, comb: [0.25, -0.15, -1], lift: 0.2, droop: 0.4, soft: 0.4, full: 2.6 }]),
    hairTail: hair('Sehr buschig, schwarz mit weißem Streifen und weißer Spitze', 'Sehr langes Fell', SKUNK, undefined, [
      ...g.brush(0.26, 0.1, 0.86, 6).map((part) => ({ ...part, columns: 7 })),
      ...g.brush(0.3, 0.86, 1.03, 2).map((part) => ({ ...part, columns: 7, color: SKUNK_WHITE })),
      { place: 'tail', along: [0.1, 0.86], rows: 7, around: [-14, 14], columns: 1, mirror: false, length: 0.3, comb: [0, 0, 0], lift: 0.2, droop: 0.08, soft: 0.3, full: 2.8, color: SKUNK_WHITE },
    ]),
    hairFace: whiskers(0.2),
    tongue: tongue('Klein und rosa', { width: 0.85, reach: 0.06, every: 11 }),
  },
};
