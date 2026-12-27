import { apeHead, apeNose } from './build/apes';
import { tail, torso } from './build/body';
import { chainTail } from './build/chains';
import { fishTail } from './build/fins';
import { noLeg } from './build/legs';
import { beak, catMouth, eyes, horseHead, muzzle, nose, skull, softMouth } from './build/head';
import { brushEar, faceLine, ringsAlong, spot, type Ring } from './build/marks';
import { bandedWings, climbFoot, longTail } from './build/parrots';
import { backFin, blowhole, whaleFin, whaleHead, whaleMouth } from './build/whales';
import { wings } from './build/wings';
import { birdLegs, birdNose, black, coat, ellipsoid, paws, species } from './recipe';
import { surface } from './surfaces';
import type { PartDef, SlotId, SpeciesDef, Vec3 } from './types';

/* Second group of the 62 species ordered on 26.12.2026. */

const ADDED = '2026-12-26';

/** A species with parts that no option of the recipe describes. */
const wearing = (def: SpeciesDef, parts: Partial<Record<SlotId, PartDef>>): SpeciesDef => ({ ...def, parts: { ...def.parts, ...parts } });
/** A part with further shapes or details. */
const plus = (part: PartDef, more: Pick<Partial<PartDef>, 'shapes' | 'details'>): PartDef => ({ ...part, shapes: [...part.shapes, ...(more.shapes ?? [])], details: [...(part.details ?? []), ...(more.details ?? [])] });

// --- gorilla ------------------------------------------------------------------
const gorilla = coat('gorilla', 'fur', 0x2c2a2d);
// The saddle of a silverback: it has to break through the back to show.
const gorillaSilver = surface('gorillaSilver', { kind: 'fur', color: 0xb4b4b0, fade: 0.22 });
const gorillaSkin = surface('gorillaSkin', { kind: 'soft', color: 0x3a3536, fade: 0.08 });

// --- parrot -------------------------------------------------------------------
const macaw = coat('macaw', 'feathers', 0xd3261f);
const macawBlue = surface('macawBlue', { kind: 'feathers', color: 0x2a62c4, fade: 0.14 });
const macawFace = surface('macawFace', { kind: 'soft', color: 0xf7f1e8, fade: 0.05 });
const macawBeak = surface('macawBeak', { kind: 'smooth', color: 0xeadfc6 });
const macawChin = surface('macawChin', { kind: 'smooth', color: 0x2a2625 });
const macawLeg = surface('macawLeg', { kind: 'scales', color: 0x55504c });
const [RED, YELLOW, BLUE] = [0xd3261f, 0xf2c21c, 0x2a62c4];

// --- cheetah ------------------------------------------------------------------
const cheetah = surface('cheetah', { kind: 'fur', color: 0xdcaa5c, under: 0xf6ecd8, pattern: { kind: 'spots', color: 0x1b1411 }, edge: 0.4 });
const cheetahFace = coat('cheetahFace', 'fur', 0xdcaa5c, 0xf6ecd8);
const cheetahPale = surface('cheetahPale', { kind: 'fur', color: 0xf6eedd, fade: 0.1 });
const TEAR = 0x1b1411;
const CHEETAH_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.06], [0, -0.14, -0.34], [0, -0.42, -0.72], [0, -0.72, -1.08], [0, -0.9, -1.48], [0, -0.9, -1.9], [0, -0.74, -2.26]], radii: [0.125, 0.105, 0.095, 0.09, 0.088, 0.086, 0.07] };
const CHEETAH_RINGS: Ring[] = [[0.56, 0.62, TEAR], [0.68, 0.74, TEAR], [0.8, 0.865, TEAR], [0.92, 1, 0xf6eedd]];

// --- squirrel -----------------------------------------------------------------
const squirrel = surface('squirrel', { kind: 'fur', color: 0xb8541c, under: 0xf8f1e4, edge: 0.3 });
const squirrelRed = coat('squirrelRed', 'fur', 0xbb571e);
const squirrelTail = coat('squirrelTail', 'fur', 0xa9471a);
const squirrelSkin = coat('squirrelSkin', 'soft', 0x6a4030);

