import { beak, bentBeak, slimBeak, eyes, muzzle, nose, skull, wideMouth } from './build/head';
import { nothing, tail, torso } from './build/body';
import { antennae, butterflyWings, coiledNose, palps, plateTail, spikeNose } from './build/insects';
import { featherTail, wings } from './build/wings';
import { beakDark, birdLegs, birdNose, black, coat, crest, ellipsoid, species } from './recipe';
import { surface } from './surfaces';
import { foot, type FootOptions } from './build/feet';
import type { DetailDef, SpeciesDef, Vec3 } from './types';

/* Species that each bring forms of their own which no other one has. */

const ADDED = '2026-12-26';

const roo = coat('roo', 'fur', 0xa8703f, 0xe9d8bd);
const rooPale = coat('rooPale', 'fur', 0xdcc39c);
const hedgehog = coat('hedgehog', 'fur', 0x9a7a55, 0xd9c29c);
const hedgehogFace = coat('hedgehogFace', 'fur', 0xcfb68e);
const hedgehogSkin = coat('hedgehogSkin', 'soft', 0x6d5647);
// Soft plumage reads as fur: the relief of feathers draws a net over a round body.
const owl = coat('owl', 'fur', 0x86592f, 0xc79f6c, ['spots', 0x4a2f1a]);
const owlFace = surface('owlFace', { kind: 'fur', color: 0xf0dfbd, fade: 0.06 });
const owlLeg = coat('owlLeg', 'feathers', 0xd9bf92);
const owlRim = surface('owlRim', { kind: 'feathers', color: 0x3f2817, fade: 0.05 });
const talonGrey = surface('talonGrey', { kind: 'scales', color: 0xb59b72 });
const flamingo = coat('flamingo', 'feathers', 0xf0809a, 0xf7b3bf);
const flamingoLeg = surface('flamingoLeg', { kind: 'scales', color: 0xe8788c });
const flamingoBeak = surface('flamingoBeak', { kind: 'smooth', color: 0xf2d3c4 });
const peacock = coat('peacock', 'feathers', 0x1f4fb8, 0x173a8c);
const peacockBack = coat('peacockBack', 'feathers', 0x2f8f5a, 0x1f3f7c);
const peacockFace = surface('peacockFace', { kind: 'soft', color: 0xf4f2ec, fade: 0.05 });
const peacockLeg = surface('peacockLeg', { kind: 'scales', color: 0x8d8275 });
const chameleon = coat('chameleon', 'scales', 0x5fae3a, 0xc6d67a, ['stripes', 0x3f9a7c]);
const chameleonPale = coat('chameleonPale', 'scales', 0x86bf4a);
const butterfly = coat('butterfly', 'fur', 0x2e2622, 0x4a3a30);
// Soft brown down: a smooth black head with black eyes looked eerie from close by.
const butterflyHead = coat('butterflyHead', 'fur', 0x6b5443, 0x7d6552);
const butterflyLeg = surface('butterflyLeg', { kind: 'smooth', color: 0x3a2c24 });
const lobster = surface('lobster', { kind: 'moist', color: 0xb8321f, under: 0xe08a5a, pattern: { kind: 'spots', color: 0xa12a1a }, fade: 0.2 });
const lobsterLeg = surface('lobsterLeg', { kind: 'moist', color: 0xc9482c });

