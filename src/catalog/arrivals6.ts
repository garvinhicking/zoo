import { tubeMuzzle } from './build/anteaters';
import { shellBands } from './build/armadillos';
import { backSeam, finTail, gills } from './build/axolotls';
import { paddleTail } from './build/beavers';
import { torso } from './build/body';
import { chainTail } from './build/chains';
import { beak, catMouth, eyes, muzzle, nose, skull, wideMouth } from './build/head';
import { noLeg } from './build/legs';
import { ringsAlong, type Ring } from './build/marks';
import { climbFoot } from './build/parrots';
import { leatherBill } from './build/platypuses';
import { clawFoot } from './build/rodents';
import { flipper, flipperTail, webPaw } from './build/swimmers';
import { toucanBeak } from './build/toucans';
import { fanTail, wattles } from './build/turkeys';
import { longTusks } from './build/walruses';
import { featherTail, wings } from './build/wings';
import { birdLegs, birdNose, black, coat, ellipsoid, species } from './recipe';
import { surface } from './surfaces';
import type { DetailDef, PartDef, SlotId, SpeciesDef, Vec3 } from './types';

/* Sixth group: eight species that were asked for on 27.12.2026. */

const ADDED = '2026-12-27';

/** A part with further details. */
const plus = (part: PartDef, details: readonly DetailDef[]): PartDef => ({ ...part, details: [...(part.details ?? []), ...details] });
/** A mouth whose closed lips show less of the red inside, see `JawDef.lip`. */
const lipped = (part: PartDef, lip: number): PartDef => ({ ...part, jaw: part.jaw && { ...part.jaw, lip } });
const wearing = (def: SpeciesDef, parts: Partial<Record<SlotId, PartDef>>): SpeciesDef => ({ ...def, parts: { ...def.parts, ...parts } });

// --- turkey -------------------------------------------------------------------
const turkey = coat('turkey', 'feathers', 0x4a3424, 0x5e4630);
// Bare skin: a narrow fade keeps the pale blue on head and neck instead of running into the dark breast.
const turkeyHead = surface('turkeyHead', { kind: 'soft', color: 0x9dbbd8, fade: 0.08 });
const turkeyLeg = surface('turkeyLeg', { kind: 'scales', color: 0xc98a7a });
const turkeyBeak = surface('turkeyBeak', { kind: 'smooth', color: 0xd9c08a });
const [TURKEY_RED, TURKEY_DARK_RED] = [0xd2322c, 0xb0221f];

// --- toucan -------------------------------------------------------------------
const toucan = coat('toucan', 'feathers', 0x1d1b1f);
const toucanBib = surface('toucanBib', { kind: 'feathers', color: 0xfbf3da, fade: 0.06 });
const toucanEye = surface('toucanEye', { kind: 'soft', color: 0xf08a24, fade: 0.04 });
const toucanLeg = surface('toucanLeg', { kind: 'scales', color: 0x6f8aa0 });

// --- platypus -----------------------------------------------------------------
const platypus = surface('platypus', { kind: 'fur', color: 0x6b4a34, under: 0xa98562, edge: 0.4 });
const platypusFace = coat('platypusFace', 'fur', 0x6f4d36);
const platypusSkin = coat('platypusSkin', 'soft', 0x3c3432);
const [BILL, BILL_UNDER] = [0x3f3d3e, 0x6a5650];

// --- axolotl ------------------------------------------------------------------
const axolotl = surface('axolotl', { kind: 'moist', color: 0xf6b9c6, under: 0xfbd9de, edge: 0.5 });
const [GILL, GILL_FRINGE, FIN, FIN_RIM] = [0xee8fa6, 0xd94f78, 0xf9cbd4, 0xf3a5b8];
const AXOLOTL_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.1], [0, -0.02, -0.38], [0, -0.04, -0.82], [0, -0.06, -1.26], [0, -0.06, -1.66]], radii: [0.25, 0.2, 0.14, 0.09, 0.04] };

