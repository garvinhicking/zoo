import { chimpHead, apeNose } from './build/apes';
import { incisors, paddleTail } from './build/beavers';
import { tail, torso } from './build/body';
import { chainTail } from './build/chains';
import { crabLeg } from './build/crabs';
import { catMouth, eyes, horseHead, muzzle, nose, skull, slimBeak, softMouth } from './build/head';
import { antennae, palps } from './build/insects';
import { leg, noLeg } from './build/legs';
import { faceLine } from './build/marks';
import { palmAntlers, tusks } from './build/moose';
import { headCrest, pteroWings } from './build/pterosaurs';
import { armFeathers, sickleFoot, tailFan } from './build/raptors';
import { bandLens, lobe, roundFin, roundRays, roundTail } from './build/reefFish';
import { webPaw } from './build/swimmers';
import { black, coat, ellipsoid, species } from './recipe';
import { surface } from './surfaces';
import type { DetailDef, PartDef, Vec3 } from './types';

/* Fifth group: eight species that were asked for on 27.12.2026. */

const ADDED = '2026-12-27';

/** A part with further details. */
const plus = (part: PartDef, details: readonly DetailDef[]): PartDef => ({ ...part, details: [...(part.details ?? []), ...details] });

// --- crab ---------------------------------------------------------------------
const crab = surface('crab', { kind: 'moist', color: 0xe8612a, under: 0xf8dfb4, edge: 0.5 });
const crabFace = coat('crabFace', 'moist', 0xee6c30);
const crabLegs = coat('crabLeg', 'moist', 0xe05a26);
const [CRAB_DARK, CRAB_TIP] = [0xa83a18, 0xfbe6c4];

// --- clownfish ----------------------------------------------------------------
const clown = surface('clownfish', { kind: 'scales', color: 0xf47a1c, under: 0xf9942e, edge: 0.5 });
const clownWhite = surface('clownfishBand', { kind: 'scales', color: 0xfbfaf4, fade: 0.04 });
const [CLOWN, CLOWN_FIN, CLOWN_BLACK, CLOWN_WHITE] = [0xf47a1c, 0xfba23c, 0x18141a, 0xfbfaf4];
const band = (bone: string, center: Vec3, radii: readonly [number, number]): DetailDef[] => bandLens(bone, center, radii, CLOWN_WHITE, CLOWN_BLACK);

// --- velociraptor ---------------------------------------------------------------
const raptor = surface('velociraptor', { kind: 'feathers', color: 0xb5713a, under: 0xf0dfc0, pattern: { kind: 'stripes', color: 0x6e4424 }, edge: 0.4 });
const raptorHead = coat('velociraptorHead', 'feathers', 0xb5713a);
const raptorPale = surface('velociraptorPale', { kind: 'feathers', color: 0xf0dfc0, fade: 0.1 });
const raptorLeg = surface('velociraptorLeg', { kind: 'scales', color: 0x8a7558 });
const [RAPTOR_FEATHER, RAPTOR_TIP] = [0x7a4a26, 0xf6ead2];
/** Folded arm: the elbow lies back, the hand hangs ahead of it. */
const RAPTOR_ARM = { knee: [-0.4, -0.16], ankle: [-0.78, 0.1] } as const;
const RAPTOR_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.12], [0, 0.03, -0.32], [0, 0.06, -0.78], [0, 0.09, -1.24], [0, 0.12, -1.7]], radii: [0.24, 0.16, 0.105, 0.07, 0.045] };

// --- pterosaur ----------------------------------------------------------------
const ptero = surface('pterosaur', { kind: 'soft', color: 0xc9a06a, under: 0xf2e3c4, edge: 0.4 });
const pteroHead = coat('pterosaurHead', 'soft', 0xd0a872);
const pteroLeg = coat('pterosaurLeg', 'soft', 0xa88458);
const [PTERO_BILL, PTERO_CREST, PTERO_CREST_TIP] = [0xe9c46a, 0xe2572c, 0xf6a23a];

// --- chimpanzee -----------------------------------------------------------------
const chimp = surface('chimpanzee', { kind: 'fur', color: 0x2e2a2b, under: 0x3a3536, edge: 0.5 });
// A narrow fade: the bare face ends at the fur instead of tinting the whole head.
const chimpSkin = surface('chimpanzeeSkin', { kind: 'soft', color: 0xc99a7e, fade: 0.07 });
const chimpHand = coat('chimpanzeeHand', 'soft', 0x6a4c44);