/** Young kangaroo that looks out of the pouch; `spine` carries it. In the coordinates of the belly: down is out, forwards is up while standing. */
function joey(): DetailDef[] {
  const fur = 0xc08a55;
  const ear = (side: number): DetailDef => ({ kind: 'limb', bone: 'spine', color: fur, flat: 2.1, points: [[0.08 * side, -0.86, 0.5], [0.13 * side, -0.87, 0.64], [0.16 * side, -0.9, 0.8]], radii: [0.03, 0.042, 0.014] });
  return [
    { kind: 'limb', bone: 'spine', color: fur, points: [[0, -0.42, 0.12], [0, -0.64, 0.3], [0, -0.82, 0.44], [0, -0.98, 0.45], [0, -1.12, 0.4]], radii: [0.15, 0.15, 0.17, 0.125, 0.065] },
    ear(1), ear(-1),
    { kind: 'ball', bone: 'spine', color: 0x1b191b, center: [0, -1.18, 0.4], radii: [0.045, 0.036, 0.036] },
    ...[1, -1].map((side): DetailDef => ({ kind: 'ball', bone: 'spine', color: 0x120d0a, center: [0.128 * side, -0.94, 0.5], radii: [0.034, 0.04, 0.04] })),
    // Paws on the rim of the pouch.
    ...[1, -1].map((side): DetailDef => ({ kind: 'limb', bone: 'spine', color: fur, points: [[0.12 * side, -0.6, 0.24], [0.16 * side, -0.82, 0.27], [0.155 * side, -0.88, 0.18]], radii: [0.05, 0.044, 0.04] })),
  ];
}

/** Crown of a peacock: stalks with a small fan at their ends. */
const crown = (): DetailDef[] => [-2, -1, 0, 1, 2].flatMap((i): DetailDef[] => {
  const end: Vec3 = [0.05 * i, 0.46 - 0.012 * i * i, -0.06 - 0.02 * Math.abs(i)];
  return [
    { kind: 'tube', bone: 'head', color: 0x1a2a5c, points: [[0.012 * i, 0.16, 0.0], [0.03 * i, 0.32, -0.04], end], radii: [0.009, 0.008, 0.007] },
    { kind: 'ball', bone: 'head', color: 0x2f6fe0, center: end, radii: [0.03, 0.045, 0.022] },
  ];
});

/**
 * Legs that only hang on the belly and carry nothing: an animal stands on four legs at most, but an insect has six
 * and a lobster ten. They end just above the ground. `hips` are [depth, reach to the side] in metres from the middle of the belly.
 */
/** `hips` are [place along the body, reach to the side, how far the foot stands ahead of its hip]. */
const idleLegs = (color: number, hips: readonly (readonly [number, number, number?])[], drop: number, thick: number): DetailDef[] => hips.flatMap(([z, out, fan = 0]) => [1, -1].map((side): DetailDef => ({
  kind: 'limb', bone: 'spine', color, gloss: 0.3,
  // Up to a knee that stands off the body, then steeply down: a straight leg is a stick.
  points: [[0.1 * side, -0.16, z], [0.42 * out * side, 0.04, z + 0.08], [0.72 * out * side, 0.08, z + 0.14], [0.9 * out * side, -0.5 * drop, z + 0.02 + 0.6 * fan], [out * side, -drop, z - 0.14 + fan]],
  radii: [thick, thick * 0.95, thick * 0.85, thick * 0.6, thick * 0.3],
})));

const LOBSTER_CLAW: FootOptions = { style: 'pincer', size: 2.4, raise: 24, nail: 0xf0d8b8, surface: 'lobsterLeg', coat: 'Glatter Panzer', form: 'Große Schere mit gezähnten Kanten, weit geöffnet' };
/** A lobster carries one claw higher than the other, so that both show from the side. */
const unevenClaws = (def: SpeciesDef): SpeciesDef => ({
  ...def,
  parts: { ...def.parts, footFrontRight: foot({ ...LOBSTER_CLAW, raise: 32 }, def.parts.legFrontRight.end?.radius ?? 0.06) },
});

