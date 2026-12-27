import { tail, torso } from './build/body';
import { curlFeathers, flatBill } from './build/bills';
import { chainTail } from './build/chains';
import { ballEar, ovalNose } from './build/faces';
import { catMouth, eyes, muzzle, nose, skull, wideMouth } from './build/head';
import { mantleHead } from './build/heads';
import { noLeg } from './build/legs';
import { snakeBody, snakeTail } from './build/snake';
import { funnel, mouthArms, tentacleFoot, tentacleLeg } from './build/tentacles';
import { featherTail, wings } from './build/wings';
import { birdLegs, birdNose, black, coat, ellipsoid, paws, species } from './recipe';
import { surface } from './surfaces';
import type { DetailDef, PartDef, SlotId, SpeciesDef, Vec3 } from './types';

/* First group of the 62 species ordered on 26.12.2026. Each later group gets a file like this one. */

const ADDED = '2026-12-26';

// --- meerkat ------------------------------------------------------------------
const meerkat = coat('meerkat', 'fur', 0xc7a070, 0xead9b6);
const meerkatFace = coat('meerkatFace', 'fur', 0xdcc296, 0xf0e2c4);
const meerkatDark = surface('meerkatDark', { kind: 'fur', color: 0x3a2a20, fade: 0.05 });
const meerkatSkin = coat('meerkatSkin', 'soft', 0x4a372c);
// A black nose as a shape colours the whole tip of the snout in a coarse grid: the round tip is a detail, which looks the same in every mode.
const meerkatNose: PartDef = {
  traits: { form: 'Kleine, runde dunkle Nase', surface: 'Schwarz, feucht', motion: 'Schnuppert leicht' },
  surface: meerkatFace,
  motion: { frequency: 1.5, amplitude: 4 },
  bones: [{ name: 'tip', at: [0, 0, 0] }],
  blend: 0.05,
  shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, 0, -0.03], radii: [0.03, 0.03, 0.03] }],
  details: [{ kind: 'ball', bone: 'tip', color: 0x16100e, center: [0, 0.012, 0.006], radii: [0.044, 0.037, 0.04] }],
};

// --- wombat -------------------------------------------------------------------
const wombat = coat('wombat', 'fur', 0x8a7460, 0xa58e77);
const wombatNose = surface('wombatNose', { kind: 'wet', color: 0x3a2c28 });
const wombatSkin = coat('wombatSkin', 'soft', 0x5a4638);

// --- wolf ---------------------------------------------------------------------
const wolf = coat('wolf', 'fur', 0x8b8882, 0xe4ded2);
const wolfDark = surface('wolfDark', { kind: 'fur', color: 0x55514c, fade: 0.3 });
const wolfPale = surface('wolfPale', { kind: 'fur', color: 0xece6da, fade: 0.14 });
const wolfRuff = surface('wolfRuff', { kind: 'fur', color: 0xa39f97, fade: 0.2 });

// --- koala --------------------------------------------------------------------
const koala = coat('koala', 'fur', 0x85878d, 0xe4e1da);
const koalaPale = surface('koalaPale', { kind: 'fur', color: 0xe9e6df, fade: 0.12 });
const koalaSkin = coat('koalaSkin', 'soft', 0x3f3a3a);

// --- duck ---------------------------------------------------------------------
// The plumage of a drake: grey flanks, chestnut breast, black rump and a bottle-green head above a white ring.
const duck = coat('duck', 'feathers', 0xb3ada2, 0xd9d5cb);
const duckBreast = surface('duckBreast', { kind: 'feathers', color: 0x6e3b26, fade: 0.12 });
const duckRump = surface('duckRump', { kind: 'feathers', color: 0x1f1d22, fade: 0.14 });
const duckHead = surface('duckHead', { kind: 'fur', color: 0x1d6a3e, fade: 0.06 });
const duckLeg = surface('duckLeg', { kind: 'skin', color: 0xe8842a });
const BILL = 0xe6c22e;

// --- octopus ------------------------------------------------------------------
const octopus = surface('octopus', { kind: 'moist', color: 0xd4583c, under: 0xf2b9a0, pattern: { kind: 'spots', color: 0xe9805c }, fade: 0.3 });
// Disc and arm roots below the mantle have no pale underside: between the arms it showed as pale lumps.
const octopusDisc = surface('octopusDisc', { kind: 'moist', color: 0xd4583c, pattern: { kind: 'spots', color: 0xe9805c }, fade: 0.3 });
const CUPS = { color: 0xf8dccf };

