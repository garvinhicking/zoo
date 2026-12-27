import { tail, torso } from './build/body';
import { batEar, batWings } from './build/bats';
import { flatBill } from './build/bills';
import { bananaEar } from './build/camelids';
import { chainTail } from './build/chains';
import { catMouth, eyes, nose, skull } from './build/head';
import { palps } from './build/insects';
import { noLeg } from './build/legs';
import { faceLine, ringsAlong, type Ring } from './build/marks';
import { coronet, finEar, gillFin, tubeSnout, uprightBody } from './build/seahorses';
import { feelers, snailShell } from './build/snails';
import { spiderLeg } from './build/spiders';
import { featherTail, wings } from './build/wings';
import { birdLegs, coat, ellipsoid, paws, pink, species } from './recipe';
import { surface } from './surfaces';
import type { DetailDef, PartDef, SlotId, SpeciesDef, SurfaceId, Vec3 } from './types';

/* Fourth group of the 62 species ordered on 26.12.2026. */

const ADDED = '2026-12-27';

/** A species with parts that no option of the recipe describes. */
const wearing = (def: SpeciesDef, parts: Partial<Record<SlotId, PartDef>>): SpeciesDef => ({ ...def, parts: { ...def.parts, ...parts } });
/** A part with further details. */
const plus = (part: PartDef, details: readonly DetailDef[]): PartDef => ({ ...part, details: [...(part.details ?? []), ...details] });
const bothEars = (ear: PartDef): Partial<Record<SlotId, PartDef>> => ({ earLeft: ear, earRight: ear });

// --- llama --------------------------------------------------------------------
const llama = surface('llama', { kind: 'fur', color: 0xa9683a, under: 0xc98f5c, edge: 0.5 });
const llamaFace = surface('llamaFace', { kind: 'fur', color: 0xf3e6cd, fade: 0.1 });
const llamaLeg = coat('llamaLeg', 'fur', 0xead9ba);
const llamaSkin = coat('llamaSkin', 'soft', 0x4a3a34);

// --- leopard and black panther --------------------------------------------------
const TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.08], [0, -0.12, -0.32], [0, -0.36, -0.68], [0, -0.6, -1.02], [0, -0.74, -1.4], [0, -0.7, -1.78], [0, -0.52, -2.08], [0, -0.3, -2.26]], radii: [0.14, 0.12, 0.11, 0.105, 0.1, 0.098, 0.094, 0.07] };
const CROUCH_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.08], [0, -0.1, -0.32], [0, -0.26, -0.7], [0, -0.4, -1.08], [0, -0.48, -1.48], [0, -0.46, -1.86], [0, -0.34, -2.18], [0, -0.16, -2.4]], radii: TAIL.radii };
/** White underside of the end of the tail: a flat patch on the outer side of its bow. */
const tailFlash = (way: readonly Vec3[], color: number): DetailDef => {
  const [a, b] = [way[way.length - 2], way[way.length - 1]];
  return { kind: 'limb', bone: `seg${way.length - 2}`, color, gloss: 0.05, points: [[0, a[1] - 0.05, a[2] - 0.02], [0, (a[1] + b[1]) / 2 - 0.045, (a[2] + b[2]) / 2 - 0.05], [0, b[1] - 0.02, b[2] - 0.05]], radii: [0.05, 0.062, 0.04], widths: [0.07, 0.085, 0.055], across: [[1, 0, 0], [0, 0.6, 0.8]] };
};

const leopard = surface('leopard', { kind: 'fur', color: 0xdba64e, under: 0xf6ecd8, pattern: { kind: 'rosettes', color: 0x1a1310 }, edge: 0.35 });
const leopardSpots = surface('leopardSpots', { kind: 'fur', color: 0xdba64e, pattern: { kind: 'spots', color: 0x1a1310 } });
const leopardPale = surface('leopardPale', { kind: 'fur', color: 0xf8f0df, fade: 0.1 });
const leopardHead = coat('leopardHead', 'fur', 0xdba64e);
const pantherHead = coat('blackPantherHead', 'moist', 0x2a282f);
/** Small full spots on forehead and cheeks: flat marks, because the spots of a coat are as large as a paw. */
const FACE_SPOTS: readonly (readonly [number, number])[] = [[7, 0.25], [19, 0.29], [31, 0.24], [44, 0.29], [57, 0.2], [69, 0.27], [64, 0.07], [79, 0.14], [73, -0.03], [86, 0.03], [62, -0.11], [81, -0.12], [90, 0.2]];
const faceSpots = (color: number): DetailDef[] => [1, -1].flatMap((side) => FACE_SPOTS.map(([yaw, y]): DetailDef => {
  const turn = (yaw * Math.PI) / 180;
  return { kind: 'stud', bone: 'head', color, from: [0.12 * Math.sin(turn) * side, y, 0.12 * Math.cos(turn) + 0.06], yaw: yaw * side, radii: [0.023, 0.02, 0.004] };
}));
const LEOPARD_RINGS: Ring[] = [[0.7, 0.75, 0x1a1310], [0.81, 0.86, 0x1a1310], [0.92, 1, 0x1a1310]];