export const newcomers = {
  kangaroo: species('kangaroo', {
    label: 'Känguru', group: 'Andere Säugetiere', added: ADDED, stance: 2, upright: 48, coat: 'Rotbraunes Fell', body: roo,
    torso: torso({
      surface: roo, coat: 'Rotbraunes Fell', chest: [0.34, 0.38], belly: [0.45, 0.47], rump: [0.52, 0.55], span: 0.72, neck: [0, 0.16, 0.34], tailAt: [0, 0.02, -0.36],
      forms: ['Schmal', 'Mit Beutel, aus dem ein Junges schaut', 'Schwer und sprungkräftig'],
      back: { shapes: [ellipsoid('spine', [0, -0.42, 0.02], [0.32, 0.33, 0.32], rooPale)], details: joey() },
    }),
    head: skull({ surface: roo, size: [0.25, 0.27, 0.33], at: [0, 0.36, 0.4], neck: [0.29, 0.23, 0.2], form: 'Schmal, sanftes Rehgesicht', coat: 'Rotbraunes Fell' }),
    legs: {
      front: { style: 'hopper', form: 'Kurze Ärmchen', thick: 0.8, reach: 0.8, armLength: 0.58 },
      hind: { style: 'hopper', form: 'Gewaltige Sprungbeine', thick: 1, reach: 0.72, motion: 'Hüpfen beidbeinig', tone: 0.6 },
    },
    feet: { front: { style: 'mouseHand', size: 1.0, nail: 0x211b18, claw: 1, form: 'Händchen mit dunklen Krallen' }, hind: { style: 'kangaroo', size: 1.05, nail: 0x211b18, form: 'Sehr langer Sprungfuß, eine große Zehe' } },
    tail: tail('prop', { surface: roo, form: 'Dicker Stützschwanz bis zum Boden', coat: 'Rotbraunes Fell', motion: 'Stützt beim Stehen, wippt schwer' }),
    ears: ['leaf', 0.85, 'Groß, löffelförmig aufgestellt'], nose: nose('button', black, 0.9, 'Breiter Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: rooPale, width: 0.62, length: 0.62, open: 0, amplitude: 2.5, frequency: 1.4, form: 'Schmales, weiches Maul', coat: 'Helles Fell', motion: 'Kaut Gras' }),
    eyes: eyes('side', 0.075, 0x20130b, 0x7c4a28, 'Groß und dunkel'),
  }),
  hedgehog: species('hedgehog', {
    label: 'Igel', group: 'Kleine Säugetiere', added: ADDED, coat: 'Struppiges Fell', body: hedgehog,
    torso: torso({ surface: hedgehog, coat: 'Struppiges Fell unter Stacheln', chest: [0.54, 0.58], belly: [0.66, 0.74], rump: [0.56, 0.6], span: 0.5, tuck: -0.05, depth: [0.62, 0.84, 0.64], neck: [0, -0.06, 0.24], tailAt: [0, -0.1, -0.4], forms: ['Rund', 'Halbkugel, kann sich einrollen', 'Rund'] }),
    head: skull({ surface: hedgehogFace, size: [0.29, 0.28, 0.3], at: [0, -0.02, 0.36], neck: [0.42, 0.36, 0.3], form: 'Klein und spitz, helles Gesicht', coat: 'Helles, kurzes Fell' }),
    legs: { front: { style: 'sole', surface: hedgehog, footSurface: hedgehogSkin, form: 'Kurze Stummelbeine', thick: 0.75, reach: 0.4 }, hind: { style: 'sole', surface: hedgehog, footSurface: hedgehogSkin, form: 'Kurze Stummelbeine', thick: 0.8, reach: 0.4 } },
    feet: { front: { style: 'mouseHand', size: 0.95, nail: 0x211b18, surface: hedgehogSkin, coat: 'Dunkle Haut', form: 'Kleine Grabpfote' }, hind: { style: 'mouseFoot', size: 0.85, nail: 0x211b18, surface: hedgehogSkin, coat: 'Dunkle Haut', form: 'Schmale Sohle, fünf Zehen' } },
    tail: tail('stub', { surface: hedgehog, size: 0.5, form: 'Winziger Stummel', coat: 'Struppiges Fell' }),
    ears: ['round', 0.72, 'Klein, rund, am Rand der Stacheln', hedgehogSkin], nose: nose('leather', black, 0.42, 'Schwarze Stupsnase, immer in Bewegung', 'Schwarz, feucht'),
    mouth: muzzle({ surface: hedgehogFace, width: 0.52, length: 0.5, canine: 0.02, open: 2, amplitude: 2, frequency: 1.8, form: 'Lange, spitze Schnauze', coat: 'Helles, kurzes Fell', motion: 'Schmatzt leise' }),
    eyes: eyes('side', 0.06, 0x0f0b0a, 0xa98f68, 'Schwarze Knopfaugen', { yaw: 58 }),
  }),
  owl: species('owl', {
    label: 'Eule', group: 'Vögel', added: ADDED, stance: 2, upright: 76, coat: 'Weiche, gefleckte Federn', body: owl,
    // Squat: about one and a half times as high as wide, and the head as wide as the body.
    torso: torso({ surface: owl, coat: 'Weiche, gefleckte Federn', chest: [0.52, 0.5], belly: [0.52, 0.54], rump: [0.44, 0.46], span: 0.12, depth: [0.48, 0.58, 0.5], neck: [0, 0.1, 0.22], tailAt: [0, -0.1, -0.36], forms: ['Breit und flauschig', 'Rund wie ein Ei', 'Rund, läuft schmal zu'] }),
    // The head sits in front of the body on a neck that draws in, so that the face stands out in the outline from the side.
    head: skull({
      surface: owl, size: [0.52, 0.46, 0.46], at: [0, 0.34, 0.12], neck: [0.47, 0.47, 0.45], form: 'Sehr groß und rund, Gesichtsschleier bis um die Kopfseiten', coat: 'Heller Gesichtsschleier, dunkel gerandet', motion: 'Dreht sich weit',
      // One wide, shallow dish across the whole front that reaches around the sides of the head, a dark rim behind it,
      // and two rounder discs around the eyes on it.
      extra: [
        ellipsoid('head', [0, 0.07, 0.3], [0.47, 0.42, 0.34], owlFace), ellipsoid('head', [0, 0.09, 0.17], [0.56, 0.5, 0.32], owlRim),
        ...[1, -1].map((side) => ellipsoid('head', [0.2 * side, 0.1, 0.42], [0.24, 0.26, 0.2], owlFace)),
      ],
      anchors: { eyesFront: [0.2, 0.12, 0.36], eyesSide: [0.2, 0.12, 0.36], mouth: [0, -0.05, 0.62], ear: [0.3, 0.38, 0.02] },
    }),
    legs: birdLegs('Kurz, bis zu den Zehen befiedert', 0.85, 0.34, owl, owlLeg),
    feet: { front: { style: 'talon', size: 1.0, nail: 0x1b1714, surface: talonGrey, coat: 'Helle Schuppen', form: 'Befiederter Greiffuß, dunkle Dolchkrallen' } },
    tail: featherTail('fan', { surface: owl, size: 0.8, color: 0x7a5230, tip: 0xc9a877, form: 'Kurzer, gerundeter Fächer', coat: 'Gebänderte Federn' }),
    ears: ['tuft', 1.1, 'Federohren', owl], nose: birdNose(beakDark),
    mouth: beak({ surface: beakDark, length: 0.12, width: 0.075, hook: 0.13, deep: 1.2, chin: owlFace, form: 'Kleiner Hakenschnabel zwischen den Augen', open: 0, hinge: 0.1 }),
    eyes: eyes('front', 0.155, 0xf0a020, 0xcdb084, 'Groß, orange, beide nach vorn im Schleier', { yaw: 24, look: 'Große runde Pupille', frequency: 0.12, bulge: 0.85, sunk: 0.12 }),
    wings: wings('short', 0x7a5230, 0x3f2a18, 1.3, 'Große, lautlose Schwingen, decken die Flanke', 'Weiche, dunkel gebänderte Federn', 'tucked', 30),
  }),
  flamingo: species('flamingo', {
    label: 'Flamingo', group: 'Vögel', added: ADDED, stance: 2, upright: 14, coat: 'Rosa Federn', body: flamingo,
    torso: torso({ surface: flamingo, coat: 'Rosa Federn', chest: [0.36, 0.4], belly: [0.41, 0.45], rump: [0.32, 0.33], span: 0.4, depth: [0.6, 0.72, 0.6], neck: [0, 0.04, 0.42], tailAt: [0, 0.08, -0.6], forms: ['Schmal, leicht gewölbt', 'Oval, reicht hinter die Beine', 'Spitz zulaufend'], back: { shapes: [ellipsoid('spine', [0, 0.06, -0.72], [0.29, 0.28, 0.56])] } }),
    head: skull({
      surface: flamingo, size: [0.16, 0.17, 0.2], at: [0, 1.42, 0.52], neck: [0.16, 0.115, 0.11], curve: [[-0.16, 0.42], [0.0, 0.24], [0.28, -0.26]], form: 'Klein auf langem, S-förmigem Hals', coat: 'Rosa Federn',
    }),
    legs: { front: birdLegs('', 1, 1, flamingo)!.front, hind: { style: 'stilt', form: 'Dünne, sehr lange Stelzenbeine', thick: 0.92, reach: 1.12, footSurface: flamingoLeg, motion: 'Schreiten bedächtig', gloss: 0.1 } },
    feet: { front: { style: 'webbed', size: 0.95, nail: 0x5a2f38, surface: flamingoLeg, coat: 'Rosa Schuppen', form: 'Schwimmfuß mit drei langen Zehen' } },
    tail: featherTail('wedge', { surface: flamingo, size: 0.95, color: 0xf0809a, tip: 0xf7a9b8, form: 'Kurze Schwanzfedern', coat: 'Rosa Federn' }),
    ears: ['none', 0.7, 'Unter Federn verborgen'], nose: birdNose(flamingoBeak),
    mouth: bentBeak({ surface: flamingoBeak, tip: 0x1d1a1c, length: 0.42, width: 0.085, bend: 0.24, form: 'Dicker Schnabel, in der Mitte nach unten geknickt, schwarze Spitze', coat: 'Glattes, helles Horn' }),
    eyes: eyes('side', 0.045, 0xf0d860, 0xe0708a, 'Klein, hellgelb'),
    wings: wings('short', 0xf28aa2, 0xe2506f, 1.0, 'Anliegend, kräftig rosa', 'Rosa und rote Federn', 'tucked', 20),
  }),
  peacock: species('peacock', {
    label: 'Pfau', group: 'Vögel', added: ADDED, stance: 2, upright: 26, coat: 'Leuchtend blaue Federn', body: peacock,
    torso: (() => {
      const t = torso({ surface: peacock, coat: 'Leuchtend blaue Federn', chest: [0.38, 0.42], belly: [0.4, 0.44], rump: [0.33, 0.35], span: 0.48, neck: [0, 0.12, 0.34], tailAt: [0, 0.08, -0.34], forms: ['Gewölbt', 'Oval', 'Schmal'] });
      return { ...t, belly: { ...t.belly, surface: peacockBack, traits: { ...t.belly.traits, surface: 'Grün schillernde Federn' } }, rump: { ...t.rump, surface: peacockBack, traits: { ...t.rump.traits, surface: 'Grün schillernde Federn' } } };
    })(),
    head: skull({
      surface: peacock, size: [0.17, 0.17, 0.2], at: [0, 0.98, 0.3], neck: [0.27, 0.15, 0.12], curve: [[-0.06, 0.1], [0.02, 0.05], [0.04, -0.03]], form: 'Klein mit Federkrone, schlanker Hals', coat: 'Blaue Federn, weißes Augenfeld', motion: 'Ruckt beim Gehen',
      extra: [1, -1].map((side) => ellipsoid('head', [0.1 * side, 0.05, 0.12], [0.075, 0.075, 0.1], peacockFace)), details: crown(),
    }),
    legs: { front: birdLegs('', 1, 1, peacock)!.front, hind: { style: 'stilt', form: 'Schlanke Laufbeine', thick: 1.35, reach: 0.72, surface: peacockBack, footSurface: peacockLeg, gloss: 0.1 } },
    feet: { front: { style: 'chicken', size: 0.95, surface: peacockLeg, coat: 'Graue Schuppen', form: 'Laufvogelfuß, vier Zehen' } },
    tail: featherTail('wheel', { surface: peacockBack, size: 1.1, color: 0x2f7a46, tip: 0x8aa83a, form: 'Aufgeschlagenes Rad mit Augenflecken', coat: 'Schillernde Schleppfedern', motion: 'Zittert und raschelt' }),
    ears: ['none', 0.7, 'Unter Federn verborgen'], nose: birdNose(peacock),
    mouth: slimBeak({ surface: peacock, color: 0xb3a48e, length: 0.24, width: 0.062, hook: 0.05, open: 0.5, form: 'Schlanker, leicht gebogener Schnabel' }),
    eyes: eyes('side', 0.045, 0x2a1810, 0x2b4fa8, 'Dunkel im weißen Feld'),
    wings: wings('short', 0xb08a5a, 0x5a3a20, 1.0, 'Kurz, braun gebändert', 'Braune und rostrote Federn', 'tucked', 24),
  }),
  chameleon: species('chameleon', {
    label: 'Chamäleon', group: 'Reptilien und Frösche', added: ADDED, coat: 'Körnige grüne Schuppen', body: chameleon,
    torso: torso({
      surface: chameleon, coat: 'Körnige Schuppen, türkise Flecken', chest: [0.3, 0.46], belly: [0.33, 0.6], rump: [0.28, 0.42], span: 0.8, tuck: 0.16, depth: [0.6, 0.95, 0.6], neck: [0, 0.08, 0.3], tailAt: [0, 0.06, -0.36], forms: ['Schmal', 'Hochkant, Rücken im Bogen', 'Schmal'],
      back: { details: Array.from({ length: 15 }, (_, i): DetailDef => { const z = 0.86 - i * 0.117; const y = 0.16 + 0.6 * Math.sqrt(Math.max(0, 1 - (z / 1.1) ** 2)); return { kind: 'tube', bone: 'spine', color: 0xb7cf5a, points: [[0, y - 0.05, z + 0.05], [0, y + 0.05, z], [0, y + 0.11, z - 0.05]], radii: [0.05, 0.034, 0.004] }; }) },
    }),
    head: skull({
      surface: chameleon, size: [0.25, 0.27, 0.36], at: [0, 0.16, 0.5], neck: [0.3, 0.29, 0.26], form: 'Hoher Helm am Hinterkopf', coat: 'Körnige grüne Schuppen', motion: 'Schaukelt wie ein Blatt',
      extra: [{ kind: 'capsule', bone: 'head', from: [0, 0.12, 0.05], to: [0, 0.6, -0.36], radii: [0.21, 0.08] }],
      details: [crest('head', [0, 0.38, 0.0], [0, 0.68, -0.4], 0.09, 0x86bf4a, 0xd8e08a, -0.04)],
      anchors: { mouth: [0, -0.1, -0.02], eyesSide: [0.12, 0.1, 0.2], brow: [0, 0.15, 0.32], ear: [0.12, 0.05, -0.1] },
    }),
    legs: { front: { style: 'sprawl', form: 'Dünne Kletterbeine, seitlich angewinkelt', thick: 0.52, reach: 0.44, motion: 'Zögern und wippen vor jedem Schritt' }, hind: { style: 'sprawl', form: 'Dünne Kletterbeine, seitlich angewinkelt', thick: 0.5, reach: 0.44, motion: 'Zögern und wippen vor jedem Schritt' } },
    feet: { front: { style: 'grip', size: 1.3, nail: 0x3c4a24, coat: 'Körnige Schuppen', form: 'Zangenfuß aus zwei verwachsenen Zehenpaketen' } },
    tail: tail('spiral', { surface: chameleon, size: 1.08, form: 'Greifschwanz, zur Spirale eingerollt', coat: 'Körnige Schuppen', motion: 'Rollt sich langsam ein' }),
    ears: ['none', 0.5, 'Nicht sichtbar'], nose: nose('nostrils', chameleon, 0.3, 'Zwei kleine Löcher', 'Schuppen'),
    mouth: wideMouth({ surface: chameleonPale, size: [0.22, 0.075, 0.5], open: -1.5, amplitude: 2, frequency: 0.25, form: 'Breite, leicht lächelnde Maulspalte', coat: 'Helle Schuppen', motion: 'Schließt sich langsam' }),
    eyes: eyes('side', 0.06, 0xc98a2a, 0x86bf4a, 'Große Kegelaugen auf beschuppten Kuppeln', { yaw: 74, frequency: 0.1, bulge: 1.5, look: 'Winzige Pupille', stalk: { to: [0.2, 0.03, 0.05], radii: [0.2, 0.1], surface: chameleonPale } }),
  }),
  butterfly: species('butterfly', {
    label: 'Schmetterling', group: 'Insekten und Krebse', added: ADDED, coat: 'Weicher brauner Pelz', body: butterfly,
    // A small, slender body below wings that are several times as large.
    torso: torso({ surface: butterfly, coat: 'Weicher dunkler Pelz', chest: [0.2, 0.21], belly: [0.19, 0.2], rump: [0.13, 0.13], span: 0.26, depth: [0.3, 0.3, 0.2], neck: [0, 0.02, 0.24], tailAt: [0, 0, -0.14], forms: ['Pelziger Brustkorb', 'Kurz und rund, mit dem mittleren Beinpaar', 'Enge Taille vor dem Hinterleib'], back: { details: idleLegs(0x3a2c24, [[0.1, 0.56]], 0.78, 0.017) } }),
    // A small ball that is set off from the chest by a thin neck; most of its sides are eyes.
    head: skull({ surface: butterflyHead, size: [0.14, 0.14, 0.13], at: [0, 0.03, 0.2], neck: [0.1, 0.09, 0.09], form: 'Klein und rund, vom Brustkorb abgesetzt', coat: 'Weicher brauner Flaum', anchors: { eyesSide: [0.06, 0.03, 0.06], brow: [0, 0.07, 0.07], mouth: [0, -0.07, 0.12] } }),
    legs: {
      front: { style: 'insect', form: 'Hauchdünn, kurz, geknickt', thick: 0.5, reach: 0.36, footSurface: butterflyLeg, motion: 'Tippeln' },
      hind: { style: 'insect', form: 'Hauchdünn, kurz, geknickt', thick: 0.5, reach: 0.36, footSurface: butterflyLeg, motion: 'Tippeln' },
    },
    feet: { front: { style: 'insect', size: 0.7, nail: 0x2a201c, surface: butterflyLeg, coat: 'Glatter Panzer', form: 'Winziger Hakenfuß' } },
    tail: tail('abdomen', { surface: butterfly, size: 1.1, thick: 0.6, accent: 0x8a765c, form: 'Langer, schlanker, dunkler Hinterleib mit Ringen', coat: 'Dunkler Pelz', motion: 'Pumpt leicht' }),
    ears: ['none', 0.5, 'Keine'], nose: coiledNose(butterflyLeg, 0.48, 'Langer Saugrüssel, zur Spirale gerollt', 'Glatt und biegsam'),
    mouth: palps(butterflyHead, [], 0.6, 'Winzig, unter dem Rüssel verborgen', 'Weicher brauner Flaum', 'Tastet'),
    eyes: eyes('side', 0.066, 0x1c1512, 0x5a4638, 'Runde, dunkle Knopfaugen mit hellem Glanzpunkt', { yaw: 62, frequency: 0.02, look: 'Dunkel und glänzend', bulge: 0.95, plain: true, glint: true }),
    horns: antennae([{ color: 0x3a2c24, points: [[0.04, -0.06, 0], [0.09, 0.18, 0.12], [0.17, 0.4, 0.26], [0.25, 0.56, 0.4], [0.275, 0.61, 0.445], [0.295, 0.65, 0.48], [0.31, 0.68, 0.51]], radii: [0.013, 0.012, 0.011, 0.016, 0.04, 0.048, 0.02] }], 'Lange Fühler mit Keulen', 'Glatt, dunkel'),
    wings: butterflyWings({ color: 0xee7a1c, inner: 0xf6a03a, rim: 0x2a1c16, dots: 0xf7f1e4, size: 2.1, form: 'Vier sehr große, bunte Flügel mit dunklen Adern', coat: 'Orange Schuppen, weiß getupfter Rand' }),
  }),
  lobster: unevenClaws(species('lobster', {
    label: 'Hummer', group: 'Insekten und Krebse', added: ADDED, coat: 'Glatter roter Panzer', body: lobster,
    // A long, low shield for head and chest, about twice as long as high; the hind body behind it is thinner and made of rings.
    torso: torso({ surface: lobster, coat: 'Glatter roter Panzer', chest: [0.37, 0.34], belly: [0.39, 0.35], rump: [0.34, 0.31], span: 0.5, depth: [0.5, 0.62, 0.4], neck: [0, 0.0, 0.32], tailAt: [0, -0.03, -0.26], forms: ['Gewölbter Rückenpanzer', 'Langer, flacher Panzer mit drei weiteren Beinpaaren', 'Ende des Panzers'], back: { details: idleLegs(0xc9482c, [[0.42, 0.84, 0.3], [0.14, 0.9, 0.1], [-0.14, 0.88, -0.08]], 0.74, 0.06) } }),
    head: skull({ surface: lobster, size: [0.24, 0.22, 0.34], at: [0, 0.0, 0.32], neck: [0.34, 0.32, 0.27], form: 'Mit dem Panzer verwachsen', coat: 'Glatter roter Panzer', motion: 'Unbewegt', anchors: { eyesSide: [0.08, 0.1, 0.16], eyesFront: [0.08, 0.1, 0.16], brow: [0, 0.02, 0.22], mouth: [0, -0.1, 0.33] } }),
    legs: {
      front: { style: 'claw', form: 'Gegliederte Scherenarme, seitlich abgespreizt', thick: 0.8, reach: 0.36, surface: lobsterLeg, footSurface: lobsterLeg, motion: 'Greifend', gloss: 0.6 },
      hind: { style: 'insect', form: 'Dünne Schreitbeine', thick: 1.6, reach: 0.36, surface: lobster, footSurface: lobsterLeg, motion: 'Trippeln', gloss: 0.6 },
    },
    feet: { front: LOBSTER_CLAW, hind: { style: 'insect', size: 1.4, nail: 0x5a1a12, surface: lobsterLeg, coat: 'Glatter Panzer', form: 'Spitzer Schreitfuß' } },
    tail: plateTail(lobster, 1.05, 'Abgesetzter, gegliederter Hinterleib mit breitem Fächer', 'Überlappende Panzerringe'),
    ears: ['none', 0.4, 'Keine'], nose: spikeNose(lobster, 1.0, 'Gezackter Stirndorn', 'Harter Panzer'),
    mouth: palps(lobsterLeg, [
      { points: [[0.05, -0.03, -0.02], [0.13, -0.08, 0.1], [0.12, -0.16, 0.17], [0.07, -0.22, 0.17]], radii: [0.035, 0.036, 0.026, 0.01] },
      { points: [[0.03, -0.03, 0.02], [0.06, -0.05, 0.11], [0.05, -0.11, 0.14], [0.02, -0.15, 0.13]], radii: [0.026, 0.026, 0.02, 0.008], color: 0xe08a5a },
    ], 0.72, 'Kieferfüßchen statt Lippen', 'Harter Panzer', 'Mahlt unaufhörlich'),
    eyes: eyes('side', 0.055, 0x0f0b0a, 0xb8321f, 'Schwarze Stielaugen', { yaw: 50, frequency: 0.05, look: 'Glänzend schwarz', bulge: 1.15, plain: true, stalk: { to: [0.09, 0.13, 0.1], radii: [0.055, 0.045] } }),
    horns: antennae([
      { color: 0xd4583a, points: [[0.07, -0.06, 0], [0.13, 0.06, 0.13], [0.22, 0.24, 0.2], [0.34, 0.44, 0.13], [0.47, 0.62, -0.06], [0.59, 0.74, -0.34], [0.7, 0.8, -0.7], [0.79, 0.8, -1.1], [0.86, 0.74, -1.55], [0.9, 0.62, -2.0]], radii: [0.034, 0.032, 0.024, 0.02, 0.017, 0.015, 0.012, 0.01, 0.007, 0.003] },
      { color: 0xd4583a, points: [[0.04, -0.06, 0.03], [0.06, 0.04, 0.2], [0.1, 0.16, 0.42], [0.16, 0.22, 0.6]], radii: [0.018, 0.014, 0.01, 0.003] },
    ], 'Zwei körperlange und zwei kurze Fühler', 'Harter Panzer'),
    wings: nothing(),
  })),
};
