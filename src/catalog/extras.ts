import { ARRIVAL_EXTRAS } from './arrivalExtras';
import { extras, growths as g, hair, tongue } from './build/hair';
import type { HairSlot, PartDef, SpeciesId } from './types';

/*
 * Hair, brows and tongue of every species. Species without an entry have
 * nothing at that place and are not offered there.
 */
type Extras = Partial<Record<HairSlot | 'tongue', PartDef>>;

const STIFF = 'Federt kaum';
const whiskers = (length: number) => hair('Schnurrhaare', 'Lange, feine Tasthaare', 0xf3efe6, undefined, g.whiskers(length), STIFF);
const lashes = (form = 'Lange Wimpern') => hair(form, 'Feine dunkle Haare', 0x1a1412, undefined, g.lashes(0.05), 'Folgen dem Lid nicht, federn kaum');
const pant = (form: string, reach: number) => tongue(form, { habit: 'pant', reach, every: 11 }, 'Hechelt, hängt dabei über die Zähne');
const curl = (form: string, reach: number, color = 0xcf7f85, coat = 'Rau, feucht') => tongue(form, { habit: 'curl', reach, tip: 'pointed', color, every: 8 }, 'Greift weit heraus und rollt sich hoch', coat);
const bird = tongue('Schmal und spitz', { tip: 'pointed', habit: 'flick', reach: 0.05, every: 12, color: 0xd87f7c }, 'Schnellt selten kurz hervor');

const horse = (color: number, tip: number, length: number, coat: string): Extras => ({
  hairHead: hair('Lange Mähne, fällt zur Seite', coat, color, tip, g.mane(length)),
  hairTail: hair('Langer Schweif', coat, color, tip, g.switch(1.15)),
  tongue: tongue('Lang und schmal', { reach: 0.14, every: 13 }),
});

const LION_MANE = 0x6a3a18;
const MAMMOTH = 0x4d2f1b;
const SHAGGY = 0x7a4c2a;
const GOAT = 0xd9ccb4;
const BEAR = 0x4e301b;
const MONKEY = 0x4c3425;
const SPINE = 0x5a4331;
const SPINE_TIP = 0xe9dcc0;

