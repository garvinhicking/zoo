import { tail, torso } from './build/body';
import { abdomen, clearWings, shellWings, sipNose, spareLegs, sting } from './build/bugs';
import { chainTail } from './build/chains';
import { antennae, palps } from './build/insects';
import { leg, noLeg } from './build/legs';
import { catMouth, eyes, muzzle, nose, skull } from './build/head';
import { faceLine, ringsAlong, spot, type Ring } from './build/marks';
import { clawFoot, petalEar } from './build/rodents';
import { flipper, flipperTail, webPaw } from './build/swimmers';
import { black, coat, ellipsoid, pink, species } from './recipe';
import { surface } from './surfaces';
import type { PartDef, SlotId, SpeciesDef, Vec3 } from './types';

/* Third group of the 62 species ordered on 26.12.2026. */

const ADDED = '2026-12-26';

/** A species with parts that no option of the recipe describes. */
const wearing = (def: SpeciesDef, parts: Partial<Record<SlotId, PartDef>>): SpeciesDef => ({ ...def, parts: { ...def.parts, ...parts } });
/** A part that moves less far and less often than its build does by itself. */
const calm = (part: PartDef, amplitude: number, frequency = part.motion.frequency): PartDef => ({ ...part, motion: { ...part.motion, amplitude, frequency } });

// --- seal ---------------------------------------------------------------------
const seal = surface('seal', { kind: 'fur', color: 0x7d858e, under: 0xdcd8cc, pattern: { kind: 'spots', color: 0x4b515a }, edge: 0.4 });
const sealFace = coat('sealFace', 'fur', 0x868e97, 0xdcd8cc);
const sealPale = surface('sealPale', { kind: 'fur', color: 0xdcd8cc, fade: 0.1 });
const SEAL_DARK = 0x565d66;

// --- sloth --------------------------------------------------------------------
const sloth = coat('sloth', 'fur', 0x8b8766, 0x9c9774);
const slothFace = surface('slothFace', { kind: 'fur', color: 0xf4ead0, fade: 0.04 });
const slothSkin = coat('slothSkin', 'soft', 0x4a3c30);
const SLOTH_STRIPE = 0x58412f;
const SLOTH_CLAW = 0xd9c9a0;
const SLOTH_FACE: [Vec3, Vec3] = [[0, 0.02, 0.25], [0.275, 0.25, 0.16]];
// Arms that are half as long again as the legs. Both move in small steps: a sloth never hurries.
const SLOTH_ARM = calm(leg('front', { style: 'sole', surface: sloth, coat: 'Langes, zottiges Fell', motion: 'Greift bedächtig', form: 'Sehr lange, dünne Arme', thick: 0.82, reach: 0.88, armLength: 1.3, shape: [1.0, 1.05, 1.05, 1.0] }), 9);
const SLOTH_LEG = calm(leg('hind', { style: 'sole', surface: sloth, coat: 'Langes, zottiges Fell', motion: 'Setzt sich langsam', form: 'Kurz und gebeugt', thick: 1.1, reach: 0.52 }), 9);

// --- otter --------------------------------------------------------------------
const otter = surface('otter', { kind: 'fur', color: 0x6a4831, under: 0xdcc6a4, edge: 0.3 });
const otterTop = coat('otterTop', 'fur', 0x6a4831);
const otterPale = surface('otterPale', { kind: 'fur', color: 0xe0cba9, fade: 0.1 });
const otterSkin = coat('otterSkin', 'soft', 0x3a2a22);
const OTTER_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.1], [0, -0.06, -0.3], [0, -0.2, -0.72], [0, -0.38, -1.12], [0, -0.52, -1.52], [0, -0.56, -1.9]], radii: [0.27, 0.25, 0.21, 0.16, 0.1, 0.04] };

// --- red panda ----------------------------------------------------------------
const redPanda = surface('redPanda', { kind: 'fur', color: 0xb8491b, under: 0x1f1715, edge: 0.3 });
const redPandaFace = coat('redPandaFace', 'fur', 0xbd4e1e);
const redPandaDark = coat('redPandaDark', 'fur', 0x1f1715);
const redPandaWhite = surface('redPandaWhite', { kind: 'fur', color: 0xf6f0e4, fade: 0.06 });
const [PANDA_WHITE, PANDA_RUST] = [0xf6f0e4, 0x5e2009];
const PANDA_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.08], [0, -0.08, -0.3], [0, -0.22, -0.66], [0, -0.36, -1.04], [0, -0.44, -1.44], [0, -0.44, -1.84], [0, -0.38, -2.14]], radii: [0.16, 0.2, 0.23, 0.24, 0.23, 0.2, 0.08] };
const PANDA_RINGS: Ring[] = [[0.12, 0.2, 0xe9b47c], [0.28, 0.36, 0xe9b47c], [0.44, 0.52, 0xe9b47c], [0.6, 0.68, 0xe9b47c], [0.76, 0.84, 0xe9b47c], [0.92, 1, 0x3a1c12]];