// --- wild boar ------------------------------------------------------------------
const boar = surface('wildBoar', { kind: 'fur', color: 0x5a4636, under: 0x4a3a2e, edge: 0.5 });
const boarFace = coat('wildBoarFace', 'fur', 0x4e3d30);
const boarLeg = coat('wildBoarLeg', 'fur', 0x2e2520);
const boarNose = surface('wildBoarNose', { kind: 'wet', color: 0x6a5048 });
const IVORY = 0xf4ecd6;

// --- moose --------------------------------------------------------------------
const moose = surface('moose', { kind: 'fur', color: 0x5a4030, under: 0x4a3428, edge: 0.5 });
const mooseLeg = coat('mooseLeg', 'fur', 0xbfae98);
const mooseNose = coat('mooseNose', 'soft', 0x6e5a50);

// --- beaver -------------------------------------------------------------------
const beaver = surface('beaver', { kind: 'fur', color: 0x7a5232, under: 0xa67a50, edge: 0.4 });
const beaverFace = coat('beaverFace', 'fur', 0x80583a);
const beaverPale = surface('beaverPale', { kind: 'fur', color: 0xb98f66, fade: 0.1 });
const beaverSkin = coat('beaverSkin', 'soft', 0x3a302c);

const smile = (bone: string, color: number, y: number, z: number, wide: number, deep: number, radii: Vec3): DetailDef[] =>
  faceLine(bone, color, [[-wide, y, z - 0.012], [-wide * 0.55, y - deep, z], [wide * 0.55, y - deep, z], [wide, y, z - 0.012]], [-18, 18], 15, radii);