// --- snake --------------------------------------------------------------------
const snake = surface('snake', { kind: 'scales', color: 0x4f9e3c, under: 0xeadf8e, pattern: { kind: 'net', color: 0x2b6a30 }, edge: 0.3, fade: 0.3 });
const snakeHead = surface('snakeHead', { kind: 'scales', color: 0x57a83f, under: 0xeadf8e, edge: 0.3, fade: 0.2 });
const snakeLip = surface('snakeLip', { kind: 'scales', color: 0xdfd98a });

// --- polar bear ---------------------------------------------------------------
const polar = coat('polarBear', 'fur', 0xf1eee2, 0xe6e0cf);

/** A species with parts that no option of the recipe describes. */
const wearing = (def: SpeciesDef, parts: Partial<Record<SlotId, PartDef>>): SpeciesDef => ({ ...def, parts: { ...def.parts, ...parts } });
/** Narrows the pink line between closed lips, see `JawDef.lip`. */
const lipped = (mouth: PartDef, lip: number): PartDef => ({ ...mouth, jaw: { ...mouth.jaw!, lip } });

/** White ring around the neck of a drake, as a band of flat pieces on the neck bone. In the coordinates of the head. */
const neckRing = (at: Vec3, radius: number): DetailDef => ({
  kind: 'tube', bone: 'nape', color: 0xf4f2ec,
  points: Array.from({ length: 11 }, (_, i): Vec3 => { const a = (i / 10) * 2 * Math.PI; return [at[0] + Math.sin(a) * radius, at[1] + 0.25 * Math.cos(a) * radius, at[2] + Math.cos(a) * radius]; }),
  radii: Array.from({ length: 11 }, () => 0.034),
});

/** The two arms that an octopus trails behind, as ways in metres from the root of the tail. */
const trailing = (side: number): Vec3[] => ([[0.1, 0.02, 0.1], [0.2, -0.2, -0.22], [0.3, -0.52, -0.5], [0.42, -0.74, -0.86], [0.5, -0.78, -1.24], [0.52, -0.64, -1.52], [0.5, -0.44, -1.5], [0.48, -0.38, -1.36]] as Vec3[]).map(([x, y, z]): Vec3 => [x * side, y, z]);