// --- donkey -------------------------------------------------------------------
const donkey = surface('donkey', { kind: 'fur', color: 0x8d8780, under: 0xece6da, edge: 0.45 });
const donkeyPale = surface('donkeyPale', { kind: 'fur', color: 0xf1ebdf, fade: 0.07 });
const donkeyNose = surface('donkeyNose', { kind: 'soft', color: 0x4a4442, fade: 0.06 });

// --- raccoon ------------------------------------------------------------------
const raccoon = coat('raccoon', 'fur', 0x7f7b74, 0xb7b1a6);
const raccoonFace = coat('raccoonFace', 'fur', 0x8f8b84);
const raccoonWhite = surface('raccoonWhite', { kind: 'fur', color: 0xf4f1ea, fade: 0.06 });
const raccoonSkin = coat('raccoonSkin', 'soft', 0x2e2826);
const MASK = 0x1d1a1a;
const RACCOON_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.08], [0, -0.1, -0.26], [0, -0.3, -0.56], [0, -0.48, -0.9], [0, -0.56, -1.26], [0, -0.52, -1.6], [0, -0.44, -1.84]], radii: [0.14, 0.18, 0.215, 0.225, 0.21, 0.17, 0.07] };
const RACCOON_RINGS: Ring[] = [[0.2, 0.28, MASK], [0.38, 0.46, MASK], [0.56, 0.64, MASK], [0.74, 0.815, MASK], [0.9, 1, MASK]];

// --- humpback whale -----------------------------------------------------------
const whale = surface('whale', { kind: 'soft', color: 0x3c4753, under: 0xe9ecec, edge: 0.2 });
const whaleTop = surface('whaleTop', { kind: 'soft', color: 0x3c4753, fade: 0.2 });
const whaleThroat = surface('whaleThroat', { kind: 'soft', color: 0xdfe3e4, fade: 0.12 });
const WHALE = 0x3c4753;

// --- orca ---------------------------------------------------------------------
const orca = surface('orca', { kind: 'soft', color: 0x17191d, under: 0xf4f4f1, edge: 0.12 });
const orcaBlack = surface('orcaBlack', { kind: 'soft', color: 0x17191d, fade: 0.08 });
const orcaWhite = surface('orcaWhite', { kind: 'soft', color: 0xf4f4f1, fade: 0.06 });
const orcaSaddle = surface('orcaSaddle', { kind: 'soft', color: 0x8b9098, fade: 0.14 });
const [ORCA, ORCA_WHITE] = [0x17191d, 0xf4f4f1];

