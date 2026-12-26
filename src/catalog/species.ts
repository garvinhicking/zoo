import { beak, catMouth, eyes, horseHead, lipMouth, muzzle, nose, skull, slimBeak, softMouth, underMouth, wideMouth } from './build/head';
import { horns, tail, torso } from './build/body';
import { featherTail, wings } from './build/wings';
import { dorsal, fin, fishTail, sail } from './build/fins';
import { noLeg } from './build/legs';
import type { newcomers } from './newcomers';
import { beakDark, birdLegs, birdNose, black, coat, crest, ellipsoid, paws, pink, saw, species, yellow, type Legs, type Recipe } from './recipe';
import { surface } from './surfaces';
import type { ArrivalId, DetailDef, PartDef, SpeciesDef, SpeciesGroup, SpeciesId, SurfaceId, Vec3 } from './types';

const FIRST_BATCH = '2026-12-26';

// --- cats, dogs and other mammals with paws ---------------------------------
const cat = coat('cat', 'fur', 0xd08a45, 0xefd9bd, ['stripes', 0x9c5a24]);
const fox = coat('fox', 'fur', 0xc65f22, 0xf0e4d6);
const foxDark = coat('foxDark', 'fur', 0x33231d);
const lion = coat('lion', 'fur', 0xc99a55, 0xe6cfa3);
const tiger = coat('tiger', 'fur', 0xd97a25, 0xf4ead9, ['stripes', 0x1d1410]);
const bear = coat('bear', 'fur', 0x5b3a22);
const pandaWhite = coat('pandaWhite', 'fur', 0xeeece6);
// Black and white meet in a sharp line.
const pandaBlack = surface('pandaBlack', { kind: 'fur', color: 0x232123, fade: 0.06 });
const mouse = coat('mouse', 'fur', 0x8f8780, 0xcfc6bd);
const mouseSkin = coat('mouseSkin', 'soft', 0xd49a90);
const rabbit = coat('rabbit', 'fur', 0xa58a6c, 0xe9dfd0);
// Faces of the cats carry no stripes: rings around a muzzle hide the eyes and read as a mask.
const catFace = coat('catFace', 'fur', 0xd08a45, 0xefd9bd);
const catPale = coat('catPale', 'fur', 0xf3e6d2);
const tigerWhite = surface('tigerWhite', { kind: 'fur', color: 0xf6efe2, fade: 0.1 });
const tigerEar = coat('tigerEar', 'fur', 0x1d1410);
const tigerFace = surface('tigerFace', { kind: 'fur', color: 0xd97a25, fade: 0.12 });
const lionPale = surface('lionPale', { kind: 'fur', color: 0xeedcb8, fade: 0.15 });
const lionMane = surface('lionMane', { kind: 'fur', color: 0x6a3a18, fade: 0.08 });
const lionNose = surface('lionNose', { kind: 'wet', color: 0x4a2c22 });