// --- walrus -------------------------------------------------------------------
const walrus = surface('walrus', { kind: 'skin', color: 0x9a6a4e, under: 0xb5876a, edge: 0.5 });
const walrusFace = coat('walrusFace', 'skin', 0xa27254);
const walrusPad = surface('walrusPad', { kind: 'soft', color: 0xcfa98a, fade: 0.08 });
const [WALRUS_DARK, IVORY] = [0x6e4a38, 0xf6eeda];

// --- anteater -----------------------------------------------------------------
const anteater = surface('anteater', { kind: 'fur', color: 0x8d8378, under: 0x5a4e46, edge: 0.5 });
const anteaterFace = coat('anteaterFace', 'fur', 0x9a9086);
const anteaterBlack = surface('anteaterBlack', { kind: 'fur', color: 0x1f1b1a, fade: 0.08 });
const anteaterWhite = surface('anteaterWhite', { kind: 'fur', color: 0xf1ece2, fade: 0.06 });
const anteaterLeg = coat('anteaterLeg', 'fur', 0xe9e3d8);
const anteaterDark = coat('anteaterDark', 'fur', 0x3a322e);
const ANTEATER_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.1], [0, -0.02, -0.4], [0, -0.08, -0.9], [0, -0.18, -1.4], [0, -0.3, -1.9]], radii: [0.24, 0.22, 0.19, 0.15, 0.07] };

// --- armadillo ----------------------------------------------------------------
const armadilloSkin = coat('armadillo', 'soft', 0xc9a896, 0xdcc0b0);
const armadilloShell = surface('armadilloShell', { kind: 'scales', color: 0x776353, fade: 0.06 });
const SHELL_LINE = 0x4a3c32;
const SHELL: [Vec3, Vec3] = [[0, 0.1, -0.04], [0.6, 0.6, 1.0]];
const ARMADILLO_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.1], [0, -0.1, -0.3], [0, -0.28, -0.66], [0, -0.44, -1.02], [0, -0.52, -1.4]], radii: [0.17, 0.14, 0.1, 0.065, 0.025] };
const ARMADILLO_RINGS: Ring[] = [0.14, 0.27, 0.4, 0.53, 0.66, 0.79].map((t): Ring => [t, t + 0.035, SHELL_LINE]);

// --- skunk --------------------------------------------------------------------
const skunk = coat('skunk', 'fur', 0x1e1c1e);
const skunkWhite = surface('skunkWhite', { kind: 'fur', color: 0xf6f3ec, fade: 0.07 });
const SKUNK_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.08], [0, 0.08, -0.3], [0, 0.46, -0.58], [0, 0.94, -0.66], [0, 1.38, -0.52], [0, 1.66, -0.24]], radii: [0.15, 0.22, 0.3, 0.33, 0.29, 0.13] };