// --- bee ----------------------------------------------------------------------
const bee = coat('bee', 'fur', 0xc9921f);
const beeHead = coat('beeHead', 'fur', 0xe3ab2c);
const beeYellow = coat('beeYellow', 'fur', 0xf3b81e);
const beeLeg = surface('beeLeg', { kind: 'smooth', color: 0x2a211d });
const BEE_BLACK = 0x1d1715;
const BEE_BANDS: [number, number][] = [[0.24, 0.36], [0.48, 0.6], [0.72, 0.84], [0.95, 1]];
const BEE_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.1], [0, -0.04, -0.3], [0, -0.14, -0.7], [0, -0.28, -1.1], [0, -0.4, -1.4]], radii: [0.22, 0.44, 0.5, 0.4, 0.14] };

// --- ladybug ------------------------------------------------------------------
const ladybug = surface('ladybug', { kind: 'smooth', color: 0x1c1a1c });
const [LADY_RED, LADY_BLACK, LADY_WHITE] = [0xd8231c, 0x1c1a1c, 0xf6f2e8];

// --- guinea pig ---------------------------------------------------------------
const guineaPig = surface('guineaPig', { kind: 'fur', color: 0xf5efe3, pattern: { kind: 'patches', color: 0xcf7b2a } });
const guineaPigRump = surface('guineaPigRump', { kind: 'fur', color: 0xf5efe3, pattern: { kind: 'patches', color: 0x2b2321 } });
const guineaPigHead = coat('guineaPigHead', 'fur', 0xcf7b2a);
const guineaPigWhite = surface('guineaPigWhite', { kind: 'fur', color: 0xf5efe3, fade: 0.08 });
const guineaPigEar = coat('guineaPigEar', 'soft', 0x6a4a40);
const guineaPigSkin = coat('guineaPigSkin', 'soft', 0xe7b3ab);

// --- hamster ------------------------------------------------------------------
const hamster = surface('hamster', { kind: 'fur', color: 0xdb9a42, under: 0xfbf5ea, edge: 0.3 });
const hamsterHead = coat('hamsterHead', 'fur', 0xdb9a42);
const hamsterWhite = surface('hamsterWhite', { kind: 'fur', color: 0xfbf5ea, fade: 0.08 });
const hamsterEar = coat('hamsterEar', 'soft', 0xc79a92);
const hamsterSkin = coat('hamsterSkin', 'soft', 0xf0b4ae);