const mammals = {
  cat: species('cat', {
    label: 'Katze', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Getigertes Fell', body: cat,
    // Short and deep, on short legs: a long body with a high waist reads as a small greyhound.
    torso: torso({ surface: cat, coat: 'Getigertes Fell', chest: [0.38, 0.46], belly: [0.42, 0.47], rump: [0.42, 0.48], tuck: -0.02, span: 0.6, neck: [0, 0.22, 0.34], forms: ['Schmal und geschmeidig', 'Kurz und tief', 'Rund und beweglich'] }),
    head: skull({
      surface: catFace, size: [0.44, 0.41, 0.4], at: [0, 0.2, 0.3], neck: [0.31, 0.28, 0.26], form: 'Groß und kugelrund, kurzes Gesicht', coat: 'Getigertes Fell',
      anchors: { mouth: [0, -0.12, 0.4], nose: [0, 0.0, 0.42], eyesFront: [0.145, 0.13, 0.3], ear: [0.23, 0.3, -0.04] },
    }),
    legs: { front: paws('Kurz, weiche Pfote', 0.86, 0.56), hind: paws('Sprungstark, weiche Pfote', 0.9, 0.58) },
    feet: { front: { style: 'paw', size: 0.95, closed: true, form: 'Runde, geschlossene Pfote, Krallen eingezogen' } },
    tail: tail('cat', { surface: cat, form: 'Lang, in einem Bogen aufwärts geschwungen', coat: 'Getigertes Fell', motion: 'Schlängelt langsam' }),
    ears: ['triangle', 1.35, 'Große, breit angesetzte Dreiecke, innen rosa', catFace, { front: 0xe9b3a8 }], nose: nose('button', pink, 0.5, 'Kleines Dreieck', 'Rosa, feucht'),
    mouth: catMouth({ surface: catPale, bridge: catFace, width: 0.74, length: 0.27, chin: 0.85, canine: 0.03, amplitude: 1.5, form: 'Kurze, abgesetzte Schnauze mit runden Schnurrhaarkissen, kleines Kinn', coat: 'Helles Fell', motion: 'Maunzt selten' }),
    eyes: eyes('front', 0.09, 0x7fae3c, 0xc98a4a, 'Sehr groß, grün, nach vorn', { look: 'Leuchtend, große Pupille', yaw: 8, bulge: 0.9, sunk: 0.14, glint: true }),
  }),
  fox: species('fox', {
    label: 'Fuchs', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Rotes Fell', body: fox,
    torso: torso({ surface: fox, coat: 'Rotes Fell, heller Bauch', chest: [0.36, 0.5], belly: [0.34, 0.42], rump: [0.35, 0.44], tuck: 0.08, forms: ['Schmal', 'Schlank', 'Schmal'] }),
    head: skull({ surface: fox, size: [0.33, 0.3, 0.34], at: [0, 0.42, 0.62], neck: [0.34, 0.29, 0.25], form: 'Keilförmig', coat: 'Rotes Fell' }),
    legs: { front: paws('Zierlich, dunkle Pfote', 0.8, 0.88, { footSurface: foxDark }), hind: paws('Zierlich, dunkle Pfote', 0.82, 0.9, { footSurface: foxDark }) },
    feet: { front: { style: 'paw', size: 0.84, surface: foxDark, coat: 'Dunkles Fell', form: 'Schmale dunkle Pfote' } },
    tail: tail('bushy', { surface: fox, size: 1.15, form: 'Lang und buschig', coat: 'Dichtes Fell' }),
    ears: ['pointed', 1.15, 'Groß und spitz', fox], nose: nose('leather', black, 0.6, 'Schmaler Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: fox, width: 0.68, length: 0.8, canine: 0.05, open: 0.5, amplitude: 2.5, form: 'Spitz zulaufend', coat: 'Helles Fell', motion: 'Hechelt selten' }),
    eyes: eyes('front', 0.07, 0xb5761c, 0x8a4316, 'Schräg, bernsteinfarben'),
  }),
  lion: species('lion', {
    label: 'Löwe', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Sandfarbenes Fell', body: lion,
    torso: torso({ surface: lion, coat: 'Sandfarbenes Fell', chest: [0.5, 0.64], belly: [0.44, 0.5], rump: [0.44, 0.52], tuck: 0.1, span: 1.1, forms: ['Mächtig', 'Straff', 'Muskulös'] }),
    head: skull({
      surface: lion, size: [0.46, 0.44, 0.42], at: [0, 0.4, 0.66], neck: [0.5, 0.46, 0.4], form: 'Kastig, Mähne rund ums Gesicht', coat: 'Sandfarbenes Fell',
      // The mane as a body: a ruff that stands around the face, and its fall over neck and chest. Hair only roughens it.
      extra: [ellipsoid('head', [0, 0.04, -0.2], [0.64, 0.66, 0.24], lionMane), ellipsoid('nape', [0, -0.18, 0.0], [0.54, 0.62, 0.44], lionMane)],
      anchors: { mouth: [0, -0.1, 0.36], nose: [0, 0.02, 0.5], eyesFront: [0.17, 0.17, 0.3], ear: [0.27, 0.36, 0.08], brow: [0, 0.3, 0.3] },
    }),
    legs: { front: paws('Stark, große Pranke', 1.25, 0.88, { tone: 0.6 }), hind: paws('Stark, große Pranke', 1.15, 0.88, { tone: 0.6 }) },
    feet: { front: { style: 'paw', size: 1.24, claw: 0.4, form: 'Große Pranke, vier Zehen' } },
    tail: tail('slim', { surface: lion, size: 1.05, form: 'Lang und schlank', coat: 'Kurzes Fell' }),
    ears: ['round', 0.8, 'Rund und klein, schauen aus der Mähne', lion, { front: 0x8a5a34 }], nose: nose('button', lionNose, 1.0, 'Flaches, breites Dreieck', 'Dunkelbraun, feucht'),
    mouth: catMouth({ surface: lionPale, bridge: lion, width: 1.3, length: 0.52, high: 1.35, chin: 1.3, canine: 0.09, open: 0, amplitude: 6, form: 'Kurz, breit und kastig, dicke Schnurrhaarpolster, kräftiges Kinn', coat: 'Helles Fell', motion: 'Gähnt gelegentlich' }),
    eyes: eyes('front', 0.07, 0xc98f2b, 0x8a6030, 'Goldgelb, ruhig, nach vorn', { yaw: 12, bulge: 0.95, sunk: 0.1 }),
  }),
  tiger: species('tiger', {
    label: 'Tiger', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Gestreiftes Fell', body: tiger,
    torso: torso({ surface: tiger, coat: 'Schwarze Streifen auf Orange', chest: [0.54, 0.7], belly: [0.5, 0.6], rump: [0.49, 0.58], tuck: 0.03, span: 1.15, neck: [0, 0.3, 0.36], forms: ['Tief und schwer', 'Lang gestreckt', 'Muskulös'] }),
    head: skull({
      surface: tiger, size: [0.52, 0.47, 0.44], at: [0, 0.3, 0.62], neck: [0.5, 0.45, 0.4], form: 'Schwer und breit, weißer Backenbart', coat: 'Gestreift, weiße Flecken über den Augen',
      extra: [
        // White above the eyes, as on every tiger, and the ruff on the cheeks.
        ...[1, -1].map((side) => ellipsoid('head', [0.19 * side, 0.32, 0.36], [0.1, 0.07, 0.07], tigerWhite)),
        ...[1, -1].map((side) => ellipsoid('head', [0.4 * side, -0.14, 0.14], [0.2, 0.24, 0.2], tigerWhite)),
      ],
      anchors: { mouth: [0, -0.12, 0.38], nose: [0, 0.02, 0.5], eyesFront: [0.19, 0.17, 0.32], ear: [0.3, 0.38, -0.02] },
    }),
    legs: { front: paws('Dick, große Pranke', 1.75, 0.8, { tone: 0.6 }), hind: paws('Dick, große Pranke', 1.6, 0.8, { tone: 0.6 }) },
    feet: { front: { style: 'paw', size: 1.5, closed: true, form: 'Sehr große, runde Pranke' } },
    tail: tail('whip', { surface: tiger, size: 1.3, thick: 1.9, form: 'Lang, dick, geringelt', coat: 'Gestreiftes Fell' }),
    ears: ['round', 0.95, 'Rund, schwarz mit weißem Fleck', tigerEar, { front: 0xe9d9c4, back: 0xf6efe2 }], nose: nose('button', pink, 0.95, 'Breites Dreieck', 'Rosa, feucht'),
    mouth: catMouth({ surface: tigerWhite, bridge: tigerFace, width: 1.36, length: 0.5, high: 1.2, chin: 1.15, canine: 0.09, open: 0, amplitude: 3, form: 'Kurz und breit, weiße Schnurrhaarkissen, starker Unterkiefer', coat: 'Weißes Fell', motion: 'Brummt gelegentlich' }),
    eyes: eyes('front', 0.074, 0xe0b02c, 0x8a4a1c, 'Gelb, nach vorn', { yaw: 12, bulge: 0.95, sunk: 0.1 }),
  }),
  bear: species('bear', {
    label: 'Bär', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Dichtes braunes Fell', body: bear, upright: 68,
    torso: torso({ surface: bear, coat: 'Dichtes braunes Fell', chest: [0.6, 0.68], belly: [0.64, 0.68], rump: [0.6, 0.64], forms: ['Breit, mit Buckel', 'Rund', 'Rund und massig'], back: { shapes: [ellipsoid('spine', [0, 0.45, 0.55], [0.4, 0.32, 0.45])] } }),
    head: skull({ surface: bear, size: [0.44, 0.4, 0.42], at: [0, 0.22, 0.64], neck: [0.5, 0.45, 0.4], form: 'Massig, breite Stirn', coat: 'Dichtes braunes Fell' }),
    legs: { front: { style: 'sole', form: 'Dick, lange Krallen', thick: 1.45, reach: 0.78, softness: 0.8 }, hind: { style: 'sole', form: 'Dick, Sohlengänger', thick: 1.35, reach: 0.78, softness: 0.8 } },
    feet: { front: { style: 'bear', size: 1.35, nail: 0x1c1714, claw: 1.15, form: 'Breite Tatze, fünf lange Krallen' } },
    tail: tail('stub', { surface: bear, size: 0.7, form: 'Stummel', coat: 'Dichtes Fell' }),
    ears: ['round', 0.8, 'Klein und rund'], nose: nose('leather', black, 0.85, 'Großer Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: bear, width: 0.92, length: 0.72, canine: 0.08, open: 0.5, amplitude: 2.5, form: 'Lange, breite Schnauze', coat: 'Helleres Fell', motion: 'Brummt selten' }),
    eyes: eyes('front', 0.055, 0x3a2412, 0x4a2f1c, 'Klein, dunkel'),
  }),
  panda: species('panda', {
    label: 'Panda', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Schwarz-weißes Fell', body: pandaWhite, upright: 68,
    torso: (() => {
      const t = torso({ surface: pandaWhite, coat: 'Weißes Fell', chest: [0.6, 0.66], belly: [0.68, 0.7], rump: [0.62, 0.64], span: 0.9, forms: ['Breit, schwarzer Schulterstreif', 'Kugelrund', 'Rund'] });
      return { ...t, chest: { ...t.chest, surface: pandaBlack } };
    })(),
    head: skull({
      surface: pandaWhite, size: [0.52, 0.47, 0.42], at: [0, 0.3, 0.52], neck: [0.5, 0.46, 0.42], form: 'Groß, rund und breit, schwarze Augenflecken', coat: 'Weißes Fell',
      // Patches around the eyes: slanted ovals that fall outwards. They have to break through the skin, or the white of the head covers them.
      extra: [1, -1].flatMap((side) => [ellipsoid('head', [0.18 * side, 0.2, 0.52], [0.1, 0.11, 0.1], pandaBlack), ellipsoid('head', [0.26 * side, 0.09, 0.49], [0.11, 0.12, 0.1], pandaBlack)]),
      anchors: { mouth: [0, -0.1, 0.46], eyesFront: [0.19, 0.17, 0.3], ear: [0.3, 0.38, -0.04] },
    }),
    legs: { front: { style: 'sole', surface: pandaBlack, form: 'Dick und schwarz', thick: 1.4, reach: 0.7, softness: 0.85 }, hind: { style: 'sole', surface: pandaBlack, form: 'Dick und schwarz', thick: 1.35, reach: 0.7, softness: 0.85 } },
    feet: { front: { style: 'bear', size: 1.3, claw: 0.6, surface: pandaBlack, coat: 'Schwarzes Fell', form: 'Breite Tatze, fünf Zehen' } },
    tail: tail('stub', { surface: pandaWhite, size: 0.7, form: 'Stummel', coat: 'Weißes Fell' }),
    ears: ['round', 1.15, 'Groß, rund und ganz schwarz', pandaBlack], nose: nose('leather', black, 0.6, 'Kleiner Nasenspiegel', 'Schwarz, feucht'),
    mouth: catMouth({ surface: pandaWhite, width: 0.98, length: 0.36, high: 0.7, chin: 1.25, hinge: 0.32, canine: 0.03, amplitude: 3, frequency: 1.1, form: 'Kurz und rund', coat: 'Weißes Fell', motion: 'Kaut gemütlich' }),
    eyes: eyes('front', 0.055, 0x2a1a10, 0x232123, 'Dunkel, mitten in schwarzen Flecken', { yaw: 20, bulge: 1.0 }),
  }),
  mouse: species('mouse', {
    label: 'Maus', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Graues Fell', body: mouse,
    // A small egg: short, with a round back whose highest point lies over the hips, and hardly any neck.
    torso: torso({ surface: mouse, coat: 'Graues Fell', chest: [0.4, 0.42], belly: [0.52, 0.56], rump: [0.56, 0.6], span: 0.46, tuck: 0.04, depth: [0.5, 0.6, 0.56], neck: [0, 0.02, 0.26], tailAt: [0, -0.06, -0.46], forms: ['Zart', 'Rund wie ein Ei', 'Rund und breit, hoher Rücken'], back: { shapes: [ellipsoid('spine', [0, 0.2, -0.26], [0.46, 0.46, 0.56])] } }),
    head: skull({ surface: mouse, size: [0.34, 0.33, 0.36], at: [0, 0.0, 0.34], neck: [0.42, 0.38, 0.34], form: 'Spitz, große Ohren, sitzt dicht am Körper', coat: 'Graues Fell', anchors: { ear: [0.15, 0.27, -0.08] } }),
    legs: { front: { style: 'sole', surface: mouse, footSurface: mouseSkin, form: 'Winzig, rosa Füßchen', thick: 0.7, reach: 0.42 }, hind: { style: 'sole', surface: mouse, footSurface: mouseSkin, form: 'Kurz, lange Füßchen', thick: 0.8, reach: 0.44 } },
    feet: { front: { style: 'mouseHand', size: 0.8, nail: 0xe9cfc8, surface: mouseSkin, coat: 'Rosa Haut', form: 'Händchen mit vier dünnen Fingern' }, hind: { style: 'mouseFoot', size: 0.8, nail: 0xe9cfc8, surface: mouseSkin, coat: 'Rosa Haut', form: 'Langes Füßchen, fünf Zehen' } },
    tail: tail('thread', { surface: mouseSkin, size: 1.1, form: 'Dünn, nackt und so lang wie der Körper', coat: 'Rosa Haut' }),
    ears: ['saucer', 1.5, 'Sehr groß, runde Scheiben, zur Seite gedreht', mouseSkin], nose: nose('leather', pink, 0.42, 'Spitzes Näschen', 'Rosa'),
    mouth: muzzle({ surface: mouse, width: 0.6, length: 0.5, open: 0, amplitude: 2, frequency: 2.4, form: 'Spitz, Nagezähne', coat: 'Graues Fell', motion: 'Knabbert schnell' }),
    eyes: eyes('side', 0.085, 0x0f0b0a, 0x7a726c, 'Schwarze Knopfaugen'),
  }),
  rabbit: species('rabbit', {
    label: 'Hase', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Graubraunes Fell', body: rabbit,
    // Crouched and round: short, with the rump higher than the shoulders and a back that arches up to it.
    torso: torso({ surface: rabbit, coat: 'Graubraunes Fell', chest: [0.4, 0.44], belly: [0.5, 0.54], rump: [0.58, 0.62], span: 0.5, tuck: 0.02, neck: [0, 0.16, 0.3], forms: ['Schmal, geduckt', 'Runder Rücken', 'Rund und hoch, große Schenkel'], back: { shapes: [ellipsoid('spine', [0, 0.2, -0.24], [0.44, 0.44, 0.5])] } }),
    head: skull({ surface: rabbit, size: [0.33, 0.34, 0.38], at: [0, 0.3, 0.34], neck: [0.37, 0.33, 0.29], form: 'Oval, dicht am Körper', coat: 'Graubraunes Fell', anchors: { ear: [0.11, 0.3, -0.1] } }),
    legs: { front: paws('Kurz und zart', 0.78, 0.36), hind: paws('Lange Sprungbeine mit großen ovalen Schenkeln, angewinkelt', 1.55, 0.52) },
    feet: { front: { style: 'paw', size: 0.8, closed: true, form: 'Kleine runde Fellpfote' }, hind: { style: 'longPaw', size: 1.2, closed: true, form: 'Lange, flache Sprungpfote' } },
    tail: tail('stub', { surface: coat('rabbitTail', 'fur', 0xf2ede4), form: 'Weiße Blume', coat: 'Flauschig' }),
    ears: ['spoon', 1.1, 'Sehr lange Löffel, aufrecht'], nose: nose('button', pink, 0.5, 'Schnuppernase', 'Rosa'),
    mouth: muzzle({ surface: rabbit, width: 0.74, length: 0.36, pads: true, open: 0.8, amplitude: 1.5, frequency: 2.6, form: 'Kurz, Hasenscharte', coat: 'Helles Fell', motion: 'Mümmelt schnell' }),
    eyes: eyes('side', 0.09, 0x3a2213, 0x8c7458, 'Groß, seitlich', { glint: true }),
  }),
};

// --- hoofed animals ----------------------------------------------------------
const horse = coat('horse', 'fur', 0x7a4522);
const zebra = coat('zebra', 'fur', 0xf1ede4, undefined, ['stripes', 0x191615]);
// Narrow stripes across the hanging face and a dark muzzle, as on the real animal.
const zebraFace = coat('zebraFace', 'fur', 0xf1ede4, undefined, ['bars', 0x191615]);
const zebraMuzzle = surface('zebraMuzzle', { kind: 'fur', color: 0x2b2624, fade: 0.1 });
const cow = coat('cow', 'fur', 0xf0ebe2, undefined, ['patches', 0x2a201c]);
const pig = coat('pig', 'soft', 0xe3a79b, 0xedbdb0);
const sheepWool = coat('sheepWool', 'fur', 0xeae3d3);
const sheepFace = coat('sheepFace', 'fur', 0x3b322d);
const goat = coat('goat', 'fur', 0xcbb494, 0xe8dcc8);
const deer = coat('deer', 'fur', 0xa5673a, 0xe8d6bd);
const giraffe = coat('giraffe', 'fur', 0xb8702c, undefined, ['net', 0xf0ddb0]);
const camel = coat('camel', 'fur', 0xc59c64);
const rhino = coat('rhino', 'skin', 0x85807b);
const rhinoFold = 0x6c6763;
const hippo = coat('hippo', 'soft', 0x7d6a6c, 0xb98d86);
const hornBrown = 0x8f7a5c;

const hooves = (form: string, thick: number, reach: number, more: Partial<Legs> = {}): Legs => ({ style: 'hoof', form, thick, reach, ...more });
const softNose = (s: SurfaceId, size: number): PartDef => nose('nostrils', s, size, 'Weiche Nüstern', 'Samtig');

/** What sets one kind of horse apart from the others. */
interface Equine { skin?: SurfaceId; muzzle?: SurfaceId; lip?: number; lid?: number; head?: number; jowl?: number; face?: number; tilt?: number; neck?: readonly [number, number, number]; ears?: Recipe['ears']; more?: Partial<Recipe> }

const equine = (id: SpeciesId, s: SurfaceId, label: string, group: SpeciesGroup, text: string, { lid = 0x4a2a16, head = 1, jowl = 1, face = 1, tilt = 38, neck = [0.47, 0.35, 0.25], ears = ['pointed', 0.76, 'Spitz, beweglich'], skin, muzzle = s, lip, more = {} }: Equine = {}): SpeciesDef =>
  species(id, {
    label, group, added: FIRST_BATCH, coat: text, body: s,
    torso: torso({ surface: s, coat: text, chest: [0.46, 0.62], belly: [0.48, 0.55], rump: [0.5, 0.6], tuck: 0.04, forms: ['Tief und breit', 'Straff', 'Kräftige Kruppe'] }),
    // The neck rises in a bow to the poll, from which the head hangs down at an angle.
    head: horseHead({ surface: s, skin, size: head, jowl, face, tilt, at: [0, 1.0, 0.56], neck, curve: [[0.05, -0.07], [0.08, -0.1], [0.06, -0.06]], form: 'Lang, tiefe Ganasche, gerade Nasenlinie, schräg nach unten getragen', coat: text }),
    legs: { front: hooves('Lang und sehnig, Huf', 1, 1.02), hind: hooves('Lang und sehnig, Huf', 1, 1.02) },
    feet: { front: { style: 'hoof', nail: 0x3a302a, coat: 'Dunkles Horn', form: 'Runder Huf' } },
    tail: tail('dock', { surface: s, form: 'Kurze Schweifrübe', coat: text, motion: 'Schlägt nach Fliegen' }),
    ears, nose: nose('flared', muzzle, head, 'Große, weiche Nüstern', 'Samtig'),
    mouth: softMouth({ surface: muzzle, lip, size: head, form: 'Breites, weiches Maul, kurze Maulspalte', coat: text, motion: 'Schnaubt selten' }),
    eyes: eyes('side', 0.064, 0x2b190d, lid, 'Groß, seitlich', { look: 'Dunkel, sanft', bulge: 1.0 }),
    ...more,
  });

/** Creases of thick skin behind the shoulder and in front of the hip: dark bands that lie on the barrel from the back down to the belly. */
function skinFolds(color: number): DetailDef[] {
  return [[0.52, 0.8, 0.8], [-0.5, 0.82, 0.82]].flatMap(([z, wide, high]) => [1, -1].map((side): DetailDef => ({
    kind: 'limb', bone: 'spine', color, flat: 0.5,
    points: [0.25, 0.6, 0.95, 1.3, 1.65, 2.0].map((a): Vec3 => [Math.sin(a) * wide * side, Math.cos(a) * high - 0.06, z + 0.07 * Math.sin(a * 1.6)]),
    radii: [0.012, 0.03, 0.036, 0.036, 0.03, 0.012],
  })));
}

const hoofed = {
  horse: equine('horse', horse, 'Pferd', 'Huftiere', 'Glänzendes braunes Fell', { face: 1.1 }),
  // Shorter and heavier in the head than a horse, with a thick neck and large ears.
  zebra: equine('zebra', zebra, 'Zebra', 'Huftiere', 'Schwarz-weiße Streifen', { lid: 0x2a2523, head: 0.96, jowl: 1.1, face: 0.94, tilt: 34, neck: [0.5, 0.38, 0.27], ears: ['pointed', 0.8, 'Groß, gerundet'], skin: zebraFace, muzzle: zebraMuzzle, lip: -0.5 }),
  cow: species('cow', {
    label: 'Kuh', group: 'Huftiere', added: FIRST_BATCH, coat: 'Geflecktes Fell', body: cow,
    torso: torso({
      surface: cow, coat: 'Schwarz-weiß gefleckt', chest: [0.54, 0.68], belly: [0.64, 0.7], rump: [0.56, 0.62], tuck: 0.04, depth: [0.76, 1.0, 0.68], forms: ['Tief, mit Wamme', 'Breit und schwer, mit Euter', 'Kantig'],
      back: { shapes: [ellipsoid('spine', [0, -0.66, -0.42], [0.27, 0.25, 0.32], pink)], details: udder() },
    }),
    head: skull({ surface: cow, size: [0.34, 0.36, 0.42], at: [0, 0.1, 0.52], neck: [0.47, 0.41, 0.34], form: 'Lang und breit, tief getragen', coat: 'Geflecktes Fell' }),
    legs: { front: hooves('Stämmig, gespaltener Huf', 1.15, 0.86), hind: hooves('Stämmig, gespaltener Huf', 1.15, 0.86) },
    feet: { front: { style: 'cloven', size: 1.15, nail: 0x3a302a, coat: 'Dunkles Horn', form: 'Gespaltener Huf, breit' } },
    tail: tail('slim', { surface: cow, size: 1.05, form: 'Lang und dünn', coat: 'Kurzes Fell' }),
    ears: ['sideways', 1, 'Seitlich abstehend'], nose: nose('broad', pink, 1.15, 'Breites Flotzmaul', 'Rosa, feucht'),
    mouth: muzzle({ surface: cow, width: 1.02, length: 0.74, flare: 1.55, open: 0, amplitude: 3, frequency: 0.9, form: 'Breites, stumpfes Maul', coat: 'Geflecktes Fell', motion: 'Kaut wieder' }),
    eyes: eyes('side', 0.08, 0x23150c, 0x4a3a30, 'Groß und sanft'),
    horns: horns('brow', [{ color: 0xd9ccb0, points: [[0.16, -0.1, -0.12], [0.36, 0.04, -0.12], [0.48, 0.2, -0.06], [0.46, 0.36, 0]], radii: [0.07, 0.06, 0.04, 0.008] }], 'Kurze, geschwungene Hörner'),
  }),
  pig: species('pig', {
    label: 'Schwein', group: 'Huftiere', added: FIRST_BATCH, coat: 'Rosa Haut', body: pig,
    torso: torso({ surface: pig, coat: 'Rosa Haut, Borsten', chest: [0.58, 0.64], belly: [0.68, 0.72], rump: [0.62, 0.66], tuck: 0.07, depth: [0.82, 1.05, 0.74], neck: [0, 0.14, 0.34], forms: ['Rund', 'Tonne, gerader Rücken', 'Praller Schinken'] }),
    head: skull({
      surface: pig, size: [0.42, 0.45, 0.42], at: [0, 0.0, 0.46], neck: [0.56, 0.54, 0.48], form: 'Hoher Keil ohne Hals, Kehlbacken', coat: 'Rosa Haut',
      // Jowls below the cheeks; they take the neck away.
      extra: [ellipsoid('head', [0, -0.26, 0.02], [0.36, 0.27, 0.36])],
      anchors: { ear: [0.25, 0.37, -0.06], mouth: [0, -0.16, 0.3], eyesSide: [0.24, 0.2, 0.26] },
    }),
    legs: { front: hooves('Kurz, Klauen', 1.05, 0.55, { softness: 0.8 }), hind: hooves('Kurz, Klauen', 1.1, 0.55, { softness: 0.8 }) },
    feet: { front: { style: 'cloven', size: 1.05, nail: 0x8a6a5c, coat: 'Helles Horn', form: 'Klauen mit Afterklauen' } },
    tail: tail('curl', { surface: pig, size: 1.2, form: 'Ringelschwanz, anderthalb Windungen', coat: 'Rosa Haut', motion: 'Wackelt' }),
    ears: ['flop', 1.25, 'Flache Dreiecke, nach vorn geklappt'], nose: nose('disc', pig, 1.12, 'Breite Rüsselscheibe, zwei Nasenlöcher', 'Rosa, feucht'),
    mouth: muzzle({ surface: pig, width: 1.06, length: 0.5, canine: 0.05, open: 0, amplitude: 2.5, frequency: 1.2, form: 'Kurzer, dicker Kegel unter der Rüsselscheibe', coat: 'Rosa Haut', motion: 'Schmatzt' }),
    eyes: eyes('side', 0.064, 0x3a2415, 0xd49a8e, 'Klein, mit schwerem Lid', { yaw: 62 }),
  }),
  sheep: species('sheep', {
    label: 'Schaf', group: 'Huftiere', added: FIRST_BATCH, coat: 'Dichte Wolle', body: sheepWool,
    torso: torso({ surface: sheepWool, coat: 'Dichte Wolle', chest: [0.64, 0.7], belly: [0.72, 0.76], rump: [0.66, 0.7], span: 0.85, tuck: 0.05, depth: [0.74, 0.9, 0.68], forms: ['Wollig', 'Rund und wollig', 'Wollig'] }),
    head: skull({ surface: sheepFace, size: [0.26, 0.29, 0.36], at: [0, 0.24, 0.5], neck: [0.5, 0.42, 0.3], form: 'Schmal, kurzer Wollhals', coat: 'Dunkles Gesicht', extra: [ellipsoid('nape', [0, 0.02, -0.12], [0.36, 0.42, 0.36], sheepWool)] }),
    legs: { front: hooves('Dünn und dunkel', 0.85, 0.68, { surface: sheepFace }), hind: hooves('Dünn und dunkel', 0.85, 0.68, { surface: sheepFace }) },
    feet: { front: { style: 'cloven', size: 0.85, nail: 0x2a2420, surface: sheepFace, coat: 'Dunkles Horn', form: 'Kleiner gespaltener Huf' } },
    tail: tail('stub', { surface: sheepWool, form: 'Kurz und wollig', coat: 'Dichte Wolle' }),
    ears: ['sideways', 0.85, 'Seitlich, hängend', sheepFace], nose: softNose(sheepFace, 0.7),
    mouth: muzzle({ surface: sheepFace, width: 0.68, length: 0.62, open: 0, amplitude: 3, frequency: 1.3, form: 'Schmales Maul', coat: 'Dunkles Gesicht', motion: 'Kaut seitlich' }),
    eyes: eyes('side', 0.065, 0xb88b32, 0x2c2420, 'Gelb', { look: 'Querliegende Pupille' }),
    horns: horns('brow', [{ color: hornBrown, ...coil([0.41, -0.28, -0.22], 0.22, 1.05, 0.12, 0.11) }], 'Eingerollte Widderhörner, hinter dem Auge'),
  }),
  goat: species('goat', {
    label: 'Ziege', group: 'Huftiere', added: FIRST_BATCH, coat: 'Raues Fell', body: goat,
    torso: torso({ surface: goat, coat: 'Raues helles Fell', chest: [0.4, 0.54], belly: [0.5, 0.54], rump: [0.42, 0.5], span: 0.9, forms: ['Schmal', 'Gewölbt', 'Eckig'] }),
    head: skull({ surface: goat, size: [0.25, 0.29, 0.35], at: [0, 0.6, 0.56], neck: [0.34, 0.28, 0.23], form: 'Schmal', coat: 'Raues Fell' }),
    legs: { front: hooves('Trittsicher', 0.82, 0.82), hind: hooves('Trittsicher', 0.82, 0.82) },
    feet: { front: { style: 'cloven', size: 0.84, nail: 0x3a302a, coat: 'Dunkles Horn', form: 'Trittsicherer gespaltener Huf' } },
    tail: tail('stub', { surface: goat, size: 0.8, form: 'Kurz, aufgestellt', coat: 'Raues Fell' }),
    ears: ['sideways', 0.95, 'Länglich, seitlich'], nose: softNose(goat, 0.66),
    mouth: muzzle({ surface: goat, width: 0.64, length: 0.7, open: 0.5, amplitude: 4, frequency: 1.2, form: 'Schmales Maul', coat: 'Raues Fell', motion: 'Meckert und kaut' }),
    eyes: eyes('side', 0.068, 0xc99a35, 0xa9946f, 'Gelb', { look: 'Querliegende Pupille' }),
    horns: horns('brow', [{ color: hornBrown, points: [[0.09, -0.12, 0], [0.12, 0.16, -0.08], [0.18, 0.4, -0.3], [0.26, 0.48, -0.58]], radii: [0.06, 0.055, 0.04, 0.008] }], 'Nach hinten gebogen'),
  }),
  deer: species('deer', {
    label: 'Hirsch', group: 'Huftiere', added: FIRST_BATCH, coat: 'Rotbraunes Fell', body: deer,
    torso: torso({ surface: deer, coat: 'Rotbraunes Fell', chest: [0.38, 0.54], belly: [0.38, 0.46], rump: [0.4, 0.5], tuck: 0.08, forms: ['Schlank', 'Hochgezogen', 'Heller Spiegel'] }),
    head: skull({ surface: deer, size: [0.25, 0.29, 0.36], at: [0, 0.84, 0.6], neck: [0.34, 0.27, 0.22], form: 'Schmal und edel', coat: 'Rotbraunes Fell' }),
    legs: { front: hooves('Sehr schlank', 0.78, 1.04), hind: hooves('Sehr schlank', 0.82, 1.04) },
    feet: { front: { style: 'cloven', size: 0.8, nail: 0x211b18, coat: 'Schwarzes Horn', form: 'Schmaler gespaltener Huf' } },
    tail: tail('stub', { surface: deer, size: 0.8, form: 'Kurzer Wedel', coat: 'Rotbraunes Fell' }),
    ears: ['sideways', 1.05, 'Groß, seitlich'], nose: nose('leather', black, 0.6, 'Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: deer, width: 0.62, length: 0.76, open: 0, form: 'Schmales Maul', coat: 'Helles Fell', motion: 'Kaum bewegt' }),
    eyes: eyes('side', 0.08, 0x24150b, 0x7c4a28, 'Groß und dunkel'),
    horns: horns('brow', antlers(0x9c7f58), 'Verzweigtes Geweih', 'Raues Geweih'),
  }),
  giraffe: species('giraffe', {
    label: 'Giraffe', group: 'Huftiere', added: FIRST_BATCH, coat: 'Netzmuster', body: giraffe,
    torso: torso({ surface: giraffe, coat: 'Braune Flecken mit hellem Netz', chest: [0.42, 0.62], belly: [0.42, 0.5], rump: [0.4, 0.5], tuck: 0.05, span: 0.8, forms: ['Hoch und schmal', 'Kurz', 'Abfallend'] }),
    head: skull({ surface: giraffe, size: [0.24, 0.27, 0.36], at: [0, 2.3, 0.95], neck: [0.4, 0.27, 0.21], form: 'Klein auf sehr langem Hals', coat: 'Netzmuster' }),
    legs: { front: hooves('Sehr lang', 0.92, 1.42), hind: hooves('Sehr lang', 0.92, 1.26) },
    feet: { front: { style: 'cloven', size: 1.05, nail: 0x4a3a2c, coat: 'Dunkles Horn', form: 'Großer gespaltener Huf' } },
    tail: tail('slim', { surface: giraffe, size: 1.1, form: 'Lang und dünn', coat: 'Kurzes Fell' }),
    ears: ['sideways', 0.85, 'Schmal, seitlich'], nose: softNose(giraffe, 0.66),
    mouth: muzzle({ surface: giraffe, width: 0.6, length: 0.8, open: 0.5, amplitude: 3, frequency: 0.8, form: 'Lang, bewegliche Lippen', coat: 'Helles Fell', motion: 'Kaut langsam' }),
    eyes: eyes('side', 0.08, 0x20130b, 0x8f5a26, 'Groß und dunkel'),
    horns: horns('brow', [{ color: 0x5b3a1c, points: [[0.09, -0.1, -0.08], [0.1, 0.12, -0.1], [0.11, 0.26, -0.11], [0.11, 0.3, -0.11]], radii: [0.045, 0.04, 0.055, 0.03] }], 'Zwei Knochenzapfen', 'Mit Fell überzogen'),
  }),
  camel: species('camel', {
    label: 'Kamel', group: 'Huftiere', added: FIRST_BATCH, coat: 'Sandfarbene Wolle', body: camel,
    torso: torso({ surface: camel, coat: 'Sandfarbene Wolle', chest: [0.46, 0.62], belly: [0.48, 0.54], rump: [0.42, 0.52], tuck: 0.06, forms: ['Tief', 'Mit zwei Höckern', 'Schmal'], back: { shapes: [ellipsoid('spine', [0, 0.62, 0.42], [0.26, 0.42, 0.3]), ellipsoid('spine', [0, 0.62, -0.42], [0.26, 0.42, 0.3])] } }),
    head: skull({ surface: camel, size: [0.25, 0.28, 0.38], at: [0, 0.82, 1.0], neck: [0.36, 0.27, 0.24], form: 'Flach, gebogener Hals', coat: 'Sandfarbene Wolle' }),
    legs: { front: { style: 'sole', form: 'Lang, breite Schwielensohle', thick: 0.95, reach: 1.1 }, hind: { style: 'sole', form: 'Lang, breite Schwielensohle', thick: 0.92, reach: 1.1 } },
    feet: { front: { style: 'camel', size: 1.05, nail: 0x4a3a2c, form: 'Breite Schwielensohle, zwei Zehen' } },
    tail: tail('slim', { surface: camel, size: 0.85, form: 'Dünn', coat: 'Kurzes Haar' }),
    ears: ['round', 0.6, 'Klein und rund'], nose: softNose(camel, 0.74),
    mouth: muzzle({ surface: camel, width: 0.72, length: 0.76, open: 1, amplitude: 5, frequency: 0.8, form: 'Hängende, gespaltene Lippe', coat: 'Helle Wolle', motion: 'Mahlt seitlich' }),
    eyes: eyes('side', 0.07, 0x2b1a0d, 0xa07c4c, 'Halb geschlossen', { frequency: 0.12 }),
  }),
  rhino: species('rhino', {
    label: 'Nashorn', group: 'Huftiere', added: FIRST_BATCH, coat: 'Panzerartige Haut', body: rhino,
    // A barrel that hangs low between short legs, with a hump over the shoulders that is the highest point of the back.
    torso: torso({ surface: rhino, coat: 'Dicke graue Haut', chest: [0.7, 0.8], belly: [0.78, 0.82], rump: [0.72, 0.76], tuck: -0.06, depth: [0.8, 1.05, 0.75], forms: ['Gewaltig, mit Nackenbuckel', 'Tonnenförmig, hängt tief', 'Breit, mit Hautfalte'], back: { shapes: [ellipsoid('spine', [0, 0.52, 0.72], [0.5, 0.42, 0.6])], details: skinFolds(rhinoFold) } }),
    // Heavy and long, carried low with the nose down; the forehead rises to the ears, so the line of the face is hollow.
    head: skull({ surface: rhino, size: [0.4, 0.4, 0.5], at: [0, -0.34, 0.74], neck: [0.62, 0.54, 0.46], form: 'Schwer und lang, gesenkt getragen', coat: 'Dicke graue Haut', extra: [ellipsoid('head', [0, 0.26, -0.12], [0.34, 0.3, 0.34])], anchors: { tilt: 24, ear: [0.2, 0.42, -0.2], eyesSide: [0.2, 0.12, 0.3] } }),
    legs: { front: { style: 'column', form: 'Kurz und säulenförmig, drei Zehen', thick: 1.0, reach: 0.66, softness: 0.95, tone: 0.1 }, hind: { style: 'column', form: 'Kurz und säulenförmig, drei Zehen', thick: 0.97, reach: 0.66, softness: 0.95, tone: 0.1 } },
    feet: { front: { style: 'column', round: 0.133, nail: 0xb8ab95, nails: [-50, 0, 50], nailSize: 1.55, form: 'Rund, drei breite Zehen' } },
    tail: tail('slim', { surface: rhino, size: 0.75, form: 'Kurz und dünn', coat: 'Dicke Haut' }),
    ears: ['leaf', 0.6, 'Aufrechte Tüten'], nose: nose('nostrils', rhino, 1.15, 'Breite Nüstern', 'Dicke graue Haut'),
    mouth: muzzle({ surface: rhino, width: 1.08, length: 0.66, flare: 1.7, chin: 0.8, open: -2, amplitude: 2.5, form: 'Breites, eckiges Maul', coat: 'Dicke graue Haut', motion: 'Kaum bewegt' }),
    eyes: eyes('side', 0.06, 0x2b1b12, 0x6e6964, 'Klein, seitlich', { frequency: 0.12 }),
    horns: horns('nose', [{ both: false, color: 0x4a423a, points: [[0, -0.14, 0.02], [0, 0.14, 0.1], [0, 0.42, 0.1], [0, 0.66, 0.0], [0, 0.84, -0.18]], radii: [0.2, 0.17, 0.115, 0.06, 0.012] }, { both: false, color: 0x4a423a, points: [[0, -0.12, -0.36], [0, 0.12, -0.36], [0, 0.32, -0.4], [0, 0.46, -0.47]], radii: [0.15, 0.125, 0.07, 0.012] }], 'Zwei Nasenhörner, das vordere groß und nach hinten gebogen'),
  }),
  hippo: species('hippo', {
    label: 'Nilpferd', group: 'Huftiere', added: FIRST_BATCH, coat: 'Glatte dicke Haut', body: hippo,
    torso: torso({ surface: hippo, coat: 'Glatte dicke Haut', chest: [0.74, 0.7], belly: [0.86, 0.88], rump: [0.78, 0.78], tuck: -0.04, depth: [0.9, 1.12, 0.84], forms: ['Tonnenförmig', 'Glatte Tonne, hängt tief', 'Rund'] }),
    head: skull({
      surface: hippo, size: [0.5, 0.42, 0.46], at: [0, 0.04, 0.74], neck: [0.66, 0.6, 0.54], form: 'Riesig, Augen und Ohren auf Höckern', coat: 'Glatte dicke Haut',
      extra: [ellipsoid('head', [0.25, 0.46, 0.2], [0.17, 0.18, 0.19]), ellipsoid('head', [-0.25, 0.46, 0.2], [0.17, 0.18, 0.19])],
      anchors: { eyesSide: [0.27, 0.54, 0.24], ear: [0.3, 0.52, -0.16], mouth: [0, -0.08, 0.3] },
    }),
    legs: { front: { style: 'column', form: 'Kurz und tonnig', thick: 0.98, reach: 0.5, softness: 0.6, tone: 0.25 }, hind: { style: 'column', form: 'Kurz und tonnig', thick: 0.98, reach: 0.5, softness: 0.6, tone: 0.25 } },
    feet: { front: { style: 'column', round: 0.145, nail: 0x4a3a3c, nails: [-57, -19, 19, 57], nailSize: 1.5, form: 'Rund, vier Zehen' } },
    tail: tail('dock', { surface: hippo, size: 1.6, thick: 1.25, form: 'Kurzer, flacher Schwanz', coat: 'Glatte Haut' }),
    ears: ['round', 0.62, 'Winzig und rund, innen rosa, oben am Hinterkopf', hippo, { front: 0xc99a94 }], nose: nose('nostrils', hippo, 1.0, 'Verschließbare Nüstern auf Höckern', 'Glatte Haut'),
    mouth: muzzle({
      surface: hippo, width: 1.85, length: 1.1, flare: 1.9, lobes: 0.27, chin: 1, heavy: true, canine: 0.07, tusks: 0.22, open: -9, amplitude: 15, frequency: 0.1,
      form: 'Kastenschnauze, vorn breiter und höher, mächtiger Unterkiefer, große Hauer', coat: 'Glatte Haut', motion: 'Reißt es weit auf',
    }),
    eyes: eyes('side', 0.085, 0x3a2415, 0x6c5a5c, 'Klein, auf Höckern', { bulge: 1.4 }),
  }),
};

/** Teats below the udder, too thin for the skin. */
function udder(): DetailDef[] {
  return [[0.12, -0.3], [-0.12, -0.3], [0.11, -0.54], [-0.11, -0.54]].map(([x, z]): DetailDef => ({ kind: 'limb', bone: 'spine', color: 0xc47f7c, gloss: 0.2, points: [[x, -0.8, z], [x, -0.95, z], [x, -1.03, z]], radii: [0.05, 0.036, 0.024] }));
}
/**
 * Horn that rolls up beside the head: a circle in the plane of height and depth around `center`,
 * from the forehead backwards, down and forwards again; it widens by `out` on its way.
 */
function coil(center: Vec3, radius: number, turns: number, out: number, thick: number): { points: Vec3[]; radii: number[] } {
  const n = 11;
  const ring = Array.from({ length: n }, (_, i): Vec3 => {
    const t = i / (n - 1);
    const angle = (0.3 + t * turns * 2) * Math.PI;
    const r = radius * (1 - 0.22 * t);
    return [center[0] + out * (t - 0.5), center[1] + Math.sin(angle) * r, center[2] + Math.cos(angle) * r];
  });
  return { points: [[0.1, -0.14, center[2] + radius * 0.9], ...ring], radii: [thick, ...ring.map((_, i) => thick * (1.05 - (0.95 * i) / (n - 1)))] };
}
function antlers(color: number) {
  const beam: Vec3[] = [[0.08, -0.12, -0.05], [0.18, 0.2, -0.12], [0.4, 0.5, -0.18], [0.5, 0.86, -0.06], [0.42, 1.1, 0.08]];
  return [
    { color, points: beam, radii: [0.05, 0.045, 0.04, 0.03, 0.006] },
    { color, points: [[0.16, 0.14, -0.1], [0.2, 0.24, 0.1], [0.22, 0.42, 0.22]] as Vec3[], radii: [0.035, 0.028, 0.005] },
    { color, points: [[0.36, 0.45, -0.17], [0.5, 0.56, -0.02], [0.56, 0.76, 0.06]] as Vec3[], radii: [0.032, 0.026, 0.005] },
    { color, points: [[0.48, 0.78, -0.08], [0.62, 0.92, -0.12], [0.68, 1.08, -0.12]] as Vec3[], radii: [0.028, 0.022, 0.005] },
  ];
}

// --- apes and humans -----------------------------------------------------------
const monkey = coat('monkey', 'fur', 0x5d4130);
const monkeySkin = coat('monkeySkin', 'soft', 0xc79a7a);
// The mask of a capuchin: clearly paler than the fur around it, with a sharp edge.
const monkeyMask = surface('monkeyMask', { kind: 'soft', color: 0xe8cfae, fade: 0.06 });
const monkeyNose = coat('monkeyNose', 'soft', 0x8a6450);
const human = coat('human', 'soft', 0xd9a47f);
// Cloth is matte: as a smooth surface the shirt shone like lacquer.
const shirt = surface('shirt', { kind: 'soft', color: 0x3f7fa6, fade: 0.05 });
const trousers = coat('trousers', 'smooth', 0x3b4252);

const primates = {
  monkey: species('monkey', {
    label: 'Affe', group: 'Menschen und Affen', added: FIRST_BATCH, stance: 2, upright: 36, coat: 'Dunkelbraunes Fell', body: monkey,
    torso: torso({ surface: monkey, coat: 'Dunkelbraunes Fell', chest: [0.46, 0.46], belly: [0.44, 0.45], rump: [0.4, 0.4], span: 0.56, forms: ['Schmaler Brustkorb, vornübergebeugt', 'Rundlich', 'Schmal'] }),
    head: skull({
      surface: monkey, size: [0.4, 0.4, 0.38], at: [0, 0.3, 0.4], neck: [0.3, 0.26, 0.23], form: 'Rund, helle herzförmige Gesichtsmaske', coat: 'Fell und helle Haut',
      // The mask of a capuchin: two discs around the eyes that meet in the middle and a wider one around the mouth, together a heart.
      extra: [...[1, -1].map((side) => ellipsoid('head', [0.11 * side, 0.15, 0.36], [0.17, 0.17, 0.13], monkeyMask)), ellipsoid('head', [0, -0.08, 0.36], [0.22, 0.2, 0.15], monkeyMask)],
      anchors: { eyesFront: [0.11, 0.14, 0.3], mouth: [0, -0.12, 0.42], nose: [0, -0.02, 0.44], ear: [0.38, 0.12, -0.04], brow: [0, 0.32, 0.36] },
    }),
    // Crouched: the hind legs are folded like those of a sitting animal, and the long arms reach the ground in front of them.
    legs: { front: { style: 'sole', footSurface: monkeySkin, form: 'Lange Greifarme, stützen sich auf', thick: 0.8, reach: 1.0, armLength: 1.22 }, hind: { style: 'paw', footSurface: monkeySkin, form: 'Kurz und gebeugt, Greiffuß', thick: 1.25, reach: 0.56 } },
    feet: { front: { style: 'apeHand', size: 1.12, surface: monkeySkin, coat: 'Helle Haut', form: 'Greifhand, lange Finger' }, hind: { style: 'apeFoot', size: 1.15, surface: monkeySkin, coat: 'Helle Haut', form: 'Greiffuß, abstehender großer Zeh' } },
    tail: tail('cat', { surface: monkey, size: 1.5, thick: 0.8, taper: 0.35, form: 'Langer Greifschwanz, in einem runden Bogen aufwärts gerollt', coat: 'Dunkelbraunes Fell', motion: 'Ringelt sich' }),
    ears: ['round', 0.85, 'Runde Ohren seitlich am Kopf', monkeySkin, { front: 0xb98a6c }], nose: nose('button', monkeyNose, 0.55, 'Flach, zwei Löcher', 'Dunkle Haut'),
    mouth: catMouth({ surface: monkeyMask, width: 0.86, length: 0.26, high: 0.2, chin: 1.2, hinge: 0.5, canine: 0.03, amplitude: 2.5, frequency: 0.7, form: 'Vorgewölbte, runde Schnauze', coat: 'Helle Haut', motion: 'Schnattert' }),
    eyes: eyes('front', 0.074, 0x9a5a20, 0xb08868, 'Groß, rund und offen, nach vorn', { yaw: 4, bulge: 0.9, frequency: 0.2, sunk: 0.08, glint: true }),
  }),
  human: species('human', {
    label: 'Mensch', group: 'Menschen und Affen', added: FIRST_BATCH, stance: 2, upright: 86, coat: 'Haut', body: human,
    torso: (() => {
      const t = torso({ surface: shirt, coat: 'Blaues Hemd', chest: [0.46, 0.36], belly: [0.38, 0.31], rump: [0.39, 0.32], span: 0.62, forms: ['Aufrecht, breite Schultern, tiefer Brustkorb', 'Flach', 'Schmal'] });
      return { ...t, rump: { ...t.rump, surface: trousers, traits: { ...t.rump.traits, surface: 'Dunkle Hose' } } };
    })(),
    head: skull({ surface: human, size: [0.3, 0.37, 0.33], at: [0, 0.66, 0.16], neck: [0.16, 0.145, 0.135], form: 'Rund, mit Kinn und Hinterkopf, auf kurzem Hals', coat: 'Haut', extra: [ellipsoid('head', [0, 0.17, -0.05], [0.3, 0.3, 0.32])], anchors: { eyesFront: [0.115, 0.1, 0.2], mouth: [0, -0.18, 0.31], nose: [0, 0.0, 0.2], ear: [0.14, 0.03, 0.06] } }),
    legs: { front: { style: 'sole', surface: human, form: 'Arm', thick: 0.68, reach: 0.95, armLength: 0.82 }, hind: { style: 'sole', surface: trousers, form: 'Langes Standbein, Hosenbein', thick: 0.92, reach: 1.1 } },
    feet: { front: { style: 'hand', size: 1.15, form: 'Hand mit vier Fingern und Daumen' }, hind: { style: 'foot', size: 1.45, form: 'Nackter Fuß, fünf Zehen' } },
    tail: tail('none', { surface: human, form: 'Keiner', coat: '–' }),
    ears: ['human', 0.95, 'Muschelförmig'], nose: nose('human', human, 0.5, 'Kleine, gerade Nase', 'Haut'),
    mouth: lipMouth({ surface: human, lips: surface('lips', { kind: 'soft', color: 0xb9605a, fade: 0.05 }), open: 0, amplitude: 2, form: 'Kleiner Mund mit Lippen, rundes Kinn', coat: 'Haut', motion: 'Lächelt und spricht' }),
    eyes: eyes('front', 0.056, 0x3f6f8f, 0xcf9a76, 'Mandelförmig, blau, flach in der Augenhöhle', { yaw: 8, sunk: 0.12, bulge: 1, glint: true }),
  }),
};

// --- birds ----------------------------------------------------------------------
const hen = coat('hen', 'feathers', 0xb86a34, 0xd9a066);
const eagle = coat('eagle', 'feathers', 0x4a3222);
const eagleHead = coat('eagleHead', 'feathers', 0xf1ede4);
// Fine, dense plumage reads as short fur, not as scales; back and belly meet in a line.
const penguin = surface('penguin', { kind: 'fur', color: 0x23262d, under: 0xf4f2ec, edge: 0.14 });
const penguinHead = surface('penguinHead', { kind: 'fur', color: 0x1d2026, fade: 0.1 });
const penguinPatch = surface('penguinPatch', { kind: 'fur', color: 0xf0b030, fade: 0.05 });
const penguinFoot = surface('penguinFoot', { kind: 'skin', color: 0xe08a3a });
const ostrich = coat('ostrich', 'feathers', 0x2a2624);
const ostrichSkin = coat('ostrichSkin', 'soft', 0xcba99a);
const ostrichLeg = surface('ostrichLeg', { kind: 'scales', color: 0xc9a08e });
const beakYellow = surface('beakYellow', { kind: 'smooth', color: 0xe8b13a });

const birds = {
  chicken: species('chicken', {
    label: 'Huhn', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 20, coat: 'Braune Federn', body: hen,
    torso: torso({ surface: hen, coat: 'Braune Federn', chest: [0.47, 0.54], belly: [0.54, 0.58], rump: [0.44, 0.46], span: 0.42, tailAt: [0, 0.2, -0.36], neck: [0, 0.3, 0.26], forms: ['Tief und gewölbt', 'Rund und gedrungen', 'Aufgestellt'] }),
    head: skull({ surface: hen, size: [0.23, 0.25, 0.25], at: [0, 0.4, 0.2], neck: [0.3, 0.22, 0.19], form: 'Klein, roter Kamm', coat: 'Federn', motion: 'Ruckt beim Gehen', details: [crest('head', [0, 0.26, 0.3], [0, 0.3, -0.12], 0.24, 0xc9302c, 0xe0483f, -0.03), ...[1, -1].map((side): DetailDef => ({ kind: 'ball', bone: 'head', color: 0xc9302c, center: [0.05 * side, -0.2, 0.26], radii: [0.04, 0.1, 0.05] }))] }),
    legs: birdLegs('Dünn, vier Zehen', 0.95, 0.5, hen),
    feet: { front: { style: 'chicken', size: 0.82, surface: yellow, coat: 'Gelbe Schuppen', form: 'Schlanker Vogelfuß, vier Zehen' } },
    tail: featherTail('plume', { surface: hen, size: 1.1, color: 0x5a2f18, tip: 0x1d1a22, form: 'Hochstehender Federbusch', coat: 'Lange, gebogene Federn' }),
    ears: ['none', 1, 'Kleine Ohrscheiben'], nose: birdNose(beakYellow),
    mouth: beak({ surface: beakYellow, length: 0.15, width: 0.085, hook: 0.04, form: 'Kurzer, spitzer Kegelschnabel' }),
    eyes: eyes('side', 0.05, 0xd9742a, 0xb86a34, 'Klein, orange'),
    wings: wings('short', 0xa9602f, 0x4a2a18, 0.8, 'Kurze, ovale Flügel', 'Braune Federn'),
  }),
  eagle: species('eagle', {
    label: 'Adler', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 38, coat: 'Dunkle Federn', body: eagle,
    torso: torso({ surface: eagle, coat: 'Dunkle Federn', chest: [0.47, 0.5], belly: [0.43, 0.45], rump: [0.34, 0.36], span: 0.55, tailAt: [0, 0.08, -0.4], neck: [0, 0.2, 0.34], forms: ['Breit und kräftig', 'Kompakt', 'Schmal'] }),
    // Flat on top, with a ridge above each eye that gives the stern look, on a short neck that narrows towards the head.
    head: skull({ surface: eagleHead, size: [0.26, 0.225, 0.32], at: [0, 0.2, 0.24], neck: [0.37, 0.27, 0.215], form: 'Weiß, flache Stirn, Wulst über den Augen', coat: 'Weiße Federn', extra: [1, -1].map((side) => ellipsoid('head', [0.14 * side, 0.15, 0.2], [0.1, 0.07, 0.17])), anchors: { eyesFront: [0.11, 0.07, 0.2], mouth: [0, -0.07, 0.25] } }),
    legs: birdLegs('Befiederte Hosen, scharfe Fänge', 1.6, 0.58, eagle),
    feet: { front: { style: 'talon', size: 1.15, surface: yellow, coat: 'Gelbe Schuppen', form: 'Fänge mit Dolchkrallen' } },
    tail: featherTail('fan', { surface: eagle, size: 1.05, color: 0xe9e4d8, tip: 0xffffff, form: 'Breiter weißer Fächer', coat: 'Lange Federn' }),
    ears: ['none', 1, 'Unter Federn verborgen', eagleHead], nose: birdNose(beakYellow),
    mouth: beak({ surface: beakYellow, length: 0.25, width: 0.105, hook: 0.15, deep: 1.25, form: 'Hoher Hakenschnabel', open: 1 }),
    eyes: eyes('front', 0.058, 0xe8b52a, 0xcfc8b8, 'Gelb, scharf', { yaw: 52 }),
    wings: wings('feathers', 0x4a3222, 0x1f1611, 1.5, 'Riesige Schwingen, gestufte Schwungfedern', 'Dunkle Schwungfedern', 'tucked', 8),
  }),
  penguin: species('penguin', {
    label: 'Pinguin', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 80, coat: 'Dichte kurze Federn', body: penguin,
    // A pear: narrow shoulders, round belly; the neck draws in below a round head.
    torso: torso({ surface: penguin, coat: 'Schwarzer Rücken, weißer Bauch', chest: [0.38, 0.36], belly: [0.56, 0.54], rump: [0.5, 0.48], span: 0.5, depth: [0.56, 0.6, 0.5], neck: [0, 0.04, 0.34], tailAt: [0, 0.3, -0.34], forms: ['Schmale Schultern', 'Birnenförmig, weiß', 'Breit und rund'] }),
    head: skull({
      surface: penguinHead, size: [0.27, 0.27, 0.29], at: [0, 0.4, 0.1], neck: [0.3, 0.23, 0.2], form: 'Rund und schwarz, gelber Fleck an der Seite', coat: 'Schwarze Federn',
      // The patch of an emperor penguin; it has to break through the skin to show.
      extra: [1, -1].map((side) => ellipsoid('head', [0.2 * side, 0.02, -0.04], [0.11, 0.15, 0.13], penguinPatch)),
      anchors: { eyesSide: [0.11, 0.14, 0.2] },
    }),
    legs: birdLegs('Sehr kurz, unter dem Bauch', 1.05, 0.27, penguin, penguinFoot),
    feet: { front: { style: 'webbed', size: 1.45, nail: 0x5a3a20, claw: 0.4, surface: penguinFoot, coat: 'Orange, ledrige Haut', form: 'Breiter, flacher Schwimmfuß' } },
    tail: featherTail('wedge', { surface: penguin, size: 1.1, color: 0x23262d, tip: 0x16181c, form: 'Kurzer, steifer Keilschwanz', coat: 'Steife Federn', motion: 'Stützt beim Stehen' }),
    ears: ['none', 1, 'Unter Federn verborgen', penguinHead], nose: birdNose(beakDark),
    // Finer than the coarse grid: as a shape its lower half tore open there and showed the red inside.
    mouth: slimBeak({ surface: penguinHead, color: 0x35302e, length: 0.3, width: 0.09, hook: 0.07, form: 'Schlanker, leicht gebogener Schnabel', open: 0, lip: -0.5 }),
    eyes: eyes('side', 0.045, 0x5a2f18, 0x23262d, 'Dunkel'),
    wings: wings('flipper', 0x23262d, 0x2f343d, 1.5, 'Kräftige Paddelflossen, leicht abgespreizt', 'Dichte kurze Federn'),
  }),
  ostrich: species('ostrich', {
    label: 'Strauß', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 14, coat: 'Lockere Federn', body: ostrich,
    torso: torso({ surface: ostrich, coat: 'Schwarze lockere Federn', chest: [0.5, 0.52], belly: [0.56, 0.56], rump: [0.5, 0.5], span: 0.5, forms: ['Rund', 'Rund und flauschig', 'Buschig'] }),
    head: skull({ surface: ostrichSkin, size: [0.2, 0.19, 0.25], at: [0, 1.85, 0.5], neck: [0.22, 0.13, 0.12], form: 'Winzig auf langem Hals', coat: 'Fast nackte Haut' }),
    legs: birdLegs('Sehr lang und stark, zwei Zehen', 1.35, 1.12, ostrichSkin, ostrichLeg),
    feet: { front: { style: 'ostrich', size: 1.2, surface: ostrichLeg, coat: 'Rosa Schuppen', form: 'Laufbein mit zwei Zehen' } },
    tail: featherTail('plume', { surface: ostrich, size: 0.9, color: 0xf1ece0, tip: 0xffffff, form: 'Weiße Schmuckfedern', coat: 'Lockere Federn' }),
    ears: ['none', 1, 'Kleine Öffnungen', ostrichSkin], nose: birdNose(beakDark),
    mouth: beak({ surface: surface('beakPink', { kind: 'smooth', color: 0xc78d78 }), length: 0.27, width: 0.1, hook: 0.02, form: 'Flacher, breiter Schnabel' }),
    eyes: eyes('side', 0.075, 0x3a2213, 0xb8917f, 'Riesig'),
    wings: wings('short', 0x2a2624, 0xf1ece0, 1.0, 'Kurz, zum Balancieren', 'Schwarz-weiße Federn'),
  }),
};

// --- reptiles, frogs and sea animals ---------------------------------------------
const croc = coat('croc', 'scales', 0x5f6b3c, 0xc9c48f);
const turtle = coat('turtle', 'scales', 0x7c8a4c);
const shell = coat('shell', 'scales', 0x6b5330, undefined, ['net', 0x3f2f1b]);
const frog = surface('frog', { kind: 'moist', color: 0x5f9f3a, under: 0xe4e6a8, pattern: { kind: 'spots', color: 0x3f7a26 }, fade: 0.3 });
const goldfish = coat('goldfish', 'scales', 0xe8741f, 0xf4c26b);
const shark = coat('shark', 'soft', 0x6d7c8a, 0xe9ecec);
const dolphin = coat('dolphin', 'soft', 0x5f7488, 0xdfe5e8);

const sprawl = (form: string, thick: number, reach: number): Legs => ({ style: 'sole', form, thick, reach, softness: 0.6 });
const reptiles = {
  crocodile: species('crocodile', {
    label: 'Krokodil', group: 'Reptilien und Frösche', added: FIRST_BATCH, coat: 'Gepanzerte Schuppen', body: croc,
    torso: torso({
      surface: croc, coat: 'Gepanzerte Schuppen', chest: [0.5, 0.36], belly: [0.6, 0.4], rump: [0.5, 0.37], span: 1.25, tuck: 0.05, depth: [0.8, 1.25, 0.75], forms: ['Flach', 'Flach und breit, Rückenschilde', 'Flach'],
      back: { details: [0.34, 0.12, -0.12, -0.34].map((x) => saw('spine', [x, 0.37 - Math.abs(x) * 0.22, 1.25], [x, 0.37 - Math.abs(x) * 0.22, -1.3], 0.15, 9, 0x4a5530)) },
    }),
    head: skull({
      surface: croc, size: [0.34, 0.24, 0.4], at: [0, 0.02, 0.66], neck: [0.4, 0.36, 0.32], form: 'Flach, Augenhöcker', coat: 'Gepanzerte Schuppen',
      extra: [ellipsoid('head', [0.15, 0.2, 0.06], [0.1, 0.09, 0.13]), ellipsoid('head', [-0.15, 0.2, 0.06], [0.1, 0.09, 0.13])],
      anchors: { eyesSide: [0.15, 0.22, 0.08] },
    }),
    legs: { front: { style: 'sprawl', form: 'Kurz, seitlich abgespreizt, Krallen', thick: 0.95, reach: 0.32, softness: 0.6 }, hind: { style: 'sprawl', form: 'Kurz, seitlich abgespreizt, Schwimmhäute', thick: 1, reach: 0.34, softness: 0.6 } },
    feet: { front: { style: 'crocodile', size: 1.05, nail: 0x2a2a20, form: 'Fünf gespreizte Finger, Krallen' }, hind: { style: 'crocodileWeb', size: 1.1, nail: 0x2a2a20, form: 'Vier Zehen, Schwimmhäute' } },
    tail: tail('reptile', { surface: croc, size: 1.05, thick: 1.22, saw: { height: 0.2, color: 0x4a5530 }, form: 'Mächtiger Ruderschwanz mit Schuppenkamm', coat: 'Gepanzerte Schuppen', details: [] }),
    ears: ['none', 1, 'Schlitze hinter den Augen'], nose: nose('nostrils', croc, 0.7, 'Nüstern auf der Schnauzenspitze', 'Schuppen'),
    mouth: muzzle({ surface: croc, width: 0.82, length: 1.75, canine: 0.09, open: 4, amplitude: 7, frequency: 0.15, form: 'Sehr lang, viele Zähne', coat: 'Gepanzerte Schuppen', motion: 'Klappt langsam auf' }),
    eyes: eyes('side', 0.07, 0xc7a52a, 0x55602f, 'Gelb, hoch sitzend', { look: 'Senkrechte Pupille', frequency: 0.1 }),
  }),
  turtle: species('turtle', {
    label: 'Schildkröte', group: 'Reptilien und Frösche', added: FIRST_BATCH, coat: 'Schuppige Haut', body: turtle,
    torso: torso({ surface: turtle, coat: 'Schuppige Haut', chest: [0.5, 0.34], belly: [0.6, 0.36], rump: [0.5, 0.34], span: 0.75, forms: ['Im Panzer verborgen', 'Unter gewölbtem Panzer', 'Im Panzer verborgen'], back: { shapes: [ellipsoid('spine', [0, 0.16, 0], [0.92, 0.66, 1.12], shell), ellipsoid('spine', [0, -0.08, 0], [1.0, 0.2, 1.2], shell)] } }),
    head: skull({ surface: turtle, size: [0.26, 0.24, 0.3], at: [0, 0.28, 0.9], neck: [0.24, 0.2, 0.19], form: 'Klein, faltiger Hals', coat: 'Schuppige Haut' }),
    legs: { front: sprawl('Stämmig, Krallen', 1.15, 0.36), hind: sprawl('Stämmig, Krallen', 1.15, 0.36) },
    feet: { front: { style: 'turtle', size: 1.1, nail: 0x3c3a28, form: 'Stummelfuß, fünf Krallen' } },
    tail: tail('stub', { surface: turtle, size: 0.8, form: 'Kurz und spitz', coat: 'Schuppige Haut' }),
    ears: ['none', 1, 'Nicht sichtbar'], nose: birdNose(turtle),
    mouth: beak({ surface: surface('turtleBeak', { kind: 'smooth', color: 0x8d8a58 }), length: 0.2, width: 0.15, hook: 0.06, form: 'Zahnloser Hornschnabel', open: 4 }),
    eyes: eyes('side', 0.055, 0x2a1d10, 0x6e7a42, 'Klein, dunkel', { frequency: 0.12 }),
  }),
  frog: species('frog', {
    label: 'Frosch', group: 'Reptilien und Frösche', added: FIRST_BATCH, coat: 'Feuchte Haut', body: frog,
    torso: torso({ surface: frog, coat: 'Feuchte grüne Haut', chest: [0.5, 0.4], belly: [0.56, 0.42], rump: [0.34, 0.3], span: 0.5, neck: [0, 0.1, 0.3], forms: ['Breit, vorn hoch', 'Kurz und rund, fällt nach hinten ab', 'Schmal und tief'] }),
    head: skull({ surface: frog, size: [0.5, 0.3, 0.44], at: [0, 0.1, 0.42], neck: [0.46, 0.44, 0.42], form: 'Breit und flach, Augen obenauf', coat: 'Feuchte grüne Haut', anchors: { eyesSide: [0.25, 0.33, 0.1], eyesFront: [0.24, 0.33, 0.2], mouth: [0, -0.05, -0.08], ear: [0.3, 0.1, -0.12] } }),
    legs: { front: { style: 'frog', form: 'Kurze Stützbeine, Finger ohne Krallen', thick: 1, reach: 0.38 }, hind: { style: 'frog', form: 'Lange Sprungbeine, in der Hocke gefaltet', thick: 1, reach: 0.26 } },
    feet: { front: { style: 'frogHand', size: 0.95, form: 'Vier Finger mit Haftballen' }, hind: { style: 'frogFoot', size: 0.78, form: 'Sehr lange Zehen, Schwimmhäute' } },
    tail: tail('none', { surface: frog, form: 'Keiner', coat: '–' }),
    ears: ['drum', 1.2, 'Rundes Trommelfell hinter dem Auge'], nose: nose('nostrils', frog, 0.4, 'Zwei Löcher', 'Feuchte Haut'),
    mouth: wideMouth({ surface: frog, size: [0.47, 0.08, 0.6], open: 2, amplitude: 3, frequency: 0.5, form: 'Breite Maulspalte bis hinter die Augen, zahnlos', coat: 'Feuchte Haut', motion: 'Quakt' }),
    eyes: eyes('side', 0.13, 0xd9a92a, 0x4f8f2f, 'Große Kugeln oben auf dem Kopf', { yaw: 58, look: 'Waagerechte Pupille', bulge: 1.35 }),
  }),
};

const sea = {
  goldfish: species('goldfish', {
    label: 'Goldfisch', group: 'Wassertiere', added: FIRST_BATCH, coat: 'Goldene Schuppen', body: goldfish,
    torso: torso({
      surface: goldfish, coat: 'Goldene Schuppen', chest: [0.3, 0.5], belly: [0.36, 0.64], rump: [0.24, 0.4], span: 0.42, depth: [0.5, 0.9, 0.5], neck: [0, -0.02, 0.2], tailAt: [0, 0.04, -0.28],
      forms: ['Hoch und seitlich flach', 'Eiförmig, hochrückig', 'Schmal'],
      back: { details: [sail(0xf08a2c, 0xffd9a0, [0, 0.6, 0.4], [0, 0.42, -0.6], 0.52), sail(0xf08a2c, 0xffd9a0, [0, -0.56, -0.3], [0, -0.4, -0.66], -0.3)] },
    }),
    head: skull({
      surface: goldfish, size: [0.27, 0.34, 0.36], at: [0, -0.12, 0.3], neck: [0.3, 0.3, 0.27], form: 'Kurz und hoch, Kiemendeckel', coat: 'Goldene Schuppen',
      anchors: { eyesSide: [0.1, 0.17, 0.26], mouth: [0, 0.02, 0.44], ear: [0.1, 0, -0.05] },
      // Gill cover: a bow that lies on the skin behind the eye.
      details: [1, -1].map((side): DetailDef => ({ kind: 'tube', bone: 'head', color: 0xc45a12, points: [[0.3 * side, 0.26, 0.02], [0.365 * side, 0.1, -0.08], [0.345 * side, -0.06, -0.1], [0.29 * side, -0.24, -0.02]], radii: [0.01, 0.022, 0.022, 0.01] })),
    }),
    legs: { front: fin('front', 'fan', 0xf08a2c, 0xffd9a0, 1, 'Zarte Brustflosse'), hind: fin('hind', 'fan', 0xf08a2c, 0xffd9a0, 1.3, 'Bauchflosse') },
    feet: { front: { style: 'fan', nail: 0xf08a2c, tip: 0xffd9a0, coat: 'Dünne Flossenhaut', form: 'Fächerflosse' } },
    tail: fishTail('veil', { surface: goldfish, stem: [0.22, 0.1], length: 0.55, color: 0xf08a2c, tip: 0xffe2b0, form: 'Große zweigeteilte Schleierflosse', coat: 'Dünne Flossenhaut', motion: 'Wedelt weich hin und her', frequency: 0.7, amplitude: 20 }),
    ears: ['none', 0.6, 'Kiemendeckel'], nose: nose('nostrils', goldfish, 0.25, 'Kleine Gruben', 'Schuppen'),
    mouth: muzzle({ surface: goldfish, width: 0.32, length: 0.17, open: 6, amplitude: 7, frequency: 0.9, form: 'Kleines rundes Maul vorn', coat: 'Schuppen', motion: 'Schnappt nach Luft' }),
    eyes: eyes('side', 0.105, 0xf0cf8a, 0xd06a1c, 'Groß, rund, lidlos', { frequency: 0.05, yaw: 80 }),
  }),
  shark: species('shark', {
    label: 'Hai', group: 'Wassertiere', added: FIRST_BATCH, coat: 'Raue graue Haut', body: shark,
    torso: torso({
      surface: shark, coat: 'Raue graue Haut, weißer Bauch', chest: [0.4, 0.42], belly: [0.47, 0.5], rump: [0.27, 0.29], span: 1.1, depth: [0.75, 1.3, 0.95], neck: [0, 0.02, 0.3], tailAt: [0, 0.02, -0.3],
      forms: ['Glatter Torpedo, fünf Kiemenspalten', 'Lang gestreckt, hohe Rückenflosse', 'Schlank auslaufend'],
      back: { details: [...dorsal('shark', 0x5d6b78, 0x47525c, [0, 0.36, 0.18], 1), ...dorsal('shark', 0x5d6b78, 0x47525c, [0, 0.26, -1.05], 0.3)] },
      chestDetails: [0, 1, 2, 3, 4].flatMap((i) => [1, -1].map((side): DetailDef => ({ kind: 'stud', bone: 'chest', color: 0x2f373f, from: [0.05 * side, 0.0, 0.62 - i * 0.11], yaw: 90 * side, radii: [0.016, 0.16 - i * 0.012, 0.012] }))),
    }),
    head: skull({
      surface: shark, size: [0.36, 0.3, 0.5], at: [0, 0.0, 0.62], neck: [0.42, 0.4, 0.36], form: 'Spitze, flache Schnauze', coat: 'Raue graue Haut',
      extra: [{ kind: 'capsule', bone: 'head', from: [0, 0.1, 0.2], to: [0, 0.03, 0.98], radii: [0.3, 0.06] }],
      anchors: { mouth: [0, -0.2, 0.1], eyesSide: [0.14, 0.1, 0.42], nose: [0, 0.03, 0.9] },
    }),
    legs: { front: fin('front', 'sickle', 0x5d6b78, 0x47525c, 1.15, 'Lange, sichelförmige Brustflosse'), hind: fin('hind', 'sickle', 0x5d6b78, 0x47525c, 0.75, 'Kleine Bauchflosse') },
    feet: { front: { style: 'flipper', size: 1.15, coat: 'Raue Haut', form: 'Spitze, steife Flosse' } },
    tail: fishTail('crescent', { surface: shark, stem: [0.25, 0.085], length: 0.95, color: 0x5d6b78, tip: 0x47525c, form: 'Sichel, oberer Lappen länger', coat: 'Raue Haut', motion: 'Schlägt kraftvoll', frequency: 0.6, amplitude: 18 }),
    ears: ['none', 0.5, 'Keine'], nose: nose('nostrils', shark, 0.4, 'Empfindliche Schnauzenspitze', 'Raue Haut'),
    mouth: underMouth({ surface: shark, width: 0.3, length: 0.52, teeth: 0.05, open: 12, amplitude: 5, frequency: 0.3, form: 'Unterständig, Zahnreihen', coat: 'Raue Haut', motion: 'Leicht geöffnet' }),
    eyes: eyes('side', 0.05, 0x0b0b0c, 0x5d6b78, 'Schwarz und starr', { frequency: 0.05, yaw: 80 }),
  }),
  dolphin: species('dolphin', {
    label: 'Delfin', group: 'Wassertiere', added: FIRST_BATCH, coat: 'Glatte Haut', body: dolphin,
    torso: torso({
      // A slim spindle, about a fifth as high as the whole animal is long: thickest below the fin in the middle of the back.
      surface: dolphin, coat: 'Glatte blaugraue Haut', chest: [0.4, 0.43], belly: [0.46, 0.5], rump: [0.35, 0.38], span: 0.85, depth: [0.8, 1.05, 0.8], neck: [0, 0.0, 0.4], tailAt: [0, 0.02, -0.4],
      forms: ['Glatte Spindel', 'Schlank, am dicksten unter der Sichelflosse', 'Verjüngt sich zum Schwanzstiel'],
      back: { details: dorsal('dolphin', 0x506477, 0x3f5161, [0, 0.36, -0.02], 1.1) },
    }),
    head: skull({
      surface: dolphin, size: [0.3, 0.3, 0.34], at: [0, -0.02, 0.5], neck: [0.41, 0.42, 0.36], form: 'Gewölbte Melone, von der der Schnabel abgesetzt ist', coat: 'Glatte Haut',
      anchors: { mouth: [0, -0.15, 0.3], eyesSide: [0.17, -0.07, 0.2], nose: [0, 0.3, 0.1] },
    }),
    legs: { front: fin('front', 'paddle', 0x506477, 0x3f5161, 1.5, 'Langer, gebogener Flipper'), hind: noLeg('Keine') },
    feet: { front: { style: 'flipper', size: 0.95, coat: 'Glatte Haut', form: 'Runde Paddelflosse' } },
    tail: fishTail('fluke', { surface: dolphin, size: 1.25, stem: [0.27, 0.085], length: 0.8, color: 0x506477, tip: 0x3f5161, form: 'Schlanker Schwanzstiel mit schräg gestellter Fluke', coat: 'Glatte Haut', motion: 'Schlägt auf und ab', frequency: 0.5, amplitude: 14 }),
    ears: ['none', 0.4, 'Kaum sichtbar'], nose: nose('nostrils', dolphin, 0.4, 'Blasloch auf dem Kopf', 'Glatte Haut'),
    mouth: muzzle({ surface: dolphin, width: 0.52, length: 1.0, open: 0, amplitude: 2.5, frequency: 0.6, blend: 0.06, form: 'Langer, schlanker Schnabel mit Absatz zur Stirn, Dauerlächeln', coat: 'Glatte Haut', motion: 'Schnattert' }),
    eyes: eyes('side', 0.058, 0x1c1310, 0x506477, 'Freundlich, seitlich', { yaw: 80, glint: true }),
  }),
};

// --- dinosaurs ----------------------------------------------------------------------
const trex = coat('trex', 'scales', 0x6f5a3a, 0xb9a27a, ['stripes', 0x463720]);
const tricera = coat('tricera', 'scales', 0x7d6f4e, 0xb7a988);
const frill = surface('frill', { kind: 'scales', color: 0x9a7a4a, fade: 0.2 });
/** The frill of a triceratops: where its middle lies in the head, its half width and height, and by how many degrees it leans back. */
const FRILL = { at: [0, 0.46, -0.42] as Vec3, wide: 0.86, high: 0.84, lean: 32 };
/** Blunt knobs of horn along its rim. */
function frillRim(color: number): DetailDef[] {
  const [c, n] = [Math.cos((FRILL.lean * Math.PI) / 180), Math.sin((FRILL.lean * Math.PI) / 180)];
  return [-100, -75, -50, -25, 0, 25, 50, 75, 100].map((angle): DetailDef => {
    const [x, y] = [Math.sin((angle * Math.PI) / 180) * FRILL.wide, Math.cos((angle * Math.PI) / 180) * FRILL.high];
    return { kind: 'ball', bone: 'head', color, center: [FRILL.at[0] + x, FRILL.at[1] + y * c, FRILL.at[2] - y * n], radii: [0.075, 0.075, 0.075] };
  });
}
const brachio = coat('brachio', 'folds', 0x6f7d6a, 0xa9b39a);
const stego = coat('stego', 'scales', 0x6d7a3f, 0xb7b17c);

/** Two rows of five-sided plates that alternate from the neck to the root of the tail; the largest stand over the hips. */
function plates(color: number, tip: number): DetailDef[] {
  return Array.from({ length: 11 }, (_, i): DetailDef => {
    const t = i / 10;
    const z = 1.3 - 2.75 * t;
    const size = 0.2 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.08 + 0.72 * t + 0.5 * Math.max(0, t - 0.7))) ** 1.3;
    const x = (i % 2 ? 1 : -1) * 0.1;
    // The back is a bow that is highest over the hips.
    const y = 0.4 + 0.34 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.62 * t)) - 0.3 * Math.max(0, t - 0.85);
    // Outline of a plate: narrow foot, widest at a third of its height, then a point.
    return { kind: 'sheet', bone: 'spine', color, tipColor: tip, rows: [[-0.1, 0.34], [0.35, 0.62], [0.72, 0.42], [1.12, 0.02]].map(([h, w]) => [-1, 0, 1].map((u): Vec3 => [x * (1 + h * 0.8), y + h * size * 1.15, z + u * w * size])) };
  });
}