export const arrivals6 = {
  turkey: species('turkey', {
    label: 'Truthahn', group: 'Vögel', added: ADDED, stance: 2, upright: 22, coat: 'Dunkle, bronzen schimmernde Federn', body: turkey,
    // A heavy barrel on strong legs, with a small bare head on a thin neck in front and the wheel of the tail behind.
    torso: torso({ surface: turkey, coat: 'Dunkle, bronzen schimmernde Federn', chest: [0.54, 0.62], belly: [0.6, 0.64], rump: [0.48, 0.5], span: 0.46, tailAt: [0, 0.22, -0.36], neck: [0, 0.34, 0.32], forms: ['Breit und tief, weit vorgewölbt', 'Schwer und rund wie ein Fass', 'Breit, trägt das Rad'] }),
    head: skull({
      surface: turkeyHead, size: [0.16, 0.18, 0.2], at: [0, 0.62, 0.3], neck: [0.25, 0.15, 0.125], curve: [[-0.05, 0.1], [0.0, 0.04], [0.03, -0.05]], form: 'Klein und kahl, blau mit roten Kehllappen und einem Zapfen über dem Schnabel', coat: 'Nackte, blassblaue Haut, rote Kehllappen', motion: 'Ruckt beim Gehen',
      details: wattles([0.16, 0.18, 0.2], TURKEY_RED, TURKEY_DARK_RED),
      anchors: { eyesSide: [0.09, 0.08, 0.14], mouth: [0, -0.03, 0.24] },
    }),
    legs: birdLegs('Kräftige Laufbeine', 1.25, 0.56, turkey, turkeyLeg),
    feet: { front: { style: 'chicken', size: 1.0, surface: turkeyLeg, nail: 0x4a3a30, coat: 'Rosagraue Schuppen', form: 'Großer Vogelfuß, vier Zehen' } },
    tail: fanTail({ surface: turkey, size: 1.2, color: 0x6e4a2a, band: 0x1f1714, rim: 0xeadfc6, form: 'Aufgefächertes Rad aus breiten Federn mit dunkler Binde und hellem Saum', coat: 'Breite, steife Federn' }),
    ears: ['none', 0.6, 'Kleine Öffnungen in der nackten Haut', turkeyHead], nose: birdNose(turkeyBeak),
    mouth: beak({ surface: turkeyBeak, length: 0.15, width: 0.07, hook: 0.05, open: 0, form: 'Kurzer, heller Kegelschnabel unter dem roten Zapfen' }),
    eyes: eyes('side', 0.04, 0x2a1810, 0x9dbbd8, 'Klein, dunkel und rund', { glint: true }),
    wings: wings('short', 0x5a3e28, 0x2e2018, 1.05, 'Kurz und rund, hängen tief', 'Dunkle, bronzefarbene Federn', 'tucked', 20),
  }),

  toucan: species('toucan', {
    label: 'Tukan', group: 'Vögel', added: ADDED, stance: 2, upright: 28, coat: 'Glänzend schwarze Federn', body: toucan,
    torso: torso({ surface: toucan, coat: 'Glänzend schwarze Federn', chest: [0.38, 0.4], belly: [0.39, 0.41], rump: [0.31, 0.33], span: 0.36, depth: [0.5, 0.54, 0.46], neck: [0, 0.14, 0.3], tailAt: [0, 0.06, -0.34], forms: ['Gewölbt, mit heller Kehle', 'Kompakt und aufrecht', 'Schmal'] }),
    head: skull({
      surface: toucan, size: [0.28, 0.28, 0.3], at: [0, 0.3, 0.2], neck: [0.34, 0.29, 0.26], form: 'Rund, schwarz mit heller Kehle und einem bunten Ring um jedes Auge', coat: 'Schwarze Federn, cremeweiße Kehle', motion: 'Legt den Kopf schief',
      // The pale bib from the cheeks down over the throat, and a ring of bare skin around each eye.
      extra: [ellipsoid('head', [0, -0.26, 0.12], [0.26, 0.3, 0.24], toucanBib), ...[1, -1].map((side) => ellipsoid('head', [0.2 * side, 0.1, 0.17], [0.045, 0.05, 0.055], toucanEye))],
      anchors: { eyesSide: [0.15, 0.1, 0.17], mouth: [0, -0.02, 0.27] },
    }),
    legs: birdLegs('Kurz und kräftig, hüpft von Ast zu Ast', 1.1, 0.4, toucan, toucanLeg),
    feet: { front: climbFoot({ surface: toucanLeg, size: 1.2, wrist: 0.046, coat: 'Blaugraue Schuppen', form: 'Kletterfuß, zwei Zehen nach vorn und zwei nach hinten' }) },
    tail: featherTail('fan', { surface: toucan, size: 0.8, color: 0x1d1b1f, tip: 0x2c2a30, form: 'Kurzer, gerader schwarzer Fächer', coat: 'Steife schwarze Federn' }),
    ears: ['none', 0.6, 'Unter Federn verborgen', toucan], nose: birdNose(toucan),
    mouth: toucanBeak({ surface: toucan, band: 0x1a1718, color: 0xf7a81e, tip: 0x1a1718, ridge: 0xe9571c, length: 0.98, width: 0.14, deep: 2.2, form: 'Riesiger, leuchtend orangegelber Schnabel mit schwarzer Spitze, fast so lang wie der Körper' }),
    eyes: eyes('side', 0.046, 0x1a1210, 0x3f8fd0, 'Dunkel, mit blauem Lid in einem orangen Ring', { yaw: 76, glint: true }),
    wings: wings('feathers', 0x1d1b1f, 0x2a2830, 1.0, 'Kurz und rund, schwarz', 'Schwarze Federn', 'tucked', 14),
  }),

  platypus: species('platypus', {
    label: 'Schnabeltier', group: 'Kleine Säugetiere', added: ADDED, coat: 'Dichtes, glattes braunes Fell', body: platypus,
    // Flat like a loaf: wide, low and as thick behind as in front, with the legs out at the sides.
    torso: torso({ surface: platypus, coat: 'Dichtes braunes Fell, heller Bauch', chest: [0.46, 0.36], belly: [0.54, 0.39], rump: [0.5, 0.36], span: 0.8, tuck: 0.02, neck: [0, 0.03, 0.42], tailAt: [0, -0.04, -0.42], forms: ['Flach und breit', 'Lang, flach und stromlinienförmig', 'Breit, geht in die Kelle über'] }),
    head: skull({
      surface: platypusFace, size: [0.31, 0.24, 0.3], at: [0, 0.02, 0.46], neck: [0.42, 0.34, 0.3], form: 'Flach und glatt, ohne Ohrmuscheln, vorn der breite Schnabel', coat: 'Dichtes braunes Fell',
      anchors: { eyesSide: [0.17, 0.14, 0.18], eyesFront: [0.17, 0.14, 0.2], mouth: [0, -0.03, 0.31], ear: [0.24, 0.12, -0.02] },
    }),
    legs: { front: { style: 'sole', footSurface: platypusSkin, form: 'Kurz, seitlich am Körper', thick: 0.95, reach: 0.36 }, hind: { style: 'sole', footSurface: platypusSkin, form: 'Kurz, seitlich am Körper', thick: 1.0, reach: 0.36 } },
    feet: {
      front: webPaw({ surface: platypusSkin, size: 1.7, web: 0x54463f, long: 1.2, wrist: 0.06, coat: 'Dunkle Haut, weite Schwimmhäute', form: 'Großer Schwimmfuß, die Haut reicht bis über die Zehen' }),
      hind: webPaw({ surface: platypusSkin, size: 1.4, web: 0x54463f, wrist: 0.06, coat: 'Dunkle Haut, Schwimmhäute', form: 'Schwimmfuß mit Krallen' }),
    },
    tail: paddleTail({ surface: platypus, size: 1.1, color: 0x5a3e2c, line: 0x5a3e2c, thick: 2.4, scales: false, form: 'Breite, flache Kelle wie beim Biber, aber pelzig', coat: 'Dichtes, borstiges Fell', motion: 'Steuert beim Tauchen' }),
    ears: ['none', 0.4, 'Keine Ohrmuscheln, nur eine Furche hinter dem Auge', platypusFace], nose: nose('nostrils', platypusFace, 0.1, 'Zwei Nasenlöcher oben auf dem Schnabel', 'Weiches Leder'),
    mouth: leatherBill({ surface: platypusFace, color: BILL, under: BILL_UNDER, length: 0.62, width: 0.23, form: 'Breiter, flacher Schnabel aus weichem Leder mit einem Schild zur Stirn' }),
    eyes: eyes('side', 0.04, 0x1a100c, 0x6f4d36, 'Sehr klein, dunkel, hoch am Kopf', { yaw: 58, bulge: 1.0, glint: true }),
  }),

  axolotl: wearing(species('axolotl', {
    label: 'Axolotl', group: 'Reptilien und Frösche', added: ADDED, coat: 'Glatte, feuchte rosa Haut', body: axolotl,
    torso: torso({
      surface: axolotl, coat: 'Glatte, feuchte rosa Haut', chest: [0.36, 0.31], belly: [0.4, 0.33], rump: [0.35, 0.29], span: 0.95, tuck: 0.02, neck: [0, 0.0, 0.42], tailAt: [0, 0.0, -0.42],
      forms: ['Weich und rund', 'Lang und weich wie eine Wurst, mit niedrigem Rückensaum', 'Schmal, geht in den Schwanz über'],
      back: { details: [backSeam('spine', [0, 0.33, 0.5], [0, 0.3, -1.0], [0.05, 0.16], FIN, FIN_RIM)] },
    }),
    head: skull({
      surface: axolotl, size: [0.44, 0.25, 0.34], at: [0, 0.02, 0.44], neck: [0.37, 0.31, 0.3], form: 'Breit, flach und rund, mit einem Lächeln von Auge zu Auge', coat: 'Glatte, feuchte rosa Haut', motion: 'Schwebt und nickt',
      anchors: { eyesFront: [0.27, 0.13, 0.27], eyesSide: [0.27, 0.13, 0.27], mouth: [0, -0.05, -0.02], nose: [0, 0.03, 0.44], ear: [0.36, 0.08, -0.14] },
    }),
    legs: { front: { style: 'sprawl', form: 'Kurz und dünn, seitlich abgespreizt', thick: 0.55, reach: 0.36, softness: 0.6 }, hind: { style: 'sprawl', form: 'Kurz und dünn, seitlich abgespreizt', thick: 0.55, reach: 0.36, softness: 0.6 } },
    feet: { front: { style: 'frogHand', size: 0.8, coat: 'Glatte, feuchte Haut', form: 'Vier dünne, weiche Finger' } },
    tail: finTail({ surface: axolotl, ...AXOLOTL_TAIL, skin: 3, fin: 0.26, color: FIN, rim: FIN_RIM, ahead: 0.4, form: 'Lang und spitz, mit einem weichen Flossensaum oben und unten', coat: 'Glatte Haut, durchscheinender Saum', motion: 'Schlängelt langsam', amplitude: 12, frequency: 0.4 }),
    ears: ['none', 1, '', axolotl], nose: nose('nostrils', axolotl, 0.14, 'Zwei winzige Löcher', 'Feuchte Haut'),
    mouth: wideMouth({ surface: axolotl, size: [0.4, 0.06, 0.46], open: -1, amplitude: 2, frequency: 0.3, form: 'Sehr breite Maulspalte, die immer lächelt', coat: 'Feuchte Haut', motion: 'Schnappt blitzschnell auf' }),
    eyes: eyes('front', 0.036, 0x241620, 0xf6b9c6, 'Winzig, dunkel und weit auseinander, ohne Lider', { yaw: 34, bulge: 1.0, frequency: 0.05, glint: true, look: 'Dunkle Knopfaugen' }),
  }), (() => { const gill = gills(axolotl, 1.5, GILL, GILL_FRINGE, 'Drei gefiederte Kiemenbüschel, die seitlich vom Hinterkopf abstehen', 'Zarte, rosarote Kiemenfäden'); return { earLeft: gill, earRight: gill }; })()),

  walrus: species('walrus', {
    label: 'Walross', group: 'Wassertiere', added: ADDED, coat: 'Dicke, faltige zimtbraune Haut', body: walrus,
    // A mountain of blubber that lies on its belly: far heavier than a seal, with a huge neck and a small head.
    torso: torso({
      surface: walrus, coat: 'Dicke, faltige zimtbraune Haut', chest: [0.68, 0.68], belly: [0.8, 0.72], rump: [0.48, 0.44], span: 0.95, tuck: 0.215, depth: [0.8, 1.05, 0.84], neck: [0, 0.36, 0.5], tailAt: [0, 0.0, -0.66],
      forms: ['Mächtig und speckig, vorn aufgerichtet', 'Riesige Walze, liegt auf dem Bauch', 'Läuft in die Hinterflossen aus'],
    }),
    head: skull({
      surface: walrusFace, size: [0.33, 0.31, 0.32], at: [0, 0.56, 0.4], neck: [0.6, 0.5, 0.4], curve: [[0.0, 0.06], [0.0, 0.05], [0.0, 0.02]], form: 'Klein und rund auf einem mächtigen Nacken, ohne Ohrmuscheln', coat: 'Dicke zimtbraune Haut', motion: 'Wiegt sich schwer',
      anchors: { eyesFront: [0.17, 0.16, 0.26], mouth: [0, -0.07, 0.3], nose: [0, 0.03, 0.38], ear: [0.3, 0.1, -0.06] },
    }),
    legs: {
      front: flipper('front', { color: WALRUS_DARK, length: 0.92, wide: 0.32, out: [0.55, -0.5, -0.55], form: 'Breite Vorderflosse, stützt den schweren Körper', coat: 'Dicke, raue Haut' }),
      hind: noLeg('Keine, die Hinterflossen bilden das Schwanzende'),
    },
    feet: { front: { style: 'flipper', size: 1.0, coat: 'Dicke, raue Haut', form: 'Runde Paddelflosse' } },
    tail: flipperTail({ surface: walrus, stem: [0.36, 0.13], length: 0.56, fins: 0.92, color: WALRUS_DARK, tip: 0x5e3e30, form: 'Zwei Hinterflossen, die wie ein Fächer nach hinten zeigen', coat: 'Dicke, raue Haut' }),
    ears: ['none', 0.4, 'Keine Ohrmuscheln, nur kleine Öffnungen', walrusFace], nose: nose('button', surface('walrusNose', { kind: 'wet', color: 0x4a3028 }), 0.8, 'Breit und flach zwischen den Bartkissen', 'Dunkel, feucht'),
    mouth: plus(catMouth({ surface: walrusPad, bridge: walrusFace, width: 1.5, length: 0.36, high: 0.55, chin: 0.8, amplitude: 1.5, form: 'Zwei dicke Bartkissen, aus denen zwei lange Stoßzähne nach unten ragen', coat: 'Helle, borstige Haut, elfenbeinweiße Stoßzähne', motion: 'Schnaubt und brüllt' }), longTusks(1.5, 0.36, 0.62, IVORY, 0xe6d9b8)),
    eyes: eyes('front', 0.05, 0x1a1210, 0x7a523c, 'Klein, dunkel und gutmütig', { yaw: 34, bulge: 1.0, sunk: 0.1, frequency: 0.15, glint: true }),
  }),

  anteater: species('anteater', {
    label: 'Ameisenbär', group: 'Andere Säugetiere', added: ADDED, coat: 'Langes, grobes graues Fell', body: anteater,
    // A long, narrow body whose line runs on into the head in front and into the flag of the tail behind.
    torso: (() => {
      const t = torso({
        surface: anteater, coat: 'Langes, grobes graues Fell, schwarzer Schulterstreifen mit weißem Rand', chest: [0.4, 0.5], belly: [0.44, 0.52], rump: [0.44, 0.52], span: 1.0, tuck: 0.02, neck: [0, 0.12, 0.42], tailAt: [0, 0.14, -0.42],
        forms: ['Schmal und tief, schwarze Kehle', 'Lang und schmal, mit schwarzem Keil von der Kehle zum Rücken', 'Schmal, trägt die Schwanzfahne'],
        // The wedge that runs from the throat up over the shoulder, and the white line along its upper edge.
        back: { shapes: [1, -1].flatMap((side) => [
          { ...ellipsoid('spine', [0.3 * side, 0.2, 0.62], [0.2, 0.16, 0.62], anteaterBlack), pitch: 24 },
          { ...ellipsoid('spine', [0.3 * side, 0.34, 0.7], [0.13, 0.045, 0.6], anteaterWhite), pitch: 24 },
        ]) },
      });
      return { ...t, chest: { ...t.chest, surface: anteaterBlack, traits: { ...t.chest.traits, surface: 'Schwarzes Fell' } } };
    })(),
    head: skull({
      surface: anteaterFace, size: [0.19, 0.2, 0.34], at: [0, 0.02, 0.62], neck: [0.36, 0.27, 0.2], form: 'Lang und schmal, geht ohne Absatz in die Röhrenschnauze über', coat: 'Kurzes graues Fell',
      anchors: { eyesSide: [0.14, 0.08, 0.16], mouth: [0, -0.04, 0.36], ear: [0.13, 0.19, -0.08], tilt: 10 },
    }),
    legs: {
      front: { style: 'paw', surface: anteaterLeg, sleeve: anteaterBlack, form: 'Kräftig, weiß mit schwarzem Band, läuft auf den Knöcheln', thick: 1.35, reach: 0.74 },
      hind: { style: 'paw', surface: anteaterDark, form: 'Kräftig und dunkel', thick: 1.3, reach: 0.74 },
    },
    feet: {
      front: clawFoot({ surface: anteaterLeg, size: 1.3, nail: 0x2a2220, claw: 0.8, wrist: 0.07, coat: 'Helles Fell, dunkle Krallen', form: 'Faust mit drei großen Grabkrallen' }),
      hind: { style: 'bear', size: 0.9, nail: 0x2a2220, surface: anteaterDark, coat: 'Dunkles Fell', form: 'Breite Sohle, fünf Krallen' },
    },
    tail: chainTail({ surface: anteater, ...ANTEATER_TAIL, form: 'Riesige, buschige Fahne aus langen Haaren, so lang wie der Körper', coat: 'Sehr langes, grobes Fell', motion: 'Weht wie eine Fahne, deckt das Tier beim Schlafen zu', amplitude: 7, frequency: 0.3 }),
    ears: ['round', 0.42, 'Klein und rund', anteaterFace], nose: nose('nostrils', anteaterFace, 0.3, 'Zwei winzige Nasenlöcher an der dunklen Spitze der Röhre', 'Dunkel, feucht'),
    mouth: tubeMuzzle({ surface: anteaterFace, length: 0.98, radius: 0.105, droop: 0.16, form: 'Sehr lange, dünne Röhrenschnauze mit winzigem Maul am Ende, zahnlos', coat: 'Kurzes graues Fell', motion: 'Schnüffelt und züngelt' }),
    eyes: eyes('side', 0.04, 0x1a100c, 0x6a6058, 'Klein, dunkel, weit hinten', { yaw: 70, bulge: 1.0, glint: true }),
  }),

  armadillo: species('armadillo', {
    label: 'Gürteltier', group: 'Kleine Säugetiere', added: ADDED, coat: 'Knochenpanzer aus Platten und Bändern', body: armadilloSkin,
    torso: torso({
      surface: armadilloSkin, coat: 'Graubrauner Panzer mit Bändern, weiche Haut am Bauch', chest: [0.4, 0.36], belly: [0.46, 0.4], rump: [0.42, 0.38], span: 0.62, neck: [0, -0.02, 0.38], tailAt: [0, -0.06, -0.44],
      forms: ['Unter dem Schulterschild', 'Unter gewölbtem Panzer mit beweglichen Bändern', 'Unter dem Beckenschild'],
      back: { shapes: [ellipsoid('spine', SHELL[0], SHELL[1], armadilloShell)], details: shellBands('spine', SHELL[0], SHELL[1], [-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4], SHELL_LINE, 0.024) },
    }),
    head: skull({
      surface: armadilloSkin, size: [0.21, 0.2, 0.28], at: [0, -0.02, 0.52], neck: [0.3, 0.24, 0.2], form: 'Schmal und spitz, mit einem Schild auf der Stirn', coat: 'Weiche Haut, Stirnschild aus Platten',
      extra: [ellipsoid('head', [0, 0.14, 0.12], [0.18, 0.13, 0.26], armadilloShell)],
      anchors: { eyesSide: [0.14, 0.04, 0.2], mouth: [0, -0.07, 0.3], ear: [0.18, 0.17, -0.1] },
    }),
    legs: { front: { style: 'sole', form: 'Kurz und kräftig, gräbt', thick: 0.95, reach: 0.4 }, hind: { style: 'sole', form: 'Kurz und kräftig', thick: 1.0, reach: 0.4 } },
    feet: { front: { style: 'mouseHand', size: 1.25, nail: 0x4a3c32, coat: 'Zähe Haut', form: 'Grabhand mit langen Krallen' }, hind: { style: 'mouseFoot', size: 1.1, nail: 0x4a3c32, coat: 'Zähe Haut', form: 'Schmale Sohle, fünf Krallen' } },
    tail: chainTail({ surface: armadilloShell, ...ARMADILLO_TAIL, details: ringsAlong(ARMADILLO_TAIL.points, ARMADILLO_TAIL.radii, ARMADILLO_RINGS, 0.012), form: 'Lang und spitz, aus Panzerringen', coat: 'Panzerringe', amplitude: 6, frequency: 0.4 }),
    ears: ['spoon', 0.6, 'Lang und aufrecht wie zwei Tüten', armadilloSkin], nose: nose('leather', surface('armadilloNose', { kind: 'wet', color: 0x6a4e48 }), 0.3, 'Kleine dunkle Nase an der Spitze', 'Dunkel, feucht'),
    mouth: lipped(muzzle({ surface: armadilloSkin, width: 0.52, length: 0.86, open: 0, amplitude: 2, frequency: 0.8, chin: 0.6, flare: 0.75, form: 'Lange, spitze Schnauze', coat: 'Zähe, graurosa Haut', motion: 'Schnüffelt im Boden' }), 0.4),
    eyes: eyes('side', 0.04, 0x1a100c, 0xa08a74, 'Klein, dunkel und rund', { yaw: 62, bulge: 1.0, glint: true }),
  }),

  skunk: species('skunk', {
    label: 'Stinktier', group: 'Kleine Säugetiere', added: ADDED, coat: 'Langes schwarzes Fell mit zwei weißen Streifen', body: skunk,
    torso: torso({
      surface: skunk, coat: 'Langes schwarzes Fell, zwei weiße Streifen über den Rücken', chest: [0.4, 0.42], belly: [0.5, 0.5], rump: [0.5, 0.5], span: 0.64, tuck: 0.02, depth: [0.56, 0.72, 0.6], neck: [0, 0.08, 0.32], tailAt: [0, 0.14, -0.42],
      forms: ['Schmal, schwarz', 'Rundlich, mit zwei weißen Streifen vom Nacken bis zum Schwanz', 'Rund und breit'],
      // Two white stripes that break through the back, from the shoulders to the root of the tail.
      back: { shapes: [1, -1].map((side) => ({ kind: 'capsule' as const, bone: 'spine', from: [0.2 * side, 0.3, 0.86] as Vec3, to: [0.25 * side, 0.36, -0.8] as Vec3, radii: [0.17, 0.2] as const, surface: skunkWhite })) },
    }),
    head: skull({
      surface: skunk, size: [0.29, 0.26, 0.31], at: [0, 0.04, 0.44], neck: [0.36, 0.32, 0.28], form: 'Klein und spitz, schwarz mit weißer Kappe und schmaler Blesse', coat: 'Schwarzes Fell, weiße Kappe und Blesse',
      // The blaze is a narrow shape just under the skin: studs would stand off the forehead as spikes.
      extra: [ellipsoid('head', [0, 0.2, -0.04], [0.22, 0.14, 0.22], skunkWhite), ellipsoid('head', [0, 0.15, 0.2], [0.05, 0.12, 0.18], skunkWhite)],
      anchors: { eyesFront: [0.14, 0.1, 0.27], mouth: [0, -0.07, 0.29], nose: [0, 0.0, 0.4], ear: [0.23, 0.22, -0.04] },
    }),
    legs: { front: { style: 'paw', form: 'Kurz und schwarz', thick: 1.05, reach: 0.46 }, hind: { style: 'paw', form: 'Kurz und schwarz', thick: 1.15, reach: 0.48 } },
    feet: { front: { style: 'paw', size: 0.95, closed: true, coat: 'Schwarzes Fell', form: 'Kleine, runde schwarze Pfote' } },
    tail: chainTail({ surface: skunk, ...SKUNK_TAIL, form: 'Riesig und buschig, steht hoch über dem Rücken, schwarz mit weißem Streifen und weißer Spitze', coat: 'Sehr langes, buschiges Fell', motion: 'Stellt sich auf und fächert sich als Warnung', amplitude: 6, frequency: 0.5 }),
    ears: ['round', 0.5, 'Klein und rund, schwarz', skunk], nose: nose('leather', black, 0.42, 'Kleine schwarze Nase', 'Schwarz, feucht'),
    mouth: lipped(muzzle({ surface: skunk, width: 0.56, length: 0.5, canine: 0.02, open: 0, amplitude: 2, frequency: 0.8, form: 'Kurze, spitze schwarze Schnauze', coat: 'Kurzes schwarzes Fell', motion: 'Schnuppert und wühlt' }), -0.5),
    eyes: eyes('front', 0.05, 0x1a100c, 0x2a2628, 'Klein, dunkel und glänzend', { yaw: 26, bulge: 1.0, glint: true }),
  }),
};