// The coat keeps a little shine, and belly and face are a shade lighter: without both a black animal is a hole in the picture.
const panther = surface('blackPanther', { kind: 'moist', color: 0x2a282f, under: 0x38353e, pattern: { kind: 'rosettes', color: 0x0d0c10 }, edge: 0.5 });
const pantherSpots = surface('blackPantherLegs', { kind: 'moist', color: 0x2a282f, pattern: { kind: 'spots', color: 0x0d0c10 } });
const pantherPale = surface('blackPantherPale', { kind: 'fur', color: 0x3f3c46, fade: 0.1 });
const pantherNose = surface('blackPantherNose', { kind: 'wet', color: 0x4a3f44 });

// --- bat ----------------------------------------------------------------------
const bat = surface('bat', { kind: 'fur', color: 0x7a5236, under: 0xc79e6e, edge: 0.4 });
const batFace = coat('batFace', 'fur', 0x8a5e3e);
const batPale = surface('batPale', { kind: 'fur', color: 0xd9b88a, fade: 0.1 });
const batSkin = coat('batSkin', 'soft', 0x4a3438);

// --- seahorse -----------------------------------------------------------------
const seahorse = surface('seahorse', { kind: 'scales', color: 0xf2b230, under: 0xfbe08e, edge: 0.6 });
const seahorseHead = coat('seahorseHead', 'scales', 0xf2b230);
const [SEA_RING, SEA_FIN, SEA_FIN_TIP] = [0xd9861c, 0xfbd98a, 0xfff3c8];
const SEA_TAIL: { points: Vec3[]; radii: number[] } = {
  points: ([[0.12, -0.01], [-0.08, 0.02], [-0.2, 0.12], [-0.24, 0.27], [-0.18, 0.41], [-0.05, 0.46], [0.05, 0.39], [0.06, 0.28], [-0.02, 0.23]] as const).map(([y, z]): Vec3 => [0, y, z]),
  radii: [0.15, 0.13, 0.112, 0.097, 0.083, 0.07, 0.058, 0.046, 0.03],
};
const SEA_RINGS: Ring[] = Array.from({ length: 8 }, (_, i): Ring => [0.14 + i * 0.11, 0.17 + i * 0.11, SEA_RING]);

// --- swan ---------------------------------------------------------------------
const swan = coat('swan', 'feathers', 0xf7f6f1, 0xffffff);
const swanLeg = surface('swanLeg', { kind: 'scales', color: 0x2a2826 });
const [SWAN_BILL, SWAN_BLACK] = [0xee7a1c, 0x1b1a1c];

// --- snail --------------------------------------------------------------------
const snail = surface('snail', { kind: 'moist', color: 0xd3ad7c, under: 0xf0dcb8, edge: 0.4 });
const snailHead = coat('snailHead', 'moist', 0xd9b584);

// --- spider -------------------------------------------------------------------
const spider = surface('spider', { kind: 'fur', color: 0x8b6a4a, under: 0xd9c2a0, edge: 0.4 });
const spiderFace = coat('spiderFace', 'fur', 0x9a7652);
const spiderPale = surface('spiderPale', { kind: 'fur', color: 0xf2e6d0, fade: 0.08 });
const spiderLegs = surface('spiderLeg', { kind: 'fur', color: 0x7a5a3e });
const SPIDER_DARK = 0x4a3526;
const SPIDER_EYE = 0x161012;
const SPIDER_TAIL: { points: Vec3[]; radii: number[] } = { points: [[0, 0, 0.14], [0, 0.1, -0.2], [0, 0.17, -0.55], [0, 0.12, -0.88], [0, 0.02, -1.04]], radii: [0.22, 0.56, 0.67, 0.52, 0.2] };