const dinosaurs = {
  trex: species('trex', {
    label: 'Tyrannosaurus Rex', group: 'Dinosaurier', added: FIRST_BATCH, stance: 2, upright: 12, coat: 'Schuppige Haut', body: trex,
    torso: torso({ surface: trex, coat: 'Schuppige Haut, dunkle Streifen', chest: [0.5, 0.58], belly: [0.48, 0.56], rump: [0.46, 0.56], span: 0.62, forms: ['Tief', 'Gewölbt', 'Kräftige Hüfte'] }),
    head: skull({ surface: trex, size: [0.4, 0.42, 0.52], at: [0, 0.6, 0.66], neck: [0.44, 0.38, 0.34], form: 'Riesig, S-förmiger Hals', coat: 'Schuppige Haut' }),
    legs: { front: { style: 'sole', form: 'Winzige Ärmchen, zwei Krallen', thick: 0.75, reach: 1, armLength: 0.32 }, hind: { style: 'bird', form: 'Gewaltige Laufbeine, drei Krallen', thick: 2.1, reach: 1.08, footSurface: trex, softness: 0.6 } },
    feet: { front: { style: 'claws', size: 1.05, nail: 0x1e1a14, form: 'Zwei Finger, Hakenkrallen' }, hind: { style: 'raptor', size: 1.9, nail: 0x1e1a14, form: 'Gewaltiger Raubfuß, drei Krallen' } },
    tail: tail('reptile', { surface: trex, size: 1.2, form: 'Langer Balanceschwanz', coat: 'Schuppige Haut', motion: 'Schwingt zum Ausgleich' }),
    ears: ['none', 1, 'Kleine Öffnungen'], nose: nose('nostrils', trex, 0.95, 'Große Nüstern', 'Schuppige Haut'),
    mouth: muzzle({ surface: trex, width: 1.2, length: 1.15, canine: 0.15, open: 14, amplitude: 9, frequency: 0.25, form: 'Gewaltiges Maul, Dolchzähne', coat: 'Schuppige Haut', motion: 'Brüllt gelegentlich' }),
    eyes: eyes('front', 0.065, 0xd98f1e, 0x5b4a30, 'Klein, bernsteinfarben', { yaw: 44, look: 'Senkrechte Pupille' }),
  }),
  triceratops: species('triceratops', {
    label: 'Triceratops', group: 'Dinosaurier', added: FIRST_BATCH, coat: 'Dicke Schuppenhaut', body: tricera,
    torso: torso({ surface: tricera, coat: 'Dicke Schuppenhaut', chest: [0.62, 0.68], belly: [0.7, 0.72], rump: [0.62, 0.66], forms: ['Mächtig', 'Tonnenförmig', 'Hoch gewölbt'] }),
    // Head and frill are a third of the animal. The frill is as high as the skull is long and leans back over neck and shoulders.
    head: skull({
      surface: tricera, size: [0.44, 0.42, 0.62], at: [0, -0.1, 0.84], neck: [0.52, 0.47, 0.42], form: 'Riesig, mit hohem, schräg nach hinten stehendem Nackenschild', coat: 'Dicke Schuppenhaut',
      extra: [{ kind: 'ellipsoid', bone: 'head', center: FRILL.at, radii: [FRILL.wide, FRILL.high, 0.15], pitch: FRILL.lean, surface: frill }],
      details: frillRim(0xd8c9a6),
      anchors: { ear: [0.3, 0.02, 0.0], mouth: [0, -0.14, 0.56], eyesSide: [0.3, 0.14, 0.3], brow: [0, 0.3, 0.34] },
    }),
    legs: { front: { style: 'column', form: 'Stämmig, stumpfe Nägel', thick: 0.98, reach: 0.68, softness: 0.8, tone: 0.2 }, hind: { style: 'column', form: 'Stämmig, stumpfe Nägel', thick: 1, reach: 0.78, softness: 0.8, tone: 0.2 } },
    feet: { front: { style: 'column', round: 0.137, nail: 0x5a4c38, nails: [-52, -17, 17, 52], nailSize: 1.4, form: 'Rund, stumpfe Hufnägel' } },
    tail: tail('reptile', { surface: tricera, size: 0.75, form: 'Kurz und dick', coat: 'Dicke Schuppenhaut' }),
    ears: ['none', 1, 'Kleine Öffnungen'], nose: nose('nostrils', tricera, 0.9, 'Große Nasenhöhlen', 'Schuppenhaut'),
    mouth: beak({ surface: surface('triBeak', { kind: 'smooth', color: 0x5a4c38 }), length: 0.5, width: 0.25, hook: 0.2, deep: 1.3, form: 'Hoher, gebogener Papageienschnabel', open: 2 }),
    eyes: eyes('side', 0.07, 0x8a5a1c, 0x695d41, 'Klein, geschützt', { glint: true }),
    horns: horns('brow', [{ color: 0xd8c9a6, points: [[0.2, -0.14, 0.02], [0.25, 0.14, 0.3], [0.29, 0.34, 0.72], [0.3, 0.46, 1.2]], radii: [0.14, 0.12, 0.075, 0.01] }, { both: false, color: 0xd8c9a6, points: [[0, -0.36, 0.5], [0, -0.14, 0.58], [0, 0.0, 0.66]], radii: [0.1, 0.07, 0.01] }], 'Zwei lange, dicke Überaugenhörner und ein kurzes Nasenhorn'),
  }),
  brachiosaurus: species('brachiosaurus', {
    label: 'Brachiosaurus', group: 'Dinosaurier', added: FIRST_BATCH, coat: 'Faltige Haut', body: brachio,
    torso: torso({ surface: brachio, coat: 'Faltige graugrüne Haut', chest: [0.62, 0.72], belly: [0.68, 0.72], rump: [0.56, 0.62], forms: ['Riesig und hoch', 'Tonnenförmig', 'Abfallend'] }),
    head: skull({ surface: brachio, size: [0.25, 0.26, 0.32], at: [0, 2.7, 1.5], neck: [0.52, 0.34, 0.22], form: 'Winzig auf riesigem Hals', coat: 'Faltige Haut' }),
    legs: { front: { style: 'column', form: 'Lange Säulen', thick: 0.98, reach: 1.12, softness: 0.95, tone: 0.1 }, hind: { style: 'column', form: 'Säulen, kürzer als vorn', thick: 0.96, reach: 0.95, softness: 0.95, tone: 0.1 } },
    feet: { front: { style: 'column', round: 0.137, nail: 0x4b463c, nails: [-42, 0, 42], nailSize: 1.2, form: 'Säulenfuß, kleine Nägel' } },
    tail: tail('reptile', { surface: brachio, size: 1.45, form: 'Sehr lang, peitschenförmig', coat: 'Faltige Haut' }),
    ears: ['none', 0.7, 'Kleine Öffnungen'], nose: nose('nostrils', brachio, 0.6, 'Hoch auf der Stirn', 'Faltige Haut'),
    mouth: muzzle({ surface: brachio, width: 0.68, length: 0.55, open: 4, amplitude: 4, frequency: 0.6, form: 'Breit, Löffelzähne', coat: 'Faltige Haut', motion: 'Kaut Blätter' }),
    eyes: eyes('side', 0.055, 0x3a2a16, 0x5f6c5b, 'Klein und friedlich'),
  }),
  stegosaurus: species('stegosaurus', {
    label: 'Stegosaurus', group: 'Dinosaurier', added: FIRST_BATCH, coat: 'Grüne Schuppen', body: stego,
    // The back is one high bow: low at the shoulders, highest over the hips.
    torso: torso({ surface: stego, coat: 'Grüne Schuppen', chest: [0.46, 0.5], belly: [0.6, 0.68], rump: [0.56, 0.66], tuck: 0.12, forms: ['Niedrig', 'Hochgewölbt, zwei Reihen großer Rückenplatten', 'Hoch, höchster Punkt des Rückens'], back: { shapes: [ellipsoid('spine', [0, 0.26, -0.5], [0.5, 0.52, 0.8])], details: plates(0x8a5a2c, 0xd98a3a) } }),
    head: skull({ surface: stego, size: [0.22, 0.21, 0.31], at: [0, -0.16, 0.84], neck: [0.36, 0.27, 0.22], form: 'Winzig, tief getragen', coat: 'Grüne Schuppen', anchors: { tilt: 12 } }),
    legs: { front: { style: 'column', form: 'Kurz und stämmig', thick: 0.85, reach: 0.58, softness: 0.8, tone: 0.2 }, hind: { style: 'column', form: 'Lang und stämmig', thick: 0.92, reach: 0.86, softness: 0.8, tone: 0.2 } },
    feet: { front: { style: 'column', round: 0.12, nail: 0x3f4530, nails: [-45, 0, 45], nailSize: 1.45, form: 'Kurzer Fuß, drei Hufnägel' } },
    tail: tail('reptile', {
      surface: stego, size: 1, form: 'Mit Platten und vier kräftigen Stacheln', coat: 'Grüne Schuppen', saw: { height: 0.42, color: 0x8a5a2c, tip: 0xd98a3a },
      details: [0, 1].flatMap((k) => [1, -1].map((side): DetailDef => ({ kind: 'tube', bone: 'seg3', color: 0xd9c79c, points: [[0, -0.28, -1.6 - k * 0.26], [0.2 * side, -0.1, -1.72 - k * 0.26], [0.42 * side, 0.16, -1.84 - k * 0.26], [0.6 * side, 0.42, -1.96 - k * 0.26]], radii: [0.1, 0.085, 0.05, 0.008] }))),
    }),
    ears: ['none', 0.7, 'Kleine Öffnungen'], nose: nose('nostrils', stego, 0.5, 'Schmale Nüstern', 'Schuppen'),
    mouth: beak({ surface: surface('stegoBeak', { kind: 'smooth', color: 0x4c5230 }), length: 0.3, width: 0.12, hook: 0.05, form: 'Schmaler Hornschnabel', open: 3 }),
    eyes: eyes('side', 0.05, 0x6a4a1a, 0x5c6735, 'Klein'),
  }),
};