export const arrivals5 = {
  crab: species('crab', {
    label: 'Krabbe', group: 'Insekten und Krebse', added: ADDED, coat: 'Glatter orangeroter Panzer', body: crab,
    // One flat shield that is wider than long: head, chest and belly lie below the same shell.
    torso: torso({
      surface: crab, coat: 'Glatter orangeroter Panzer, helle Unterseite', chest: [0.66, 0.2], belly: [0.76, 0.22], rump: [0.64, 0.19], span: 0.16, depth: [0.36, 0.42, 0.34], neck: [0, 0.0, 0.2], tailAt: [0, -0.04, -0.2],
      forms: ['Vorderrand des Panzers mit den Scheren', 'Breiter, flacher Panzer, breiter als lang', 'Hinterrand des Panzers'],
      back: { shapes: [ellipsoid('spine', [0, 0.04, 0], [0.94, 0.2, 0.56])] },
    }),
    head: skull({
      surface: crabFace, size: [0.32, 0.17, 0.19], at: [0, 0.0, 0.2], neck: [0.34, 0.2, 0.18], form: 'Mit dem Panzer verwachsen, Stielaugen obenauf', coat: 'Glatter Panzer', motion: 'Unbewegt',
      details: [
        ...smile('head', 0x7a2a14, -0.03, 0.185, 0.08, 0.028, [0.014, 0.008, 0.004]),
        ...[1, -1].map((side): DetailDef => ({ kind: 'stud', bone: 'head', color: 0xf7a078, from: [0.16 * side, -0.02, 0.14], yaw: 34 * side, radii: [0.04, 0.026, 0.004] })),
      ],
      anchors: { eyesFront: [0.12, 0.1, 0.1], eyesSide: [0.12, 0.1, 0.1], mouth: [0, -0.1, 0.17], nose: [0, 0.02, 0.2], ear: [0.26, 0.05, -0.05], brow: [0, 0.08, 0.14] },
    }),
    legs: {
      front: crabLeg('front', { surface: crab, footSurface: crabLegs, reach: 0.27, joint: CRAB_DARK, claw: 0.8, form: 'Ein Schreitbein und davor ein erhobener Scherenarm mit dicker Schere', coat: 'Glatter Panzer, helle Scherenspitzen', motion: 'Trippelt, die Schere winkt mit' }),
      hind: crabLeg('hind', { surface: crab, footSurface: crabLegs, reach: 0.27, joint: CRAB_DARK, claw: 0.8, form: 'Drei spitze Schreitbeine je Seite, weit zur Seite gespreizt', coat: 'Glatter Panzer', motion: 'Trippelt, zwei Beine schwingen mit' }),
    },
    feet: { front: { style: 'insect', size: 1.0, nail: CRAB_DARK, surface: crabLegs, coat: 'Glatter Panzer', form: 'Spitzer Schreitfuß' } },
    tail: tail('none', { surface: crab, form: 'Keiner, der Hinterleib liegt unter den Bauch geklappt', coat: '–' }),
    ears: ['none', 0.4, 'Keine', crabFace], nose: nose('nostrils', crabFace, 0.1, 'Keine, sie riecht mit den Fühlern', 'Glatter Panzer'),
    mouth: palps(crabFace, [{ points: [[0.035, 0.0, 0.0], [0.05, -0.02, 0.05], [0.04, -0.06, 0.06]], radii: [0.03, 0.03, 0.02], color: CRAB_TIP }], 0.8, 'Kleine helle Kieferfüße wie zwei Klappen', 'Glatter Panzer', 'Mahlt und blubbert'),
    eyes: eyes('front', 0.075, 0x15100e, 0xe8612a, 'Runde schwarze Augen auf zwei aufrechten Stielen', { yaw: 10, frequency: 0.05, look: 'Glänzend schwarz', bulge: 1.2, plain: true, glint: true, stalk: { to: [0.1, 0.4, 0.0], radii: [0.036, 0.03], surface: crabFace } }),
    horns: antennae([{ color: CRAB_DARK, points: [[0.05, -0.06, 0.02], [0.06, 0.0, 0.1], [0.08, 0.04, 0.17]], radii: [0.014, 0.011, 0.004] }], 'Zwei sehr kurze Fühler zwischen den Augen', 'Glatter Panzer'),
  }),

  clownfish: species('clownfish', {
    label: 'Clownfisch', group: 'Wassertiere', added: ADDED, coat: 'Leuchtend orange Schuppen mit drei weißen, schwarz gerandeten Binden', body: clown,
    torso: torso({
      surface: clown, coat: 'Orange Schuppen, weiße Binde mit schwarzem Rand', chest: [0.3, 0.46], belly: [0.35, 0.56], rump: [0.27, 0.42], span: 0.3, depth: [0.42, 0.62, 0.42], neck: [0, -0.02, 0.18], tailAt: [0, 0.0, -0.26],
      forms: ['Rundlich und seitlich flach', 'Oval, mit weißer Binde um die Mitte und runder Rückenflosse', 'Schmal, läuft in den Schwanzstiel aus'],
      back: {
        // The middle band: a white slab through the body, and its two black edges as marks on the flanks.
        shapes: [ellipsoid('spine', [0, 0.0, 0.02], [0.36, 0.55, 0.085], clownWhite)],
        details: [
          ...band('spine', [0, 0.004, 0.02], [0.455, 0.665]),
          ...lobe({ bone: 'spine', color: CLOWN_FIN, rim: CLOWN_BLACK, from: [0, 0.48, 0.4], to: [0, 0.52, 0.0], rays: roundRays([0, 1, -0.15], [0, 0, -1], 0.34) }),
          ...lobe({ bone: 'spine', color: CLOWN_FIN, rim: CLOWN_BLACK, from: [0, 0.5, -0.08], to: [0, 0.34, -0.5], rays: roundRays([0, 1, -0.4], [0, 0, -1], 0.36) }),
          ...lobe({ bone: 'spine', color: CLOWN_FIN, rim: CLOWN_BLACK, from: [0, -0.48, -0.12], to: [0, -0.34, -0.5], rays: roundRays([0, -1, -0.5], [0, 0, -1], 0.28) }),
        ],
      },
    }),
    head: skull({
      surface: clown, size: [0.27, 0.35, 0.33], at: [0, -0.04, 0.26], neck: [0.3, 0.32, 0.3], form: 'Kurz und rund, weiße Binde hinter dem Auge', coat: 'Orange Schuppen, weiße Binde',
      extra: [ellipsoid('head', [0, 0.0, -0.02], [0.3, 0.4, 0.075], clownWhite)],
      details: [
        ...band('head', [0, 0.025, -0.02], [0.45, 0.515]),
        ...smile('head', 0x7a3410, -0.1, 0.325, 0.06, 0.025, [0.013, 0.007, 0.004]),
      ],
      anchors: { eyesSide: [0.12, 0.1, 0.22], mouth: [0, -0.04, 0.4], nose: [0, 0.04, 0.4], ear: [0.1, 0, -0.05], brow: [0, 0.3, 0.1] },
    }),
    legs: { front: roundFin('front', CLOWN_FIN, CLOWN_BLACK, 1.0, 'Runde Brustflosse mit schwarzem Rand, fächelt'), hind: roundFin('hind', CLOWN_FIN, CLOWN_BLACK, 0.85, 'Runde Bauchflosse mit schwarzem Rand') },
    feet: { front: { style: 'fan', size: 0.8, nail: CLOWN_FIN, tip: CLOWN_BLACK, coat: 'Dünne Flossenhaut', form: 'Runder Flossenfächer' } },
    tail: roundTail({ surface: clown, stem: [0.25, 0.17], length: 0.34, color: CLOWN_FIN, rim: CLOWN_BLACK, band: CLOWN_WHITE, edge: CLOWN_BLACK, form: 'Kurzer Stiel mit weißer Binde, runde Schwanzflosse mit schwarzem Rand', coat: 'Dünne Flossenhaut', motion: 'Wedelt schnell und kurz' }),
    ears: ['none', 0.6, 'Kiemendeckel'], nose: nose('nostrils', clown, 0.16, 'Zwei winzige Gruben', 'Schuppen'),
    mouth: palps(clown, [], 0.5, 'Kleines, rundes Maul, das lächelt', 'Schuppen', 'Schnappt nach Futter'),
    eyes: eyes('side', 0.098, 0x1a1210, CLOWN, 'Groß, rund und dunkel mit hellem Glanz', { yaw: 72, frequency: 0.05, bulge: 1.1, glint: true, look: 'Dunkel mit orangem Ring' }),
  }),

  velociraptor: species('velociraptor', {
    label: 'Velociraptor', group: 'Dinosaurier', added: ADDED, stance: 2, upright: 8, coat: 'Rostbraune Federn mit dunklen Streifen', body: raptor,
    // A slim runner that carries its body level: the head ahead of the hips weighs as much as the stiff tail behind them.
    torso: torso({ surface: raptor, coat: 'Rostbraune Federn, heller Bauch', chest: [0.3, 0.35], belly: [0.31, 0.35], rump: [0.3, 0.36], span: 0.56, tuck: 0.03, neck: [0, 0.16, 0.32], tailAt: [0, 0.1, -0.36], forms: ['Schmal und tief', 'Schlank, waagerecht getragen', 'Schmale Hüfte über langen Laufbeinen'] }),
    head: skull({
      surface: raptorHead, size: [0.17, 0.18, 0.25], at: [0, 0.46, 0.62], neck: [0.26, 0.17, 0.14], curve: [[0, 0.08], [0, -0.03], [0, -0.08]], form: 'Lang, schmal und flach auf geschwungenem Hals', coat: 'Kurze rostbraune Federn, helle Kehle',
      extra: [ellipsoid('head', [0, -0.09, 0.04], [0.13, 0.09, 0.2], raptorPale)],
      anchors: { eyesFront: [0.105, 0.07, 0.12], eyesSide: [0.12, 0.07, 0.1], mouth: [0, -0.05, 0.2], ear: [0.14, 0.04, -0.08], brow: [0, 0.16, 0.0] },
    }),
    legs: {
      front: plus(leg('front', { style: 'sole', surface: raptor, footSurface: raptorLeg, coat: 'Federn, lange Armfedern', motion: 'Greifen und spreizen die Federn', form: 'Kurze Arme mit langen Federn wie kleine Flügel', thick: 0.62, reach: 0.6, armLength: 0.58, joints: RAPTOR_ARM }), armFeathers('lower', [0.03, ...RAPTOR_ARM.knee], [0.03, ...RAPTOR_ARM.ankle], 0.62, RAPTOR_FEATHER, RAPTOR_TIP)),
      hind: { style: 'bird', form: 'Lange, kräftige Laufbeine mit gefiederten Schenkeln', thick: 1.2, reach: 0.6, footSurface: raptorLeg, softness: 0.4 },
    },
    feet: {
      front: { style: 'claws', size: 0.8, nail: 0x2a221c, surface: raptorLeg, coat: 'Schuppige Haut', form: 'Drei lange Finger mit Hakenkrallen' },
      hind: sickleFoot({ surface: raptorLeg, size: 1.25, nail: 0x2a221c, wrist: 0.06, coat: 'Schuppige Haut, dunkle Krallen', form: 'Zwei Zehen tragen, die dritte hält eine große Sichelkralle hoch' }),
    },
    tail: chainTail({ surface: raptor, ...RAPTOR_TAIL, details: tailFan('seg3', RAPTOR_TAIL.points[4], 0.85, RAPTOR_FEATHER, RAPTOR_TIP), form: 'Sehr lang, gerade und steif, mit einem Federfächer am Ende', coat: 'Federn, helle Spitzen am Fächer', motion: 'Hält das Gleichgewicht, schwingt kaum', amplitude: 3, frequency: 0.4 }),
    ears: ['none', 1, 'Kleine Öffnungen unter Federn', raptorHead], nose: nose('nostrils', raptorHead, 0.5, 'Zwei schmale Nasenlöcher vorn an der Schnauze', 'Glatte Haut'),
    mouth: muzzle({ surface: raptorHead, lips: raptorPale, width: 0.56, length: 0.92, open: 0, amplitude: 5, frequency: 0.4, chin: 0.6, flare: 0.72, form: 'Lange, schmale und flache Schnauze mit kleinen Zähnen', coat: 'Glatte Haut, helle Lippen', motion: 'Schnappt und zirpt' }),
    eyes: eyes('front', 0.058, 0xe0a52a, 0xb5713a, 'Groß, rund und wach, goldgelb', { yaw: 46, bulge: 1.05, glint: true, look: 'Runde Pupille' }),
  }),

  pterosaur: species('pterosaur', {
    label: 'Flugsaurier', group: 'Dinosaurier', added: ADDED, stance: 2, upright: 18, coat: 'Kurzer sandfarbener Flaum', body: ptero,
    // A small body between huge wings; neck and head are longer than the trunk.
    torso: torso({ surface: ptero, coat: 'Kurzer sandfarbener Flaum, heller Bauch', chest: [0.33, 0.34], belly: [0.27, 0.28], rump: [0.2, 0.21], span: 0.3, depth: [0.4, 0.4, 0.3], neck: [0, 0.16, 0.24], tailAt: [0, 0.04, -0.26], forms: ['Kräftige Brust für die Flügel', 'Klein und kurz', 'Schmal'] }),
    head: skull({
      surface: pteroHead, size: [0.19, 0.2, 0.3], at: [0, 0.7, 0.5], neck: [0.26, 0.15, 0.13], curve: [[0, 0.12], [0, -0.02], [0, -0.1]], form: 'Schmal auf langem Hals, mit langem Kamm am Hinterkopf', coat: 'Kurzer Flaum',
      anchors: { eyesSide: [0.125, 0.06, 0.12], mouth: [0, -0.03, 0.24], ear: [0.14, 0.0, -0.12], brow: [0, 0.12, -0.14], tilt: 14 },
    }),
    legs: { front: noLeg('Keine, die Arme sind Flügel'), hind: { style: 'sole', surface: ptero, footSurface: pteroLeg, form: 'Kurz und dünn', thick: 0.62, reach: 0.42, motion: 'Staksen' } },
    feet: { front: { style: 'mouseFoot', size: 1.0, nail: 0x3a2e24, surface: pteroLeg, coat: 'Ledrige Haut', form: 'Schmaler Fuß mit vier Zehen' } },
    tail: tail('stub', { surface: ptero, size: 0.6, form: 'Winziger Stummel', coat: 'Kurzer Flaum', motion: 'Unbewegt' }),
    ears: ['none', 1, 'Keine sichtbar', pteroHead], nose: nose('nostrils', pteroHead, 0.2, 'Zwei schmale Schlitze im Schnabel', 'Glattes Horn'),
    mouth: slimBeak({ surface: pteroHead, color: PTERO_BILL, length: 1.15, width: 0.12, hook: 0, open: 0, lip: -0.5, form: 'Sehr langer, gerader, spitzer Schnabel ohne Zähne', coat: 'Glattes, helles Horn' }),
    eyes: eyes('side', 0.058, 0x2a1a10, 0xd0a872, 'Rund und dunkel, freundlich', { yaw: 66, bulge: 1.1, glint: true }),
    horns: headCrest(PTERO_CREST, PTERO_CREST_TIP, 1.0, 'Langer, schmaler Kamm, der vom Hinterkopf nach hinten oben zeigt', 'Glattes Horn, rot und orange'),
    wings: pteroWings({ color: 0xe0b98a, rim: 0xc48a5a, bone: 0xb08a5c, size: 1.5, form: 'Riesige Flughäute, an einem einzigen langen Finger aufgespannt', coat: 'Dünne, helle Flughaut' }),
  }),

  chimpanzee: species('chimpanzee', {
    label: 'Schimpanse', group: 'Menschen und Affen', added: ADDED, stance: 2, upright: 44, coat: 'Schwarzes, struppiges Fell', body: chimp,
    // Slimmer than a gorilla: a chest that is hardly wider than the hips, and arms that reach below the knees.
    torso: torso({ surface: chimp, coat: 'Schwarzes Fell', chest: [0.47, 0.48], belly: [0.45, 0.48], rump: [0.4, 0.4], span: 0.5, depth: [0.5, 0.56, 0.46], neck: [0, 0.26, 0.24], tailAt: [0, 0.0, -0.34], forms: ['Breite Schultern, schmale Brust', 'Schlank, leicht gerundet', 'Schmal, ohne Schwanz'] }),
    head: chimpHead({ surface: chimp, skin: chimpSkin, size: 1.06, at: [0, 0.34, 0.3], neck: [0.4, 0.34, 0.3], form: 'Rund, mit hellem, nacktem Gesicht und flachem Brauenbogen', coat: 'Schwarzes Fell, helle nackte Haut im Gesicht' }),
    legs: {
      front: { style: 'sole', footSurface: chimpHand, form: 'Sehr lange, schlanke Arme, reichen bis unter die Knie', thick: 1.05, reach: 0.92, armLength: 1.28, shape: [1.0, 1.05, 1.05, 1.0] },
      hind: { style: 'paw', footSurface: chimpHand, form: 'Kurz und gebeugt', thick: 1.45, reach: 0.6 },
    },
    feet: { front: { style: 'apeHand', size: 1.2, nail: 0x2a2424, surface: chimpHand, coat: 'Nackte dunkle Haut', form: 'Lange Hand mit langen Fingern' }, hind: { style: 'apeFoot', size: 1.2, nail: 0x2a2424, surface: chimpHand, coat: 'Nackte dunkle Haut', form: 'Greiffuß, abstehender großer Zeh' } },
    tail: tail('none', { surface: chimp, form: 'Keiner', coat: '–' }),
    ears: ['human', 1.75, 'Sehr groß und rund, stehen weit vom Kopf ab', chimpSkin], nose: apeNose(chimpSkin, 0.7, 'Klein und flach, zwei Nasenlöcher', 'Nackte helle Haut'),
    mouth: plus(catMouth({ surface: chimpSkin, width: 1.2, length: 0.34, high: 0.2, chin: 1.2, hinge: 0.5, amplitude: 3, frequency: 0.5, form: 'Breites, vorgewölbtes Maul mit freundlichem Grinsen', coat: 'Nackte helle Haut', motion: 'Grinst, spitzt die Lippen und ruft' }), smile('snout', 0x6a4034, -0.075, 0.25, 0.125, 0.03, [0.016, 0.008, 0.004])),
    eyes: eyes('front', 0.06, 0x7a4a20, 0xd9a98a, 'Rund, braun und wach', { yaw: 10, bulge: 1.0, frequency: 0.2, glint: true }),
  }),

  wildBoar: species('wildBoar', {
    label: 'Wildschwein', group: 'Huftiere', added: ADDED, coat: 'Dunkles, struppiges Borstenfell', body: boar,
    // A wedge: the shoulders are the highest point, from there the back falls to narrow hips.
    torso: torso({
      surface: boar, coat: 'Dunkelbraunes, struppiges Borstenfell', chest: [0.47, 0.68], belly: [0.47, 0.54], rump: [0.39, 0.45], span: 0.86, tuck: -0.04, depth: [0.64, 0.82, 0.54], neck: [0, 0.06, 0.4], tailAt: [0, 0.22, -0.4],
      forms: ['Hoch und mächtig, die Schultern sind der höchste Punkt', 'Keilförmig, fällt nach hinten ab', 'Schmal und niedrig'],
      back: { shapes: [ellipsoid('spine', [0, 0.36, 0.5], [0.3, 0.34, 0.6])] },
    }),
    head: skull({
      surface: boarFace, size: [0.3, 0.33, 0.4], at: [0, -0.1, 0.62], neck: [0.5, 0.46, 0.36], form: 'Lang und keilförmig, ohne Hals am Körper', coat: 'Dunkles Borstenfell',
      anchors: { ear: [0.24, 0.27, -0.1], mouth: [0, -0.1, 0.34], eyesSide: [0.2, 0.14, 0.2], brow: [0, 0.3, 0.0] },
    }),
    legs: {
      front: { style: 'hoof', surface: boarLeg, sleeve: boar, form: 'Dünn und kurz unter dem schweren Körper', thick: 0.8, reach: 0.66 },
      hind: { style: 'hoof', surface: boarLeg, sleeve: boar, form: 'Dünn und kurz', thick: 0.82, reach: 0.6 },
    },
    feet: { front: { style: 'cloven', size: 0.78, nail: 0x1c1816, surface: boarLeg, coat: 'Schwarzes Horn', form: 'Kleine Klauen mit Afterklauen' } },
    tail: tail('slim', { surface: boar, size: 0.55, form: 'Gerade und dünn mit einer Quaste', coat: 'Borstenfell', motion: 'Schlägt und stellt sich bei Aufregung auf' }),
    ears: ['triangle', 1.15, 'Klein, spitz und aufrecht, pelzig', boarFace, { front: 0x6a5446 }], nose: nose('disc', boarNose, 0.8, 'Rüsselscheibe mit zwei Nasenlöchern', 'Dunkel, feucht'),
    mouth: muzzle({ surface: boarFace, width: 0.74, length: 1.0, open: 0, amplitude: 2.5, frequency: 1.1, chin: 0.8, details: tusks(0.74, 1.0, 0.24, IVORY), form: 'Langer, gerader Rüssel, aus dem unten zwei gebogene Hauer ragen', coat: 'Dunkles Borstenfell, helle Hauer', motion: 'Grunzt und wühlt' }),
    eyes: eyes('side', 0.058, 0x2a180e, 0x4e3d30, 'Klein, dunkel und munter', { yaw: 58, bulge: 1.05, glint: true }),
  }),

  moose: species('moose', {
    label: 'Elch', group: 'Huftiere', added: ADDED, coat: 'Dunkelbraunes Fell, helle Beine', body: moose,
    // A short, deep body on very long legs, with a hump above the shoulders that is the highest point of the back.
    torso: torso({
      surface: moose, coat: 'Dunkelbraunes Fell', chest: [0.46, 0.7], belly: [0.44, 0.56], rump: [0.4, 0.5], span: 0.84, tuck: 0.03, neck: [0, 0.12, 0.4], tailAt: [0, 0.26, -0.4],
      forms: ['Tief, mit hohem Schulterbuckel', 'Kurz, der Rücken fällt nach hinten ab', 'Schmal und niedriger als die Schultern'],
      back: { shapes: [ellipsoid('spine', [0, 0.42, 0.56], [0.3, 0.36, 0.5])] },
    }),
    head: horseHead({ surface: moose, skin: mooseNose, size: 1.12, jowl: 0.9, face: 1.15, tilt: 34, at: [0, 0.62, 0.78], neck: [0.46, 0.36, 0.28], curve: [[0.02, -0.02], [0.03, -0.04], [0.02, -0.03]], form: 'Sehr lang, mit breiter, überhängender Nase', coat: 'Dunkelbraunes Fell, weiche graubraune Nase' }),
    legs: {
      front: { style: 'hoof', surface: mooseLeg, sleeve: moose, form: 'Sehr lang und hell, wie Stelzen', thick: 0.92, reach: 1.34 },
      hind: { style: 'hoof', surface: mooseLeg, sleeve: moose, form: 'Sehr lang und hell', thick: 0.95, reach: 1.26 },
    },
    feet: { front: { style: 'cloven', size: 1.0, nail: 0x2a2420, surface: mooseLeg, coat: 'Dunkles Horn', form: 'Großer, gespaltener Huf' } },
    tail: tail('stub', { surface: moose, size: 0.6, form: 'Winziger Stummel', coat: 'Dunkelbraunes Fell' }),
    ears: ['sideways', 1.0, 'Lang und löffelförmig, seitlich unter dem Geweih', moose, { front: 0xc9b49a }], nose: nose('flared', mooseNose, 1.3, 'Sehr breit und weich, hängt über das Maul', 'Weiche, graubraune Haut'),
    mouth: softMouth({ surface: mooseNose, size: 1.36, form: 'Breites, weiches Maul unter der überhängenden Oberlippe', coat: 'Weiche, graubraune Haut', motion: 'Kaut gemächlich Zweige und Wasserpflanzen' }),
    eyes: eyes('side', 0.06, 0x2b190d, 0x5a4030, 'Klein, dunkel und sanft', { look: 'Dunkel, sanft', bulge: 1.0, glint: true }),
    horns: palmAntlers(0xcdb58a, 0xeadcb8, 1.2, 'Riesiges Schaufelgeweih: zwei breite Schalen mit kurzen Zacken am Rand', 'Raues, helles Geweih'),
  }),

  beaver: species('beaver', {
    label: 'Biber', group: 'Kleine Säugetiere', added: ADDED, coat: 'Dichtes, glänzend braunes Fell', body: beaver,
    // A round lump that is thickest behind: the back is one hump from the neck to the tail.
    torso: torso({
      surface: beaver, coat: 'Dichtes braunes Fell, hellerer Bauch', chest: [0.44, 0.44], belly: [0.56, 0.55], rump: [0.56, 0.54], span: 0.56, tuck: 0.02, depth: [0.5, 0.62, 0.52], neck: [0, 0.08, 0.34], tailAt: [0, -0.16, -0.4],
      forms: ['Rund, schmaler als der Bauch', 'Dick und rund wie ein Fass, hoher runder Rücken', 'Breit und schwer, sitzt tief'],
    }),
    head: skull({
      surface: beaverFace, size: [0.35, 0.3, 0.33], at: [0, 0.1, 0.44], neck: [0.42, 0.38, 0.33], form: 'Breit und rund, sitzt ohne Hals am Körper', coat: 'Dichtes braunes Fell, helle Backen',
      extra: [ellipsoid('head', [0, -0.12, 0.12], [0.3, 0.15, 0.24], beaverPale)],
      anchors: { eyesFront: [0.155, 0.12, 0.25], mouth: [0, -0.07, 0.29], nose: [0, 0.03, 0.4], ear: [0.27, 0.23, -0.06] },
    }),
    legs: { front: { style: 'sole', footSurface: beaverSkin, form: 'Kurz, mit geschickten Händen', thick: 0.95, reach: 0.36 }, hind: { style: 'sole', footSurface: beaverSkin, form: 'Kurz und kräftig, große Füße', thick: 1.25, reach: 0.38 } },
    feet: {
      front: { style: 'mouseHand', size: 1.2, nail: 0x1c1614, surface: beaverSkin, coat: 'Dunkle, nackte Haut', form: 'Kleine Hand mit fünf Fingern' },
      hind: webPaw({ surface: beaverSkin, size: 1.5, web: 0x4a3c36, long: 1.3, wrist: 0.06, coat: 'Dunkle Haut, Schwimmhäute', form: 'Großer Paddelfuß mit Schwimmhäuten' }),
    },
    tail: paddleTail({ surface: beaver, size: 1.0, color: 0x3c3432, line: 0x5c524c, form: 'Breite, platte Kelle mit Schuppen, liegt flach auf dem Boden', coat: 'Dunkle, ledrige Schuppenhaut' }),
    ears: ['round', 0.5, 'Klein und rund, sitzen weit hinten', beaverFace, { front: 0x5a3c28 }], nose: nose('button', black, 0.8, 'Breite schwarze Nase', 'Schwarz, feucht'),
    mouth: plus(catMouth({ surface: beaverPale, bridge: beaverFace, width: 1.0, length: 0.3, high: 0.75, chin: 0.9, hinge: 0.4, amplitude: 2.5, form: 'Stumpfe Schnauze mit dicken Backen und zwei großen orangen Nagezähnen', coat: 'Helles Fell, orange Zähne', motion: 'Nagt und mahlt' }), incisors(1.0, 0.3, 0xe8862a)),
    eyes: eyes('front', 0.058, 0x1a100c, 0x80583a, 'Klein, rund und dunkel', { yaw: 24, bulge: 1.0, glint: true }),
  }),
};
