import { chain } from './chain';
import { nothing } from './build/body';
import { surface } from './surfaces';
import { dentition } from './teeth';
import type { CapsuleDef, DetailDef, PartDef, SpeciesDef } from './types';

surface('dogFur', { kind: 'fur', color: 0xa56a38 });
surface('dogLip', { kind: 'wet', color: 0x3d2a22, fade: 0.1 });
surface('dogNose', { kind: 'wet', color: 0x1b191b });

const FUR = 'Braunes Kurzfell';

const toes = (z: number): CapsuleDef[] =>
  [-0.054, -0.019, 0.019, 0.054].map((x) => ({
    kind: 'capsule',
    bone: 'foot',
    from: [x * 0.8, -0.96, z],
    to: [x, -0.968, z + (Math.abs(x) < 0.03 ? 0.08 : 0.06)],
    radii: [0.034, 0.032],
  }));

const claws = (z: number): DetailDef[] =>
  toes(z).map(({ to }) => ({
    kind: 'stud',
    bone: 'foot',
    color: 0x2b2421,
    from: [to[0], -0.978, to[2]],
    yaw: 0,
    radii: [0.009, 0.011, 0.024],
  }));

const nostril = (side: number): DetailDef => ({
  kind: 'stud',
  bone: 'tip',
  color: 0x050505,
  from: [0.05 * side, 0.01, 0.05],
  yaw: 22 * side,
  radii: [0.026, 0.02, 0.012],
});

const frontLeg: PartDef = {
  traits: { form: 'Schlank, Pfote mit vier Zehen', surface: FUR, motion: 'Federnd, deutliche Beugung' },
  surface: 'dogFur',
  motion: { frequency: 0.5, amplitude: 38 },
  bones: [
    { name: 'upper', at: [0, 0, 0] },
    { name: 'lower', parent: 'upper', at: [0, -0.42, -0.06] },
    { name: 'foot', parent: 'lower', at: [0, -0.86, 0] },
  ],
  shapes: [
    { kind: 'capsule', bone: 'upper', from: [0, 0, 0.02], to: [0, -0.42, -0.06], radii: [0.16, 0.08] },
    { kind: 'capsule', bone: 'lower', from: [0, -0.42, -0.06], to: [0, -0.86, 0], radii: [0.075, 0.052] },
    { kind: 'capsule', bone: 'foot', from: [0, -0.86, 0], to: [0, -0.95, 0.05], radii: [0.054, 0.06] },
    ...toes(0.07),
  ],
  details: claws(0.07),
  softness: 0.5,
  tone: 0.4,
  muscles: [
    { role: 'flexor', from: [0, 0.06, 0.13], to: [0, -0.42, 0.0], height: 0.036, reach: 0.088 },
    { role: 'extensor', from: [0, 0.08, -0.1], to: [0, -0.42, -0.1], height: 0.045, reach: 0.1 },
    { role: 'carrier', from: [0, -0.42, -0.05], to: [0, -0.8, 0.0], height: 0.022, reach: 0.075 },
  ],
};

const hindLeg: PartDef = {
  traits: { form: 'Gewinkelt mit Sprunggelenk, Pfote', surface: FUR, motion: 'Federnd, starke Beugung' },
  surface: 'dogFur',
  motion: { frequency: 0.5, amplitude: 46 },
  bones: [
    { name: 'upper', at: [0, 0, 0] },
    { name: 'lower', parent: 'upper', at: [0, -0.36, 0.1] },
    { name: 'foot', parent: 'lower', at: [0, -0.7, -0.13] },
  ],
  shapes: [
    { kind: 'capsule', bone: 'upper', from: [0, 0, 0], to: [0, -0.36, 0.1], radii: [0.2, 0.1] },
    { kind: 'capsule', bone: 'lower', from: [0, -0.36, 0.1], to: [0, -0.7, -0.13], radii: [0.09, 0.05] },
    { kind: 'capsule', bone: 'foot', from: [0, -0.7, -0.13], to: [0, -0.95, -0.03], radii: [0.048, 0.055] },
    ...toes(-0.01),
  ],
  details: claws(-0.01),
  softness: 0.5,
  tone: 0.4,
  muscles: [
    { role: 'flexor', from: [0, 0.08, -0.17], to: [0, -0.42, 0.02], height: 0.042, reach: 0.105 },
    { role: 'extensor', from: [0, 0.1, 0.12], to: [0, -0.38, 0.13], height: 0.048, reach: 0.105 },
    { role: 'carrier', from: [0, -0.36, 0.06], to: [0, -0.66, -0.12], height: 0.027, reach: 0.08 },
  ],
};

