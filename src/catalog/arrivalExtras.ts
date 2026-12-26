import { growths as g, hair, tongue } from './build/hair';
import type { ArrivalId, HairSlot, PartDef } from './types';

/* Hair, brows and tongue of the species of the later groups, see `extras.ts`. */

const STIFF = 'Federt kaum';
const WOLF = 0x7d7a74;
const WOLF_PALE = 0xd9d3c6;
const POLAR = 0xf1eee2;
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
};