export const arrivals3 = {
  seal: species('seal', {
    label: 'Robbe', group: 'Wassertiere', added: ADDED, coat: 'Kurzes, glattes graues Fell', body: seal,
    // A spindle that lies on its belly: thickest behind the shoulders, running out into the hind flippers, with the front
    // lifted on a neck that is as thick as the head.
    torso: torso({
      surface: seal, coat: 'Kurzes graues Fell mit dunklen Flecken, heller Bauch', chest: [0.54, 0.54], belly: [0.63, 0.58], rump: [0.38, 0.35], span: 0.95, tuck: 0.215, depth: [0.72, 1.0, 0.78], neck: [0, 0.3, 0.46], tailAt: [0, 0.0, -0.62],
      forms: ['Rund und speckig, vorn aufgerichtet', 'Dicke Spindel, liegt auf dem Bauch', 'Läuft schlank in die Hinterflossen aus'],
    }),
    head: skull({
      surface: sealFace, size: [0.3, 0.29, 0.3], at: [0, 0.5, 0.36], neck: [0.47, 0.38, 0.31], curve: [[0.0, 0.06], [0.0, 0.05], [0.0, 0.02]], form: 'Rund und glatt wie eine Kugel, ohne Ohrmuscheln', coat: 'Kurzes graues Fell', motion: 'Reckt sich neugierig',
      anchors: { eyesFront: [0.14, 0.13, 0.25], mouth: [0, -0.07, 0.27], nose: [0, 0.03, 0.36], ear: [0.27, 0.1, -0.06] },
    }),
    legs: {
      front: flipper('front', { color: SEAL_DARK, length: 0.78, wide: 0.3, out: [0.55, -0.5, -0.62], form: 'Kurze Vorderflosse, stützt den Körper beim Robben' }),
      hind: noLeg('Keine, die Hinterflossen bilden das Schwanzende'),
    },
    feet: { front: { style: 'flipper', size: 0.9, coat: 'Kurzes glattes Fell', form: 'Runde Paddelflosse' } },
    tail: flipperTail({ surface: seal, stem: [0.3, 0.11], length: 0.5, fins: 0.86, color: SEAL_DARK, tip: 0x484e56, form: 'Zwei Hinterflossen, die wie ein Fächer nach hinten zeigen', coat: 'Kurzes glattes Fell' }),
    ears: ['none', 0.4, 'Keine Ohrmuscheln, nur kleine Öffnungen', sealFace], nose: nose('button', black, 0.74, 'Breite Nase mit schmalen Nasenlöchern', 'Schwarz, feucht'),
    mouth: catMouth({ surface: sealPale, bridge: sealFace, width: 0.95, length: 0.34, high: 0.6, chin: 0.85, amplitude: 2, form: 'Kurze Schnauze mit dicken, hellen Schnurrhaarkissen', coat: 'Helles Fell', motion: 'Bellt und gähnt' }),
    eyes: eyes('front', 0.088, 0x1a1210, 0x5a616a, 'Sehr groß, dunkel und rund', { yaw: 28, bulge: 1.0, sunk: 0.1, frequency: 0.2, look: 'Dunkel und glänzend', glint: true }),
  }),
  sloth: species('sloth', {
    label: 'Faultier', group: 'Andere Säugetiere', added: ADDED, stance: 2, upright: 58, coat: 'Langes, zottiges graubraunes Fell mit grünem Schimmer', body: sloth,
    // A sack between very long arms: narrow shoulders, a round belly and hardly any hips.
    torso: torso({ surface: sloth, coat: 'Langes, zottiges Fell mit grünem Schimmer', chest: [0.38, 0.38], belly: [0.45, 0.45], rump: [0.4, 0.4], span: 0.6, depth: [0.48, 0.6, 0.48], neck: [0, 0.12, 0.3], tailAt: [0, -0.02, -0.38], forms: ['Schmale Schultern', 'Rund wie ein Sack, zottig', 'Rundlich, fast ohne Schwanz'] }),
    head: skull({
      surface: sloth, size: [0.35, 0.33, 0.27], at: [0, 0.2, 0.15], neck: [0.31, 0.28, 0.25], form: 'Rund, sitzt fast ohne Hals; flaches, helles Gesicht mit dunklen Augenstreifen', coat: 'Zottiges Fell, helles Gesicht', motion: 'Dreht sich ganz langsam',
      // A flat, round, pale face breaks through the fur. The stripes run from the eyes outwards and down and lie flat on it as marks, like the smile.
      extra: [ellipsoid('head', SLOTH_FACE[0], SLOTH_FACE[1], slothFace)],
      details: [1, -1].flatMap((side) => [
        // Few large, flat marks instead of many small ones: the stripe reads as one smooth patch and not as a row of ribs.
        ...faceLine('head', SLOTH_STRIPE, [[0.09 * side, 0.085, 0.42], [0.235 * side, -0.08, 0.36]], [16 * side, 52 * side], 9, [0.046, 0.042, 0.005]),
        ...faceLine('head', SLOTH_STRIPE, [[0.0, -0.15, 0.38], [0.08 * side, -0.145, 0.36], [0.15 * side, -0.12, 0.32], [0.2 * side, -0.07, 0.27]], [2 * side, 44 * side], 12, [0.022, 0.008, 0.004]),
      ]),
      anchors: { eyesFront: [0.105, 0.08, 0.34], mouth: [0, -0.075, 0.33], nose: [0, -0.01, 0.4], ear: [0.3, 0.12, -0.04] },
    }),
    legs: { front: SLOTH_ARM, hind: SLOTH_LEG },
    feet: {
      front: clawFoot({ surface: sloth, size: 1.3, nail: SLOTH_CLAW, hand: true, wrist: SLOTH_ARM.end?.radius ?? 0.06, coat: 'Zottiges Fell, helle Krallen', form: 'Drei sehr lange, gebogene Krallen wie Haken' }),
      hind: clawFoot({ surface: sloth, size: 1.2, nail: SLOTH_CLAW, claw: 0.8, wrist: SLOTH_LEG.end?.radius ?? 0.06, coat: 'Zottiges Fell, helle Krallen', form: 'Drei gebogene Krallen' }),
    },
    tail: tail('stub', { surface: sloth, size: 0.5, form: 'Winziger Stummel, im Fell verborgen', coat: 'Zottiges Fell' }),
    ears: ['round', 0.36, 'Winzig, im Fell verborgen', sloth], nose: nose('button', slothSkin, 0.5, 'Kleine, flache dunkle Nase', 'Dunkle, feuchte Haut'),
    mouth: muzzle({ surface: slothFace, width: 0.5, length: 0.15, pads: true, open: 0, amplitude: 1, frequency: 0.25, form: 'Sehr kurz und flach, breites Lächeln', coat: 'Helles Fell', motion: 'Kaut sehr langsam' }),
    eyes: eyes('front', 0.046, 0x1a100c, SLOTH_STRIPE, 'Klein, dunkel und schläfrig, mitten in den Augenstreifen', { yaw: 20, bulge: 0.95, frequency: 0.08, glint: true }),
  }),
  otter: species('otter', {
    label: 'Otter', group: 'Kleine Säugetiere', added: ADDED, coat: 'Dichtes, glattes braunes Fell', body: otter,
    // A long, supple roll on short legs: as thick at the shoulders as at the hips, with a back that arches a little.
    torso: torso({ surface: otter, coat: 'Dichtes braunes Fell, helle Kehle und Brust', chest: [0.36, 0.37], belly: [0.39, 0.39], rump: [0.39, 0.39], span: 1.2, tuck: 0.04, neck: [0, 0.14, 0.42], tailAt: [0, 0.04, -0.44], forms: ['Schlank, helle Brust', 'Lang und geschmeidig wie eine Rolle', 'Kräftig, geht ohne Absatz in den Schwanz über'] }),
    head: skull({
      surface: otterTop, size: [0.33, 0.24, 0.31], at: [0, 0.2, 0.5], neck: [0.34, 0.31, 0.27], form: 'Breit und flach, kleine Ohren weit hinten, helle Kehle', coat: 'Braunes Fell, helle Kehle und Wangen',
      // Throat and cheeks are pale up to below the eyes.
      extra: [ellipsoid('head', [0, -0.13, 0.1], [0.28, 0.15, 0.27], otterPale)],
      anchors: { eyesFront: [0.14, 0.11, 0.25], mouth: [0, -0.07, 0.27], nose: [0, 0.02, 0.38], ear: [0.29, 0.12, -0.1] },
    }),
    legs: { front: { style: 'sole', footSurface: otterSkin, form: 'Kurz und kräftig', thick: 1.0, reach: 0.42 }, hind: { style: 'sole', footSurface: otterSkin, form: 'Kurz und kräftig, große Füße', thick: 1.1, reach: 0.44 } },
    feet: {
      front: webPaw({ surface: otterSkin, size: 1.25, web: 0x5a4034, wrist: 0.06, coat: 'Dunkle Haut, Schwimmhäute', form: 'Runde Pfote mit Schwimmhäuten zwischen den Zehen' }),
      hind: webPaw({ surface: otterSkin, size: 1.4, web: 0x5a4034, long: 1.3, wrist: 0.06, coat: 'Dunkle Haut, Schwimmhäute', form: 'Großer Paddelfuß mit Schwimmhäuten' }),
    },
    tail: chainTail({ surface: otter, ...OTTER_TAIL, form: 'Lang, am Ansatz so dick wie der Körper, flach und spitz auslaufend', coat: 'Dichtes braunes Fell', motion: 'Steuert und rudert', amplitude: 9, frequency: 0.4 }),
    ears: ['round', 0.4, 'Klein und rund, liegen eng an', otterTop], nose: nose('button', black, 0.86, 'Große, breite schwarze Nase', 'Schwarz, feucht'),
    mouth: catMouth({ surface: otterPale, bridge: otterTop, width: 1.08, length: 0.33, high: 0.7, chin: 1.0, canine: 0.03, amplitude: 2, form: 'Breite, stumpfe Schnauze mit dicken hellen Schnurrhaarkissen', coat: 'Helles Fell', motion: 'Fiept und knackt Muscheln' }),
    eyes: eyes('front', 0.052, 0x1a100c, 0x4a3224, 'Klein, dunkel und munter', { yaw: 26, bulge: 1.0, glint: true }),
  }),
  redPanda: species('redPanda', {
    label: 'Roter Panda', group: 'Kleine Säugetiere', added: ADDED, coat: 'Dichtes rostrotes Fell', body: redPanda,
    // Round like a cat in a thick coat: red on top, black below and on the legs.
    torso: torso({ surface: redPanda, coat: 'Rostrotes Fell, schwarzer Bauch', chest: [0.42, 0.45], belly: [0.5, 0.5], rump: [0.5, 0.5], span: 0.64, tuck: 0.02, depth: [0.56, 0.7, 0.6], neck: [0, 0.1, 0.32], tailAt: [0, 0.1, -0.44], forms: ['Rostrot, schwarze Brust', 'Rundlich, schwarzer Bauch', 'Rund, trägt den dicken Schwanz'] }),
    head: skull({
      surface: redPandaFace, size: [0.39, 0.33, 0.32], at: [0, 0.14, 0.42], neck: [0.4, 0.36, 0.32], form: 'Breit und rund, weiße Maske mit rostroten Tränenstreifen', coat: 'Rostrotes Fell, weiße Wangen und Brauen',
      // White cheeks and a white dot above each eye; a rust stripe runs from the eye down to the corner of the mouth between them.
      // The cheeks are skin, so that they are round; one row of marks on each keeps its rim on the coarse grid.
      extra: [1, -1].map((side) => ellipsoid('head', [0.25 * side, -0.05, 0.14], [0.16, 0.13, 0.17], redPandaWhite)),
      details: [1, -1].flatMap((side) => [
        ...spot('head', PANDA_WHITE, [0.2 * side, -0.04, 0.3], [0.36 * side, -0.03, 0.12], [38 * side, 78 * side], 0.07, 12, 0.003),
        ...spot('head', PANDA_WHITE, [0.07 * side, 0.235, 0.28], [0.2 * side, 0.25, 0.2], [14 * side, 40 * side], 0.034, 8, 0.004),
        ...faceLine('head', PANDA_RUST, [[0.14 * side, 0.07, 0.3], [0.165 * side, 0.0, 0.29], [0.175 * side, -0.07, 0.27], [0.16 * side, -0.14, 0.25]], [26 * side, 36 * side], 12, [0.03, 0.028, 0.004]),
      ]),
      anchors: { eyesFront: [0.15, 0.13, 0.27], mouth: [0, -0.08, 0.29], nose: [0, 0.0, 0.4], ear: [0.27, 0.27, -0.04] },
    }),
    legs: { front: { style: 'paw', surface: redPandaDark, form: 'Kurz und kräftig, schwarz', thick: 1.2, reach: 0.5 }, hind: { style: 'paw', surface: redPandaDark, form: 'Kurz und kräftig, schwarz', thick: 1.25, reach: 0.52 } },
    feet: { front: { style: 'paw', size: 1.0, closed: true, surface: redPandaDark, coat: 'Schwarzes Fell bis unter die Sohlen', form: 'Runde, pelzige schwarze Pfote' } },
    tail: chainTail({ surface: redPanda, ...PANDA_TAIL, details: ringsAlong(PANDA_TAIL.points, PANDA_TAIL.radii, PANDA_RINGS), form: 'Lang und sehr buschig, hell geringelt mit dunkler Spitze', coat: 'Dichtes rostrotes Fell mit hellen Ringen', amplitude: 8, frequency: 0.4 }),
    ears: ['cat', 1.2, 'Groß und spitz, weiß gerandet', redPandaWhite, { back: 0xb8491b }], nose: nose('button', black, 0.6, 'Kleine schwarze Nase', 'Schwarz, feucht'),
    mouth: muzzle({ surface: redPandaWhite, width: 0.62, length: 0.34, pads: true, canine: 0.02, open: 0.2, amplitude: 2, frequency: 0.7, form: 'Kurze, weiße Schnauze', coat: 'Weißes Fell', motion: 'Knabbert Bambus' }),
    eyes: eyes('front', 0.056, 0x1a100c, 0x5a2a14, 'Dunkel und rund, unter weißen Brauenflecken', { yaw: 22, bulge: 1.0, glint: true }),
  }),
  bee: species('bee', {
    label: 'Biene', group: 'Insekten und Krebse', added: ADDED, coat: 'Dichter gelbbrauner Pelz', body: bee,
    // A round, furry chest between a small head and a hind body that is the largest part of the animal.
    torso: torso({ surface: bee, coat: 'Dichter gelbbrauner Pelz', chest: [0.4, 0.4], belly: [0.38, 0.37], rump: [0.3, 0.3], span: 0.26, depth: [0.44, 0.4, 0.3], neck: [0, 0.0, 0.34], tailAt: [0, 0.0, -0.18], forms: ['Runder, pelziger Brustkorb', 'Kurz und rund, mit dem mittleren Beinpaar', 'Schmale Taille vor dem Hinterleib'], back: { details: spareLegs(0x2a211d, [[0.08, 0.76]], 0.92, 0.028) } }),
    head: skull({ surface: beeHead, size: [0.29, 0.29, 0.27], at: [0, 0.02, 0.28], neck: [0.19, 0.18, 0.17], form: 'Kugelrund und pelzig, mit großen runden Augen und rosa Bäckchen', coat: 'Goldgelber Flaum', motion: 'Nickt beim Sammeln',
      // Rosy cheeks and a small smile below the eyes: flat marks that keep their rims in both modes.
      details: [...[1, -1].map((side) => ({ kind: 'stud' as const, bone: 'head', color: 0xf0907c, from: [0.13 * side, -0.085, 0.2] as Vec3, yaw: 30 * side, radii: [0.042, 0.03, 0.004] as Vec3 })), ...faceLine('head', BEE_BLACK, [[-0.06, -0.125, 0.24], [-0.03, -0.145, 0.25], [0.03, -0.145, 0.25], [0.06, -0.125, 0.24]], [-14, 14], 9, [0.014, 0.007, 0.004])],
      anchors: { eyesFront: [0.14, 0.06, 0.2], brow: [0, 0.16, 0.12], mouth: [0, -0.14, 0.27], nose: [0, -0.08, 0.3] } }),
    legs: {
      front: { style: 'insect', form: 'Kurz, dünn und geknickt', thick: 0.95, reach: 0.25, footSurface: beeLeg, motion: 'Tippeln' },
      hind: { style: 'insect', form: 'Kurz und geknickt, mit Körbchen für Blütenstaub', thick: 1.05, reach: 0.25, footSurface: beeLeg, motion: 'Tippeln' },
    },
    feet: { front: { style: 'insect', size: 0.8, nail: 0x1d1715, surface: beeLeg, coat: 'Glatter Panzer', form: 'Winziger Hakenfuß' } },
    tail: abdomen({ surface: beeYellow, dark: BEE_BLACK, ...BEE_TAIL, bands: BEE_BANDS, details: [sting('seg3', BEE_TAIL.points[4], 0.16, BEE_BLACK)], form: 'Dicker, runder Hinterleib mit gelben und schwarzen Ringen und kleinem Stachel', coat: 'Glatter, kurzer Pelz, gelb-schwarz geringelt', motion: 'Pumpt beim Atmen' }),
    ears: ['none', 0.5, 'Keine', beeHead], nose: sipNose(beeLeg, 0.5, 'Kurzer Rüssel zum Nektarsaugen', 'Glatt und biegsam'),
    mouth: palps(beeHead, [], 0.75, 'Winzig, unter dem Rüssel verborgen', 'Dunkler Flaum', 'Tastet'),
    eyes: eyes('front', 0.118, 0x1c1512, 0x1c1512, 'Sehr große, runde offene Augen mit hellem Glanzpunkt', { yaw: 30, frequency: 0.02, look: 'Dunkel und glänzend', bulge: 0.95, plain: true, glint: true }),
    horns: antennae([{ color: 0x2a211d, points: [[0.06, -0.05, 0.02], [0.11, 0.12, 0.12], [0.15, 0.25, 0.22], [0.2, 0.28, 0.38], [0.24, 0.25, 0.5]], radii: [0.02, 0.019, 0.021, 0.02, 0.022] }], 'Kurze, geknickte Fühler', 'Glatt, dunkel'),
    wings: clearWings({ color: 0xcfe0ec, tint: 0xf2f8fc, vein: 0x6a5a4c, size: 1.45, form: 'Vier durchsichtige Flügel mit feinen Adern', coat: 'Dünne, klare Haut' }),
  }),
  ladybug: species('ladybug', {
    label: 'Marienkäfer', group: 'Insekten und Krebse', added: ADDED, coat: 'Glatter schwarzer Panzer', body: ladybug,
    // Low and flat below the dome of the wing cases, which is the whole outline.
    torso: torso({ surface: ladybug, coat: 'Glatter schwarzer Panzer', chest: [0.48, 0.33], belly: [0.56, 0.36], rump: [0.48, 0.32], span: 0.3, tuck: -0.04, depth: [0.36, 0.5, 0.4], neck: [0, 0.0, 0.28], tailAt: [0, -0.04, -0.2], forms: ['Flach, schwarz', 'Flach und breit, mit dem mittleren Beinpaar', 'Flach, unter den Deckflügeln verborgen'], back: { details: spareLegs(LADY_BLACK, [[0.06, 0.82]], 0.74, 0.03) } }),
    head: skull({
      surface: ladybug, size: [0.21, 0.16, 0.15], at: [0, -0.08, 0.26], neck: [0.36, 0.25, 0.19], form: 'Klein und schwarz, mit zwei weißen Flecken, sitzt unter einem breiten Halsschild', coat: 'Glatter schwarzer Panzer, weiße Flecken',
      // The white patches beside the eyes, which make the face friendly: one flat mark each, so that the rim is smooth.
      details: [1, -1].map((side) => ({ kind: 'stud' as const, bone: 'head', color: LADY_WHITE, from: [0.14 * side, 0.075, 0.09] as Vec3, yaw: 48 * side, radii: [0.065, 0.05, 0.005] as Vec3 })),
      anchors: { eyesFront: [0.105, 0.0, 0.13], brow: [0, 0.07, 0.1], mouth: [0, -0.09, 0.12], nose: [0, -0.03, 0.16] },
    }),
    legs: {
      front: { style: 'insect', form: 'Sehr kurz, dünn und geknickt', thick: 0.85, reach: 0.36, footSurface: ladybug, motion: 'Krabbeln' },
      hind: { style: 'insect', form: 'Sehr kurz, dünn und geknickt', thick: 0.85, reach: 0.36, footSurface: ladybug, motion: 'Krabbeln' },
    },
    feet: { front: { style: 'insect', size: 0.7, nail: LADY_BLACK, surface: ladybug, coat: 'Glatter Panzer', form: 'Winziger Hakenfuß' } },
    tail: tail('none', { surface: ladybug, form: 'Keiner', coat: '–' }),
    ears: ['none', 0.5, 'Keine', ladybug], nose: nose('nostrils', ladybug, 0.14, 'Keine, er riecht mit den Fühlern', 'Glatter Panzer'),
    mouth: palps(ladybug, [{ points: [[0.03, -0.02, 0.04], [0.05, -0.05, 0.1], [0.04, -0.09, 0.13]], radii: [0.018, 0.016, 0.012] }], 0.7, 'Kleine Kauwerkzeuge mit kurzen Tastern', 'Glatter Panzer', 'Kaut und tastet'),
    eyes: eyes('front', 0.06, 0x141012, LADY_BLACK, 'Kleine, dunkle Knopfaugen mit Glanzpunkt', { yaw: 32, frequency: 0.02, look: 'Dunkel und glänzend', bulge: 0.95, plain: true, glint: true }),
    horns: antennae([{ color: 0x2a2422, points: [[0.07, -0.03, 0.02], [0.13, 0.08, 0.08], [0.2, 0.17, 0.13], [0.25, 0.22, 0.16]], radii: [0.014, 0.013, 0.016, 0.026] }], 'Kurze Fühler mit kleinen Keulen', 'Glatt, dunkel'),
    wings: shellWings({ color: LADY_RED, spots: LADY_BLACK, clear: 0xe4ecf0, vein: 0x6a5a4c, size: [0.74, 0.92, 1.75], middle: 0.44, ahead: 0.4, drop: 0.55, form: 'Rote, halbkugelige Deckflügel mit schwarzen Punkten, darunter durchsichtige Flügel', coat: 'Glänzend rote Deckflügel mit schwarzen Punkten' }),
  }),
  guineaPig: wearing(species('guineaPig', {
    label: 'Meerschweinchen', group: 'Kleine Säugetiere', added: ADDED, coat: 'Glattes, dreifarbig geschecktes Fell', body: guineaPig,
    // A loaf: one long, round body without neck, waist or tail, on legs that hardly show.
    torso: (() => {
      const t = torso({ surface: guineaPig, coat: 'Weißes Fell mit orangen Flecken', chest: [0.47, 0.47], belly: [0.55, 0.53], rump: [0.53, 0.52], span: 0.72, tuck: 0.03, depth: [0.58, 0.78, 0.62], neck: [0, 0.0, 0.3], tailAt: [0, -0.1, -0.5], forms: ['Rund, geht ohne Hals in den Kopf über', 'Länglicher, runder Laib', 'Rund, ohne Schwanz'] });
      return { ...t, rump: { ...t.rump, surface: guineaPigRump, traits: { ...t.rump.traits, surface: 'Weißes Fell mit schwarzen Flecken' } } };
    })(),
    head: skull({
      surface: guineaPigHead, size: [0.37, 0.35, 0.36], at: [0, 0.0, 0.36], neck: [0.45, 0.43, 0.4], form: 'Groß und stumpf, mit weißer Blesse, sitzt ohne Hals am Körper', coat: 'Oranges Fell, weiße Blesse',
      // The blaze: white fur from between the ears down to the white of the snout.
      extra: [ellipsoid('head', [0, 0.17, 0.2], [0.085, 0.27, 0.25], guineaPigWhite)],
      anchors: { eyesSide: [0.19, 0.12, 0.2], mouth: [0, -0.1, 0.3], nose: [0, -0.02, 0.42], ear: [0.29, 0.2, 0.04] },
    }),
    legs: { front: { style: 'sole', surface: guineaPigWhite, footSurface: guineaPigSkin, form: 'Sehr kurz, kaum zu sehen', thick: 0.85, reach: 0.4 }, hind: { style: 'sole', surface: guineaPigWhite, footSurface: guineaPigSkin, form: 'Sehr kurz, kaum zu sehen', thick: 0.95, reach: 0.4 } },
    feet: { front: { style: 'mouseHand', size: 0.8, nail: 0xe9cfc8, surface: guineaPigSkin, coat: 'Rosa Haut', form: 'Kleine Pfote mit vier Zehen' }, hind: { style: 'mouseFoot', size: 0.75, nail: 0xe9cfc8, surface: guineaPigSkin, coat: 'Rosa Haut', form: 'Kleiner Fuß mit drei Zehen' } },
    tail: tail('none', { surface: guineaPigRump, form: 'Keiner', coat: '–' }),
    ears: ['none', 1, '', guineaPigEar], nose: nose('button', pink, 0.5, 'Kleine rosa Nase', 'Rosa, feucht'),
    mouth: muzzle({ surface: guineaPigWhite, width: 0.84, length: 0.3, pads: true, open: 0.2, amplitude: 1.5, frequency: 2.2, form: 'Kurz, breit und stumpf, Nagezähne', coat: 'Weißes Fell', motion: 'Mümmelt und quiekt' }),
    eyes: eyes('side', 0.07, 0x120c0a, 0x8a5a2a, 'Dunkle, glänzende Knopfaugen', { yaw: 64, bulge: 1.0, glint: true }),
  }), (() => { const ear = petalEar(guineaPigEar, 1.15, 0xd9a09a, 'Dünn und rund wie ein Blütenblatt, hängt seitlich', 'Dünne, fast nackte Haut'); return { earLeft: ear, earRight: ear }; })()),
  hamster: species('hamster', {
    label: 'Hamster', group: 'Kleine Säugetiere', added: ADDED, coat: 'Weiches goldbraunes Fell', body: hamster,
    // A ball: as high and as wide as it is long, with a head that is a third of the animal.
    torso: torso({ surface: hamster, coat: 'Goldbraunes Fell, weißer Bauch', chest: [0.47, 0.49], belly: [0.58, 0.6], rump: [0.56, 0.58], span: 0.36, tuck: 0.03, depth: [0.5, 0.56, 0.52], neck: [0, 0.02, 0.26], tailAt: [0, -0.16, -0.46], forms: ['Rund, weiße Brust', 'Kugelrund, weißer Bauch', 'Rund und breit'], back: { shapes: [ellipsoid('spine', [0, 0.16, -0.1], [0.5, 0.5, 0.5])] } }),
    head: skull({
      surface: hamsterHead, size: [0.39, 0.36, 0.35], at: [0, 0.06, 0.32], neck: [0.47, 0.45, 0.4], form: 'Groß und rund, dicke weiße Backentaschen', coat: 'Goldbraunes Fell, weiße Backen',
      // The pouches: wider than the skull and white, so that the face is broadest below the eyes.
      extra: [1, -1].map((side) => ellipsoid('head', [0.28 * side, -0.1, 0.13], [0.2, 0.2, 0.21], hamsterWhite)),
      anchors: { eyesSide: [0.2, 0.13, 0.22], mouth: [0, -0.07, 0.3], nose: [0, 0.01, 0.38], ear: [0.27, 0.33, -0.03] },
    }),
    legs: { front: { style: 'sole', surface: hamsterWhite, footSurface: hamsterSkin, form: 'Winzig, rosa Händchen', thick: 0.75, reach: 0.34 }, hind: { style: 'sole', surface: hamster, footSurface: hamsterSkin, form: 'Kurz, rosa Füßchen', thick: 0.85, reach: 0.34 } },
    feet: { front: { style: 'mouseHand', size: 0.85, nail: 0xf0d6d0, surface: hamsterSkin, coat: 'Rosa Haut', form: 'Rosa Händchen mit vier Fingern' }, hind: { style: 'mouseFoot', size: 0.7, nail: 0xf0d6d0, surface: hamsterSkin, coat: 'Rosa Haut', form: 'Rosa Füßchen' } },
    tail: tail('stub', { surface: hamsterWhite, size: 0.4, form: 'Winziger Stummel', coat: 'Kurzes helles Fell', motion: 'Unbewegt' }),
    ears: ['round', 0.9, 'Klein und rund, stehen ab, dünn und graurosa', hamsterEar], nose: nose('button', pink, 0.42, 'Kleine rosa Nase', 'Rosa, feucht'),
    mouth: catMouth({ surface: hamsterWhite, bridge: hamsterHead, width: 0.5, length: 0.2, high: 0.7, chin: 0.6, hinge: 0.5, amplitude: 1.5, frequency: 2.4, form: 'Winzig und geschlossen, zwischen dicken Backen', coat: 'Weißes Fell', motion: 'Knabbert und hamstert' }),
    eyes: eyes('side', 0.096, 0x120c0a, 0x9a6a30, 'Große, schwarze Knopfaugen', { yaw: 60, bulge: 1.0, glint: true }),
  }),
};