const ear: PartDef = {
  traits: { form: 'Dreieckig, hängend', surface: FUR, motion: 'Zucken, schwingen nach' },
  surface: 'dogFur',
  motion: { frequency: 0.8, amplitude: 10, ears: 'twitch' },
  bones: [
    { name: 'base', at: [0, 0, 0] },
    { name: 'tip', parent: 'base', at: [0.22, -0.12, 0.03] },
  ],
  shapes: [
    { kind: 'ellipsoid', bone: 'base', center: [0.11, 0.0, 0.02], radii: [0.16, 0.2, 0.24] },
    { kind: 'capsule', bone: 'tip', from: [0.22, -0.08, 0.03], to: [0.27, -0.55, 0.08], radii: [0.15, 0.06] },
  ],
};

const tail = chain(
  [[0, 0, 0.05], [0, 0.05, -0.3], [0, 0.2, -0.6], [0, 0.42, -0.82], [0, 0.62, -0.92]],
  [0.13, 0.1, 0.09, 0.07, 0.04],
);

export const dog: SpeciesDef = {
  label: 'Hund',
  group: 'Säugetiere',
  added: '2026-12-25',
  stance: 4,
  upright: 72,
  parts: {
    legFrontLeft: frontLeg,
    legFrontRight: frontLeg,
    legHindLeft: hindLeg,
    legHindRight: hindLeg,
    earLeft: ear,
    earRight: ear,
    tail: {
      traits: { form: 'Mittellang, leicht gebogen', surface: FUR, motion: 'Wedelt schnell' },
      surface: 'dogFur',
      motion: { frequency: 2.2, amplitude: 24 },
      ...tail,
    },
    nose: {
      traits: { form: 'Kurzer Nasenspiegel', surface: 'Schwarz, feucht glänzend', motion: 'Schnuppert leicht' },
      surface: 'dogNose',
      motion: { frequency: 1.5, amplitude: 4 },
      bones: [{ name: 'tip', at: [0, 0, 0] }],
      shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, 0, 0.02], radii: [0.14, 0.11, 0.13] }],
      details: [nostril(1), nostril(-1)],
    },
    mouth: {
      traits: {
        form: 'Längliche Schnauze mit Lefzen',
        surface: 'Braunes Kurzfell, dunkle Lefzen',
        motion: 'Hechelt leicht',
      },
      surface: 'dogFur',
      motion: { frequency: 1.8, amplitude: 4, open: 19 },
      jaw: { bone: 'jaw', hinge: [0, -0.06, 0.04], restAngle: 34, fine: true },
      bones: [
        { name: 'snout', at: [0, 0.1, 0] },
        { name: 'jaw', at: [0, -0.06, 0.04] },
        { name: 'tongue0', parent: 'jaw', at: [0, -0.06, 0.12] },
        { name: 'tongue1', parent: 'tongue0', at: [0, -0.055, 0.3] },
        { name: 'tongue2', parent: 'tongue1', at: [0, -0.05, 0.45] },
      ],
      shapes: [
        { kind: 'capsule', bone: 'snout', from: [0, 0.1, 0], to: [0, 0.06, 0.6], radii: [0.27, 0.17] },
        { kind: 'capsule', bone: 'snout', from: [0.14, -0.03, 0.12], to: [0.09, -0.03, 0.57], radii: [0.1, 0.075], surface: 'dogLip' },
        { kind: 'capsule', bone: 'snout', from: [-0.14, -0.03, 0.12], to: [-0.09, -0.03, 0.57], radii: [0.1, 0.075], surface: 'dogLip' },
        { kind: 'capsule', bone: 'jaw', from: [0, -0.13, 0.02], to: [0, -0.12, 0.55], radii: [0.21, 0.14] },
      ],
      details: [
        ...dentition({
          bone: 'snout', y: -0.06, up: -1, length: 0.032, notches: 15,
          back: [0.125, 0.15], corner: [0.078, 0.5], front: { radius: 0.062, z: 0.55 },
          canine: { x: 0.064, z: 0.54, length: 0.078, width: 0.021 },
        }),
        ...dentition({
          bone: 'jaw', y: -0.06, up: 1, length: 0.027, notches: 15,
          back: [0.1, 0.14], corner: [0.058, 0.49], front: { radius: 0.044, z: 0.54 },
          canine: { x: 0.048, z: 0.55, length: 0.074, width: 0.018 },
        }),
        {
          kind: 'tongue', bone: 'tongue0', bones: ['tongue0', 'tongue1', 'tongue2'], color: 0xd8525f, thickness: 0.032,
          points: [[0, -0.07, 0.1], [0, -0.05, 0.2], [0, -0.042, 0.3], [0, -0.038, 0.38], [0, -0.036, 0.46], [0, -0.038, 0.52], [0, -0.044, 0.56]],
          widths: [0.05, 0.06, 0.055, 0.048, 0.044, 0.038, 0.012],
        },
      ],
      noseAnchor: { bone: 'snout', at: [0, 0.16, 0.74] },
    },
    eyes: {
      traits: {
        form: 'Mittelgroß, nach vorn gerichtet',
        surface: 'Dunkelbraun, runde Pupille',
        motion: 'Blinzeln häufiger',
      },
      surface: 'dogFur',
      motion: { frequency: 0.3, amplitude: 90 },
      bones: [],
      shapes: [],
      eye: { placement: 'front', yaw: 28, radius: 0.08, color: 0x3b1f0e, lidColor: 0x6e4526, bulge: [0.1, 0.1, 0.09] },
    },
    chest: {
      traits: { form: 'Schmal und tief', surface: FUR, motion: 'Hebt und senkt sich ruhig' },
      surface: 'dogFur',
      motion: { frequency: 0.4, amplitude: 1 },
      bones: [],
      shapes: [
        { kind: 'ellipsoid', bone: 'chest', center: [0, -0.04, -0.02], radii: [0.42, 0.62, 0.68] },
        { kind: 'ellipsoid', bone: 'chest', center: [0, -0.02, 0.34], radii: [0.3, 0.42, 0.34] },
      ],
      chest: { legX: 0.28, neck: [0, 0.22, 0.26] },
    },
    belly: {
      traits: { form: 'Schlank, nach hinten hochgezogen', surface: FUR, motion: 'Schwingt kaum nach' },
      surface: 'dogFur',
      motion: { frequency: 0.4, amplitude: 1 },
      bones: [],
      shapes: [
        { kind: 'capsule', bone: 'spine', from: [0, 0.1, 0.6], to: [0, 0.22, -0.65], radii: [0.44, 0.35] },
      ],
    },
    rump: {
      traits: { form: 'Schmal und fest', surface: FUR, motion: 'Wiegt sich beim Gehen' },
      surface: 'dogFur',
      motion: { frequency: 0.4, amplitude: 1 },
      bones: [],
      shapes: [{ kind: 'ellipsoid', bone: 'pelvis', center: [0, 0.04, 0.08], radii: [0.39, 0.46, 0.56] }],
      rump: { legX: 0.25, tail: [0, 0.22, -0.4] },
    },
    head: {
      traits: { form: 'Rund mit flacher Stirn, aufrechter Hals', surface: FUR, motion: 'Nickt ruhig' },
      surface: 'dogFur',
      motion: { frequency: 0.24, amplitude: 1 },
      bones: [],
      shapes: [
        { kind: 'ellipsoid', bone: 'head', center: [0, 0.1, 0.1], radii: [0.34, 0.33, 0.4] },
        { kind: 'ellipsoid', bone: 'head', center: [0, -0.06, 0.2], radii: [0.29, 0.26, 0.32] },
      ],
      head: {
        at: [0, 0.6, 0.6], neckRadii: [0.38, 0.32, 0.27],
        eyesSide: [0.15, 0.1, 0.2], eyesFront: [0.14, 0.13, 0.3], ear: [0.15, 0.2, 0.02], mouth: [0, -0.08, 0.34], nose: [0, 0.05, 0.42], brow: [0, 0.25, 0.2],
      },
    },
    horns: nothing(),
    wings: nothing(),
  },
};
