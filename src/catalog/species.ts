import { beak, ear, eyes, muzzle, nose, skull, type EarStyle } from './build/head';
import { horns, nothing, tail, torso, wings } from './build/body';
import { foot, type FootOptions } from './build/feet';
import { fin, leg, noLeg, type LegOptions } from './build/legs';
import { surface, type PatternKind, type SurfaceKind } from './surfaces';
import type { DetailDef, PartDef, ShapeDef, SpeciesDef, SpeciesGroup, SpeciesId, Stance, SurfaceId, Vec3 } from './types';

type Legs = Omit<LegOptions, 'surface' | 'coat' | 'motion' | 'form'> & { form: string; motion?: string; surface?: SurfaceId };

type Foot = Omit<FootOptions, 'surface' | 'coat'> & { surface?: SurfaceId; coat?: string };

interface Recipe {
  label: string;
  group: SpeciesGroup;
  /** Each species names its own day; later ones must not reuse that of the first batch. */
  added: string;
  stance?: Stance;
  upright?: number;
  /** Wording for the surface of most parts. */
  coat: string;
  body: SurfaceId;
  torso: ReturnType<typeof torso>;
  head: PartDef;
  legs?: { front: Legs | PartDef; hind: Legs | PartDef };
  /** Without `hind` both ends have the same feet. Species without legs have some as well, for the legs of others. */
  feet: { front: Foot; hind?: Foot };
  tail: PartDef;
  ears: readonly [EarStyle, number, string, SurfaceId?];
  nose: PartDef;
  mouth: PartDef;
  eyes: PartDef;
  horns?: PartDef;
  wings?: PartDef;
}

const FIRST_BATCH = '2026-12-26';

function species(r: Recipe): SpeciesDef {
  const build = (end: 'front' | 'hind'): PartDef => {
    const o = r.legs?.[end];
    if (!o) return noLeg();
    if ('traits' in o) return o;
    return leg(end, { motion: 'Federnd', ...o, surface: o.surface ?? r.body, coat: r.coat });
  };
  const [front, hind] = [build('front'), build('hind')];
  const wrist = (front.end ?? hind.end)?.radius ?? 0.06;
  const [frontFoot, hindFoot] = [r.feet.front, r.feet.hind ?? r.feet.front].map((o, i) => foot({ surface: r.body, coat: r.coat, ...o }, [front, hind][i].end?.radius ?? wrist));
  const [style, size, form, inner = r.body] = r.ears;
  const listener = ear(style, inner, size, form, r.coat);
  return {
    label: r.label,
    group: r.group,
    added: r.added,
    stance: r.stance ?? 4,
    upright: r.upright ?? 72,
    parts: {
      legFrontLeft: front, legFrontRight: front, legHindLeft: hind, legHindRight: hind,
      footFrontLeft: frontFoot, footFrontRight: frontFoot, footHindLeft: hindFoot, footHindRight: hindFoot,
      tail: r.tail, nose: r.nose, mouth: r.mouth, eyes: r.eyes, earLeft: listener, earRight: listener,
      ...r.torso, head: r.head, horns: r.horns ?? nothing(), wings: r.wings ?? nothing(),
    },
  };
}

const coat = (id: string, kind: SurfaceKind, color: number, under?: number, pattern?: [PatternKind, number]): SurfaceId =>
  surface(id, { kind, color, under, pattern: pattern && { kind: pattern[0], color: pattern[1] } });

const black = surface('blackNose', { kind: 'wet', color: 0x1b191b });
const pink = surface('pinkNose', { kind: 'wet', color: 0xc47f7c });
const ellipsoid = (bone: string, center: Vec3, radii: Vec3, s?: SurfaceId): ShapeDef => ({ kind: 'ellipsoid', bone, center, radii, surface: s });

/** Hair or spikes along the neck and back as upright sheets in the middle. */
const crest = (bone: string, from: Vec3, to: Vec3, height: number, color: number, tip = color, lean = -0.1): DetailDef => ({
  kind: 'sheet', bone, color, tipColor: tip,
  rows: [0, 0.5, 1].map((t) => Array.from({ length: 6 }, (_, i): Vec3 => {
    const u = i / 5;
    const rise = t * height * (0.55 + 0.45 * Math.sin(Math.PI * (0.1 + 0.8 * u))) - 0.06;
    return [0.04 * t * (i % 2 ? 1 : -1), from[1] + (to[1] - from[1]) * u + rise, from[2] + (to[2] - from[2]) * u + lean * t];
  })),
});

// --- cats, dogs and other mammals with paws ---------------------------------
const cat = coat('cat', 'fur', 0xd08a45, 0xefd9bd, ['stripes', 0x9c5a24]);
const fox = coat('fox', 'fur', 0xc65f22, 0xf0e4d6);
const foxDark = coat('foxDark', 'fur', 0x33231d);
const lion = coat('lion', 'fur', 0xc99a55, 0xe6cfa3);
const mane = surface('mane', { kind: 'fur', color: 0x6a3a18, fade: 0.09 });
const tiger = coat('tiger', 'fur', 0xd97a25, 0xf4ead9, ['stripes', 0x1d1410]);
const bear = coat('bear', 'fur', 0x5b3a22);
const pandaWhite = coat('pandaWhite', 'fur', 0xeeece6);
const pandaBlack = coat('pandaBlack', 'fur', 0x232123);
const mouse = coat('mouse', 'fur', 0x8f8780, 0xcfc6bd);
const mouseSkin = coat('mouseSkin', 'soft', 0xd49a90);
const rabbit = coat('rabbit', 'fur', 0xa58a6c, 0xe9dfd0);

const paws = (form: string, thick: number, reach: number, more: Partial<Legs> = {}): Legs => ({ style: 'paw', form, thick, reach, ...more });