const leopardLike = (o: {
  id: 'leopard' | 'blackPanther'; label: string; coat: string; body: SurfaceId; legs: SurfaceId; face: SurfaceId; spots: number; pale: SurfaceId; noseSkin: SurfaceId; crouch: boolean; eye: number; lid: number; rings: readonly Ring[]; flash: number; earBack: number; earFront: number;
  forms: readonly [string, string, string]; head: string; headCoat: string; tail: string; tailCoat: string; mouth: string; mouthCoat: string; eyes: string; look: string; ears: string;
}): SpeciesDef => {
  const way = o.crouch ? CROUCH_TAIL : TAIL;
  return species(o.id, {
    label: o.label, group: 'Raubtiere', added: ADDED, coat: o.coat, body: o.body,
    // A heavy cat: a deep, wide chest, a belly that hardly rises and strong hips, on legs that are short for its length.
    torso: torso({ surface: o.body, coat: o.coat, chest: [0.5, 0.6], belly: [0.48, 0.52], rump: [0.47, 0.52], tuck: 0.03, span: 1.12, neck: o.crouch ? [0, 0.16, 0.42] : [0, 0.3, 0.38], forms: o.forms }),
    head: skull({
      surface: o.face, size: [0.38, 0.33, 0.34], at: o.crouch ? [0, 0.04, 0.62] : [0, 0.3, 0.54], neck: [0.42, 0.36, 0.32], details: faceSpots(o.spots), form: o.head, coat: o.headCoat, motion: o.crouch ? 'Hält sich tief und späht' : 'Nickt ruhig',
      anchors: { mouth: [0, -0.1, 0.3], nose: [0, 0.0, 0.4], eyesFront: [0.15, 0.12, 0.29], ear: [0.27, 0.27, -0.06] },
    }),
    legs: o.crouch
      ? { front: paws('Kurz und stark, tief gebeugt', 1.3, 0.56, { surface: o.legs }), hind: paws('Kräftig, zum Sprung gewinkelt', 1.3, 0.66, { surface: o.legs }) }
      : { front: paws('Kurz und sehr kräftig', 1.3, 0.72, { surface: o.legs }), hind: paws('Kräftig, stark bemuskelt', 1.3, 0.76, { surface: o.legs }) },
    feet: { front: { style: 'paw', size: 1.15, closed: true, surface: o.legs, form: 'Breite, weiche Pranke' } },
    tail: chainTail({ surface: o.body, ...way, details: [...ringsAlong(way.points, way.radii, o.rings), tailFlash(way.points, o.flash)], form: o.tail, coat: o.tailCoat, motion: o.crouch ? 'Zuckt mit der Spitze' : 'Pendelt beim Klettern', amplitude: o.crouch ? 6 : 10, frequency: 0.4 }),
    ears: ['round', 0.66, o.ears, o.face, { front: o.earFront, back: o.earBack }], nose: nose('button', o.noseSkin, 0.8, 'Breites Dreieck', 'Feucht'),
    mouth: catMouth({ surface: o.pale, bridge: o.face, width: 1.0, length: 0.38, high: 0.85, chin: 1.0, canine: 0.045, amplitude: 2, form: o.mouth, coat: o.mouthCoat, motion: 'Faucht und sägt heiser' }),
    eyes: eyes('front', 0.082, o.eye, o.lid, o.eyes, { yaw: 16, bulge: 1.0, glint: true, look: o.look }),
  });
};

