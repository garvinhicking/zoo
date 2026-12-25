import { chain } from './chain';
import type { PartDef, SpeciesDef } from './types';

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
    { kind: 'capsule', bone: 'foot', from: [0, -0.88, 0], to: [0, -0.94, 0.03], radii: [0.13, 0.145] },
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
    { kind: 'capsule', bone: 'foot', from: [0, -0.88, -0.03], to: [0, -0.94, 0.04], radii: [0.12, 0.125] },
  ],
};

const ear: PartDef = {
  traits: { form: 'Groß, flach, fächerförmig', surface: 'Dünne graue Haut', motion: 'Fächern langsam' },
  surface: 'elephantSkin',
  motion: { frequency: 0.3, amplitude: 18 },
  bones: [
    { name: 'base', at: [0, 0, 0] },
    { name: 'tip', parent: 'base', at: [0.3, -0.35, -0.3] },
  ],
  shapes: [
    { kind: 'disc', bone: 'base', center: [0.29, -0.1, -0.345], radii: [0.045, 0.6, 0.5], yaw: -40 },
    { kind: 'disc', bone: 'tip', center: [0.235, -0.5, -0.28], radii: [0.04, 0.42, 0.33], yaw: -40 },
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
  parts: {
    legFrontLeft: frontLeg,
    legFrontRight: frontLeg,
    legHindLeft: hindLeg,
    legHindRight: hindLeg,
    earLeft: ear,
    earRight: ear,
    tail: {
      traits: { form: 'Lang, dünn, mit Quaste', surface: 'Graue Haut, dunkle Quaste', motion: 'Pendelt langsam' },
      surface: 'elephantSkin',
      motion: { frequency: 0.35, amplitude: 14 },
      ...tail,
    },
    nose: {
      traits: {
        form: 'Langer, sich verjüngender Rüssel',
        surface: 'Haut mit Querfalten',
        motion: 'Schlackert, mehrgliedrig',
      },
      surface: 'elephantSkin',
      motion: { frequency: 0.4, amplitude: 12 },
      ...trunk,
    },
    mouth: {
      traits: { form: 'Kurzer Unterkiefer, zwei Stoßzähne', surface: 'Haut, Elfenbein', motion: 'Kaum bewegt' },
      surface: 'elephantSkin',
      motion: { frequency: 0.2, amplitude: 2 },
      bones: [{ name: 'jaw', at: [0, 0, -0.1] }],
      shapes: [{ kind: 'capsule', bone: 'jaw', from: [0, -0.05, -0.05], to: [0, -0.2, 0.16], radii: [0.2, 0.1] }],
      noseAnchor: { at: [0, 0.25, 0.1] },
    },
    eyes: {
      traits: { form: 'Klein, seitlich', surface: 'Braun, runde Pupille', motion: 'Blinzeln selten' },
      surface: 'elephantSkin',
      motion: { frequency: 0.12, amplitude: 90 },
      bones: [
        { name: 'left', at: [0.34, 0, 0] },
        { name: 'right', at: [-0.34, 0, 0] },
      ],
      shapes: [
        { kind: 'ellipsoid', bone: 'left', center: [0.33, 0, 0], radii: [0.08, 0.08, 0.1] },
        { kind: 'ellipsoid', bone: 'right', center: [-0.33, 0, 0], radii: [0.08, 0.08, 0.1] },
      ],
    },
  },
};