export const arrivals2 = {
  gorilla: species('gorilla', {
    label: 'Gorilla', group: 'Menschen und Affen', added: ADDED, stance: 2, upright: 40, coat: 'Dichtes schwarzes Fell', body: gorilla,
    // A wedge: huge shoulders and chest, a round belly below them and narrow hips; the back between them is silver.
    torso: torso({
      surface: gorilla, coat: 'Schwarzes Fell, silbergrauer Sattel auf dem Rücken', chest: [0.68, 0.64], belly: [0.62, 0.62], rump: [0.48, 0.46], span: 0.62, depth: [0.66, 0.7, 0.56], neck: [0, 0.3, 0.3], tailAt: [0, 0.0, -0.4],
      forms: ['Gewaltige Schultern und breite Brust', 'Runder Bauch, silberner Rücken', 'Schmal, ohne Schwanz'],
      back: { shapes: [ellipsoid('spine', [0, 0.3, -0.12], [0.5, 0.4, 0.72], gorillaSilver)] },
    }),
    head: apeHead({ surface: gorilla, skin: gorillaSkin, at: [0, 0.3, 0.36], neck: [0.5, 0.46, 0.42], form: 'Hoher Scheitel, schwere Brauenwülste, nacktes dunkles Gesicht', coat: 'Schwarzes Fell, nackte dunkle Haut' }),
    // Knuckle walk: the arms are longer and thicker than the legs and carry the heavy front of the body.
    legs: {
      front: { style: 'sole', footSurface: gorillaSkin, form: 'Sehr lange, mächtige Arme, stützt sich auf die Knöchel', thick: 1.55, reach: 1.0, armLength: 1.2, shape: [1.15, 1.2, 1.2, 1.1] },
      hind: { style: 'paw', footSurface: gorillaSkin, form: 'Kurz, dick und gebeugt', thick: 2.0, reach: 0.6 },
    },
    feet: { front: { style: 'apeHand', size: 1.5, nail: 0x1c1a1a, surface: gorillaSkin, coat: 'Nackte dunkle Haut', form: 'Riesige Hand, kurze dicke Finger' }, hind: { style: 'apeFoot', size: 1.45, nail: 0x1c1a1a, surface: gorillaSkin, coat: 'Nackte dunkle Haut', form: 'Greiffuß, abstehender großer Zeh' } },
    tail: tail('none', { surface: gorilla, form: 'Keiner', coat: '–' }),
    ears: ['human', 0.95, 'Klein, liegen eng am Kopf', gorillaSkin], nose: apeNose(gorillaSkin, 1.15, 'Flach und breit, zwei große Nasenlöcher', 'Nackte dunkle Haut'),
    mouth: catMouth({ surface: gorillaSkin, width: 1.22, length: 0.36, high: 0.2, chin: 1.3, hinge: 0.5, canine: 0.04, amplitude: 2, frequency: 0.5, form: 'Breite, vorgewölbte Schnauze, schmale Lippen', coat: 'Nackte dunkle Haut', motion: 'Kaut ruhig' }),
    eyes: eyes('front', 0.058, 0x8a5524, 0x3a3536, 'Klein, braun und sanft, tief unter den Brauen', { yaw: 10, bulge: 0.95, frequency: 0.18, sunk: 0.1, glint: true }),
  }),
  parrot: wearing(species('parrot', {
    label: 'Papagei', group: 'Vögel', added: ADDED, stance: 2, upright: 50, coat: 'Leuchtend rote Federn', body: macaw,
    torso: (() => {
      const t = torso({ surface: macaw, coat: 'Leuchtend rote Federn', chest: [0.4, 0.42], belly: [0.41, 0.43], rump: [0.32, 0.34], span: 0.56, depth: [0.56, 0.62, 0.5], neck: [0, 0.1, 0.32], tailAt: [0, 0.08, -0.36], forms: ['Gewölbte rote Brust', 'Aufrecht und schlank', 'Schmal, blauer Bürzel'] });
      return { ...t, rump: { ...t.rump, surface: macawBlue, traits: { ...t.rump.traits, surface: 'Blaue Federn' } } };
    })(),
    head: skull({
      surface: macaw, size: [0.3, 0.3, 0.31], at: [0, 0.4, 0.12], neck: [0.34, 0.28, 0.26], form: 'Groß und rund, helles nacktes Gesichtsfeld', coat: 'Rote Federn, weiße Haut um die Augen', motion: 'Legt den Kopf schief',
      // The bare white field around the eye, which reaches from the beak to behind the eye.
      // The skin below is white as well, but its rim runs on the coarse grid: the marks on top keep the outline.
      extra: [1, -1].map((side) => ellipsoid('head', [0.17 * side, 0.05, 0.15], [0.1, 0.1, 0.12], macawFace)),
      details: [1, -1].flatMap((side) => spot('head', 0xf7f1e8, [0.07 * side, 0.03, 0.3], [0.28 * side, 0.07, 0.0], [28 * side, 96 * side], 0.125, 10, 0.006, 3)),
      anchors: { eyesSide: [0.15, 0.09, 0.17], mouth: [0, -0.06, 0.27] },
    }),
    legs: birdLegs('Kurz und kräftig, klettert', 1.35, 0.58, macaw, macawLeg),
    feet: { front: climbFoot({ surface: macawLeg, size: 1.25, wrist: 0.046, coat: 'Graue Schuppen', form: 'Kletterfuß, zwei Zehen nach vorn und zwei nach hinten' }) },
    tail: longTail({ surface: macawBlue, colors: [RED, RED, BLUE, BLUE], tip: 0x2f6fd0, drop: 27, form: 'Sehr lang und schmal, länger als der Körper, rot mit blauen Spitzen', coat: 'Lange, steife Federn' }),
    ears: ['none', 0.6, 'Unter Federn verborgen', macaw], nose: birdNose(macawBeak),
    mouth: beak({ surface: macawBeak, chin: macawChin, length: 0.2, width: 0.112, hook: 0.27, deep: 1.3, tip: 0x3a3330, hinge: 0.04, open: 1, lip: -0.5, form: 'Großer, stark gebogener Hakenschnabel, oben hell, unten schwarz', coat: 'Glattes Horn' }),
    eyes: eyes('side', 0.05, 0xf0e3a0, 0xf7f1e8, 'Hell und wach, mitten im weißen Gesichtsfeld', { yaw: 78, look: 'Kleine dunkle Pupille', glint: true }),
  }), { wings: bandedWings(wings('feathers', RED, BLUE, 1.12, 'Rot an der Schulter, gelbes Band, blaue Schwungfedern', 'Rote, gelbe und blaue Federn', 'tucked', 16), YELLOW, BLUE, 0x1f469a) }),
  cheetah: species('cheetah', {
    label: 'Gepard', group: 'Raubtiere', added: ADDED, coat: 'Goldgelbes Fell mit schwarzen Punkten', body: cheetah,
    // A greyhound among the cats: a deep chest, a belly drawn far up and a long, level back on very long legs.
    torso: torso({ surface: cheetah, coat: 'Goldgelbes Fell mit vollen schwarzen Punkten', chest: [0.37, 0.6], belly: [0.31, 0.4], rump: [0.36, 0.45], tuck: 0.15, span: 1.08, neck: [0, 0.36, 0.38], forms: ['Tief und schmal', 'Schlank, weit hochgezogen', 'Schmal und sehnig'] }),
    head: skull({
      surface: cheetahFace, size: [0.28, 0.27, 0.29], at: [0, 0.46, 0.46], neck: [0.3, 0.25, 0.22], form: 'Klein und rund, schwarze Tränenstreifen vom Auge zum Mundwinkel', coat: 'Goldgelbes Fell, schwarze Tränenstreifen',
      details: [1, -1].flatMap((side) => faceLine('head', TEAR, [[0.085 * side, 0.1, 0.1], [0.09 * side, 0.02, 0.14], [0.12 * side, -0.08, 0.16], [0.16 * side, -0.17, 0.12]], [16 * side, 34 * side], 14, [0.016, 0.034, 0.008])),
      anchors: { mouth: [0, -0.1, 0.28], nose: [0, 0.0, 0.36], eyesFront: [0.115, 0.11, 0.27], ear: [0.21, 0.26, -0.04] },
    }),
    legs: { front: paws('Sehr lang und dünn', 0.86, 1.14), hind: paws('Sehr lang, sehnig, stark gewinkelt', 0.9, 1.16) },
    feet: { front: { style: 'paw', size: 0.92, closed: true, form: 'Schmale, harte Pfote' } },
    tail: chainTail({ surface: cheetah, ...CHEETAH_TAIL, details: ringsAlong(CHEETAH_TAIL.points, CHEETAH_TAIL.radii, CHEETAH_RINGS), form: 'Sehr lang, am Ende schwarz geringelt mit weißer Spitze', coat: 'Gepunktetes Fell, schwarze Ringe', motion: 'Steuert beim Rennen', amplitude: 12, frequency: 0.4 }),
    ears: ['round', 0.62, 'Klein und rund, hinten schwarz', cheetahFace, { front: 0xf0e2c8, back: TEAR }], nose: nose('button', black, 0.62, 'Kleines schwarzes Dreieck', 'Schwarz, feucht'),
    mouth: catMouth({ surface: cheetahPale, bridge: cheetahFace, width: 0.78, length: 0.3, high: 0.75, chin: 0.9, canine: 0.04, amplitude: 2, form: 'Kurz, helle Schnurrhaarkissen, kleines Kinn', coat: 'Helles Fell', motion: 'Zirpt und schnurrt' }),
    eyes: eyes('front', 0.074, 0xc98a2a, 0x8a5a2a, 'Bernsteinfarben, hoch im Gesicht', { yaw: 10, bulge: 0.95, sunk: 0.1, glint: true }),
  }),
  squirrel: wearing(species('squirrel', {
    label: 'Eichhörnchen', group: 'Kleine Säugetiere', added: ADDED, stance: 2, upright: 47, coat: 'Rotbraunes Fell', body: squirrel,
    // Sits on its haunches: narrow shoulders, a round belly and broad hips that carry the tail.
    torso: torso({ surface: squirrel, coat: 'Rotbraunes Fell, weißer Bauch', chest: [0.31, 0.32], belly: [0.42, 0.42], rump: [0.48, 0.46], span: 0.4, depth: [0.44, 0.54, 0.5], neck: [0, 0.04, 0.3], tailAt: [0, 0.12, -0.36], forms: ['Schmale Schultern, weiße Brust', 'Rund, weißer Bauch', 'Breit, hockt auf den Schenkeln'] }),
    head: skull({ surface: squirrelRed, size: [0.29, 0.28, 0.3], at: [0, 0.3, 0.2], neck: [0.27, 0.24, 0.22], form: 'Rundlich mit spitzem Gesicht und großen Augen', coat: 'Rotbraunes Fell', motion: 'Ruckt wachsam', anchors: { eyesSide: [0.13, 0.1, 0.16], ear: [0.15, 0.25, -0.08], mouth: [0, -0.07, 0.25] } }),
    legs: {
      // The elbow lies back and the forearm points ahead, so that the hands meet in front of the chest.
      front: { style: 'sole', surface: squirrelRed, footSurface: squirrelSkin, form: 'Kurze Ärmchen, hält die Hände vor der Brust', thick: 0.66, reach: 0.5, armLength: 0.66, joints: { knee: [-0.5, -0.09], ankle: [-0.84, 0.22], sole: 0.44 } },
      hind: { style: 'sole', surface: squirrelRed, footSurface: squirrelSkin, form: 'Kurz, mit großen Schenkeln, hockt', thick: 0.95, reach: 0.32, shape: [0.9, 1.1, 0.95, 0.95] },
    },
    feet: { front: { style: 'mouseHand', size: 0.85, nail: 0x2a1c16, surface: squirrelSkin, coat: 'Dunkle Haut', form: 'Geschickte Händchen, vier Finger' }, hind: { style: 'mouseFoot', size: 1.1, nail: 0x2a1c16, surface: squirrelSkin, coat: 'Dunkle Haut', form: 'Langer, schmaler Kletterfuß' } },
    // As large as the body: up behind the back and over at the top, like an S.
    tail: chainTail({ surface: squirrelTail, points: [[0, 0, 0.08], [0, 0.02, -0.28], [0, 0.36, -0.5], [0, 0.84, -0.52], [0, 1.3, -0.42], [0, 1.64, -0.5], [0, 1.8, -0.8]], radii: [0.14, 0.22, 0.3, 0.33, 0.31, 0.25, 0.1], form: 'Buschig und so groß wie der Körper, steht S-förmig hinter dem Rücken auf', coat: 'Langes, buschiges Fell', motion: 'Zuckt und wippt', amplitude: 7, frequency: 0.7 }),
    ears: ['pointed', 0.8, '', squirrelRed], nose: nose('button', surface('squirrelNose', { kind: 'wet', color: 0x3a2622 }), 0.4, 'Kleine dunkle Nase', 'Dunkel, feucht'),
    mouth: muzzle({ surface: squirrelRed, width: 0.6, length: 0.38, pads: true, open: 0.4, amplitude: 1.5, frequency: 2.4, form: 'Kurz und spitz, Nagezähne', coat: 'Rotbraunes Fell', motion: 'Knabbert schnell' }),
    eyes: eyes('side', 0.082, 0x120c0a, 0x8a4a20, 'Groß, schwarz und glänzend', { yaw: 66, bulge: 1.0, glint: true }),
  }), (() => { const ear = brushEar(squirrelRed, 0.82, 0x6a2c12, 0xe9c9a8, 'Spitz, mit langen Haarpinseln', 'Rotbraunes Fell'); return { earLeft: ear, earRight: ear }; })()),
  donkey: species('donkey', {
    label: 'Esel', group: 'Huftiere', added: ADDED, coat: 'Graues Fell', body: donkey,
    // Smaller in the body than a horse and rounder in the belly, with a level back and a neck that it carries low.
    torso: torso({ surface: donkey, coat: 'Graues Fell, heller Bauch', chest: [0.46, 0.6], belly: [0.53, 0.6], rump: [0.48, 0.56], tuck: 0.0, span: 0.9, forms: ['Schmal, mit dunklem Schulterkreuz', 'Rund, heller Bauch', 'Abfallende, kantige Kruppe'] }),
    head: plus(horseHead({ surface: donkey, size: 1.2, jowl: 1.05, face: 0.9, tilt: 40, at: [0, 0.6, 0.62], neck: [0.45, 0.37, 0.29], curve: [[0.03, -0.04], [0.05, -0.05], [0.04, -0.03]], form: 'Groß und schwer, helle Ringe um die Augen', coat: 'Graues Fell, helle Augenringe' }), {
      shapes: [1, -1].map((side) => ellipsoid('head', [0.17 * side, 0.12, 0.24], [0.1, 0.13, 0.15], donkeyPale)),
    }),
    legs: { front: { style: 'hoof', form: 'Kurz und stämmig, kleiner Huf', thick: 1.02, reach: 0.84 }, hind: { style: 'hoof', form: 'Kurz und stämmig, kleiner Huf', thick: 1.02, reach: 0.84 } },
    feet: { front: { style: 'hoof', size: 0.9, nail: 0x3a3330, coat: 'Dunkles Horn', form: 'Kleiner, schmaler Huf' } },
    tail: tail('slim', { surface: donkey, size: 0.92, form: 'Dünn, mit Quaste am Ende', coat: 'Kurzes Fell', motion: 'Schlägt nach Fliegen' }),
    ears: ['long', 1.02, 'Sehr lang, aufrecht, innen hell', donkey], nose: nose('flared', donkeyNose, 1.2, 'Große, dunkle Nüstern', 'Samtig'),
    mouth: softMouth({ surface: donkeyPale, lips: donkeyPale, lip: 0.5, size: 1.2, form: 'Weiches, helles Maul („Mehlmaul“)', coat: 'Helles, kurzes Fell', motion: 'Schreit „I-ah“' }),
    eyes: eyes('side', 0.07, 0x24150c, 0x3a3432, 'Groß, dunkel und sanft', { look: 'Dunkel, sanft', bulge: 1.0, glint: true }),
  }),
  raccoon: species('raccoon', {
    label: 'Waschbär', group: 'Kleine Säugetiere', added: ADDED, coat: 'Dichtes graues Fell', body: raccoon,
    // Hunched: the back rises from low shoulders to a round rump, which is the highest point.
    torso: torso({ surface: raccoon, coat: 'Dichtes graues Fell', chest: [0.44, 0.46], belly: [0.56, 0.58], rump: [0.58, 0.6], span: 0.56, tuck: 0.02, depth: [0.56, 0.7, 0.6], neck: [0, 0.06, 0.32], tailAt: [0, 0.1, -0.44], forms: ['Schmal und tief getragen', 'Rundlich, hoher Buckel', 'Rund und hoch'], back: { shapes: [ellipsoid('spine', [0, 0.22, -0.22], [0.5, 0.5, 0.6])] } }),
    head: skull({
      surface: raccoonFace, size: [0.4, 0.33, 0.35], at: [0, 0.04, 0.44], neck: [0.42, 0.38, 0.34], form: 'Breit, schwarze Augenmaske mit weißem Rand', coat: 'Graues Fell, schwarze Maske, weiße Brauen',
      // The mask: a black band from the bridge of the nose over each eye and out over the cheek, and a white brow above it.
      // Marks on the skin keep their rim on the coarse grid, where colours of the skin itself run into each other.
      details: [1, -1].flatMap((side) => [
        ...spot('head', MASK, [0.05 * side, 0.125, 0.2], [0.3 * side, 0.03, 0.08], [12 * side, 68 * side], 0.08, 12, 0.006, 2),
        ...spot('head', 0xf4f1ea, [0.05 * side, 0.245, 0.2], [0.3 * side, 0.19, 0.06], [10 * side, 62 * side], 0.034, 12, 0.005),
      ]),
      anchors: { eyesFront: [0.16, 0.13, 0.28], mouth: [0, -0.08, 0.32], nose: [0, 0.0, 0.42], ear: [0.27, 0.3, -0.04] },
    }),
    legs: { front: { style: 'sole', footSurface: raccoonSkin, form: 'Kurz, schlanke Hand', thick: 0.95, reach: 0.5 }, hind: { style: 'sole', footSurface: raccoonSkin, form: 'Kurz und kräftig, Sohlengänger', thick: 1.15, reach: 0.56 } },
    feet: { front: { style: 'mouseHand', size: 1.25, nail: 0x1c1614, surface: raccoonSkin, coat: 'Dunkle, nackte Haut', form: 'Geschickte Hand mit fünf langen Fingern' }, hind: { style: 'mouseFoot', size: 1.2, nail: 0x1c1614, surface: raccoonSkin, coat: 'Dunkle, nackte Haut', form: 'Lange Sohle, fünf Zehen' } },
    tail: chainTail({ surface: raccoon, ...RACCOON_TAIL, details: ringsAlong(RACCOON_TAIL.points, RACCOON_TAIL.radii, RACCOON_RINGS), form: 'Buschig, mit fünf schwarzen Ringen', coat: 'Dichtes Fell, schwarz geringelt', amplitude: 8, frequency: 0.4 }),
    ears: ['round', 0.78, 'Rund, mit weißem Rand', raccoonWhite, { front: 0x3a3230 }], nose: nose('leather', black, 0.52, 'Kleine schwarze Nase', 'Schwarz, feucht'),
    mouth: muzzle({ surface: raccoonWhite, width: 0.62, length: 0.56, canine: 0.03, open: 0.3, amplitude: 2, frequency: 0.9, form: 'Spitze, weiße Schnauze', coat: 'Weißes Fell', motion: 'Schnuppert und tastet' }),
    eyes: eyes('front', 0.056, 0x1a100c, MASK, 'Dunkel und glänzend, mitten in der Maske', { yaw: 22, bulge: 1.0, glint: true }),
  }),
  whale: species('whale', {
    label: 'Buckelwal', group: 'Wassertiere', added: ADDED, coat: 'Glatte dunkle Haut', body: whale,
    torso: torso({
      // Stout and long: about a fifth as high as the whole animal is long, thickest behind the head.
      surface: whale, coat: 'Glatte dunkelgraue Haut, heller Bauch', chest: [0.92, 0.96], belly: [0.9, 0.94], rump: [0.52, 0.56], span: 1.15, tuck: 0.04, depth: [1.1, 1.4, 1.2], neck: [0, 0.0, 0.5], tailAt: [0, 0.04, -0.6],
      forms: ['Mächtig, helle Kehle mit langen Furchen', 'Lang und schwer, kleine Finne auf einem Buckel', 'Verjüngt sich zum Schwanzstiel'],
      back: { shapes: [ellipsoid('spine', [0, 0.6, -0.86], [0.2, 0.34, 0.5], whaleTop)], details: [backFin(WHALE, [0, 0.86, -0.9], 0.36, 0.5, 0.5)] },
    }),
    head: whaleHead({ surface: whale, size: 1.56, rostrum: 0.85, knobs: 0x56626e, at: [0, -0.02, 0.76], neck: [0.92, 0.9, 0.8], tilt: 4, form: 'Lang und flach, Knubbel auf dem Oberkiefer', coat: 'Glatte dunkelgraue Haut mit Knubbeln' }),
    legs: {
      front: whaleFin('front', { color: WHALE, tip: 0xeef0f0, length: 2.5, wide: 0.13, knobs: 0.03, out: [0.5, -0.46, -0.74], form: 'Sehr lange Brustflosse mit welligem Vorderrand, zur Spitze hin weiß' }),
      hind: noLeg('Keine'),
    },
    feet: { front: { style: 'flipper', size: 1.2, coat: 'Glatte Haut', form: 'Breite, runde Paddelflosse' } },
    tail: fishTail('fluke', { surface: whaleTop, size: 1.9, stem: [0.3, 0.1], length: 0.86, wide: true, color: WHALE, tip: 0x2c343d, form: 'Schlanker Schwanzstiel mit sehr breiter Fluke', coat: 'Glatte Haut', motion: 'Schlägt langsam auf und ab', frequency: 0.35, amplitude: 13 }),
    ears: ['none', 0.4, 'Keine', whaleTop], nose: blowhole(whaleTop, 1.3, 2, 'Zwei Blaslöcher oben auf dem Kopf', 'Glatte Haut'),
    mouth: whaleMouth({ surface: whaleTop, chin: whaleThroat, size: [0.64, 0.11, 1.95], deep: 2.3, baleen: 0x3a3630, line: 0x1c2026, blowhole: [0, 0.66, -0.1], open: 0, amplitude: 1.2, lip: 0.1, form: 'Riesig, lange gebogene Maullinie, Barten statt Zähnen', coat: 'Dunkle Oberlippe, helle Kehle', motion: 'Öffnet sich weit zum Fressen' }),
    eyes: eyes('side', 0.07, 0x1a1210, 0x2c343d, 'Klein, dunkel, gleich hinter dem Mundwinkel', { yaw: 84, frequency: 0.1, glint: true }),
  }),
  orca: species('orca', {
    label: 'Orca', group: 'Wassertiere', added: ADDED, coat: 'Glatte schwarz-weiße Haut', body: orca,
    torso: torso({
      // Compact and strong: a quarter as high as it is long, with the tall fin in the middle of the back.
      surface: orca, coat: 'Schwarz mit weißem Bauch', chest: [0.6, 0.66], belly: [0.62, 0.68], rump: [0.4, 0.44], span: 0.9, tuck: 0.05, depth: [0.9, 1.15, 0.95], neck: [0, 0.0, 0.42], tailAt: [0, 0.02, -0.46],
      forms: ['Kräftig und rund', 'Kompakt, hohe Rückenfinne, grauer Sattel dahinter', 'Kräftiger Schwanzstiel, weißer Fleck an der Flanke'],
      back: {
        // Saddle behind the fin, and the white of the belly that sweeps up the flank towards the tail.
        shapes: [ellipsoid('spine', [0, 0.42, -0.74], [0.5, 0.34, 0.42], orcaSaddle), ...[1, -1].map((side) => ellipsoid('spine', [0.34 * side, -0.2, -0.95], [0.3, 0.3, 0.6], orcaWhite))],
        details: [backFin(ORCA, [0, 0.56, 0.1], 1.4, 0.86, 0.12)],
      },
    }),
    head: whaleHead({
      surface: orcaBlack, at: [0, -0.04, 0.5], neck: [0.62, 0.6, 0.56], tilt: 5, form: 'Stumpfer, runder Kegel, weißer Fleck hinter dem Auge', coat: 'Schwarz, ovaler weißer Augenfleck',
      details: [1, -1].flatMap((side) => spot('head', ORCA_WHITE, [0.3 * side, 0.1, 0.42], [0.3 * side, 0.2, 0.02], [84 * side, 90 * side], 0.085, 12, 0.007)),
    }),
    legs: {
      front: whaleFin('front', { color: ORCA, length: 0.92, wide: 0.34, out: [0.56, -0.56, -0.6], form: 'Große, runde Paddelflosse' }),
      hind: noLeg('Keine'),
    },
    feet: { front: { style: 'flipper', size: 1.1, coat: 'Glatte Haut', form: 'Runde Paddelflosse' } },
    tail: fishTail('fluke', { surface: orcaBlack, size: 1.4, stem: [0.32, 0.12], length: 0.8, wide: true, color: ORCA, tip: 0x22252b, form: 'Kräftiger Schwanzstiel mit breiter, gekerbter Fluke', coat: 'Glatte Haut', motion: 'Schlägt kraftvoll auf und ab', frequency: 0.5, amplitude: 14 }),
    ears: ['none', 0.4, 'Keine', orcaBlack], nose: blowhole(orcaBlack, 0.9, 1, 'Ein Blasloch oben auf dem Kopf', 'Glatte Haut'),
    mouth: whaleMouth({ surface: orca, chin: orcaWhite, size: [0.38, 0.085, 0.74], deep: 1.25, teeth: 0.03, blowhole: [0, 0.62, -0.2], open: 0, amplitude: 1.2, lip: -0.5, form: 'Breites Maul mit kegelförmigen Zähnen, weißer Unterkiefer', coat: 'Schwarze Oberlippe, weißer Unterkiefer', motion: 'Öffnet sich zum Rufen' }),
    eyes: eyes('side', 0.06, 0x1a1210, ORCA, 'Klein und dunkel, vor dem weißen Fleck', { yaw: 80, frequency: 0.1, glint: true }),
  }),
};
