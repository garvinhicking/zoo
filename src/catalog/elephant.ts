import { chain } from './chain';
import { nothing } from './build/body';
import { foot } from './build/feet';
import { surface } from './surfaces';
import { dentition } from './teeth';
import type { DetailDef, PartDef, SpeciesDef, Vec3 } from './types';

surface('elephantSkin', { kind: 'skin', color: 0x918a83 });
surface('elephantTrunk', { kind: 'folds', color: 0x8d8680 });

const NAIL = 0xc9bda6;
const IVORY = 0xe9dfc4;
const LID = 0x77716b;

const tusk = (side: number): DetailDef => ({
  kind: 'tube',
  bone: 'skull',
  color: IVORY,
  points: ([[0.2, 0.1, 0], [0.25, -0.1, 0.28], [0.27, -0.2, 0.55], [0.26, -0.18, 0.8], [0.24, -0.08, 0.98]] as const).map(
    ([x, y, z]): Vec3 => [x * side, y, z],
  ),
  radii: [0.07, 0.066, 0.055, 0.038, 0.012],
});

const tuft: DetailDef[] = [[0, 0], [0.05, 0.02], [-0.05, 0.02], [0.03, -0.05], [-0.03, -0.05], [0, 0.06]].map(([x, z]) => ({
  kind: 'tube',
  bone: 'seg3',
  color: 0x2a2523,
  points: [[0, -1.18, -0.18], [x * 0.8, -1.32, -0.18 + z * 0.8], [x * 1.3, -1.48, -0.18 + z * 1.3], [x, -1.62, -0.18 + z]],
  radii: [0.03, 0.035, 0.026, 0.004],
}));

const SKIN = 'Graue, faltige Haut';

const frontLeg: PartDef = {
  traits: { form: 'Säulenförmig, runder Fuß mit Nägeln', surface: SKIN, motion: 'Steif, geringe Beugung' },
  surface: 'elephantSkin',
  motion: { frequency: 0.5, amplitude: 14 },
  bones: [
    { name: 'upper', at: [0, 0, 0] },
    { name: 'lower', parent: 'upper', at: [0, -0.5, 0.03] },
    { name: 'foot', parent: 'lower', at: [0, -0.88, 0] },
  ],
  shapes: [
    { kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: [0, -0.5, 0.03], radii: [0.2, 0.145] },
    { kind: 'capsule', bone: 'lower', from: [0, -0.5, 0.03], to: [0, -0.88, 0], radii: [0.14, 0.12] },
  ],
  end: { radius: 0.13, depth: 0 },
  softness: 0.9,
  tone: 0.1,
  muscles: [
    { role: 'flexor', from: [0, 0.05, -0.14], to: [0, -0.5, -0.09], height: 0.018, reach: 0.13 },
    { role: 'extensor', from: [0, 0.05, 0.13], to: [0, -0.5, 0.12], height: 0.018, reach: 0.13 },
    { role: 'carrier', from: [0, -0.45, 0.02], to: [0, -0.86, 0.01], height: 0.011, reach: 0.12 },
  ],
};

const hindLeg: PartDef = {
  traits: { form: 'Säulenförmig, ovaler Fuß mit Nägeln', surface: SKIN, motion: 'Steif, leichte Kniebeugung' },
  surface: 'elephantSkin',
  motion: { frequency: 0.5, amplitude: 20 },
  bones: [
    { name: 'upper', at: [0, 0, 0] },
    { name: 'lower', parent: 'upper', at: [0, -0.48, 0.07] },
    { name: 'foot', parent: 'lower', at: [0, -0.88, -0.03] },
  ],
  shapes: [
    { kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: [0, -0.48, 0.07], radii: [0.23, 0.145] },
    { kind: 'capsule', bone: 'lower', from: [0, -0.48, 0.07], to: [0, -0.88, -0.03], radii: [0.135, 0.11] },
  ],
  end: { radius: 0.12, depth: 0.01 },
  softness: 0.95,
  tone: 0.1,
  muscles: [
    { role: 'flexor', from: [0, 0.08, -0.16], to: [0, -0.5, -0.03], height: 0.019, reach: 0.14 },
    { role: 'extensor', from: [0, 0.08, 0.15], to: [0, -0.46, 0.15], height: 0.02, reach: 0.14 },
    { role: 'carrier', from: [0, -0.44, 0.05], to: [0, -0.84, -0.01], height: 0.012, reach: 0.12 },
  ],
};