// --- mythical creatures ---------------------------------------------------------------
const dragon = coat('dragon', 'scales', 0x8f2320, 0xd9a24a);
const unicorn = coat('unicorn', 'fur', 0xf4f0f3);
const pegasus = coat('pegasus', 'fur', 0xe9edf2);
const griffinBody = coat('griffinBody', 'fur', 0xdba63f, 0xecd093);
// White head and neck of an eagle, brown feathers on chest and shoulders, golden lion behind them: three clear parts.
const griffinHead = surface('griffinHead', { kind: 'feathers', color: 0xf3ecdc, fade: 0.1 });
const griffinChest = surface('griffinChest', { kind: 'feathers', color: 0x7a5230, fade: 0.14 });

const mythical = {
  dragon: species('dragon', {
    label: 'Drache', group: 'Fabelwesen', added: FIRST_BATCH, coat: 'Rote Schuppen', body: dragon,
    torso: torso({ surface: dragon, coat: 'Rote Schuppen, goldener Bauch', chest: [0.52, 0.6], belly: [0.48, 0.54], rump: [0.46, 0.54], span: 1.05, tuck: 0.04, forms: ['Mächtig', 'Goldene Bauchplatten', 'Kräftig'], back: { details: [crest('spine', [0, 0.5, 0.9], [0, 0.48, -0.9], 0.34, 0xd9a24a, 0x5a1614, -0.16)] } }),
    head: skull({ surface: dragon, size: [0.35, 0.33, 0.45], at: [0, 1.0, 0.82], neck: [0.42, 0.33, 0.28], form: 'Gehörnt, langer Hals', coat: 'Rote Schuppen', anchors: { brow: [0, 0.18, 0.05] } }),
    legs: { front: paws('Stark, gebogene Krallen', 1.3, 0.86, { tone: 0.6 }), hind: paws('Stark, gebogene Krallen', 1.35, 0.88, { tone: 0.6 }) },
    feet: { front: { style: 'talon', size: 1.45, nail: 0xe8dcc0, coat: 'Rote Schuppen', form: 'Drachenklaue, helle Krallen' } },
    tail: tail('reptile', { surface: dragon, size: 1.25, form: 'Lang, mit Pfeilspitze', coat: 'Rote Schuppen', motion: 'Peitscht langsam', details: [{ kind: 'sheet', bone: 'seg3', color: 0xd9a24a, tipColor: 0x5a1614, rows: [[-0.05, 0.05], [-0.28, 0.28], [0, 0]].map(([a, b], i) => [a, 0, b].map((x): Vec3 => [x, -0.32, -2.55 - i * 0.22])) }] }),
    ears: ['pointed', 0.8, 'Spitze Schuppenohren'], nose: nose('nostrils', dragon, 0.85, 'Rauchende Nüstern', 'Rote Schuppen'),
    mouth: muzzle({ surface: dragon, width: 0.95, length: 1.05, canine: 0.12, open: 10, amplitude: 7, frequency: 0.3, form: 'Lang, Reißzähne', coat: 'Rote Schuppen', motion: 'Faucht gelegentlich' }),
    eyes: eyes('front', 0.075, 0xf2c12e, 0x6e1a18, 'Glühend gelb', { yaw: 42, look: 'Senkrechte Pupille' }),
    horns: horns('brow', [{ color: 0xe0d0ac, points: [[0.14, -0.1, -0.05], [0.22, 0.16, -0.24], [0.3, 0.28, -0.56], [0.34, 0.46, -0.84]], radii: [0.085, 0.07, 0.045, 0.008] }], 'Lang, nach hinten geschwungen'),
    wings: wings('leather', 0x7a1d1b, 0xc97a35, 2.1, 'Gewaltige Lederschwingen mit Fingerstreben', 'Dünne Flughaut'),
  }),
  unicorn: equine('unicorn', unicorn, 'Einhorn', 'Fabelwesen', 'Schimmernd weißes Fell', { lid: 0xd9c9d3, head: 0.92, jowl: 0.92, tilt: 44, neck: [0.44, 0.33, 0.23], ears: ['pointed', 0.66, 'Klein und spitz'], more: {
    horns: horns('brow', [{ both: false, color: 0xf0d890, points: [[0, -0.12, 0.02], [0, 0.18, 0.14], [0, 0.5, 0.27], [0, 0.86, 0.42]], radii: [0.075, 0.06, 0.04, 0.006] }], 'Ein langes Horn', 'Goldglänzend'),
  } }),
  pegasus: equine('pegasus', pegasus, 'Pegasus', 'Fabelwesen', 'Silberweißes Fell', { lid: 0xc3cbd4, head: 0.97, face: 1.06, tilt: 34, more: { wings: wings('feathers', 0xffffff, 0xf2f5fa, 2.1, 'Sehr große weiße Federschwingen, höher als der Rücken', 'Weiße Federn', 'raised') } }),
  griffin: species('griffin', {
    label: 'Greif', group: 'Fabelwesen', added: FIRST_BATCH, coat: 'Löwenfell und Federn', body: griffinBody,
    torso: (() => {
      const t = torso({ surface: griffinBody, coat: 'Goldgelbes Löwenfell', chest: [0.5, 0.62], belly: [0.42, 0.48], rump: [0.43, 0.5], tuck: 0.1, forms: ['Breit, braun gefiedert', 'Straff', 'Muskulös'] });
      return { ...t, chest: { ...t.chest, surface: griffinChest, traits: { ...t.chest.traits, surface: 'Braune Federn' } } };
    })(),
    head: skull({
      surface: griffinHead, size: [0.3, 0.28, 0.36], at: [0, 0.62, 0.5], neck: [0.37, 0.3, 0.26], form: 'Weißer Adlerkopf mit Federkragen', coat: 'Weiße Federn',
      extra: [
        ...[1, -1].map((side) => ellipsoid('head', [0.15 * side, 0.17, 0.2], [0.11, 0.075, 0.18])),
        // The collar of feathers where the white neck meets the brown shoulders.
        ellipsoid('neck', [0, -0.46, -0.4], [0.46, 0.36, 0.34]),
      ],
      anchors: { eyesFront: [0.13, 0.08, 0.22], mouth: [0, -0.08, 0.28], ear: [0.2, 0.26, -0.06] },
    }),
    legs: { front: { style: 'bird', surface: griffinChest, footSurface: yellow, form: 'Adlerfänge', thick: 1.8, reach: 0.92 }, hind: paws('Löwenpranken', 1.15, 0.9, { tone: 0.6 }) },
    feet: { front: { style: 'talon', size: 1.5, surface: yellow, coat: 'Gelbe Schuppen', form: 'Adlerfänge' }, hind: { style: 'paw', size: 1.16, form: 'Löwenpranke' } },
    tail: tail('whip', { surface: griffinBody, size: 0.9, thick: 0.75, form: 'Langer Löwenschwanz, schwingt hinter dem Körper aus', coat: 'Kurzes Fell' }),
    ears: ['tuft', 0.85, 'Spitze Federohren', griffinHead], nose: birdNose(beakYellow),
    mouth: beak({ surface: beakYellow, length: 0.36, width: 0.15, hook: 0.2, deep: 1.25, form: 'Großer Hakenschnabel', open: 1 }),
    eyes: eyes('front', 0.07, 0xe8a52a, 0x8a6a3c, 'Goldgelb, scharf', { yaw: 44, glint: true }),
    wings: wings('feathers', 0x7a5230, 0xe6cf9c, 1.9, 'Große Adlerschwingen, über der Schulter aufgestellt', 'Braune Schwungfedern', 'raised', 34),
  }),
};

export const moreSpecies: Omit<Record<SpeciesId, SpeciesDef>, 'elephant' | 'dog' | 'mammoth' | keyof typeof newcomers | ArrivalId> = { ...mammals, ...hoofed, ...primates, ...birds, ...reptiles, ...sea, ...dinosaurs, ...mythical };