export const arrivals4 = {
  llama: wearing(species('llama', {
    label: 'Lama', group: 'Huftiere', added: ADDED, coat: 'Dichtes rotbraunes Vlies', body: llama,
    // A barrel of wool on slender legs, and in front of it a neck that stands nearly upright and is as long as the legs.
    torso: torso({ surface: llama, coat: 'Dichtes rotbraunes Vlies', chest: [0.5, 0.58], belly: [0.56, 0.6], rump: [0.52, 0.56], span: 0.86, tuck: 0.03, depth: [0.66, 0.86, 0.62], neck: [0, 0.34, 0.34], tailAt: [0, 0.32, -0.46], forms: ['Tief und wollig', 'Rund wie ein Fass, dicht bewollt', 'Rund, fällt hinten steil ab'] }),
    head: skull({
      surface: llamaFace, size: [0.2, 0.22, 0.29], at: [0, 1.34, 0.26], neck: [0.36, 0.25, 0.2], curve: [[0, 0.06], [0, 0.02], [0, -0.04]], form: 'Klein und schmal auf langem, aufrechtem Hals', coat: 'Kurzes helles Fell im Gesicht, wolliger Hals',
      // The neck is wool like the body up to behind the ears; only the face is short and pale.
      extra: [ellipsoid('nape', [0, -0.06, -0.14], [0.21, 0.26, 0.22], llama)],
      anchors: { eyesSide: [0.13, 0.11, 0.16], mouth: [0, -0.1, 0.28], nose: [0, -0.02, 0.36], ear: [0.12, 0.26, -0.06], brow: [0, 0.2, 0.1] },
    }),
    legs: {
      front: { style: 'hoof', surface: llamaLeg, sleeve: llama, form: 'Schlank und gerade, oben wollig', thick: 0.92, reach: 0.98 },
      hind: { style: 'hoof', surface: llamaLeg, sleeve: llama, form: 'Schlank, oben wollige Hosen', thick: 0.92, reach: 0.98 },
    },
    feet: { front: { style: 'camel', size: 0.78, nail: 0x3a2e28, surface: llamaLeg, coat: 'Kurzes Fell, dunkle Nägel', form: 'Schmale Schwielensohle mit zwei Zehen' } },
    tail: chainTail({ surface: llama, points: [[0, 0, 0.1], [0, 0.1, -0.16], [0, 0.26, -0.32], [0, 0.42, -0.36]], radii: [0.14, 0.15, 0.14, 0.09], form: 'Kurz und wollig, steht nach oben', coat: 'Dichte Wolle', motion: 'Wippt', amplitude: 7, frequency: 0.8 }),
    ears: ['none', 1, '', llamaFace], nose: nose('button', llamaSkin, 0.52, 'Schmale Nase mit schrägen Nasenlöchern', 'Dunkle, weiche Haut'),
    mouth: catMouth({ surface: llamaFace, width: 0.66, length: 0.5, high: 0.9, chin: 0.85, hinge: 0.3, amplitude: 2.5, frequency: 1.1, form: 'Schmales Maul mit gespaltener Oberlippe', coat: 'Kurzes helles Fell', motion: 'Kaut seitlich und spuckt, wenn es sich ärgert' }),
    eyes: eyes('side', 0.07, 0x2a1a12, 0x8a5a36, 'Groß und dunkel mit langen Wimpern', { yaw: 62, bulge: 1.05, glint: true, look: 'Dunkel und sanft' }),
  }), bothEars(bananaEar(llama, 1.0, 0xf0d9c0, 'Lang und aufgestellt, an der Spitze nach innen gebogen wie eine Banane', 'Kurzes Fell, innen hell'))),

  leopard: leopardLike({
    id: 'leopard', label: 'Leopard', coat: 'Goldgelbes Fell mit schwarzen Ringflecken', body: leopard, legs: leopardSpots, face: leopardHead, spots: 0x1a1310, pale: leopardPale, noseSkin: pink, crouch: false, eye: 0xd9b23a, lid: 0xc9943e, rings: LEOPARD_RINGS, flash: 0xfbf6ea, earBack: 0x1a1310, earFront: 0xf4e6cc,
    forms: ['Tief und breit, starke Schultern', 'Lang und kräftig, heller Bauch', 'Breit und muskulös'],
    head: 'Breit und rund, mit kleinen vollen Punkten', headCoat: 'Goldgelbes Fell mit kleinen schwarzen Punkten',
    tail: 'Sehr lang und dick, am Ende schwarz geringelt, die Spitze unten weiß', tailCoat: 'Fell mit Ringflecken, weiße Unterseite der Spitze',
    mouth: 'Kurz und breit, helle Schnurrhaarkissen, kräftiges Kinn', mouthCoat: 'Helles Fell', eyes: 'Goldgelb, wach und rund', look: 'Runde Pupille', ears: 'Klein und rund, hinten schwarz',
  }),

  blackPanther: leopardLike({
    id: 'blackPanther', label: 'Schwarzer Panther', coat: 'Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind', body: panther, legs: pantherSpots, face: pantherHead, spots: 0x0d0c10, pale: pantherPale, noseSkin: pantherNose, crouch: true, eye: 0xc4e23c, lid: 0x2a282f, rings: [], flash: 0x4a4652, earBack: 0x0d0c10, earFront: 0x5a4a50,
    forms: ['Tief geduckt, starke Schultern', 'Lang und geschmeidig, glänzt', 'Muskulös, zum Sprung gespannt'],
    head: 'Breit und rund, tief zwischen den Schultern getragen', headCoat: 'Glänzend schwarzes Fell',
    tail: 'Sehr lang, schleift tief und hebt nur die Spitze', tailCoat: 'Glänzend schwarzes Fell',
    mouth: 'Kurz und breit, dunkelgraue Schnurrhaarkissen', mouthCoat: 'Dunkelgraues Fell', eyes: 'Leuchtend gelbgrün', look: 'Leuchten aus dem schwarzen Gesicht', ears: 'Klein und rund',
  }),

  bat: wearing(species('bat', {
    label: 'Fledermaus', group: 'Kleine Säugetiere', added: ADDED, stance: 2, upright: 52, coat: 'Weiches braunes Fell', body: bat,
    // A small ball of fur below a head that is as wide as the body.
    torso: torso({ surface: bat, coat: 'Weiches braunes Fell, heller Bauch', chest: [0.45, 0.43], belly: [0.52, 0.5], rump: [0.44, 0.42], span: 0.0, depth: [0.36, 0.42, 0.36], neck: [0, 0.1, 0.16], tailAt: [0, 0.0, -0.4], forms: ['Klein und pelzig', 'Rund wie ein Wollknäuel', 'Schmal, mit kurzen Beinen'] }),
    head: skull({
      surface: batFace, size: [0.45, 0.39, 0.36], at: [0, 0.2, 0.14], neck: [0.4, 0.37, 0.35], form: 'Groß und rund mit riesigen Ohren', coat: 'Weiches braunes Fell', motion: 'Dreht sich lauschend',
      anchors: { eyesFront: [0.18, 0.13, 0.3], mouth: [0, -0.11, 0.33], nose: [0, 0.0, 0.42], ear: [0.31, 0.3, -0.02] },
    }),
    legs: { front: noLeg('Keine, die Arme sind Flügel'), hind: { style: 'sole', surface: bat, footSurface: batSkin, form: 'Kurz und dünn', thick: 0.9, reach: 0.3, motion: 'Trippeln' } },
    feet: { front: { style: 'mouseFoot', size: 0.8, nail: 0x2a2024, surface: batSkin, coat: 'Dunkle Haut', form: 'Kleiner Fuß mit Krallen zum Festhalten' } },
    tail: tail('stub', { surface: bat, size: 0.75, form: 'Kurzer Stummel', coat: 'Kurzes Fell', motion: 'Unbewegt' }),
    ears: ['none', 1, '', batFace], nose: nose('button', pink, 0.44, 'Kleine rosa Stupsnase', 'Rosa, feucht'),
    mouth: catMouth({ surface: batPale, bridge: batFace, width: 0.6, length: 0.17, high: 0.7, chin: 0.7, canine: 0.028, hinge: 0.35, amplitude: 2, form: 'Stumpfe, kurze Schnauze mit zwei kleinen Eckzähnen', coat: 'Helles Fell', motion: 'Fiept sehr hoch' }),
    eyes: eyes('front', 0.086, 0x1a100c, 0x8a5e3e, 'Groß, dunkel und rund', { yaw: 20, bulge: 1.0, glint: true, look: 'Dunkel und glänzend' }),
    wings: batWings({ color: 0x5a3c44, rim: 0x3c2830, bone: 0x8a5e4a, size: 1.35, form: 'Große Flughäute zwischen langen Fingern, im Stand halb gefaltet', coat: 'Dünne, dunkle Flughaut' }),
  }), bothEars(batEar(batFace, 1.3, 0xd9a090, 'Riesig, spitz und weit offen', 'Dünne Haut, innen rosa'))),

  seahorse: wearing(species('seahorse', {
    label: 'Seepferdchen', group: 'Wassertiere', added: ADDED, coat: 'Goldgelbe Haut über Knochenringen', body: seahorse,
    torso: uprightBody({ surface: seahorse, coat: 'Goldgelbe Haut über Knochenringen, heller Bauch', rings: SEA_RING, fin: SEA_FIN, finTip: SEA_FIN_TIP, forms: ['Schmale, aufrechte Brust mit Knochenringen', 'Runder Bauch, steht senkrecht, kleine Rückenflosse', 'Läuft nach unten schmal in den Schwanz aus'] }),
    head: skull({
      surface: seahorseHead, size: [0.2, 0.23, 0.26], at: [0, 0.34, 0.12], neck: [0.26, 0.2, 0.17], curve: [[0, -0.07], [0.02, -0.06], [0.02, -0.02]], form: 'Wie ein Pferdekopf, im rechten Winkel zum Körper geneigt', coat: 'Goldgelbe Haut', motion: 'Nickt beim Schweben',
      anchors: { eyesSide: [0.14, 0.1, 0.12], mouth: [0, -0.06, 0.26], nose: [0, 0.02, 0.3], ear: [0.17, 0.02, -0.1], brow: [0, 0.3, -0.02], tilt: 32 },
    }),
    legs: { front: gillFin(SEA_FIN, SEA_FIN_TIP, 0.9, 0.26, 'Kleine Brustflosse, flirrt als Fächer'), hind: noLeg('Keine') },
    feet: { front: { style: 'fan', size: 0.7, nail: SEA_FIN, tip: SEA_FIN_TIP, coat: 'Dünne Flossenhaut', form: 'Kleiner Flossenfächer' } },
    tail: chainTail({ surface: seahorse, ...SEA_TAIL, skin: 2, tip: SEA_RING, details: ringsAlong(SEA_TAIL.points, SEA_TAIL.radii, SEA_RINGS, 0.014), form: 'Greifschwanz, nach vorn zur Schnecke eingerollt', coat: 'Haut über Knochenringen', motion: 'Rollt sich ein und greift', amplitude: 5, frequency: 0.3 }),
    ears: ['none', 1, '', seahorseHead], nose: nose('nostrils', seahorseHead, 0.12, 'Keine, zwei winzige Löcher', 'Glatte Haut'),
    mouth: tubeSnout({ surface: seahorseHead, length: 0.46, radius: 0.044, form: 'Lange Röhrenschnauze mit kleinem rundem Mund', coat: 'Glatte Haut', motion: 'Saugt kleine Krebse ein' }),
    eyes: eyes('side', 0.066, 0x2a1a10, 0xe09a24, 'Groß und rund, bewegen sich einzeln', { yaw: 70, bulge: 1.15, glint: true, look: 'Dunkel mit hellem Ring' }),
    horns: coronet(0xf2b230, SEA_RING, 0.8, 'Krönchen aus kurzen Zacken mit runden Enden', 'Haut über Knochen'),
  }), bothEars(finEar(seahorseHead, 0.9, SEA_FIN, SEA_FIN_TIP, 'Kleine Flosse hinter dem Auge', 'Dünne Flossenhaut'))),

  swan: species('swan', {
    label: 'Schwan', group: 'Vögel', added: ADDED, stance: 2, upright: 12, coat: 'Schneeweiße Federn', body: swan,
    // A boat with a full breast and a pointed stern that is lifted a little.
    torso: torso({ surface: swan, coat: 'Schneeweiße Federn', chest: [0.44, 0.47], belly: [0.53, 0.5], rump: [0.4, 0.36], span: 0.78, depth: [0.62, 0.9, 0.66], neck: [0, 0.2, 0.4], tailAt: [0, 0.14, -0.56], forms: ['Volle, gewölbte Brust', 'Lang und breit wie ein Boot', 'Schmal und spitz, leicht angehoben'] }),
    head: skull({
      surface: swan, size: [0.165, 0.17, 0.2], at: [0, 1.52, 0.26], neck: [0.2, 0.112, 0.096], curve: [[-0.06, 0.16], [0.0, -0.14], [0.14, -0.22]], form: 'Klein auf sehr langem, S-förmig geschwungenem Hals', coat: 'Weiße Federn, schwarze Zügel', motion: 'Neigt sich würdevoll',
      // The black lores: a wedge from the bill to the eye on each side.
      details: [1, -1].flatMap((side): DetailDef[] => [
        { kind: 'stud', bone: 'head', color: SWAN_BLACK, from: [0.05 * side, -0.012, 0.19], yaw: 30 * side, radii: [0.075, 0.06, 0.006] },
        { kind: 'stud', bone: 'head', color: SWAN_BLACK, from: [0.085 * side, 0.035, 0.145], yaw: 50 * side, radii: [0.07, 0.045, 0.006] },
      ]),
      anchors: { eyesSide: [0.11, 0.08, 0.08], mouth: [0, -0.02, 0.2], brow: [0, 0.14, 0.08], tilt: 30 },
    }),
    legs: birdLegs('Kurz und kräftig, weit hinten', 1.2, 0.34, swan, swanLeg),
    feet: { front: { style: 'webbed', size: 1.35, nail: 0x141314, claw: 0.5, surface: swanLeg, coat: 'Schwarze, ledrige Haut', form: 'Großer schwarzer Schwimmfuß' } },
    tail: featherTail('wedge', { surface: swan, size: 1.05, color: 0xf4f3ee, tip: 0xffffff, form: 'Kurze, spitze weiße Schwanzfedern', coat: 'Steife weiße Federn', motion: 'Wackelt kurz' }),
    ears: ['none', 0.6, 'Unter Federn verborgen', swan], nose: nose('nostrils', swan, 0.2, 'Zwei schmale Nasenlöcher im Schnabel', 'Glattes Horn'),
    mouth: plus(flatBill({ surface: swan, color: SWAN_BILL, nail: SWAN_BLACK, length: 0.36, width: 0.085, open: 1, lip: -0.5, form: 'Oranger Schnabel mit schwarzem Höcker an der Stirn', coat: 'Oranges Horn, schwarzer Höcker und Nagel', motion: 'Zischt und gründelt' }), [
      // The knob on the root of the bill.
      { kind: 'ball', bone: 'snout', color: SWAN_BLACK, center: [0, 0.07, 0.092], radii: [0.046, 0.042, 0.06] },
    ]),
    eyes: eyes('side', 0.034, 0x1a1210, SWAN_BLACK, 'Klein und dunkel, im schwarzen Zügel', { yaw: 72, glint: true }),
    wings: wings('feathers', 0xf7f6f1, 0xffffff, 1.25, 'Groß und weiß, über dem Rücken leicht angehoben wie Segel', 'Schneeweiße Federn', 'raised', 58),
  }),

  snail: species('snail', {
    label: 'Schnecke', group: 'Insekten und Krebse', added: ADDED, coat: 'Weiche, feuchte Haut', body: snail,
    // One soft foot that lies flat on the ground and runs out into a point behind the house.
    torso: (() => {
      const t = torso({ surface: snail, coat: 'Weiche, feuchte Haut, helle Sohle', chest: [0.33, 0.22], belly: [0.37, 0.23], rump: [0.3, 0.19], span: 0.45, tuck: 0.13, depth: [0.44, 0.5, 0.42], neck: [0, 0.05, 0.3], tailAt: [0, 0.1, 0.34], forms: ['Weich, hebt sich vorn zum Kopf', 'Breiter, flacher Kriechfuß', 'Läuft hinten spitz aus'] });
      return { ...t, rump: { ...t.rump, shapes: [...t.rump.shapes, { kind: 'capsule' as const, bone: 'pelvis', from: [0, -0.02, -0.16] as Vec3, to: [0, -0.1, -0.68] as Vec3, radii: [0.2, 0.07] as const }] } };
    })(),
    head: skull({
      surface: snailHead, size: [0.24, 0.21, 0.24], at: [0, 0.36, 0.34], neck: [0.27, 0.23, 0.21], form: 'Rund und weich, hebt sich aus dem Fuß', coat: 'Weiche, feuchte Haut', motion: 'Streckt sich und zieht sich ein',
      // Rosy cheeks and a small smile.
      details: [...[1, -1].map((side): DetailDef => ({ kind: 'stud', bone: 'head', color: 0xe79a84, from: [0.12 * side, -0.07, 0.2], yaw: 30 * side, radii: [0.04, 0.028, 0.004] })), ...faceLine('head', 0x6a4630, [[-0.065, -0.05, 0.24], [-0.035, -0.072, 0.25], [0.035, -0.072, 0.25], [0.065, -0.05, 0.24]], [-15, 15], 15, [0.013, 0.007, 0.004])],
      anchors: { eyesFront: [0.1, 0.16, 0.12], mouth: [0, -0.13, 0.26], nose: [0, -0.04, 0.3], ear: [0.2, 0.05, -0.05], brow: [0, 0.16, 0.1] },
    }),
    legs: { front: noLeg('Keine, sie kriecht auf ihrem Fuß'), hind: noLeg('Keine, sie kriecht auf ihrem Fuß') },
    feet: { front: { style: 'column', size: 0.8, nails: [], coat: 'Weiche, feuchte Haut', form: 'Weicher, runder Kriechstumpf' } },
    tail: snailShell({ surface: snail, size: 1.12, color: 0xc8873a, apex: 0x7a4a22, line: 0x5e3616, lip: 0xf0d9b0, form: 'Spiralförmiges Haus, sitzt mitten auf dem Rücken', coat: 'Glatte, harte braune Schale mit dunkler Spirallinie' }),
    ears: ['none', 0.4, 'Keine', snailHead], nose: feelers(snailHead, 1, 'Zwei kurze Fühler, die den Boden abtasten', 'Weiche, feuchte Haut'),
    mouth: palps(snailHead, [], 0.6, 'Winzig, mit einer Raspelzunge darin', 'Weiche Haut', 'Raspelt Blätter ab'),
    eyes: eyes('front', 0.058, 0x1a120e, 0xd9b584, 'Sitzen als dunkle Kugeln an den Spitzen zweier langer Fühler', { yaw: 8, frequency: 0.05, bulge: 1.2, glint: true, look: 'Dunkel und glänzend', stalk: { to: [0.08, 0.5, 0.06], radii: [0.058, 0.04], surface: snailHead } }),
  }),

  spider: species('spider', {
    label: 'Spinne', group: 'Insekten und Krebse', added: ADDED, coat: 'Kurzer, weicher brauner Pelz', body: spider,
    // A small front body that is mostly face, and behind it a round hind body that is the largest part of the animal.
    torso: torso({ surface: spider, coat: 'Kurzer brauner Pelz, heller Bauch', chest: [0.42, 0.36], belly: [0.4, 0.34], rump: [0.32, 0.29], span: 0.24, depth: [0.4, 0.4, 0.3], neck: [0, 0.02, 0.26], tailAt: [0, 0.04, -0.16], forms: ['Kleiner, runder Vorderkörper', 'Kurz, trägt die Beine', 'Schmale Taille vor dem Hinterleib'] }),
    head: skull({
      surface: spiderFace, size: [0.4, 0.33, 0.29], at: [0, 0.06, 0.24], neck: [0.4, 0.36, 0.34], form: 'Breites, pelziges Gesicht mit zwei großen und vier kleinen Augen', coat: 'Kurzer brauner Pelz, heller Bart', motion: 'Legt sich neugierig schief',
      // The small eyes beside and above the two large ones, and a pale band of fur below them.
      extra: [ellipsoid('head', [0, -0.14, 0.2], [0.3, 0.12, 0.17], spiderPale)],
      details: [1, -1].flatMap((side): DetailDef[] => [
        { kind: 'stud', bone: 'head', color: SPIDER_EYE, from: [0.27 * side, 0.1, 0.2], yaw: 52 * side, radii: [0.046, 0.046, 0.024] },
        { kind: 'stud', bone: 'head', color: SPIDER_EYE, from: [0.25 * side, 0.26, 0.06], yaw: 60 * side, radii: [0.034, 0.034, 0.02] },
        { kind: 'stud', bone: 'head', color: 0xf0907c, from: [0.17 * side, -0.1, 0.24], yaw: 34 * side, radii: [0.045, 0.03, 0.004] },
      ]),
      anchors: { eyesFront: [0.125, 0.07, 0.24], mouth: [0, -0.16, 0.28], nose: [0, -0.05, 0.34], ear: [0.3, 0.2, -0.04], brow: [0, 0.2, 0.1] },
    }),
    legs: {
      front: spiderLeg('front', { surface: spider, footSurface: spiderLegs, reach: 0.3, joint: SPIDER_DARK, form: 'Zwei kräftige, geknickte Beine je Seite, das äußere mit dem Knie hoch über dem Rücken', coat: 'Kurzer brauner Pelz', motion: 'Tasten sich vor, das zweite Bein schwingt mit' }),
      hind: spiderLeg('hind', { surface: spider, footSurface: spiderLegs, reach: 0.3, joint: SPIDER_DARK, form: 'Zwei kräftige, geknickte Beine je Seite, nach hinten gestellt', coat: 'Kurzer brauner Pelz', motion: 'Schieben, das zweite Bein schwingt mit' }),
    },
    feet: { front: { style: 'insect', size: 0.8, nail: SPIDER_DARK, surface: spiderLegs, coat: 'Kurzer Pelz', form: 'Winziger, weicher Tastfuß' } },
    tail: chainTail({ surface: spider, ...SPIDER_TAIL, form: 'Großer, kugelrunder pelziger Hinterleib', coat: 'Weicher brauner Pelz', motion: 'Wippt beim Laufen', amplitude: 4, frequency: 0.5 }),
    ears: ['none', 0.5, 'Keine', spiderFace], nose: nose('nostrils', spiderFace, 0.12, 'Keine, sie riecht mit den Beinen', 'Kurzer Pelz'),
    mouth: palps(spiderPale, [{ points: [[0.05, 0.0, 0.0], [0.065, -0.02, 0.09], [0.062, -0.08, 0.13], [0.055, -0.12, 0.125]], radii: [0.06, 0.07, 0.072, 0.06] }], 0.9, 'Zwei weiche, helle Kieferfühler wie ein kleiner Bart', 'Heller Flaum', 'Tasten und winken'),
    eyes: eyes('front', 0.12, SPIDER_EYE, SPIDER_EYE, 'Zwei sehr große, runde Augen nach vorn, daneben kleinere', { yaw: 16, frequency: 0.02, look: 'Dunkel und glänzend', bulge: 1.08, plain: true, glint: true }),
  }),
};