const frontFoot = foot({ style: 'column', form: 'Runder Säulenfuß mit Nägeln', coat: SKIN, surface: 'elephantSkin', nail: NAIL, nails: [-64, -32, 0, 32, 64], round: 0.145 }, 0.13);
const hindFoot = foot({ style: 'column', form: 'Runder Säulenfuß mit Nägeln', coat: SKIN, surface: 'elephantSkin', nail: NAIL, nails: [-48, -16, 16, 48], round: 0.125 }, 0.12);

const ear: PartDef = {
  traits: { form: 'Groß, flach, fächerförmig', surface: 'Dünne graue Haut', motion: 'Fächern langsam' },
  surface: 'elephantSkin',
  motion: { frequency: 0.3, amplitude: 18, ears: 'fan' },
  bones: [
    { name: 'base', at: [0, 0, 0] },
    { name: 'tip', parent: 'base', at: [0.33, -0.4, -0.26] },
  ],
  shapes: [
    { kind: 'capsule', bone: 'base', from: [-0.06, 0, 0.02], to: [0.24, -0.1, -0.17], radii: [0.08, 0.05] },
    { kind: 'disc', bone: 'base', center: [0.355, -0.18, -0.277], radii: [0.045, 0.58, 0.5], yaw: -52 },
    { kind: 'disc', bone: 'tip', center: [0.284, -0.55, -0.222], radii: [0.04, 0.4, 0.33], yaw: -52 },
  ],
};

const tail = chain(
  [[0, 0, 0], [0, -0.25, -0.14], [0, -0.65, -0.2], [0, -1.0, -0.2], [0, -1.3, -0.18]],
  [0.1, 0.06, 0.045, 0.04, 0.035],
);

const trunk = chain(
  [[0, 0, 0], [0, -0.35, 0.3], [0, -0.8, 0.45], [0, -1.25, 0.5], [0, -1.7, 0.51], [0, -2.1, 0.6], [0, -2.25, 0.8]],
  [0.27, 0.22, 0.18, 0.15, 0.125, 0.105, 0.09],
);