export const arrivals1 = {
  meerkat: species('meerkat', {
    label: 'Erdmännchen', group: 'Kleine Säugetiere', added: ADDED, stance: 2, upright: 84, coat: 'Sandfarbenes Fell', body: meerkat,
    // A pear: narrow shoulders, a belly that widens downwards, and broad hips that run into the thighs without a step.
    torso: torso({ surface: meerkat, coat: 'Sandfarbenes Fell, dunkle Querbänder auf dem Rücken', chest: [0.265, 0.26], belly: [0.34, 0.33], rump: [0.43, 0.39], span: 0.72, depth: [0.5, 0.72, 0.56], neck: [0, 0.02, 0.34], tailAt: [0, 0.2, -0.3], forms: ['Schmale Schultern', 'Birnenförmig und aufrecht, heller Bauch', 'Breit, sitzt tief auf den Schenkeln'] }),
    head: skull({
      surface: meerkatFace, size: [0.275, 0.265, 0.27], at: [0, 0.32, 0.2], neck: [0.25, 0.2, 0.19], form: 'Klein und rund, dunkle Flecken um die Augen', coat: 'Helles Fell, dunkle Augenflecken', motion: 'Hält wachsam Ausschau',
      // The patches have to break through the skin to show.
      extra: [1, -1].map((side) => ellipsoid('head', [0.15 * side, 0.125, 0.24], [0.12, 0.1, 0.12], meerkatDark)),
      anchors: { eyesFront: [0.13, 0.12, 0.2], mouth: [0, -0.06, 0.24], ear: [0.22, 0.1, -0.06], nose: [0, 0, 0.3] },
    }),
    legs: {
      // The elbow lies back and the forearm points ahead, so that the hands hang in front of the chest.
      front: { style: 'sole', footSurface: meerkatSkin, form: 'Dünne Ärmchen, vor der Brust gehalten', thick: 0.62, reach: 0.5, armLength: 0.7, joints: { knee: [-0.5, -0.07], ankle: [-0.86, 0.19], sole: 0.42 } },
      hind: { style: 'sole', footSurface: meerkatSkin, form: 'Kurz, steht auf der ganzen Sohle', thick: 0.86, reach: 0.4, shape: [0.66, 0.92, 0.95, 0.95] },
    },
    feet: { front: { style: 'mouseHand', size: 0.9, nail: 0x1c1512, claw: 2.2, surface: meerkatSkin, coat: 'Dunkle Haut', form: 'Grabhand mit langen dunklen Krallen' }, hind: { style: 'mouseFoot', size: 1.05, nail: 0x1c1512, surface: meerkatSkin, coat: 'Dunkle Haut', form: 'Lange, schmale Sohle' } },
    tail: chainTail({ surface: meerkat, tip: 0x1c1411, skin: 1, points: [[0, 0, 0.06], [0, -0.2, -0.16], [0, -0.42, -0.36], [0, -0.55, -0.64], [0, -0.595, -0.98], [0, -0.605, -1.3], [0, -0.615, -1.86]], radii: [0.115, 0.09, 0.074, 0.062, 0.052, 0.046, 0.024], form: 'Lang und dünn, mit dunkler Spitze, liegt am Boden auf und stützt beim Stehen', coat: 'Kurzes Fell', motion: 'Stützt wie ein drittes Bein', amplitude: 4, frequency: 0.3 }),
    ears: ['round', 0.56, 'Klein, dunkel, halbmondförmig an den Kopfseiten', meerkatDark], nose: meerkatNose,
    mouth: muzzle({ surface: meerkatFace, width: 0.42, length: 0.46, canine: 0.02, open: 0.5, amplitude: 2, frequency: 1.1, form: 'Spitze, schmale Schnauze', coat: 'Helles Fell', motion: 'Schnattert leise' }),
    eyes: eyes('front', 0.052, 0x1d120c, 0x3a2a20, 'Dunkel und wach, mitten in den Augenflecken', { yaw: 26, bulge: 1.0, glint: true }),
  }),
  wombat: species('wombat', {
    label: 'Wombat', group: 'Andere Säugetiere', added: ADDED, coat: 'Dichtes graubraunes Fell', body: wombat,
    // A barrel with a flat back that ends in a round, steep rump; the belly nearly touches the ground.
    torso: torso({ surface: wombat, coat: 'Dichtes graubraunes Fell', chest: [0.6, 0.6], belly: [0.68, 0.66], rump: [0.66, 0.66], span: 0.7, tuck: 0.04, depth: [0.72, 0.86, 0.66], neck: [0, 0.02, 0.36], tailAt: [0, 0.0, -0.6], forms: ['Breit und tief', 'Tonne mit flachem Rücken', 'Rund und steil abfallend'] }),
    head: skull({ surface: wombat, size: [0.47, 0.4, 0.4], at: [0, -0.04, 0.5], neck: [0.58, 0.54, 0.48], form: 'Breit, flach und stumpf, sitzt ohne Hals am Rumpf', coat: 'Dichtes graubraunes Fell', anchors: { eyesFront: [0.2, 0.14, 0.26], ear: [0.3, 0.34, -0.04], mouth: [0, -0.1, 0.3] } }),
    legs: { front: { style: 'sole', footSurface: wombatSkin, form: 'Sehr kurz und stämmig', thick: 1.5, reach: 0.4, softness: 0.8 }, hind: { style: 'sole', footSurface: wombatSkin, form: 'Sehr kurz und stämmig', thick: 1.55, reach: 0.4, softness: 0.8 } },
    feet: { front: { style: 'bear', size: 1.1, nail: 0x2a211c, claw: 1.3, surface: wombatSkin, coat: 'Dunkle Haut', form: 'Breite Grabpfote, kräftige Krallen' } },
    tail: tail('stub', { surface: wombat, size: 0.34, form: 'Winziger Stummel, im Fell verborgen', coat: 'Dichtes Fell' }),
    ears: ['round', 1.1, 'Klein und rund', wombat, { front: 0x6a5546 }], nose: nose('broad', wombatNose, 1.02, 'Große, nackte, breite Nase', 'Dunkelbraun, ledrig'),
    mouth: lipped(muzzle({ surface: wombat, width: 0.98, length: 0.46, flare: 1.5, chin: 0.7, open: 0, amplitude: 2, frequency: 1.2, form: 'Kurz, breit und stumpf', coat: 'Graubraunes Fell', motion: 'Kaut gemächlich' }), 0.4),
    eyes: eyes('front', 0.046, 0x1d120c, 0x6a5848, 'Klein, dunkel, weit auseinander', { yaw: 38, bulge: 1.0, glint: true }),
  }),
  wolf: species('wolf', {
    label: 'Wolf', group: 'Raubtiere', added: ADDED, coat: 'Dichtes graues Fell', body: wolf,
    torso: torso({ surface: wolf, coat: 'Graues Fell, dunkler Sattel, heller Bauch', chest: [0.5, 0.68], belly: [0.45, 0.54], rump: [0.45, 0.54], tuck: 0.08, span: 1.0, neck: [0, 0.3, 0.34], forms: ['Tief und schmal', 'Schlank, hochgezogen', 'Kräftig'], back: { shapes: [ellipsoid('spine', [0, 0.36, 0.15], [0.3, 0.2, 0.95], wolfDark)] } }),
    head: skull({
      surface: wolf, size: [0.42, 0.37, 0.4], at: [0, 0.3, 0.66], neck: [0.5, 0.42, 0.34], form: 'Breit, helle Maske, Halskrause', coat: 'Graues Fell, helle Wangen',
      extra: [
        // Ruff behind the cheeks and pale cheeks that run into the muzzle.
        ellipsoid('nape', [0, -0.12, -0.02], [0.47, 0.5, 0.36], wolfRuff),
        ...[1, -1].map((side) => ellipsoid('head', [0.27 * side, -0.12, 0.2], [0.17, 0.17, 0.2], wolfPale)),
        ...[1, -1].map((side) => ellipsoid('head', [0.13 * side, 0.25, 0.42], [0.07, 0.05, 0.06], wolfPale)),
      ],
      anchors: { eyesFront: [0.15, 0.15, 0.28], ear: [0.21, 0.34, -0.02] },
    }),
    legs: { front: paws('Lang und sehnig, große Pfote', 1.22, 0.96), hind: paws('Lang, stark gewinkelt', 1.26, 0.98) },
    feet: { front: { style: 'paw', size: 1.12, claw: 0.9, form: 'Große Pfote, vier Zehen' } },
    tail: chainTail({ surface: wolf, points: [[0, 0, 0.06], [0, -0.26, -0.2], [0, -0.6, -0.34], [0, -0.96, -0.42], [0, -1.26, -0.44]], radii: [0.12, 0.16, 0.19, 0.17, 0.07], form: 'Buschig, hängt gerade herab', coat: 'Dichtes Fell, dunkle Spitze', amplitude: 9, frequency: 0.4 }),
    ears: ['pointed', 1.08, 'Aufrecht, kurz und breit', wolf, { front: 0xe9dccb }], nose: nose('leather', black, 0.74, 'Breiter Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: wolfPale, width: 0.84, length: 0.86, canine: 0.065, open: 0.5, amplitude: 2.5, form: 'Lang und kräftig, helle Schnauze', coat: 'Helles Fell', motion: 'Hechelt, heult gelegentlich' }),
    eyes: eyes('front', 0.06, 0xd9a31c, 0x6a655e, 'Schräg, gelb', { yaw: 22, glint: true }),
  }),
  koala: wearing(species('koala', {
    label: 'Koala', group: 'Andere Säugetiere', added: ADDED, upright: 72, coat: 'Dichtes graues Fell', body: koala,
    // Short and round on all fours, with a head that is nearly as large as the body and sits on it without a neck.
    torso: torso({ surface: koala, coat: 'Dichtes graues Fell, weißer Latz', chest: [0.5, 0.52], belly: [0.58, 0.58], rump: [0.6, 0.6], span: 0.5, tuck: 0.03, depth: [0.56, 0.62, 0.58], neck: [0, 0.12, 0.3], tailAt: [0, 0.0, -0.5], forms: ['Rund, weißer Latz', 'Kugelrund', 'Breit und rund, ohne Schwanz'] }),
    head: skull({ surface: koala, size: [0.5, 0.46, 0.42], at: [0, 0.1, 0.42], neck: [0.48, 0.46, 0.42], form: 'Groß und kugelrund', coat: 'Dichtes graues Fell', anchors: { eyesFront: [0.2, 0.14, 0.3], mouth: [0, -0.18, 0.39], nose: [0, 0.0, 0.46], ear: [0.4, 0.3, -0.02] } }),
    legs: {
      front: { style: 'sole', footSurface: koalaSkin, form: 'Kräftige Kletterarme', thick: 1.2, reach: 0.5, armLength: 0.95, softness: 0.8 },
      hind: { style: 'sole', footSurface: koalaSkin, form: 'Kurz und dick', thick: 1.35, reach: 0.48, softness: 0.8 },
    },
    feet: { front: { style: 'apeHand', size: 0.95, nail: 0x1c1717, surface: koalaSkin, coat: 'Dunkle Haut', form: 'Greifhand mit zwei Daumen' }, hind: { style: 'apeFoot', size: 0.95, nail: 0x1c1717, surface: koalaSkin, coat: 'Dunkle Haut', form: 'Greiffuß, abstehender großer Zeh' } },
    tail: tail('none', { surface: koala, form: 'Keiner', coat: '–' }),
    ears: ['round', 1.6, '', koala], nose: ovalNose(black, 1.0, 'Große, ovale, nackte Nase, steht löffelförmig vor', 'Schwarz, ledrig'),
    mouth: catMouth({ surface: koalaPale, bridge: koala, width: 0.8, length: 0.3, high: 0.5, chin: 1.0, hinge: 0.4, amplitude: 2, frequency: 0.9, form: 'Klein, unter der Nase verborgen, weißes Kinn', coat: 'Weißes Fell', motion: 'Kaut Blätter' }),
    eyes: eyes('front', 0.056, 0x2a1a10, 0x77787c, 'Klein, dunkel, weit auseinander', { yaw: 24, bulge: 1.0, glint: true }),
  }), (() => { const ear = ballEar(koala, 1.5, 0xf4f1ea, 'Sehr groß, rund und flauschig, innen weiß', 'Dichtes graues Fell'); return { earLeft: ear, earRight: ear }; })()),
  duck: species('duck', {
    label: 'Ente', group: 'Vögel', added: ADDED, stance: 2, upright: 16, coat: 'Graue Federn', body: duck,
    // A boat: flat below, long and low, with the breast in front of the legs and the rump lifted behind them.
    torso: (() => {
      const t = torso({ surface: duck, coat: 'Graue Federn', chest: [0.43, 0.44], belly: [0.5, 0.46], rump: [0.4, 0.36], span: 0.6, depth: [0.6, 0.8, 0.6], neck: [0, 0.2, 0.36], tailAt: [0, 0.1, -0.5], forms: ['Volle, kastanienbraune Brust', 'Flach und lang wie ein Boot', 'Schmal, schwarz, hochgezogen'] });
      return { ...t, chest: { ...t.chest, surface: duckBreast, traits: { ...t.chest.traits, surface: 'Kastanienbraune Federn' } }, rump: { ...t.rump, surface: duckRump, traits: { ...t.rump.traits, surface: 'Schwarze Federn' } } };
    })(),
    head: skull({
      surface: duckHead, size: [0.24, 0.25, 0.28], at: [0, 0.66, 0.26], neck: [0.27, 0.17, 0.16], curve: [[-0.04, 0.14], [0.0, 0.02], [0.03, -0.1]], form: 'Rund und flaschengrün, weißer Halsring', coat: 'Schillernd grüne Federn', motion: 'Nickt beim Gehen',
      details: [neckRing([0, -0.42, -0.16], 0.19)],
      anchors: { eyesSide: [0.1, 0.1, 0.12], mouth: [0, -0.05, 0.26] },
    }),
    legs: birdLegs('Kurz, weit hinten, watschelt', 1.15, 0.3, duck, duckLeg),
    feet: { front: { style: 'webbed', size: 1.3, nail: 0x8a4a1c, claw: 0.5, surface: duckLeg, coat: 'Orange, ledrige Haut', form: 'Breiter Schwimmfuß, Häute zwischen drei Zehen' } },
    tail: (() => {
      const t = featherTail('wedge', { surface: duckRump, size: 1.1, color: 0xe9e6df, tip: 0xffffff, form: 'Kurze weiße Federn, darüber zwei schwarze Ringelfedern', coat: 'Steife Federn', motion: 'Wackelt beim Watscheln' });
      return { ...t, details: [...(t.details ?? []), ...curlFeathers('seg1', 0x18171c, 1.1)] };
    })(),
    ears: ['none', 0.6, 'Unter Federn verborgen', duckHead], nose: birdNose(duckHead),
    mouth: flatBill({ surface: duckHead, color: BILL, nail: 0x3a3020, length: 0.46, width: 0.115, open: 1.5, lip: -0.5, form: 'Breiter, flacher Löffelschnabel', coat: 'Gelbes Horn, dunkler Nagel' }),
    eyes: eyes('side', 0.042, 0x2a1810, 0x1d6a3e, 'Klein, dunkel und rund', { glint: true }),
    wings: wings('short', 0x9a9388, 0x3f3a44, 1.05, 'Anliegend, grau mit dunklen Spitzen', 'Graue und dunkle Federn', 'tucked', 20),
  }),
  octopus: species('octopus', {
    label: 'Krake', group: 'Wassertiere', added: ADDED, coat: 'Glatte, feuchte Haut', body: octopus,
    // The body is only a low disc from which the arms start. It lies hidden below the mantle, which belongs to the head.
    torso: torso({ surface: octopusDisc, coat: 'Glatte, feuchte Haut', chest: [0.5, 0.27], belly: [0.54, 0.29], rump: [0.48, 0.27], span: 0.3, tuck: -0.03, depth: [0.42, 0.48, 0.42], neck: [0, 0.06, 0.1], tailAt: [0, -0.06, -0.26], forms: ['Flach, hier setzen die vorderen Arme an', 'Kurze, weiche Scheibe unter dem Mantel', 'Flach, hier setzen die hinteren Arme an'] }),
    head: mantleHead({ surface: octopus, at: [0, 0.26, 0.2], neck: [0.36, 0.36, 0.34], form: 'Großer, weicher Mantel, der nach hinten oben ansteigt, davor der Kopf mit den Augen', coat: 'Glatte, feuchte Haut mit hellen Tupfen', motion: 'Pumpt langsam' }),
    legs: {
      front: tentacleLeg('front', { surface: octopusDisc, reach: 0.36, form: 'Dicker Fangarm, trägt und tastet', coat: 'Glatte Haut, Saugnäpfe an der Unterseite', motion: 'Schlängelt sich Schritt für Schritt' }),
      hind: tentacleLeg('hind', { surface: octopusDisc, reach: 0.36, form: 'Dicker Fangarm, trägt und schiebt', coat: 'Glatte Haut, Saugnäpfe an der Unterseite', motion: 'Schlängelt sich Schritt für Schritt' }),
    },
    feet: { front: tentacleFoot({ surface: octopus, suckers: CUPS, wrist: 0.06, form: 'Eingerollte Armspitze mit Saugnäpfen', coat: 'Glatte Haut, helle Saugnäpfe' }) },
    tail: chainTail({
      surface: octopus, skin: 1, gloss: 0.35, suckers: { ...CUPS, from: 0.4 }, curl: [1, 0, 0], amplitude: 12, frequency: 0.35,
      points: [[0, 0, 0.1], [0, -0.2, -0.22], [0, -0.52, -0.5], [0, -0.74, -0.86], [0, -0.78, -1.24], [0, -0.64, -1.52], [0, -0.44, -1.5], [0, -0.38, -1.36]],
      radii: [0.15, 0.135, 0.12, 0.1, 0.082, 0.064, 0.046, 0.026], strands: [trailing(1), trailing(-1)],
      form: 'Zwei Fangarme, die hinterherschleifen und sich einrollen', coat: 'Glatte Haut, helle Saugnäpfe', motion: 'Wellen laufen bis in die Spitzen',
    }),
    ears: ['none', 0.5, 'Keine'], nose: funnel(octopus, 0.62, 'Kurzer Trichter unter den Augen, durch den sie Wasser stößt', 'Glatte, feuchte Haut'),
    mouth: mouthArms({ surface: octopus, suckers: CUPS, form: 'Zwei Fangarme vor dem Mund, an den Enden aufgerollt', coat: 'Glatte Haut, helle Saugnäpfe', motion: 'Rollen sich ein und aus' }),
    eyes: eyes('front', 0.165, 0xe9b93a, 0xc24a32, 'Sehr groß, golden, hoch auf Wülsten', { yaw: 40, frequency: 0.12, look: 'Waagerechte Pupille', bulge: 1.35, sunk: 0.05, glint: true }),
  }),
  snake: species('snake', {
    label: 'Schlange', group: 'Reptilien und Frösche', added: ADDED, coat: 'Glatte grüne Schuppen', body: snake,
    torso: snakeBody({ surface: snake, coat: 'Grüne Schuppen mit dunklem Rautenmuster, gelber Bauch', radius: 0.24, sway: 0.26, span: 1.1, forms: ['Schlank, im Bogen', 'Langer Schlauch ohne Beine, liegt in Bögen am Boden', 'Schlank, im Bogen'] }),
    head: skull({
      surface: snakeHead, size: [0.23, 0.15, 0.3], at: [0, 1.25, 0.4], neck: [0.225, 0.18, 0.15], curve: [[0.0, 0.4], [0.02, 0.02], [0.06, -0.34]], form: 'Klein und flach, auf hoch aufgerichtetem, S-förmigem Hals', coat: 'Glatte grüne Schuppen', motion: 'Wiegt sich hin und her',
      anchors: { eyesSide: [0.115, 0.07, 0.18], mouth: [0, -0.02, -0.04], nose: [0, 0.0, 0.33], ear: [0.1, 0.02, -0.1], brow: [0, 0.08, 0.12] },
    }),
    legs: { front: noLeg('Keine, sie kriecht auf dem Bauch'), hind: noLeg('Keine, sie kriecht auf dem Bauch') },
    feet: { front: { style: 'column', size: 0.8, nails: [], coat: 'Grüne Schuppen', form: 'Runder Schuppenstumpf ohne Zehen' } },
    tail: snakeTail({ surface: snake, radius: 0.225, sway: 0.36, length: 2.8, bow: 0.95, form: 'Sehr lang, läuft in Bögen dünn aus', coat: 'Grüne Schuppen mit Rautenmuster', motion: 'Schlängelt in Wellen' }),
    ears: ['none', 0.4, 'Keine'], nose: nose('nostrils', snakeHead, 0.22, 'Zwei kleine Löcher', 'Schuppen'),
    mouth: wideMouth({ surface: snakeLip, size: [0.19, 0.045, 0.37], open: -1, amplitude: 1.5, frequency: 0.3, form: 'Lange, lächelnde Maulspalte', coat: 'Helle Schuppen', motion: 'Öffnet sich zum Züngeln' }),
    eyes: eyes('side', 0.058, 0xe9c22e, 0x57a83f, 'Rund, gelb, ohne Lidschlag', { yaw: 62, frequency: 0.03, look: 'Große dunkle Pupille', bulge: 1.1, glint: true }),
  }),
  polarBear: species('polarBear', {
    label: 'Eisbär', group: 'Raubtiere', added: ADDED, coat: 'Dichtes weißes Fell', body: polar, upright: 70,
    // No hump: the back rises from low shoulders to the hips, which are the highest point.
    torso: torso({ surface: polar, coat: 'Dichtes weißes Fell', chest: [0.55, 0.6], belly: [0.62, 0.64], rump: [0.64, 0.68], span: 1.08, tuck: 0.03, neck: [0, 0.14, 0.4], forms: ['Tief, schmaler als der Po', 'Lang und schwer', 'Hoch und mächtig, höchster Punkt des Rückens'] }),
    head: skull({ surface: polar, size: [0.35, 0.32, 0.42], at: [0, 0.2, 1.02], neck: [0.52, 0.42, 0.34], form: 'Klein und schmal auf langem Hals, gerades Profil', coat: 'Dichtes weißes Fell', anchors: { eyesFront: [0.15, 0.14, 0.3], ear: [0.26, 0.26, -0.1] } }),
    legs: { front: { style: 'sole', form: 'Dick, riesige Tatze', thick: 1.5, reach: 0.82, softness: 0.8 }, hind: { style: 'sole', form: 'Lang und dick, riesige Tatze', thick: 1.5, reach: 0.94, softness: 0.8 } },
    feet: { front: { style: 'bear', size: 1.75, nail: 0x1c1714, claw: 0.6, form: 'Riesige, breite Tatze, kurze schwarze Krallen' } },
    tail: tail('stub', { surface: polar, size: 0.6, form: 'Kurzer Stummel', coat: 'Dichtes Fell' }),
    ears: ['round', 0.55, 'Sehr klein und rund'], nose: nose('leather', black, 0.8, 'Schwarzer Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: polar, width: 0.82, length: 0.8, canine: 0.07, open: 0.5, amplitude: 2.5, form: 'Lang und schmal', coat: 'Weißes Fell', motion: 'Schnuppert, brummt selten' }),
    eyes: eyes('front', 0.048, 0x1d120c, 0x3a3432, 'Klein, dunkel, dicht beisammen', { yaw: 30, glint: true }),
  }),
};