const mammals = {
  cat: species({
    label: 'Katze', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Getigertes Fell', body: cat,
    torso: torso({ surface: cat, coat: 'Getigertes Fell', chest: [0.36, 0.48], belly: [0.36, 0.42], rump: [0.37, 0.45], tuck: 0.06, span: 1.05, forms: ['Schmal und geschmeidig', 'Schlank', 'Rund und beweglich'] }),
    head: skull({ surface: cat, size: [0.36, 0.34, 0.33], at: [0, 0.38, 0.62], neck: [0.32, 0.27, 0.25], form: 'Rund und klein', coat: 'Getigertes Fell' }),
    legs: { front: paws('Schlank, weiche Pfote', 0.82, 0.82), hind: paws('Sprungstark, weiche Pfote', 0.86, 0.84) },
    feet: { front: { style: 'paw', size: 0.84, claw: 0.55, form: 'Weiche Pfote, feine Krallen' } },
    tail: tail('whip', { surface: cat, form: 'Lang und biegsam', coat: 'Getigertes Fell', motion: 'Schlängelt langsam' }),
    ears: ['pointed', 0.9, 'Spitz und aufrecht'], nose: nose('leather', pink, 0.45, 'Kleine Stupsnase', 'Rosa, feucht'),
    mouth: muzzle({ surface: cat, width: 0.78, length: 0.42, canine: 0.045, open: 2, form: 'Kurze Schnauze, spitze Eckzähne', coat: 'Helles Fell', motion: 'Maunzt selten', details: whiskers(0.78, 0.42) }),
    eyes: eyes('front', 0.095, 0x7fae3c, 0xb8763a, 'Groß, grün', { look: 'Leuchtend, große Pupille' }),
  }),
  fox: species({
    label: 'Fuchs', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Rotes Fell', body: fox,
    torso: torso({ surface: fox, coat: 'Rotes Fell, heller Bauch', chest: [0.36, 0.5], belly: [0.34, 0.42], rump: [0.35, 0.44], tuck: 0.08, forms: ['Schmal', 'Schlank', 'Schmal'] }),
    head: skull({ surface: fox, size: [0.33, 0.3, 0.34], at: [0, 0.42, 0.62], neck: [0.34, 0.29, 0.25], form: 'Keilförmig', coat: 'Rotes Fell' }),
    legs: { front: paws('Zierlich, dunkle Pfote', 0.8, 0.88, { footSurface: foxDark }), hind: paws('Zierlich, dunkle Pfote', 0.82, 0.9, { footSurface: foxDark }) },
    feet: { front: { style: 'paw', size: 0.84, surface: foxDark, coat: 'Dunkles Fell', form: 'Schmale dunkle Pfote' } },
    tail: tail('bushy', { surface: fox, size: 1.15, form: 'Buschig, weiße Spitze', coat: 'Dichtes Fell' }),
    ears: ['pointed', 1.15, 'Groß und spitz', fox], nose: nose('leather', black, 0.6, 'Schmaler Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: fox, width: 0.68, length: 0.8, canine: 0.05, open: 3, form: 'Spitz zulaufend', coat: 'Helles Fell', motion: 'Hechelt selten' }),
    eyes: eyes('front', 0.07, 0xb5761c, 0x8a4316, 'Schräg, bernsteinfarben'),
  }),
  lion: species({
    label: 'Löwe', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Sandfarbenes Fell', body: lion,
    torso: torso({ surface: lion, coat: 'Sandfarbenes Fell', chest: [0.5, 0.64], belly: [0.44, 0.5], rump: [0.44, 0.52], tuck: 0.1, span: 1.1, forms: ['Mächtig', 'Straff', 'Muskulös'] }),
    head: skull({
      surface: lion, size: [0.42, 0.4, 0.42], at: [0, 0.38, 0.62], neck: [0.5, 0.46, 0.4], form: 'Breit, mit Mähne', coat: 'Dunkle Mähne',
      extra: [ellipsoid('head', [0, 0.02, -0.18], [0.68, 0.72, 0.3], mane), ellipsoid('nape', [0, -0.12, -0.32], [0.6, 0.66, 0.4], mane), ellipsoid('neck', [0, -0.5, -0.06], [0.44, 0.44, 0.34], mane)],
      anchors: { ear: [0.24, 0.34, 0.12] },
    }),
    legs: { front: paws('Stark, große Pranke', 1.25, 0.88, { tone: 0.6 }), hind: paws('Stark, große Pranke', 1.15, 0.88, { tone: 0.6 }) },
    feet: { front: { style: 'paw', size: 1.24, claw: 1.1, form: 'Große Pranke, vier Zehen' } },
    tail: tail('tuft', { surface: lion, size: 1.05, accent: 0x54301a, form: 'Lang, dunkle Quaste', coat: 'Kurzes Fell' }),
    ears: ['round', 0.85, 'Rund und klein'], nose: nose('leather', pink, 0.85, 'Breiter Nasenspiegel', 'Rosabraun, feucht'),
    mouth: muzzle({ surface: lion, width: 1.05, length: 0.68, canine: 0.11, open: 8, amplitude: 5, form: 'Breites Maul, lange Reißzähne', coat: 'Helles Fell', motion: 'Gähnt gelegentlich' }),
    eyes: eyes('front', 0.075, 0xc98f2b, 0xa87c43, 'Goldgelb, ruhig'),
  }),
  tiger: species({
    label: 'Tiger', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Gestreiftes Fell', body: tiger,
    torso: torso({ surface: tiger, coat: 'Schwarze Streifen auf Orange', chest: [0.46, 0.6], belly: [0.43, 0.5], rump: [0.43, 0.52], tuck: 0.08, span: 1.15, forms: ['Kräftig', 'Lang gestreckt', 'Muskulös'] }),
    head: skull({ surface: tiger, size: [0.42, 0.39, 0.4], at: [0, 0.34, 0.66], neck: [0.44, 0.39, 0.34], form: 'Breit, Backenbart', coat: 'Gestreiftes Fell' }),
    legs: { front: paws('Stark, große Pranke', 1.2, 0.86, { tone: 0.6 }), hind: paws('Stark, große Pranke', 1.12, 0.86, { tone: 0.6 }) },
    feet: { front: { style: 'paw', size: 1.2, claw: 1.15, form: 'Große Pranke, vier Zehen' } },
    tail: tail('whip', { surface: tiger, size: 1.1, form: 'Lang, geringelt', coat: 'Gestreiftes Fell' }),
    ears: ['round', 0.85, 'Rund, dunkel gerandet'], nose: nose('leather', pink, 0.8, 'Breiter Nasenspiegel', 'Rosa, feucht'),
    mouth: muzzle({ surface: tiger, width: 1, length: 0.66, canine: 0.115, open: 6, amplitude: 4, form: 'Breites Maul, lange Reißzähne', coat: 'Helles Fell', motion: 'Brummt gelegentlich', details: whiskers(1, 0.66) }),
    eyes: eyes('front', 0.075, 0xd6a32c, 0xb2631f, 'Gelb, durchdringend'),
  }),
  bear: species({
    label: 'Bär', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Dichtes braunes Fell', body: bear, upright: 68,
    torso: torso({ surface: bear, coat: 'Dichtes braunes Fell', chest: [0.6, 0.68], belly: [0.64, 0.68], rump: [0.6, 0.64], forms: ['Breit, mit Buckel', 'Rund', 'Rund und massig'], back: { shapes: [ellipsoid('spine', [0, 0.45, 0.55], [0.4, 0.32, 0.45])] } }),
    head: skull({ surface: bear, size: [0.44, 0.4, 0.42], at: [0, 0.22, 0.64], neck: [0.5, 0.45, 0.4], form: 'Massig, breite Stirn', coat: 'Dichtes braunes Fell' }),
    legs: { front: { style: 'sole', form: 'Dick, lange Krallen', thick: 1.45, reach: 0.78, softness: 0.8 }, hind: { style: 'sole', form: 'Dick, Sohlengänger', thick: 1.35, reach: 0.78, softness: 0.8 } },
    feet: { front: { style: 'bear', size: 1.35, nail: 0x1c1714, claw: 1.15, form: 'Breite Tatze, fünf lange Krallen' } },
    tail: tail('stub', { surface: bear, size: 0.7, form: 'Stummel', coat: 'Dichtes Fell' }),
    ears: ['round', 0.8, 'Klein und rund'], nose: nose('leather', black, 0.85, 'Großer Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: bear, width: 0.92, length: 0.72, canine: 0.08, open: 4, form: 'Lange, breite Schnauze', coat: 'Helleres Fell', motion: 'Brummt selten' }),
    eyes: eyes('front', 0.055, 0x3a2412, 0x4a2f1c, 'Klein, dunkel'),
  }),
  panda: species({
    label: 'Panda', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Schwarz-weißes Fell', body: pandaWhite, upright: 68,
    torso: (() => {
      const t = torso({ surface: pandaWhite, coat: 'Weißes Fell', chest: [0.58, 0.64], belly: [0.66, 0.68], rump: [0.6, 0.62], forms: ['Breit, schwarzer Schulterstreif', 'Kugelrund', 'Rund'] });
      return { ...t, chest: { ...t.chest, surface: pandaBlack } };
    })(),
    head: skull({ surface: pandaWhite, size: [0.46, 0.42, 0.4], at: [0, 0.26, 0.6], neck: [0.46, 0.42, 0.38], form: 'Groß und rund', coat: 'Weißes Fell', extra: [ellipsoid('head', [0.19, 0.12, 0.33], [0.11, 0.12, 0.09], pandaBlack), ellipsoid('head', [-0.19, 0.12, 0.33], [0.11, 0.12, 0.09], pandaBlack)] }),
    legs: { front: { style: 'sole', surface: pandaBlack, form: 'Dick und schwarz', thick: 1.4, reach: 0.7, softness: 0.85 }, hind: { style: 'sole', surface: pandaBlack, form: 'Dick und schwarz', thick: 1.35, reach: 0.7, softness: 0.85 } },
    feet: { front: { style: 'bear', size: 1.3, claw: 0.6, surface: pandaBlack, coat: 'Schwarzes Fell', form: 'Breite Tatze, fünf Zehen' } },
    tail: tail('stub', { surface: pandaWhite, size: 0.7, form: 'Stummel', coat: 'Weißes Fell' }),
    ears: ['round', 0.9, 'Rund und schwarz', pandaBlack], nose: nose('leather', black, 0.65, 'Kleiner Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: pandaWhite, width: 0.82, length: 0.48, canine: 0.04, open: 4, amplitude: 4, frequency: 1.1, form: 'Kurz und rund', coat: 'Weißes Fell', motion: 'Kaut gemütlich' }),
    eyes: eyes('front', 0.06, 0x2a1a10, 0x232123, 'Dunkel, in schwarzen Flecken'),
  }),
  mouse: species({
    label: 'Maus', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Graues Fell', body: mouse,
    torso: torso({ surface: mouse, coat: 'Graues Fell', chest: [0.4, 0.44], belly: [0.5, 0.52], rump: [0.5, 0.54], span: 0.9, forms: ['Zart', 'Rund', 'Rund und breit'] }),
    head: skull({ surface: mouse, size: [0.36, 0.33, 0.38], at: [0, 0.14, 0.58], neck: [0.38, 0.34, 0.3], form: 'Spitz, große Ohren', coat: 'Graues Fell' }),
    legs: { front: { style: 'sole', surface: mouse, footSurface: mouseSkin, form: 'Winzig, rosa Füßchen', thick: 0.7, reach: 0.42 }, hind: { style: 'sole', surface: mouse, footSurface: mouseSkin, form: 'Kurz, lange Füßchen', thick: 0.8, reach: 0.44 } },
    feet: { front: { style: 'mouseHand', size: 0.8, nail: 0xe9cfc8, surface: mouseSkin, coat: 'Rosa Haut', form: 'Händchen mit vier dünnen Fingern' }, hind: { style: 'mouseFoot', size: 0.8, nail: 0xe9cfc8, surface: mouseSkin, coat: 'Rosa Haut', form: 'Langes Füßchen, fünf Zehen' } },
    tail: tail('whip', { surface: mouseSkin, size: 1.2, form: 'Lang und nackt', coat: 'Rosa Haut' }),
    ears: ['round', 1.5, 'Sehr groß und rund', mouseSkin], nose: nose('leather', pink, 0.45, 'Spitzes Näschen', 'Rosa'),
    mouth: muzzle({ surface: mouse, width: 0.66, length: 0.55, open: 2, amplitude: 2, frequency: 2.4, form: 'Spitz, Nagezähne', coat: 'Graues Fell', motion: 'Knabbert schnell', details: whiskers(0.66, 0.55) }),
    eyes: eyes('side', 0.075, 0x0f0b0a, 0x7a726c, 'Schwarze Knopfaugen'),
  }),
  rabbit: species({
    label: 'Hase', group: 'Säugetiere', added: FIRST_BATCH, coat: 'Graubraunes Fell', body: rabbit,
    torso: torso({ surface: rabbit, coat: 'Graubraunes Fell', chest: [0.38, 0.46], belly: [0.45, 0.5], rump: [0.52, 0.6], span: 0.85, forms: ['Schmal', 'Weich', 'Rund, sprungkräftig'] }),
    head: skull({ surface: rabbit, size: [0.33, 0.34, 0.38], at: [0, 0.34, 0.54], neck: [0.34, 0.3, 0.26], form: 'Oval', coat: 'Graubraunes Fell' }),
    legs: { front: paws('Kurz und zart', 0.75, 0.6), hind: paws('Lange Sprungbeine', 1.15, 0.66) },
    feet: { front: { style: 'paw', size: 0.76, claw: 0.7, form: 'Kleine Pfote' }, hind: { style: 'longPaw', size: 1.05, claw: 0.6, form: 'Lange Sprungpfote' } },
    tail: tail('stub', { surface: coat('rabbitTail', 'fur', 0xf2ede4), form: 'Weiße Blume', coat: 'Flauschig' }),
    ears: ['long', 1.05, 'Sehr lang, aufrecht'], nose: nose('leather', pink, 0.42, 'Schnuppernase', 'Rosa'),
    mouth: muzzle({ surface: rabbit, width: 0.74, length: 0.4, open: 2, amplitude: 2, frequency: 2.6, form: 'Kurz, Hasenscharte', coat: 'Helles Fell', motion: 'Mümmelt schnell', details: whiskers(0.74, 0.4) }),
    eyes: eyes('side', 0.09, 0x3a2213, 0x8c7458, 'Groß, seitlich'),
  }),
};

function whiskers(w: number, l: number): DetailDef[] {
  return [1, -1].flatMap((side) => [-0.02, 0.01, 0.04].map((y, i): DetailDef => ({
    kind: 'tube', bone: 'snout', color: 0xf3efe6,
    points: [[0.1 * w * side, y * w, 0.5 * l], [0.3 * w * side, (y * 1.8 + 0.02) * w, 0.5 * l + 0.02], [0.52 * w * side, (y * 2.6 - 0.01) * w, 0.46 * l - i * 0.02]],
    radii: [0.007, 0.006, 0.002],
  })));
}

// --- hoofed animals ----------------------------------------------------------
const horse = coat('horse', 'fur', 0x7a4522);
const zebra = coat('zebra', 'fur', 0xf1ede4, undefined, ['stripes', 0x191615]);
const cow = coat('cow', 'fur', 0xf0ebe2, undefined, ['patches', 0x2a201c]);
const pig = coat('pig', 'soft', 0xe3a79b, 0xedbdb0);
const sheepWool = coat('sheepWool', 'fur', 0xeae3d3);
const sheepFace = coat('sheepFace', 'fur', 0x3b322d);
const goat = coat('goat', 'fur', 0xcbb494, 0xe8dcc8);
const deer = coat('deer', 'fur', 0xa5673a, 0xe8d6bd);
const giraffe = coat('giraffe', 'fur', 0xb8702c, undefined, ['net', 0xf0ddb0]);
const camel = coat('camel', 'fur', 0xc59c64);
const rhino = coat('rhino', 'folds', 0x85807b);
const hippo = coat('hippo', 'soft', 0x7d6a6c, 0xb98d86);
const hornBrown = 0x8f7a5c;

const hooves = (form: string, thick: number, reach: number, more: Partial<Legs> = {}): Legs => ({ style: 'hoof', form, thick, reach, ...more });
const softNose = (s: SurfaceId, size: number): PartDef => nose('nostrils', s, size, 'Weiche Nüstern', 'Samtig');

const equine = (s: SurfaceId, label: string, group: SpeciesGroup, hair: number, text: string, more: Partial<Recipe> = {}): SpeciesDef =>
  species({
    label, group, added: FIRST_BATCH, coat: text, body: s,
    torso: torso({ surface: s, coat: text, chest: [0.46, 0.62], belly: [0.48, 0.55], rump: [0.5, 0.6], tuck: 0.04, forms: ['Tief und breit', 'Straff', 'Kräftige Kruppe'] }),
    head: skull({ surface: s, size: [0.27, 0.32, 0.4], at: [0, 0.92, 0.66], neck: [0.42, 0.32, 0.25], form: 'Länglich, hoher Hals, Mähne', coat: text, details: maneOnNeck(hair) }),
    legs: { front: hooves('Lang und sehnig, Huf', 1, 1.02), hind: hooves('Lang und sehnig, Huf', 1, 1.02) },
    feet: { front: { style: 'hoof', nail: 0x3a302a, coat: 'Dunkles Horn', form: 'Runder Huf' } },
    tail: tail('hair', { surface: s, accent: hair, form: 'Langer Schweif', coat: 'Langes Haar', motion: 'Schlägt nach Fliegen' }),
    ears: ['pointed', 0.8, 'Spitz, beweglich'], nose: softNose(s, 0.95),
    mouth: muzzle({ surface: s, width: 0.72, length: 0.98, open: 1.5, amplitude: 1.5, form: 'Langes Maul, breite Zähne', coat: text, motion: 'Schnaubt selten' }),
    eyes: eyes('side', 0.075, 0x2b190d, 0x5a3218, 'Groß, seitlich', { look: 'Dunkel, sanft' }),
    ...more,
  });

/** Mane that hangs from the crest of an upright neck; coordinates start at the head. */
function maneOnNeck(color: number): DetailDef[] {
  // The neck runs from the head down and back; the mane falls to its left side.
  const place = (t: number, out: number, x: number, drop = 0): Vec3 => [x, 0.2 - 1.02 * t + 0.58 * out - drop, 0.06 - 0.72 * t - 0.81 * out];
  const locks = Array.from({ length: 9 }, (_, i): DetailDef => {
    const t = i / 8;
    const r = 0.26 + 0.16 * t;
    return {
      kind: 'tube', bone: i < 3 ? 'head' : 'nape', color,
      points: [place(t, r * 0.8, 0), place(t, r * 1.12, 0.1), place(t, r * 0.82, r * 0.86, 0.04), place(t, r * 0.2, r * 1.12, 0.12), place(t, -r * 0.1, r * 1.08, 0.24)],
      radii: [0.05, 0.075, 0.075, 0.06, 0.012],
    };
  });
  // A tuft falls over the forehead.
  locks.push({ kind: 'tube', bone: 'head', color, points: [[0, 0.36, 0.02], [0.02, 0.45, 0.14], [0.03, 0.36, 0.32], [0.02, 0.2, 0.42]], radii: [0.05, 0.065, 0.05, 0.01] });
  return locks;
}

const hoofed = {
  horse: equine(horse, 'Pferd', 'Huftiere', 0x1f1511, 'Glänzendes braunes Fell'),
  zebra: equine(zebra, 'Zebra', 'Huftiere', 0x191615, 'Schwarz-weiße Streifen'),
  cow: species({
    label: 'Kuh', group: 'Huftiere', added: FIRST_BATCH, coat: 'Geflecktes Fell', body: cow,
    torso: torso({ surface: cow, coat: 'Schwarz-weiß gefleckt', chest: [0.52, 0.66], belly: [0.62, 0.68], rump: [0.55, 0.6], tuck: -0.02, forms: ['Tief', 'Breit und schwer', 'Kantig'], back: { shapes: [ellipsoid('spine', [0, -0.6, -0.55], [0.24, 0.2, 0.26], pink)] } }),
    head: skull({ surface: cow, size: [0.33, 0.36, 0.42], at: [0, 0.34, 0.74], neck: [0.44, 0.38, 0.31], form: 'Lang und breit', coat: 'Geflecktes Fell' }),
    legs: { front: hooves('Stämmig, gespaltener Huf', 1.15, 0.86), hind: hooves('Stämmig, gespaltener Huf', 1.15, 0.86) },
    feet: { front: { style: 'cloven', size: 1.15, nail: 0x3a302a, coat: 'Dunkles Horn', form: 'Gespaltener Huf, breit' } },
    tail: tail('tuft', { surface: cow, size: 1.05, form: 'Dünn, mit Quaste', coat: 'Kurzes Fell' }),
    ears: ['sideways', 1, 'Seitlich abstehend'], nose: nose('nostrils', pink, 1.05, 'Breites Flotzmaul', 'Rosa, feucht'),
    mouth: muzzle({ surface: cow, width: 0.92, length: 0.82, open: 4, amplitude: 4, frequency: 0.9, form: 'Breites Maul', coat: 'Geflecktes Fell', motion: 'Kaut wieder' }),
    eyes: eyes('side', 0.08, 0x23150c, 0x4a3a30, 'Groß und sanft'),
    horns: horns('brow', [{ color: 0xd9ccb0, points: [[0.16, -0.1, -0.12], [0.36, 0.04, -0.12], [0.48, 0.2, -0.06], [0.46, 0.36, 0]], radii: [0.07, 0.06, 0.04, 0.008] }], 'Kurze, geschwungene Hörner'),
  }),
  pig: species({
    label: 'Schwein', group: 'Huftiere', added: FIRST_BATCH, coat: 'Rosa Haut', body: pig,
    torso: torso({ surface: pig, coat: 'Rosa Haut, Borsten', chest: [0.54, 0.58], belly: [0.62, 0.64], rump: [0.58, 0.6], forms: ['Rund', 'Rund und schwer', 'Praller Schinken'] }),
    head: skull({ surface: pig, size: [0.4, 0.38, 0.4], at: [0, 0.02, 0.66], neck: [0.52, 0.48, 0.42], form: 'Dick, kaum Hals', coat: 'Rosa Haut' }),
    legs: { front: hooves('Kurz, Klauen', 1.05, 0.55, { softness: 0.8 }), hind: hooves('Kurz, Klauen', 1.1, 0.55, { softness: 0.8 }) },
    feet: { front: { style: 'cloven', size: 1.05, nail: 0x8a6a5c, coat: 'Helles Horn', form: 'Klauen mit Afterklauen' } },
    tail: tail('curl', { surface: pig, form: 'Ringelschwanz', coat: 'Rosa Haut', motion: 'Wackelt' }),
    ears: ['hanging', 0.62, 'Schlappohren'], nose: nose('disc', pig, 0.95, 'Rüsselscheibe', 'Rosa, feucht'),
    mouth: muzzle({ surface: pig, width: 0.9, length: 0.62, canine: 0.05, open: 3, amplitude: 3, frequency: 1.2, form: 'Kurz unter der Rüsselscheibe', coat: 'Rosa Haut', motion: 'Schmatzt' }),
    eyes: eyes('side', 0.05, 0x3a2415, 0xd49a8e, 'Klein'),
  }),
  sheep: species({
    label: 'Schaf', group: 'Huftiere', added: FIRST_BATCH, coat: 'Dichte Wolle', body: sheepWool,
    torso: torso({ surface: sheepWool, coat: 'Dichte Wolle', chest: [0.6, 0.62], belly: [0.68, 0.66], rump: [0.62, 0.62], span: 0.85, forms: ['Wollig', 'Rund und wollig', 'Wollig'], back: { shapes: wool() } }),
    head: skull({ surface: sheepFace, size: [0.26, 0.29, 0.36], at: [0, 0.42, 0.62], neck: [0.46, 0.4, 0.3], form: 'Schmal, Wollschopf', coat: 'Dunkles Gesicht', extra: [ellipsoid('head', [0, 0.3, 0.02], [0.26, 0.2, 0.26], sheepWool), ellipsoid('nape', [0, 0, 0], [0.4, 0.42, 0.4], sheepWool)] }),
    legs: { front: hooves('Dünn und dunkel', 0.85, 0.68, { surface: sheepFace }), hind: hooves('Dünn und dunkel', 0.85, 0.68, { surface: sheepFace }) },
    feet: { front: { style: 'cloven', size: 0.85, nail: 0x2a2420, surface: sheepFace, coat: 'Dunkles Horn', form: 'Kleiner gespaltener Huf' } },
    tail: tail('stub', { surface: sheepWool, form: 'Kurz und wollig', coat: 'Dichte Wolle' }),
    ears: ['sideways', 0.85, 'Seitlich, hängend', sheepFace], nose: softNose(sheepFace, 0.7),
    mouth: muzzle({ surface: sheepFace, width: 0.68, length: 0.66, open: 4, amplitude: 4, frequency: 1.3, form: 'Schmales Maul', coat: 'Dunkles Gesicht', motion: 'Kaut seitlich' }),
    eyes: eyes('side', 0.065, 0xb88b32, 0x2c2420, 'Gelb', { look: 'Querliegende Pupille' }),
    horns: horns('brow', [{ color: hornBrown, points: [[0.12, -0.12, 0], [0.3, 0.02, -0.14], [0.46, -0.16, -0.24], [0.46, -0.4, -0.1], [0.4, -0.42, 0.12], [0.46, -0.28, 0.2]], radii: [0.09, 0.1, 0.09, 0.07, 0.045, 0.01] }], 'Eingerollte Widderhörner'),
  }),
  goat: species({
    label: 'Ziege', group: 'Huftiere', added: FIRST_BATCH, coat: 'Raues Fell', body: goat,
    torso: torso({ surface: goat, coat: 'Raues helles Fell', chest: [0.4, 0.54], belly: [0.5, 0.54], rump: [0.42, 0.5], span: 0.9, forms: ['Schmal', 'Gewölbt', 'Eckig'] }),
    head: skull({ surface: goat, size: [0.25, 0.29, 0.35], at: [0, 0.6, 0.56], neck: [0.34, 0.28, 0.23], form: 'Schmal, mit Bart', coat: 'Raues Fell' }),
    legs: { front: hooves('Trittsicher', 0.82, 0.82), hind: hooves('Trittsicher', 0.82, 0.82) },
    feet: { front: { style: 'cloven', size: 0.84, nail: 0x3a302a, coat: 'Dunkles Horn', form: 'Trittsicherer gespaltener Huf' } },
    tail: tail('stub', { surface: goat, size: 0.8, form: 'Kurz, aufgestellt', coat: 'Raues Fell' }),
    ears: ['sideways', 0.95, 'Länglich, seitlich'], nose: softNose(goat, 0.66),
    mouth: muzzle({ surface: goat, width: 0.64, length: 0.7, open: 5, amplitude: 4, frequency: 1.2, form: 'Schmal, Ziegenbart', coat: 'Raues Fell', motion: 'Meckert und kaut', details: beard(0xd9ccb4) }),
    eyes: eyes('side', 0.068, 0xc99a35, 0xa9946f, 'Gelb', { look: 'Querliegende Pupille' }),
    horns: horns('brow', [{ color: hornBrown, points: [[0.09, -0.12, 0], [0.12, 0.16, -0.08], [0.18, 0.4, -0.3], [0.26, 0.48, -0.58]], radii: [0.06, 0.055, 0.04, 0.008] }], 'Nach hinten gebogen'),
  }),
  deer: species({
    label: 'Hirsch', group: 'Huftiere', added: FIRST_BATCH, coat: 'Rotbraunes Fell', body: deer,
    torso: torso({ surface: deer, coat: 'Rotbraunes Fell', chest: [0.38, 0.54], belly: [0.38, 0.46], rump: [0.4, 0.5], tuck: 0.08, forms: ['Schlank', 'Hochgezogen', 'Heller Spiegel'] }),
    head: skull({ surface: deer, size: [0.25, 0.29, 0.36], at: [0, 0.84, 0.6], neck: [0.34, 0.27, 0.22], form: 'Schmal und edel', coat: 'Rotbraunes Fell' }),
    legs: { front: hooves('Sehr schlank', 0.78, 1.04), hind: hooves('Sehr schlank', 0.82, 1.04) },
    feet: { front: { style: 'cloven', size: 0.8, nail: 0x211b18, coat: 'Schwarzes Horn', form: 'Schmaler gespaltener Huf' } },
    tail: tail('stub', { surface: deer, size: 0.8, form: 'Kurzer Wedel', coat: 'Rotbraunes Fell' }),
    ears: ['sideways', 1.05, 'Groß, seitlich'], nose: nose('leather', black, 0.6, 'Nasenspiegel', 'Schwarz, feucht'),
    mouth: muzzle({ surface: deer, width: 0.62, length: 0.76, open: 2, form: 'Schmales Maul', coat: 'Helles Fell', motion: 'Kaum bewegt' }),
    eyes: eyes('side', 0.08, 0x24150b, 0x7c4a28, 'Groß und dunkel'),
    horns: horns('brow', antlers(0x9c7f58), 'Verzweigtes Geweih', 'Raues Geweih'),
  }),
  giraffe: species({
    label: 'Giraffe', group: 'Huftiere', added: FIRST_BATCH, coat: 'Netzmuster', body: giraffe,
    torso: torso({ surface: giraffe, coat: 'Braune Flecken mit hellem Netz', chest: [0.42, 0.62], belly: [0.42, 0.5], rump: [0.4, 0.5], tuck: 0.05, span: 0.8, forms: ['Hoch und schmal', 'Kurz', 'Abfallend'] }),
    head: skull({ surface: giraffe, size: [0.24, 0.27, 0.36], at: [0, 2.3, 0.95], neck: [0.4, 0.27, 0.21], form: 'Klein auf sehr langem Hals', coat: 'Netzmuster' }),
    legs: { front: hooves('Sehr lang', 0.92, 1.42), hind: hooves('Sehr lang', 0.92, 1.26) },
    feet: { front: { style: 'cloven', size: 1.05, nail: 0x4a3a2c, coat: 'Dunkles Horn', form: 'Großer gespaltener Huf' } },
    tail: tail('tuft', { surface: giraffe, size: 1.1, form: 'Dünn, lange Quaste', coat: 'Kurzes Fell' }),
    ears: ['sideways', 0.85, 'Schmal, seitlich'], nose: softNose(giraffe, 0.66),
    mouth: muzzle({ surface: giraffe, width: 0.6, length: 0.8, open: 4, amplitude: 3, frequency: 0.8, form: 'Lang, bewegliche Lippen', coat: 'Helles Fell', motion: 'Kaut langsam' }),
    eyes: eyes('side', 0.08, 0x20130b, 0x8f5a26, 'Groß, lange Wimpern'),
    horns: horns('brow', [{ color: 0x5b3a1c, points: [[0.09, -0.1, -0.08], [0.1, 0.12, -0.1], [0.11, 0.26, -0.11], [0.11, 0.3, -0.11]], radii: [0.045, 0.04, 0.055, 0.03] }], 'Zwei Knochenzapfen', 'Mit Fell überzogen'),
  }),
  camel: species({
    label: 'Kamel', group: 'Huftiere', added: FIRST_BATCH, coat: 'Sandfarbene Wolle', body: camel,
    torso: torso({ surface: camel, coat: 'Sandfarbene Wolle', chest: [0.46, 0.62], belly: [0.48, 0.54], rump: [0.42, 0.52], tuck: 0.06, forms: ['Tief', 'Mit zwei Höckern', 'Schmal'], back: { shapes: [ellipsoid('spine', [0, 0.62, 0.42], [0.26, 0.42, 0.3]), ellipsoid('spine', [0, 0.62, -0.42], [0.26, 0.42, 0.3])] } }),
    head: skull({ surface: camel, size: [0.25, 0.28, 0.38], at: [0, 0.82, 1.0], neck: [0.36, 0.27, 0.24], form: 'Flach, gebogener Hals', coat: 'Sandfarbene Wolle' }),
    legs: { front: { style: 'sole', form: 'Lang, breite Schwielensohle', thick: 0.95, reach: 1.1 }, hind: { style: 'sole', form: 'Lang, breite Schwielensohle', thick: 0.92, reach: 1.1 } },
    feet: { front: { style: 'camel', size: 1.05, nail: 0x4a3a2c, form: 'Breite Schwielensohle, zwei Zehen' } },
    tail: tail('tuft', { surface: camel, size: 0.85, accent: 0x6d4f2c, form: 'Dünn, kleine Quaste', coat: 'Kurzes Haar' }),
    ears: ['round', 0.6, 'Klein und rund'], nose: softNose(camel, 0.74),
    mouth: muzzle({ surface: camel, width: 0.72, length: 0.76, open: 6, amplitude: 5, frequency: 0.8, form: 'Hängende, gespaltene Lippe', coat: 'Helle Wolle', motion: 'Mahlt seitlich' }),
    eyes: eyes('side', 0.07, 0x2b1a0d, 0xa07c4c, 'Halb geschlossen, lange Wimpern', { frequency: 0.12 }),
  }),
  rhino: species({
    label: 'Nashorn', group: 'Huftiere', added: FIRST_BATCH, coat: 'Panzerartige Haut', body: rhino,
    torso: torso({ surface: rhino, coat: 'Dicke graue Haut', chest: [0.66, 0.74], belly: [0.72, 0.74], rump: [0.66, 0.7], forms: ['Gewaltig, mit Nackenbuckel', 'Tonnenförmig', 'Breit'], back: { shapes: [ellipsoid('spine', [0, 0.55, 0.6], [0.42, 0.3, 0.42])] } }),
    head: skull({ surface: rhino, size: [0.36, 0.36, 0.5], at: [0, -0.05, 0.86], neck: [0.52, 0.46, 0.38], form: 'Lang, tief getragen', coat: 'Dicke graue Haut' }),
    legs: { front: { style: 'column', form: 'Säulenförmig, drei Zehen', thick: 0.95, reach: 0.74, softness: 0.95, tone: 0.1 }, hind: { style: 'column', form: 'Säulenförmig, drei Zehen', thick: 0.92, reach: 0.74, softness: 0.95, tone: 0.1 } },
    feet: { front: { style: 'column', round: 0.133, nail: 0xb8ab95, nails: [-50, 0, 50], nailSize: 1.55, form: 'Rund, drei breite Zehen' } },
    tail: tail('tuft', { surface: rhino, size: 0.75, form: 'Kurz, kleine Quaste', coat: 'Dicke Haut' }),
    ears: ['pointed', 0.72, 'Tütenförmig'], nose: nose('nostrils', rhino, 1.15, 'Breite Nüstern', 'Dicke graue Haut'),
    mouth: muzzle({ surface: rhino, width: 0.95, length: 0.74, open: 3, amplitude: 2, form: 'Breites Maul', coat: 'Dicke graue Haut', motion: 'Kaum bewegt' }),
    eyes: eyes('side', 0.05, 0x2b1b12, 0x6e6964, 'Klein, seitlich', { frequency: 0.12 }),
    horns: horns('nose', [{ both: false, color: 0x4a423a, points: [[0, -0.12, 0.04], [0, 0.18, 0.08], [0, 0.44, 0.02], [0, 0.68, -0.14]], radii: [0.15, 0.12, 0.07, 0.01] }, { both: false, color: 0x4a423a, points: [[0, -0.1, -0.3], [0, 0.12, -0.32], [0, 0.3, -0.4]], radii: [0.11, 0.08, 0.01] }], 'Zwei Nasenhörner'),
  }),
  hippo: species({
    label: 'Nilpferd', group: 'Huftiere', added: FIRST_BATCH, coat: 'Glatte dicke Haut', body: hippo,
    torso: torso({ surface: hippo, coat: 'Glatte dicke Haut', chest: [0.7, 0.72], belly: [0.82, 0.8], rump: [0.72, 0.72], forms: ['Tonnenförmig', 'Riesig und rund', 'Rund'] }),
    head: skull({ surface: hippo, size: [0.42, 0.38, 0.46], at: [0, 0, 0.78], neck: [0.62, 0.56, 0.48], form: 'Riesig, Augen oben', coat: 'Glatte dicke Haut', anchors: { eyesSide: [0.2, 0.3, 0.2] } }),
    legs: { front: { style: 'column', form: 'Kurz und dick', thick: 0.95, reach: 0.5, softness: 1, tone: 0.1 }, hind: { style: 'column', form: 'Kurz und dick', thick: 0.92, reach: 0.5, softness: 1, tone: 0.1 } },
    feet: { front: { style: 'column', round: 0.133, nail: 0x5b4a4a, nails: [-57, -19, 19, 57], nailSize: 1.25, form: 'Rund, vier Zehen' } },
    tail: tail('stub', { surface: hippo, size: 0.8, form: 'Kurzer Stummel', coat: 'Glatte Haut' }),
    ears: ['round', 0.5, 'Winzig, wackeln'], nose: nose('nostrils', hippo, 1.7, 'Verschließbare Nüstern', 'Glatte Haut'),
    mouth: muzzle({ surface: hippo, width: 1.35, length: 0.95, canine: 0.17, open: 14, amplitude: 10, frequency: 0.12, form: 'Riesiges Maul, Hauer', coat: 'Glatte Haut', motion: 'Reißt es weit auf' }),
    eyes: eyes('side', 0.06, 0x3a2415, 0x6c5a5c, 'Klein, hoch sitzend'),
  }),
};

function wool(): ShapeDef[] {
  return [[0.42, 0.34, 0.5], [-0.42, 0.34, 0.5], [0.46, 0.3, -0.1], [-0.46, 0.3, -0.1], [0.4, 0.34, -0.6], [-0.4, 0.34, -0.6], [0, 0.52, 0.3], [0, 0.54, -0.35]].map(([x, y, z]) => ellipsoid('spine', [x, y, z], [0.24, 0.2, 0.26], sheepWool));
}
function beard(color: number): DetailDef[] {
  return [-0.03, 0, 0.03].map((x): DetailDef => ({ kind: 'tube', bone: 'jaw', color, points: [[x, -0.14, 0.3], [x * 1.6, -0.3, 0.3], [x * 0.8, -0.48, 0.26]], radii: [0.045, 0.04, 0.004] }));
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
const human = coat('human', 'soft', 0xd9a47f);
const shirt = coat('shirt', 'smooth', 0x3f7fa6);
const trousers = coat('trousers', 'smooth', 0x3b4252);

const primates = {
  monkey: species({
    label: 'Affe', group: 'Menschen und Affen', added: FIRST_BATCH, stance: 2, upright: 58, coat: 'Dunkelbraunes Fell', body: monkey,
    torso: torso({ surface: monkey, coat: 'Dunkelbraunes Fell', chest: [0.44, 0.38], belly: [0.4, 0.36], rump: [0.38, 0.36], span: 0.62, forms: ['Breite Schultern', 'Rundlich', 'Schmal'] }),
    head: skull({ surface: monkey, size: [0.36, 0.38, 0.36], at: [0, 0.4, 0.34], neck: [0.26, 0.22, 0.22], form: 'Rund, nacktes Gesicht', coat: 'Fell und helle Haut', extra: [ellipsoid('head', [0, 0.02, 0.26], [0.27, 0.28, 0.18], monkeySkin)] }),
    legs: { front: { style: 'sole', footSurface: monkeySkin, form: 'Lange Greifarme', thick: 0.75, reach: 0.95, armLength: 0.95 }, hind: { style: 'sole', footSurface: monkeySkin, form: 'Kurz, Greiffuß', thick: 0.85, reach: 0.72 } },
    feet: { front: { style: 'apeHand', size: 1.12, surface: monkeySkin, coat: 'Helle Haut', form: 'Greifhand, lange Finger' }, hind: { style: 'apeFoot', size: 1.15, surface: monkeySkin, coat: 'Helle Haut', form: 'Greiffuß, abstehender großer Zeh' } },
    tail: tail('whip', { surface: monkey, size: 1.2, form: 'Langer Greifschwanz', coat: 'Dunkelbraunes Fell', motion: 'Ringelt sich' }),
    ears: ['human', 1.4, 'Rund, abstehend', monkeySkin], nose: nose('human', monkeySkin, 0.6, 'Flach, breite Löcher', 'Helle Haut'),
    mouth: muzzle({ surface: monkeySkin, width: 0.72, length: 0.36, canine: 0.05, open: 4, amplitude: 4, frequency: 0.7, form: 'Vorgewölbt', coat: 'Helle Haut', motion: 'Schnattert' }),
    eyes: eyes('front', 0.07, 0x4a2a14, 0xa87c60, 'Groß, nach vorn', { yaw: 12 }),
  }),
  human: species({
    label: 'Mensch', group: 'Menschen und Affen', added: FIRST_BATCH, stance: 2, upright: 86, coat: 'Haut', body: human,
    torso: (() => {
      const t = torso({ surface: shirt, coat: 'Blaues Hemd', chest: [0.44, 0.3], belly: [0.36, 0.27], rump: [0.38, 0.3], span: 0.62, forms: ['Aufrecht, breite Schultern', 'Flach', 'Schmal'] });
      return { ...t, rump: { ...t.rump, surface: trousers, traits: { ...t.rump.traits, surface: 'Dunkle Hose' } } };
    })(),
    head: skull({ surface: human, size: [0.28, 0.37, 0.32], at: [0, 0.78, 0.2], neck: [0.17, 0.14, 0.14], form: 'Oval, kurzes Haar', coat: 'Haut', extra: [ellipsoid('head', [0, 0.27, -0.03], [0.32, 0.27, 0.33], surface('humanHair', { kind: 'fur', color: 0x3d2718, fade: 0.05 })), ellipsoid('head', [0, 0.05, -0.12], [0.29, 0.33, 0.22], 'humanHair')], anchors: { eyesFront: [0.115, 0.1, 0.2], mouth: [0, -0.17, 0.2], nose: [0, 0.0, 0.2], ear: [0.14, 0.03, 0.06] } }),
    legs: { front: { style: 'sole', surface: human, form: 'Arm', thick: 0.68, reach: 0.95, armLength: 0.82 }, hind: { style: 'sole', surface: trousers, form: 'Langes Standbein, Hosenbein', thick: 0.92, reach: 1.1 } },
    feet: { front: { style: 'hand', size: 1.15, form: 'Hand mit vier Fingern und Daumen' }, hind: { style: 'foot', size: 1.2, form: 'Nackter Fuß, fünf Zehen' } },
    tail: tail('none', { surface: human, form: 'Keiner', coat: '–' }),
    ears: ['human', 0.95, 'Muschelförmig'], nose: nose('human', human, 0.8, 'Gerade Nase', 'Haut'),
    mouth: muzzle({ surface: human, lips: surface('lips', { kind: 'soft', color: 0xb9605a, fade: 0.05 }), width: 0.5, length: 0.24, open: 2, amplitude: 2, form: 'Kleiner Mund, Lippen', coat: 'Haut', motion: 'Lächelt und spricht' }),
    eyes: eyes('front', 0.052, 0x3f6f8f, 0xcf9a76, 'Mandelförmig, blau', { yaw: 6 }),
  }),
};

// --- birds ----------------------------------------------------------------------
const hen = coat('hen', 'feathers', 0xb86a34, 0xd9a066);
const eagle = coat('eagle', 'feathers', 0x4a3222);
const eagleHead = coat('eagleHead', 'feathers', 0xf1ede4);
const penguin = coat('penguin', 'feathers', 0x23262d, 0xf1efe9);
const ostrich = coat('ostrich', 'feathers', 0x2a2624);
const ostrichSkin = coat('ostrichSkin', 'soft', 0xcba99a);
const ostrichLeg = surface('ostrichLeg', { kind: 'scales', color: 0xc9a08e });
const yellow = surface('birdLeg', { kind: 'scales', color: 0xe0a02c });
const beakYellow = surface('beakYellow', { kind: 'smooth', color: 0xe8b13a });
const beakDark = surface('beakDark', { kind: 'smooth', color: 0x3a3532 });
const birdNose = (s: SurfaceId): PartDef => ({ ...nose('nostrils', s, 0.4, 'Zwei Nasenlöcher im Schnabel', 'Glattes Horn') });
const birdLegs = (form: string, thick: number, reach: number, s: SurfaceId, foot = yellow): Recipe['legs'] => ({ front: noLeg('Keine, dafür Flügel'), hind: { style: 'bird', form, thick, reach, surface: s, footSurface: foot } });

const birds = {
  chicken: species({
    label: 'Huhn', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 26, coat: 'Braune Federn', body: hen,
    torso: torso({ surface: hen, coat: 'Braune Federn', chest: [0.48, 0.52], belly: [0.52, 0.54], rump: [0.42, 0.44], span: 0.5, forms: ['Gewölbt', 'Rund', 'Aufgestellt'] }),
    head: skull({ surface: hen, size: [0.24, 0.26, 0.25], at: [0, 0.68, 0.3], neck: [0.34, 0.24, 0.2], form: 'Klein, roter Kamm', coat: 'Federn', motion: 'Ruckt beim Gehen', details: [crest('head', [0, 0.27, 0.3], [0, 0.3, -0.16], 0.26, 0xc9302c, 0xe0483f, -0.03), ...[1, -1].map((side): DetailDef => ({ kind: 'ball', bone: 'head', color: 0xc9302c, center: [0.06 * side, -0.2, 0.3], radii: [0.045, 0.1, 0.05] }))] }),
    legs: birdLegs('Dünn, vier Zehen', 1, 0.62, hen),
    feet: { front: { style: 'chicken', surface: yellow, coat: 'Gelbe Schuppen', form: 'Vogelfuß, vier dünne Zehen' } },
    tail: tail('fan', { surface: hen, size: 1.1, accent: 0x5a2f18, accentTip: 0x1d1a22, form: 'Aufgestellte Federn', coat: 'Lange Federn' }),
    ears: ['none', 1, 'Kleine Ohrscheiben'], nose: birdNose(beakYellow),
    mouth: beak({ surface: beakYellow, length: 0.3, width: 0.1, hook: 0.05, form: 'Kurzer Schnabel, Kehllappen' }),
    eyes: eyes('side', 0.05, 0xd9742a, 0xb86a34, 'Klein, orange'),
    wings: wings('short', 0xa9602f, 0x3a2418, 0.8, 'Kurze Flügel', 'Braune Federn'),
  }),
  eagle: species({
    label: 'Adler', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 48, coat: 'Dunkle Federn', body: eagle,
    torso: torso({ surface: eagle, coat: 'Dunkle Federn', chest: [0.44, 0.46], belly: [0.4, 0.42], rump: [0.34, 0.36], span: 0.55, forms: ['Breit', 'Kompakt', 'Schmal'] }),
    head: skull({ surface: eagleHead, size: [0.27, 0.27, 0.3], at: [0, 0.44, 0.36], neck: [0.32, 0.27, 0.24], form: 'Weiß, flache Stirn', coat: 'Weiße Federn' }),
    legs: birdLegs('Befiedert, scharfe Fänge', 1.35, 0.58, eagle),
    feet: { front: { style: 'talon', size: 1.25, surface: yellow, coat: 'Gelbe Schuppen', form: 'Fänge mit Dolchkrallen' } },
    tail: tail('fan', { surface: eagle, size: 1.15, accent: 0xe9e4d8, accentTip: 0xffffff, form: 'Breiter weißer Fächer', coat: 'Lange Federn' }),
    ears: ['none', 1, 'Unter Federn verborgen'], nose: birdNose(beakYellow),
    mouth: beak({ surface: beakYellow, length: 0.36, width: 0.13, hook: 0.17, form: 'Kräftiger Hakenschnabel' }),
    eyes: eyes('front', 0.06, 0xe8b52a, 0xcfc8b8, 'Gelb, scharf', { yaw: 48 }),
    wings: wings('feathers', 0x4a3222, 0x1f1611, 1.25, 'Riesige Schwingen', 'Dunkle Schwungfedern'),
  }),
  penguin: species({
    label: 'Pinguin', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 84, coat: 'Dichte kurze Federn', body: penguin,
    torso: torso({ surface: penguin, coat: 'Schwarz, weißer Bauch', chest: [0.44, 0.42], belly: [0.5, 0.48], rump: [0.42, 0.4], span: 0.5, forms: ['Stromlinienförmig', 'Rund und weiß', 'Breit'] }),
    head: skull({ surface: penguin, size: [0.27, 0.28, 0.3], at: [0, 0.46, 0.24], neck: [0.34, 0.28, 0.25], form: 'Rund, gelber Fleck', coat: 'Schwarze Federn' }),
    legs: birdLegs('Sehr kurz, Schwimmhäute', 1.5, 0.3, penguin),
    feet: { front: { style: 'webbed', size: 1.3, surface: yellow, coat: 'Gelbe Haut', form: 'Watschelfuß, Schwimmhäute' } },
    tail: tail('stub', { surface: penguin, size: 0.8, form: 'Kurzer Stützschwanz', coat: 'Steife Federn' }),
    ears: ['none', 1, 'Unter Federn verborgen'], nose: birdNose(beakDark),
    mouth: beak({ surface: beakDark, length: 0.36, width: 0.085, hook: 0.05, form: 'Schlanker Schnabel' }),
    eyes: eyes('side', 0.05, 0x5a2f18, 0x23262d, 'Dunkel'),
    wings: wings('flipper', 0x23262d, 0x3a3f4a, 1.05, 'Steife Flossenflügel', 'Dichte kurze Federn'),
  }),
  ostrich: species({
    label: 'Strauß', group: 'Vögel', added: FIRST_BATCH, stance: 2, upright: 14, coat: 'Lockere Federn', body: ostrich,
    torso: torso({ surface: ostrich, coat: 'Schwarze lockere Federn', chest: [0.5, 0.52], belly: [0.56, 0.56], rump: [0.5, 0.5], span: 0.5, forms: ['Rund', 'Rund und flauschig', 'Buschig'] }),
    head: skull({ surface: ostrichSkin, size: [0.2, 0.19, 0.25], at: [0, 1.85, 0.5], neck: [0.22, 0.13, 0.12], form: 'Winzig auf langem Hals', coat: 'Fast nackte Haut' }),
    legs: birdLegs('Sehr lang und stark, zwei Zehen', 1.35, 1.12, ostrichSkin, ostrichLeg),
    feet: { front: { style: 'ostrich', size: 1.2, surface: ostrichLeg, coat: 'Rosa Schuppen', form: 'Laufbein mit zwei Zehen' } },
    tail: tail('fan', { surface: ostrich, size: 1, accent: 0xf1ece0, form: 'Weiße Schmuckfedern', coat: 'Lockere Federn' }),
    ears: ['none', 1, 'Kleine Öffnungen'], nose: birdNose(beakDark),
    mouth: beak({ surface: surface('beakPink', { kind: 'smooth', color: 0xc78d78 }), length: 0.27, width: 0.1, hook: 0.02, form: 'Flacher, breiter Schnabel' }),
    eyes: eyes('side', 0.075, 0x3a2213, 0xb8917f, 'Riesig, lange Wimpern'),
    wings: wings('short', 0x2a2624, 0xf1ece0, 0.95, 'Kurz, zum Balancieren', 'Schwarz-weiße Federn'),
  }),
};

// --- reptiles, frogs and sea animals ---------------------------------------------
const croc = coat('croc', 'scales', 0x5f6b3c, 0xc9c48f);
const turtle = coat('turtle', 'scales', 0x7c8a4c);
const shell = coat('shell', 'scales', 0x6b5330, undefined, ['net', 0x3f2f1b]);
const frog = surface('frog', { kind: 'wet', color: 0x5fa83a, under: 0xe4e6a8, pattern: { kind: 'patches', color: 0x37701f }, fade: 0.3 });
const goldfish = coat('goldfish', 'scales', 0xe8741f, 0xf4c26b);
const shark = coat('shark', 'soft', 0x6d7c8a, 0xe9ecec);
const dolphin = coat('dolphin', 'soft', 0x5f7488, 0xdfe5e8);

const sprawl = (form: string, thick: number, reach: number): Legs => ({ style: 'sole', form, thick, reach, softness: 0.6 });
const dorsal = (color: number, height: number, z: number, base = 0.4): DetailDef[] => [{
  kind: 'sheet', bone: 'spine', color,
  rows: [0, 0.4, 0.75, 1].map((t) => [0.5, 0.15, -0.2, -0.5].map((u): Vec3 => [0, base - 0.06 + height * t, z + u * 0.62 * (1 - 0.86 * t) - 0.34 * t * t])),
}];

const reptiles = {
  crocodile: species({
    label: 'Krokodil', group: 'Reptilien und Frösche', added: FIRST_BATCH, coat: 'Gepanzerte Schuppen', body: croc,
    torso: torso({ surface: croc, coat: 'Gepanzerte Schuppen', chest: [0.5, 0.38], belly: [0.56, 0.4], rump: [0.46, 0.36], span: 1.25, forms: ['Flach', 'Flach und breit', 'Flach'], back: { details: [crest('spine', [0.16, 0.32, 1.0], [0.16, 0.32, -1.1], 0.16, 0x4a5530), crest('spine', [-0.16, 0.32, 1.0], [-0.16, 0.32, -1.1], 0.16, 0x4a5530)] } }),
    head: skull({ surface: croc, size: [0.34, 0.24, 0.4], at: [0, 0.02, 0.66], neck: [0.38, 0.35, 0.32], form: 'Flach, Augenhöcker', coat: 'Gepanzerte Schuppen', anchors: { eyesSide: [0.14, 0.17, 0.05] } }),
    legs: { front: sprawl('Kurz, Krallen', 0.95, 0.32), hind: sprawl('Kurz, Schwimmhäute', 1, 0.34) },
    feet: { front: { style: 'crocodile', size: 1.05, nail: 0x2a2a20, form: 'Fünf gespreizte Finger, Krallen' }, hind: { style: 'crocodileWeb', size: 1.1, nail: 0x2a2a20, form: 'Vier Zehen, Schwimmhäute' } },
    tail: tail('reptile', { surface: croc, size: 1.05, form: 'Mächtiger Ruderschwanz', coat: 'Gepanzerte Schuppen', details: [] }),
    ears: ['none', 1, 'Schlitze hinter den Augen'], nose: nose('nostrils', croc, 0.7, 'Nüstern auf der Schnauzenspitze', 'Schuppen'),
    mouth: muzzle({ surface: croc, width: 0.82, length: 1.75, canine: 0.09, open: 9, amplitude: 7, frequency: 0.15, form: 'Sehr lang, viele Zähne', coat: 'Gepanzerte Schuppen', motion: 'Klappt langsam auf' }),
    eyes: eyes('side', 0.07, 0xc7a52a, 0x55602f, 'Gelb, hoch sitzend', { look: 'Senkrechte Pupille', frequency: 0.1 }),
  }),
  turtle: species({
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
  frog: species({
    label: 'Frosch', group: 'Reptilien und Frösche', added: FIRST_BATCH, coat: 'Feuchte Haut', body: frog,
    torso: torso({ surface: frog, coat: 'Feuchte grüne Haut', chest: [0.52, 0.42], belly: [0.58, 0.46], rump: [0.44, 0.38], span: 0.45, forms: ['Breit', 'Weich und rund', 'Schmal'] }),
    head: skull({ surface: frog, size: [0.5, 0.3, 0.42], at: [0, 0.12, 0.44], neck: [0.48, 0.46, 0.44], form: 'Breit und flach', coat: 'Feuchte grüne Haut', anchors: { eyesSide: [0.26, 0.26, 0.12], eyesFront: [0.24, 0.26, 0.2] } }),
    legs: { front: { style: 'sole', form: 'Kurz, Finger ohne Krallen', thick: 0.68, reach: 0.42 }, hind: { style: 'paw', form: 'Lange Sprungbeine', thick: 1.05, reach: 0.5 } },
    feet: { front: { style: 'frogHand', size: 0.95, form: 'Vier Finger mit Haftballen' }, hind: { style: 'frogFoot', size: 1.05, form: 'Sehr lange Zehen, Schwimmhäute' } },
    tail: tail('none', { surface: frog, form: 'Keiner', coat: '–' }),
    ears: ['none', 1.4, 'Trommelfell'], nose: nose('nostrils', frog, 0.45, 'Zwei Löcher', 'Feuchte Haut'),
    mouth: muzzle({ surface: frog, width: 1.35, length: 0.36, open: 3, amplitude: 3, frequency: 0.5, form: 'Sehr breit, zahnlos', coat: 'Feuchte Haut', motion: 'Quakt' }),
    eyes: eyes('side', 0.13, 0xd9a92a, 0x4f8f2f, 'Kugelig, oben', { yaw: 52, look: 'Waagerechte Pupille' }),
  }),
};

const sea = {
  goldfish: species({
    label: 'Goldfisch', group: 'Wassertiere', added: FIRST_BATCH, coat: 'Goldene Schuppen', body: goldfish,
    torso: torso({ surface: goldfish, coat: 'Goldene Schuppen', chest: [0.4, 0.58], belly: [0.42, 0.62], rump: [0.32, 0.46], span: 0.6, forms: ['Seitlich abgeflacht', 'Rund', 'Schmal'], back: { details: dorsal(0xf08a2c, 0.55, 0) } }),
    head: skull({ surface: goldfish, size: [0.32, 0.38, 0.36], at: [0, -0.06, 0.4], neck: [0.4, 0.4, 0.36], form: 'Stumpf', coat: 'Goldene Schuppen' }),
    legs: { front: fin('front', 0xf08a2c, 0xffd08a, 1, 'Brustflosse'), hind: fin('hind', 0xf08a2c, 0xffd08a, 1.1, 'Bauchflosse') },
    feet: { front: { style: 'fan', nail: 0xf08a2c, tip: 0xffd9a0, coat: 'Dünne Flossenhaut', form: 'Fächerflosse' } },
    tail: tail('fish', { surface: goldfish, size: 1.15, accent: 0xf08a2c, accentTip: 0xffd9a0, form: 'Schleierflosse', coat: 'Dünne Flossenhaut', motion: 'Schlägt hin und her' }),
    ears: ['none', 0.6, 'Kiemendeckel'], nose: nose('nostrils', goldfish, 0.35, 'Kleine Gruben', 'Schuppen'),
    mouth: muzzle({ surface: goldfish, width: 0.52, length: 0.34, open: 9, amplitude: 8, frequency: 0.9, form: 'Klein und rund', coat: 'Schuppen', motion: 'Schnappt nach Luft' }),
    eyes: eyes('side', 0.1, 0x1a120c, 0xd06a1c, 'Groß, lidlos', { frequency: 0.05 }),
  }),
  shark: species({
    label: 'Hai', group: 'Wassertiere', added: FIRST_BATCH, coat: 'Raue graue Haut', body: shark,
    torso: torso({ surface: shark, coat: 'Raue graue Haut, weißer Bauch', chest: [0.48, 0.5], belly: [0.48, 0.5], rump: [0.38, 0.4], span: 1.1, forms: ['Stromlinienförmig', 'Lang gestreckt', 'Schmal'], back: { details: dorsal(0x5d6b78, 0.62, 0.1) } }),
    head: skull({ surface: shark, size: [0.38, 0.32, 0.56], at: [0, -0.02, 0.62], neck: [0.48, 0.46, 0.4], form: 'Spitz zulaufend', coat: 'Raue graue Haut', anchors: { mouth: [0, -0.18, 0.2] } }),
    legs: { front: fin('front', 0x5d6b78, 0x47525c, 1.7, 'Lange Brustflosse'), hind: fin('hind', 0x5d6b78, 0x47525c, 1.2, 'Bauchflosse') },
    feet: { front: { style: 'flipper', size: 1.15, coat: 'Raue Haut', form: 'Spitze, steife Flosse' } },
    tail: tail('fish', { surface: shark, size: 1.35, accent: 0x5d6b78, accentTip: 0x47525c, form: 'Sichelförmige Flosse', coat: 'Raue Haut', motion: 'Schlägt kraftvoll' }),
    ears: ['none', 0.5, 'Kiemenspalten'], nose: nose('nostrils', shark, 0.5, 'Empfindliche Schnauzenspitze', 'Raue Haut'),
    mouth: muzzle({ surface: shark, width: 1.0, length: 0.62, canine: 0.075, open: 12, amplitude: 5, frequency: 0.3, form: 'Unterständig, Zahnreihen', coat: 'Raue Haut', motion: 'Leicht geöffnet' }),
    eyes: eyes('side', 0.055, 0x0b0b0c, 0x5d6b78, 'Schwarz und starr', { frequency: 0.05 }),
  }),
  dolphin: species({
    label: 'Delfin', group: 'Wassertiere', added: FIRST_BATCH, coat: 'Glatte Haut', body: dolphin,
    torso: torso({ surface: dolphin, coat: 'Glatte blaugraue Haut', chest: [0.44, 0.46], belly: [0.43, 0.45], rump: [0.34, 0.36], span: 0.95, forms: ['Stromlinienförmig', 'Glatt und hell', 'Schmal'], back: { details: dorsal(0x506477, 0.46, -0.05) } }),
    head: skull({ surface: dolphin, size: [0.36, 0.36, 0.42], at: [0, 0.02, 0.56], neck: [0.44, 0.42, 0.38], form: 'Gewölbte Melone', coat: 'Glatte Haut' }),
    legs: { front: fin('front', 0x506477, 0x3f5161, 1.25, 'Brustflosse'), hind: noLeg('Keine') },
    feet: { front: { style: 'flipper', size: 0.95, coat: 'Glatte Haut', form: 'Runde Paddelflosse' } },
    tail: tail('fluke', { surface: dolphin, size: 1.1, accent: 0x506477, accentTip: 0x3f5161, form: 'Waagerechte Fluke', coat: 'Glatte Haut', motion: 'Schlägt auf und ab' }),
    ears: ['none', 0.4, 'Kaum sichtbar'], nose: nose('nostrils', dolphin, 0.4, 'Blasloch auf dem Kopf', 'Glatte Haut'),
    mouth: muzzle({ surface: dolphin, width: 0.58, length: 0.85, open: 5, amplitude: 4, frequency: 0.6, form: 'Schmaler Schnabel, Dauerlächeln', coat: 'Glatte Haut', motion: 'Schnattert' }),
    eyes: eyes('side', 0.055, 0x1c1310, 0x506477, 'Freundlich, seitlich'),
  }),
};

// --- dinosaurs ----------------------------------------------------------------------
const trex = coat('trex', 'scales', 0x6f5a3a, 0xb9a27a, ['stripes', 0x463720]);
const tricera = coat('tricera', 'scales', 0x7d6f4e, 0xb7a988);
const brachio = coat('brachio', 'folds', 0x6f7d6a, 0xa9b39a);
const stego = coat('stego', 'scales', 0x6d7a3f, 0xb7b17c);

function plates(color: number, tip: number): DetailDef[] {
  return Array.from({ length: 9 }, (_, i): DetailDef => {
    const t = i / 8;
    const z = 1.15 - 2.3 * t;
    const size = 0.2 + 0.34 * Math.sin(Math.PI * (0.12 + 0.8 * t));
    const x = (i % 2 ? 1 : -1) * 0.11;
    const y = 0.42 + 0.2 * Math.sin(Math.PI * t);
    return { kind: 'sheet', bone: 'spine', color, tipColor: tip, rows: [[0, 0.42], [0.45, 0.6], [0.85, 0.3], [1.1, 0.02]].map(([h, w]) => [-1, 0, 1].map((u): Vec3 => [x * (1 + h * 0.6), y + h * size * 1.15, z + u * w * size])) };
  });
}

const dinosaurs = {
  trex: species({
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
  triceratops: species({
    label: 'Triceratops', group: 'Dinosaurier', added: FIRST_BATCH, coat: 'Dicke Schuppenhaut', body: tricera,
    torso: torso({ surface: tricera, coat: 'Dicke Schuppenhaut', chest: [0.62, 0.68], belly: [0.7, 0.72], rump: [0.62, 0.66], forms: ['Mächtig', 'Tonnenförmig', 'Hoch gewölbt'] }),
    head: skull({ surface: tricera, size: [0.4, 0.38, 0.5], at: [0, 0.02, 0.86], neck: [0.5, 0.45, 0.38], form: 'Großer Nackenschild', coat: 'Dicke Schuppenhaut', extra: [{ kind: 'ellipsoid', bone: 'head', center: [0, 0.38, -0.2], radii: [0.76, 0.66, 0.13], surface: surface('frill', { kind: 'scales', color: 0x9a7a4a, fade: 0.2 }) }], anchors: { ear: [0.2, 0.05, 0.1] } }),
    legs: { front: { style: 'column', form: 'Stämmig, stumpfe Nägel', thick: 0.98, reach: 0.68, softness: 0.8, tone: 0.2 }, hind: { style: 'column', form: 'Stämmig, stumpfe Nägel', thick: 1, reach: 0.78, softness: 0.8, tone: 0.2 } },
    feet: { front: { style: 'column', round: 0.137, nail: 0x5a4c38, nails: [-52, -17, 17, 52], nailSize: 1.4, form: 'Rund, stumpfe Hufnägel' } },
    tail: tail('reptile', { surface: tricera, size: 0.75, form: 'Kurz und dick', coat: 'Dicke Schuppenhaut' }),
    ears: ['none', 1, 'Kleine Öffnungen'], nose: nose('nostrils', tricera, 0.9, 'Große Nasenhöhlen', 'Schuppenhaut'),
    mouth: beak({ surface: surface('triBeak', { kind: 'smooth', color: 0x5a4c38 }), length: 0.42, width: 0.23, hook: 0.16, form: 'Papageienschnabel', open: 4 }),
    eyes: eyes('side', 0.06, 0x8a5a1c, 0x695d41, 'Klein, geschützt'),
    horns: horns('brow', [{ color: 0xd8c9a6, points: [[0.18, -0.12, 0.06], [0.24, 0.16, 0.24], [0.28, 0.36, 0.52], [0.27, 0.42, 0.86]], radii: [0.1, 0.085, 0.055, 0.008] }, { both: false, color: 0xd8c9a6, points: [[0, -0.3, 0.42], [0, -0.02, 0.5], [0, 0.14, 0.62]], radii: [0.08, 0.055, 0.008] }], 'Drei Hörner'),
  }),
  brachiosaurus: species({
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
  stegosaurus: species({
    label: 'Stegosaurus', group: 'Dinosaurier', added: FIRST_BATCH, coat: 'Grüne Schuppen', body: stego,
    torso: torso({ surface: stego, coat: 'Grüne Schuppen', chest: [0.46, 0.5], belly: [0.58, 0.64], rump: [0.54, 0.6], tuck: 0.12, forms: ['Niedrig', 'Hochgewölbt, Rückenplatten', 'Hoch'], back: { details: plates(0x8a5a2c, 0xd98a3a) } }),
    head: skull({ surface: stego, size: [0.23, 0.22, 0.32], at: [0, -0.02, 0.86], neck: [0.36, 0.28, 0.23], form: 'Winzig, tief getragen', coat: 'Grüne Schuppen' }),
    legs: { front: { style: 'column', form: 'Kurz und stämmig', thick: 0.85, reach: 0.58, softness: 0.8, tone: 0.2 }, hind: { style: 'column', form: 'Lang und stämmig', thick: 0.92, reach: 0.86, softness: 0.8, tone: 0.2 } },
    feet: { front: { style: 'column', round: 0.12, nail: 0x3f4530, nails: [-45, 0, 45], nailSize: 1.45, form: 'Kurzer Fuß, drei Hufnägel' } },
    tail: tail('reptile', {
      surface: stego, size: 1, form: 'Mit vier Stacheln', coat: 'Grüne Schuppen',
      details: [0, 1].flatMap((k) => [1, -1].map((side): DetailDef => ({ kind: 'tube', bone: 'seg3', color: 0xe3d6b4, points: [[0, -0.28, -1.65 - k * 0.22], [0.2 * side, -0.14, -1.75 - k * 0.22], [0.46 * side, 0.06, -1.9 - k * 0.22]], radii: [0.06, 0.05, 0.006] }))),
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
const griffinBody = coat('griffinBody', 'fur', 0xb98a4a, 0xd8b886);
const griffinHead = coat('griffinHead', 'feathers', 0x6b4a2c);

const mythical = {
  dragon: species({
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
    wings: wings('leather', 0x7a1d1b, 0xc97a35, 1.45, 'Gewaltige Lederschwingen', 'Dünne Flughaut'),
  }),
  unicorn: equine(unicorn, 'Einhorn', 'Fabelwesen', 0xd98ac4, 'Schimmernd weißes Fell', {
    horns: horns('brow', [{ both: false, color: 0xf0d890, points: [[0, -0.12, 0.02], [0, 0.18, 0.14], [0, 0.5, 0.27], [0, 0.86, 0.42]], radii: [0.075, 0.06, 0.04, 0.006] }], 'Ein langes Horn', 'Goldglänzend'),
  }),
  pegasus: equine(pegasus, 'Pegasus', 'Fabelwesen', 0xc9d3de, 'Silberweißes Fell', { wings: wings('feathers', 0xf4f6f8, 0xc3cfdb, 1.4, 'Große weiße Schwingen', 'Weiße Federn') }),
  griffin: species({
    label: 'Greif', group: 'Fabelwesen', added: FIRST_BATCH, coat: 'Löwenfell und Federn', body: griffinBody,
    torso: (() => {
      const t = torso({ surface: griffinBody, coat: 'Goldenes Löwenfell', chest: [0.5, 0.62], belly: [0.44, 0.5], rump: [0.44, 0.52], tuck: 0.08, forms: ['Breit, gefiedert', 'Straff', 'Muskulös'] });
      return { ...t, chest: { ...t.chest, surface: griffinHead, traits: { ...t.chest.traits, surface: 'Braune Federn' } } };
    })(),
    head: skull({ surface: griffinHead, size: [0.33, 0.33, 0.37], at: [0, 0.6, 0.58], neck: [0.44, 0.37, 0.31], form: 'Adlerkopf', coat: 'Braune Federn' }),
    legs: { front: { style: 'bird', surface: griffinHead, footSurface: yellow, form: 'Adlerfänge', thick: 1.8, reach: 0.92 }, hind: paws('Löwenpranken', 1.15, 0.9, { tone: 0.6 }) },
    feet: { front: { style: 'talon', size: 1.5, surface: yellow, coat: 'Gelbe Schuppen', form: 'Adlerfänge' }, hind: { style: 'paw', size: 1.16, form: 'Löwenpranke' } },
    tail: tail('tuft', { surface: griffinBody, size: 1.1, accent: 0x54301a, form: 'Löwenschwanz mit Quaste', coat: 'Kurzes Fell' }),
    ears: ['pointed', 0.7, 'Spitze Federohren', griffinHead], nose: birdNose(beakYellow),
    mouth: beak({ surface: beakYellow, length: 0.44, width: 0.17, hook: 0.2, form: 'Großer Hakenschnabel', open: 7 }),
    eyes: eyes('front', 0.07, 0xe8a52a, 0x5a3e24, 'Goldgelb, scharf', { yaw: 44 }),
    wings: wings('feathers', 0x6b4a2c, 0xd8b886, 1.4, 'Große Adlerschwingen', 'Braune Schwungfedern'),
  }),
};

export const moreSpecies: Omit<Record<SpeciesId, SpeciesDef>, 'elephant' | 'dog'> = { ...mammals, ...hoofed, ...primates, ...birds, ...reptiles, ...sea, ...dinosaurs, ...mythical };