export const elephant: SpeciesDef = {
  label: 'Elefant',
  group: 'Säugetiere',
  added: '2026-12-25',
  stance: 4,
  upright: 72,
  parts: {
    legFrontLeft: frontLeg,
    legFrontRight: frontLeg,
    legHindLeft: hindLeg,
    legHindRight: hindLeg,
    footFrontLeft: frontFoot,
    footFrontRight: frontFoot,
    footHindLeft: hindFoot,
    footHindRight: hindFoot,
    earLeft: ear,
    earRight: ear,
    tail: {
      traits: { form: 'Lang, dünn, mit Quaste', surface: 'Graue Haut, dunkle Quaste', motion: 'Pendelt langsam' },
      surface: 'elephantSkin',
      motion: { frequency: 0.35, amplitude: 14 },
      ...tail,
      details: tuft,
    },
    nose: {
      traits: {
        form: 'Langer, sich verjüngender Rüssel',
        surface: 'Haut mit Querfalten',
        motion: 'Schlackert, mehrgliedrig',
      },
      surface: 'elephantTrunk',
      motion: { frequency: 0.4, amplitude: 12 },
      ...trunk,
    },
    mouth: {
      traits: { form: 'Kurzer Unterkiefer, zwei Stoßzähne', surface: 'Haut, Elfenbein', motion: 'Kaum bewegt' },
      surface: 'elephantSkin',
      motion: { frequency: 0.2, amplitude: 2.5, open: 7 },
      jaw: { bone: 'jaw', hinge: [0, -0.06, -0.12], restAngle: 34 },
      bones: [
        { name: 'jaw', at: [0, -0.06, -0.12] },
        { name: 'skull', at: [0, 0.1, 0] },
        { name: 'tongue0', parent: 'jaw', at: [0, -0.07, -0.05] },
        { name: 'tongue1', parent: 'tongue0', at: [0, -0.06, 0.02] },
        { name: 'tongue2', parent: 'tongue1', at: [0, -0.06, 0.07] },
      ],
      details: [
        tusk(1),
        tusk(-1),
        ...dentition({ bone: 'skull', y: -0.06, up: -1, length: 0.02, notches: 3, back: [0.09, 0], corner: [0.075, 0.08] }),
        ...dentition({ bone: 'jaw', y: -0.06, up: 1, length: 0.018, notches: 3, back: [0.09, 0], corner: [0.075, 0.08] }),
        {
          kind: 'tongue', bone: 'tongue0', bones: ['tongue0', 'tongue1', 'tongue2'], color: 0xc9606a, thickness: 0.026,
          points: [[0, -0.075, -0.06], [0, -0.06, 0], [0, -0.056, 0.05], [0, -0.056, 0.1], [0, -0.062, 0.14]],
          widths: [0.045, 0.055, 0.05, 0.036, 0.01],
        },
      ],
      shapes: [{ kind: 'capsule', bone: 'jaw', from: [0, -0.13, -0.05], to: [0, -0.13, 0.1], radii: [0.19, 0.1] }],
      noseAnchor: { at: [0, 0.25, 0.1] },
    },
    eyes: {
      traits: { form: 'Klein, seitlich', surface: 'Braun, runde Pupille', motion: 'Blinzeln selten' },
      surface: 'elephantSkin',
      motion: { frequency: 0.12, amplitude: 90 },
      bones: [],
      shapes: [],
      eye: { placement: 'side', yaw: 72, radius: 0.07, color: 0x5a3517, lidColor: LID, bulge: [0.08, 0.08, 0.1] },
    },
    chest: {
      traits: { form: 'Breit und tief', surface: SKIN, motion: 'Hebt und senkt sich ruhig' },
      surface: 'elephantSkin',
      motion: { frequency: 0.24, amplitude: 1 },
      bones: [],
      shapes: [{ kind: 'ellipsoid', bone: 'chest', center: [0, 0, -0.05], radii: [0.68, 0.82, 0.75] }],
      chest: { legX: 0.42, neck: [0, 0.25, 0.3] },
    },
    belly: {
      traits: { form: 'Rund und schwer', surface: SKIN, motion: 'Schwingt weit nach' },
      surface: 'elephantSkin',
      motion: { frequency: 0.24, amplitude: 1 },
      bones: [],
      shapes: [{ kind: 'ellipsoid', bone: 'spine', center: [0, 0, 0], radii: [0.78, 0.86, 1.1] }],
    },
    rump: {
      traits: { form: 'Breit und rund', surface: SKIN, motion: 'Wiegt sich beim Gehen' },
      surface: 'elephantSkin',
      motion: { frequency: 0.24, amplitude: 1 },
      bones: [],
      shapes: [{ kind: 'ellipsoid', bone: 'pelvis', center: [0, 0, 0.1], radii: [0.68, 0.78, 0.8] }],
      rump: { legX: 0.4, tail: [0, 0.3, -0.6] },
    },
    head: {
      traits: { form: 'Hoch, zwei Stirnbeulen, kurzer Hals', surface: SKIN, motion: 'Nickt ruhig' },
      surface: 'elephantSkin',
      motion: { frequency: 0.24, amplitude: 1 },
      bones: [],
      shapes: [
        { kind: 'ellipsoid', bone: 'head', center: [0, 0.15, 0.2], radii: [0.42, 0.5, 0.48] },
        { kind: 'ellipsoid', bone: 'head', center: [0, -0.15, 0.3], radii: [0.34, 0.38, 0.38] },
        { kind: 'ellipsoid', bone: 'head', center: [0.15, 0.45, 0.18], radii: [0.22, 0.22, 0.26] },
        { kind: 'ellipsoid', bone: 'head', center: [-0.15, 0.45, 0.18], radii: [0.22, 0.22, 0.26] },
      ],
      head: {
        at: [0, 0.3, 0.6], neckRadii: [0.52, 0.47, 0.42],
        eyesSide: [0.2, 0.08, 0.4], eyesFront: [0.24, 0.2, 0.42], ear: [0.2, 0.25, 0.02], mouth: [0, -0.3, 0.45], nose: [0, -0.05, 0.55], brow: [0, 0.35, 0.2],
      },
    },
    horns: nothing(),
    wings: nothing(),
  },
};
