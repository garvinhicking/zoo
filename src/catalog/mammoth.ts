import { elephant } from './elephant';
import { EXTRAS } from './extras';
import { surface } from './surfaces';
import type { DetailDef, PartDef, ShapeDef, SpeciesDef, Vec3 } from './types';

surface('mammothFur', { kind: 'fur', color: 0x5c3a22 });
surface('mammothTrunk', { kind: 'fur', color: 0x54341f });

const FUR = 'Dichtes braunes Fell';
const p = elephant.parts;

/** An elephant's part in brown fur. */
const furry = (part: PartDef, form = part.traits.form, more: Partial<PartDef> = {}): PartDef =>
  ({ ...part, surface: part.surface === 'elephantTrunk' ? 'mammothTrunk' : 'mammothFur', traits: { ...part.traits, form, surface: FUR }, ...more });

const small = (v: Vec3): Vec3 => [v[0] * 0.48, v[1] * 0.45, v[2] * 0.48];
const smallShape = (shape: ShapeDef): ShapeDef =>
  shape.kind === 'capsule'
    ? { ...shape, from: small(shape.from), to: small(shape.to), radii: [0.07, 0.05] }
    : { ...shape, center: small(shape.center), radii: [0.045, shape.radii[1] * 0.45, shape.radii[2] * 0.48] };
const ear = furry(p.earLeft, 'Klein, dicht behaart', { bones: p.earLeft.bones.map((bone) => ({ ...bone, at: small(bone.at) })), shapes: p.earLeft.shapes.map(smallShape) });

/** Longer than those of an elephant, first outwards and then up and in. */
const tusk = (side: number): DetailDef => ({
  kind: 'tube', bone: 'skull', color: 0xe4d6b6,
  points: ([[0.2, 0.1, 0], [0.28, -0.18, 0.28], [0.4, -0.42, 0.6], [0.5, -0.46, 1.0], [0.5, -0.24, 1.36], [0.38, 0.1, 1.54], [0.24, 0.32, 1.52]] as const).map(([x, y, z]): Vec3 => [x * side, y, z]),
  radii: [0.085, 0.082, 0.076, 0.066, 0.052, 0.034, 0.01],
});

export const mammoth: SpeciesDef = {
  ...elephant,
  label: 'Mammut',
  added: '2026-12-26',
  parts: {
    ...p,
    legFrontLeft: furry(p.legFrontLeft), legFrontRight: furry(p.legFrontRight), legHindLeft: furry(p.legHindLeft), legHindRight: furry(p.legHindRight),
    footFrontLeft: furry(p.footFrontLeft), footFrontRight: furry(p.footFrontRight), footHindLeft: furry(p.footHindLeft), footHindRight: furry(p.footHindRight),
    tail: furry(p.tail, 'Kurz und dünn'),
    nose: furry(p.nose, 'Langer, behaarter Rüssel'),
    mouth: furry(p.mouth, 'Kurzer Unterkiefer, zwei gewundene Stoßzähne', { details: [tusk(1), tusk(-1), ...p.mouth.details!.filter((d) => d.kind !== 'tube' || d.gum)] }),
    earLeft: ear,
    earRight: ear,
    chest: furry(p.chest), belly: furry(p.belly), rump: furry(p.rump), head: furry(p.head, 'Hoher Schädel, zwei Stirnbeulen'),
    eyes: { ...p.eyes, eye: { ...p.eyes.eye!, lidColor: 0x4a2f1c } },
    ...EXTRAS.mammoth,
  },
};