export const EXTRAS: Record<SpeciesId, Record<HairSlot | 'tongue', PartDef>> = Object.fromEntries(Object.entries({
  elephant: {
    hairBrows: lashes(), hairTail: hair('Dunkle Quaste', 'Drahtige Haare', 0x2a2523, undefined, g.tassel(0.34)),
    tongue: tongue('Dick und kurz', { color: 0xd9757e, reach: 0.12, every: 15 }, 'Kommt selten hervor'),
  },
  mammoth: {
    hairHead: hair('Zottiger Schopf', 'Langes, grobes Haar', MAMMOTH, SHAGGY, [
      ...g.tuft(0.42, [0.02, 1]),
      { place: 'neck', along: [0, 0.95], rows: 6, around: [0, 130], columns: 7, length: 0.45, comb: [0.35, -1, -0.3], lift: 0.12, droop: 0.9, soft: 0.45, full: 2 },
    ]),
    hairFace: hair('Zottiger Kinnbart', 'Langes, grobes Haar', MAMMOTH, SHAGGY, g.beard(0.4)),
    hairBrows: hair('Buschig', 'Grobes Haar', MAMMOTH, SHAGGY, g.brows(0.12, 1.6), STIFF),
    hairArms: hair('Zotteln bis zum Fuß', 'Langes, grobes Haar', MAMMOTH, SHAGGY, g.shag(0.42, [0.08, 0.86])),
    hairLegs: hair('Zotteln bis zum Fuß', 'Langes, grobes Haar', MAMMOTH, SHAGGY, g.shag(0.42, [0.08, 0.86])),
    hairBelly: hair('Bodenlanger Behang', 'Langes, grobes Haar', MAMMOTH, SHAGGY, g.fringe(0.6, 10, 88)),
    hairRump: hair('Zottige Hosen', 'Langes, grobes Haar', MAMMOTH, SHAGGY, g.breeches(0.42)),
    hairTail: hair('Zottige Quaste', 'Langes, grobes Haar', MAMMOTH, SHAGGY, g.brush(0.34, 0.2, 1.02, 4)),
    tongue: tongue('Dick und kurz', { color: 0xd9757e, reach: 0.12, every: 15 }, 'Kommt selten hervor'),
  },
  dog: { hairFace: hair('Kurze Tasthaare', 'Feine dunkle Haare', 0x2b1d14, undefined, g.whiskers(0.2, 0x2b1d14, 0.005), STIFF), tongue: pant('Lang und breit', 0.13) },
  cat: {
    hairFace: whiskers(0.4), hairBrows: hair('Tasthaare über den Augen', 'Lange, feine Tasthaare', 0xf3efe6, undefined, [{ place: 'brow', along: [0.1, 0.9], rows: 3, around: [10, 10], columns: 1, length: 0.11, comb: [0.7, 0.6, 0.2], lift: 0.35, droop: 0, soft: 0.05, fine: 0.005 }], STIFF),
    tongue: tongue('Schmal und rau', { width: 0.85, reach: 0.11, every: 8 }),
  },
  fox: {
    hairFace: hair('Heller Backenbart, Tasthaare', 'Weiches Fell', 0xf0e4d6, undefined, [...g.cheeks(0.17), ...g.whiskers(0.26, 0x2b1d14, 0.005)]),
    hairRump: hair('Buschige Hosen', 'Rotes Fell', 0xc65f22, 0xe09a5a, g.breeches(0.18)),
    hairTail: hair('Buschig, weiße Spitze', 'Dichtes Fell', 0xb85a22, undefined, [...g.brush(0.22, 0.3, 0.84, 4), ...g.brush(0.2, 0.84, 1.03, 2).map((part) => ({ ...part, color: 0xf0e4d6 }))]),
    tongue: pant('Schmal', 0.18),
  },
  lion: {
    hairHead: hair('Prächtige Mähne', 'Langes dunkles Haar', LION_MANE, 0xa2662c, g.ruff(0.3)),
    hairFace: hair('Schnurrhaare, Kinnbart', 'Feine Tasthaare, dunkles Haar', LION_MANE, 0xa2662c, [...g.whiskers(0.42), ...g.beard(0.16)]),
    hairArms: hair('Locken am Ellbogen', 'Dunkles Haar', LION_MANE, 0xa2662c, g.elbow(0.24)),
    hairBelly: hair('Kurze Bauchmähne', 'Dunkles Haar', LION_MANE, 0xa2662c, g.fringe(0.1, 3, 160)),
    hairTail: hair('Dunkle Quaste', 'Dunkles Haar', 0x54301a, undefined, g.tassel(0.32)),
    tongue: tongue('Breit und rau', { reach: 0.16, every: 8 }),
  },
  tiger: {
    hairFace: hair('Weißer Backenbart, Schnurrhaare', 'Dichtes Fell', 0xf4ead9, undefined, [...g.cheeks(0.1).map((part) => ({ ...part, lift: 0.1, droop: 0.8, soft: 0.5 })), ...g.whiskers(0.42)]),
    tongue: tongue('Breit und rau', { reach: 0.16, every: 8 }),
  },
  bear: {
    hairHead: hair('Zotteliger Nacken', 'Dichtes braunes Fell', BEAR, 0x7a5434, [{ place: 'neck', along: [0.05, 1.05], rows: 6, around: [0, 115], columns: 7, length: 0.26, comb: [0.25, -0.6, -0.8], lift: 0.15, droop: 0.4, soft: 0.35, full: 2 }]),
    hairArms: hair('Zottelig', 'Dichtes braunes Fell', BEAR, 0x7a5434, g.shag(0.2)),
    hairLegs: hair('Zottelig', 'Dichtes braunes Fell', BEAR, 0x7a5434, g.shag(0.2)),
    hairBelly: hair('Zotteliger Bauch', 'Dichtes braunes Fell', BEAR, 0x7a5434, g.fringe(0.24, 6, 130)),
    hairRump: hair('Zottelig', 'Dichtes braunes Fell', BEAR, 0x7a5434, g.breeches(0.24)),
    tongue: tongue('Lang und beweglich', { reach: 0.22, every: 10 }),
  },
  panda: { tongue: tongue('Breit', { reach: 0.08, every: 12 }) },
  mouse: { hairFace: whiskers(0.38), tongue: tongue('Winzig', { width: 0.8, reach: 0.05, every: 9 }) },
  rabbit: { hairFace: whiskers(0.36), tongue: tongue('Klein und schmal', { width: 0.8, reach: 0.06, every: 10 }) },
  horse: {
    ...horse(0x1f1511, 0x3a2a20, 0.6, 'Langes, glattes Haar'),
    hairArms: hair('Behang an den Fesseln', 'Langes Haar', 0x1f1511, 0x3a2a20, g.fetlock(0.2)),
    hairLegs: hair('Behang an den Fesseln', 'Langes Haar', 0x1f1511, 0x3a2a20, g.fetlock(0.2)),
  },
  zebra: {
    ...horse(0x191615, 0x191615, 0.4, 'Festes Haar'),
    hairHead: hair('Stehmähne', 'Kurz und borstig', 0x191615, 0x6b5a4a, g.upright(0.2, 24), STIFF),
  },
  cow: {
    hairHead: hair('Stirnlocken', 'Krauses Haar', 0xe6ddcf, undefined, g.forelock(0.17)),
    hairBrows: lashes(),
    hairTail: hair('Quaste', 'Dunkles Haar', 0x2a2523, undefined, g.tassel(0.36)),
    tongue: curl('Lang und kräftig', 0.24),
  },
  pig: {
    hairHead: hair('Feine Nackenborsten', 'Helle Borsten', 0xe0b3a6, 0xf0d9cc, [{ place: 'neck', along: [0.1, 1.0], rows: 5, around: [-50, 50], columns: 5, mirror: false, length: 0.06, comb: [0, 0.1, -1], lift: 0.3, droop: 0, soft: 0.1, fine: 0.004 }], STIFF),
    hairBrows: hair('Helle Wimpern', 'Feine Borsten', 0xf0d9cc, undefined, g.lashes(0.045).map((part) => ({ ...part, color: 0xf0d9cc })), STIFF),
    tongue: tongue('Breit', { reach: 0.1, every: 9 }),
  },
  sheep: {
    hairHead: hair('Wollschopf und Wollkragen', 'Dichte Wolle', 0xe6dfcf, 0xf6f1e6, [...g.wool(0.26), ...g.woolCollar(0.3)], STIFF),
    hairBelly: hair('Wollvlies', 'Dichte Wolle', 0xe6dfcf, 0xf6f1e6, g.fleece(0.34), STIFF),
    hairRump: hair('Wollvlies', 'Dichte Wolle', 0xe6dfcf, 0xf6f1e6, g.fleeceRump(0.34), STIFF),
    hairLegs: hair('Wollige Hosen', 'Dichte Wolle', 0xe6dfcf, 0xf6f1e6, [{ place: 'limb', along: [0.0, 0.42], rows: 2, around: [-180, 180], columns: 5, length: 0.24, comb: [0, -1, -0.2], lift: 0.3, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 }], STIFF),
    hairArms: hair('Wollige Manschetten', 'Dichte Wolle', 0xe6dfcf, 0xf6f1e6, [{ place: 'limb', along: [0.0, 0.42], rows: 2, around: [-180, 180], columns: 5, length: 0.24, comb: [0, -1, -0.2], lift: 0.3, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 }], STIFF),
    tongue: tongue('Schmal', { reach: 0.09, every: 11 }),
  },
  goat: {
    hairHead: hair('Struppiger Schopf', 'Raues Fell', GOAT, undefined, g.forelock(0.15)),
    hairFace: hair('Ziegenbart', 'Raues Haar', GOAT, 0xf0e8da, g.beard(0.42)),
    hairLegs: hair('Zottelige Hosen', 'Raues Fell', GOAT, undefined, g.shag(0.2, [0.05, 0.6])),
    hairBelly: hair('Zottelige Fransen', 'Raues Fell', GOAT, undefined, g.fringe(0.24)),
    tongue: tongue('Schmal und flink', { habit: 'flick', reach: 0.1, every: 8 }, 'Schnellt beim Meckern hervor'),
  },
  deer: {
    hairHead: hair('Halsmähne', 'Langes, dunkles Fell', 0x6e4024, 0x9a6238, g.throat(0.22, 0.3)),
    hairBrows: lashes(),
    hairRump: hair('Heller Spiegel', 'Weiches helles Fell', 0xf0e2cc, undefined, [{ place: 'rump', along: [-30, 22], rows: 4, around: [150, 180], columns: 3, length: 0.15, comb: [0.35, -1, -0.3], lift: 0.2, droop: 0.3, soft: 0.2, full: 2 }]),
    tongue: tongue('Schmal', { reach: 0.1, every: 11 }),
  },
  giraffe: {
    hairHead: hair('Kurze Stehmähne', 'Borstig, rotbraun', 0x7a4320, 0xa9672f, g.upright(0.17, 34), STIFF),
    hairBrows: lashes('Sehr lange Wimpern'),
    hairTail: hair('Lange schwarze Quaste', 'Langes Haar', 0x1f1a17, undefined, g.tassel(0.5)),
    tongue: curl('Sehr lange Greifzunge', 0.42, 0x5d4568, 'Blauschwarz, feucht'),
  },
  camel: {
    hairHead: hair('Schopf', 'Krause Wolle', 0x8f683a, undefined, g.tuft(0.16)),
    hairFace: hair('Kehlmähne', 'Lange Wolle', 0x8f683a, 0xb48a54, g.throat(0.28)),
    hairBrows: hair('Buschig, lange Wimpern', 'Krauses Haar', 0x8f683a, undefined, [...g.brows(0.07), ...g.lashes(0.05)], STIFF),
    hairArms: hair('Zottelige Oberarme', 'Lange Wolle', 0x8f683a, 0xb48a54, g.shag(0.22, [0, 0.4])),
    hairTail: hair('Kleine Quaste', 'Langes Haar', 0x6d4f2c, undefined, g.tassel(0.28)),
    tongue: tongue('Breit', { reach: 0.13, every: 10 }),
  },
  rhino: { hairTail: hair('Kleine Quaste', 'Drahtige Haare', 0x2a2523, undefined, g.tassel(0.24)), tongue: tongue('Breit und kurz', { reach: 0.08, every: 14 }) },
  hippo: { hairFace: hair('Einzelne Borsten', 'Dicke Borsten', 0x3a2c2c, undefined, g.whiskers(0.15, 0x3a2c2c, 0.011), STIFF), tongue: tongue('Breit und dick', { reach: 0.1, every: 14 }) },
  monkey: {
    // Short and close to the body: long, standing locks look like feathers.
    hairHead: hair('Kurzer Haarschopf', 'Dunkelbraunes Fell', MONKEY, 0x7a5a42, g.tuft(0.1).map((part) => ({ ...part, lift: 0.15 }))),
    hairFace: hair('Kurzer Backenbart', 'Dunkelbraunes Fell', MONKEY, 0x7a5a42, g.cheeks(0.08).map((part) => ({ ...part, lift: 0.1 }))),
    hairBrows: hair('Fein und hell', 'Kurzes Haar', 0x8a6a52, undefined, g.brows(0.03, 1), STIFF),
    hairArms: hair('Behaart', 'Dunkelbraunes Fell', MONKEY, 0x7a5a42, g.shag(0.13, [0.05, 0.85]).map((part) => ({ ...part, lift: 0.1 }))),
    hairLegs: hair('Behaart', 'Dunkelbraunes Fell', MONKEY, 0x7a5a42, g.shag(0.12, [0.05, 0.8]).map((part) => ({ ...part, lift: 0.1 }))),
    hairBelly: hair('Weiches Brusthaar', 'Dunkelbraunes Fell', MONKEY, 0x7a5a42, g.fringe(0.1)),
    hairRump: hair('Struppig', 'Dunkelbraunes Fell', MONKEY, 0x7a5a42, g.breeches(0.1)),
    tongue: tongue('Breit', { reach: 0.09, every: 8 }),
  },
  human: {
    hairHead: hair('Weiche Frisur mit Pony', 'Braunes Haar', 0x4a2f1c, 0x6b4a30, g.haircut(0.2)),
    // Fine hairs that overlap to one line: short ones are a row of dots.
    hairBrows: hair('Geschwungen', 'Kurzes Haar', 0x4a2f1c, undefined, g.brows(0.06, 1).map((part) => ({ ...part, rows: 10, comb: [0.7, 0.1, -0.7] as const, lift: 0.06, fine: 0.014 })), STIFF),
    hairArms: hair('Leichter Flaum', 'Feine Härchen', 0x6b4a33, undefined, [{ place: 'limb', along: [0.5, 0.95], rows: 5, around: [-60, 180], columns: 5, length: 0.055, comb: [0, 0, 0], lift: 0.35, droop: 0.2, soft: 0.1, fine: 0.003 }], STIFF),
    tongue: tongue('Kurz und rund', { reach: 0.1, every: 14 }),
  },
  chicken: { tongue: bird },
  eagle: { tongue: bird },
  penguin: { tongue: bird },
  ostrich: {
    hairHead: hair('Flaum', 'Feine Borsten', 0x5a4a40, undefined, [{ place: 'crown', along: [20, 88], rows: 4, around: [0, 180], columns: 4, length: 0.085, comb: [0, 0.3, -1], lift: 0.7, droop: 0, soft: 0.1, fine: 0.005 }], STIFF),
    hairBrows: lashes('Sehr lange Wimpern'), tongue: bird,
  },
  crocodile: { tongue: tongue('Breit, am Boden festgewachsen', { reach: 0.015, every: 16, color: 0xd9a08a }, 'Kaum beweglich') },
  turtle: { tongue: tongue('Dick und kurz', { reach: 0.05, every: 13 }) },
  frog: { tongue: tongue('Lange Klebezunge', { habit: 'shoot', reach: 0.6, every: 6, color: 0xec8a94 }, 'Schnellt blitzartig heraus', 'Rosa, klebrig') },
  goldfish: {},
  shark: {},
  dolphin: { tongue: tongue('Kurz', { reach: 0.03, every: 14 }) },
  trex: { tongue: tongue('Kräftig, spitz', { tip: 'pointed', reach: 0.16, every: 10, color: 0xcf6670 }) },
  triceratops: { tongue: tongue('Dick', { reach: 0.07, every: 13 }) },
  brachiosaurus: { tongue: curl('Lang, zum Blätterpflücken', 0.2) },
  stegosaurus: { tongue: tongue('Schmal', { reach: 0.07, every: 13 }) },
  dragon: {
    hairFace: hair('Kinnbart', 'Goldglänzend', 0xd9a24a, 0xf0d08a, g.beard(0.26)),
    tongue: tongue('Lang und gespalten', { tip: 'forked', habit: 'flick', reach: 0.34, every: 4.5, color: 0xb52a40 }, 'Züngelt', 'Dunkelrot, feucht'),
  },
  unicorn: {
    ...horse(0xd98ac4, 0xf2c4e4, 0.56, 'Langes rosa Haar'),
    hairHead: hair('Lange, wellige Mähne', 'Langes rosa Haar', 0xd98ac4, 0xf2c4e4, g.mane(0.58, [0.035, 1.6])),
    hairFace: hair('Zarter Kinnbart', 'Rosa Haar', 0xd98ac4, 0xf2c4e4, g.beard(0.13)),
    hairArms: hair('Langer Behang an den Fesseln', 'Rosa Haar', 0xd98ac4, 0xf2c4e4, g.fetlock(0.26)),
    hairLegs: hair('Langer Behang an den Fesseln', 'Rosa Haar', 0xd98ac4, 0xf2c4e4, g.fetlock(0.26)),
  },
  pegasus: horse(0xc9d3de, 0xf4f6f8, 0.52, 'Langes silbernes Haar'),
  griffin: { hairTail: hair('Löwenquaste', 'Dunkles Haar', 0x54301a, undefined, g.tassel(0.34)), tongue: bird },
  kangaroo: { hairBrows: lashes(), tongue: tongue('Schmal', { reach: 0.1, every: 10 }) },
  hedgehog: {
    hairHead: hair('Stachelhaube', 'Spitze, helle Stacheln', SPINE, SPINE_TIP, g.spines(0.2, 'head'), STIFF),
    hairFace: hair('Struppiger heller Backenbart', 'Borstiges Fell', 0xd8c3a0, undefined, [...g.cheeks(0.1), ...g.whiskers(0.2, 0x2b1d14, 0.005)], STIFF),
    hairRump: hair('Stachelkleid über den ganzen Rücken', 'Spitze, helle Stacheln', SPINE, SPINE_TIP, g.spines(0.27, 'back'), 'Starr, sträuben sich nach hinten'),
    hairBelly: hair('Borstiger Saum', 'Struppiges Fell', 0xb99c74, 0xe0cda8, g.fringe(0.13, 6, 120)),
    tongue: tongue('Schmal und rosa', { width: 0.8, reach: 0.08, every: 8 }),
  },
  owl: { tongue: tongue('Schmal und spitz', { tip: 'pointed', habit: 'flick', reach: 0.1, every: 12, color: 0xd87f7c }, 'Schnellt selten kurz hervor') },
  flamingo: { tongue: tongue('Dick und fleischig', { reach: 0.04, every: 12, color: 0xd87f7c }, 'Pumpt Wasser durch den Schnabel') },
  peacock: { tongue: bird },
  chameleon: { tongue: tongue('Schleuderzunge, länger als der Körper', { habit: 'shoot', reach: 1.15, every: 5, color: 0xe07a86 }, 'Schießt blitzartig heraus', 'Rosa, klebrig') },
  butterfly: { hairHead: hair('Weicher Flaum', 'Kurze, feine Haare', 0x7a5a42, 0xb08a64, [{ place: 'neck', along: [0.1, 1.3], rows: 4, around: [0, 130], columns: 5, length: 0.055, comb: [0.2, 0, -1], lift: 0.25, droop: 0.3, soft: 0.5, full: 2.2 }]) },
  lobster: {},
  ...ARRIVAL_EXTRAS,
} satisfies Record<SpeciesId, Extras>).map(([species, given]) => [species, extras(given)])) as Record<SpeciesId, Record<HairSlot | 'tongue', PartDef>>;
