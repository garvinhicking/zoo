import { ear, nose, type EarLining, type EarStyle } from './build/head';
import { nothing, torso } from './build/body';
import { foot, type FootOptions } from './build/feet';
import { leg, noLeg, type LegOptions } from './build/legs';
import { surface, type PatternKind, type SurfaceKind } from './surfaces';
import { EXTRAS } from './extras';
import type { DetailDef, PartDef, ShapeDef, SpeciesDef, SpeciesGroup, SpeciesId, Stance, SurfaceId, Vec3 } from './types';

/* Everything from which a species is put together, whichever file describes it. */

export type Legs = Omit<LegOptions, 'surface' | 'coat' | 'motion' | 'form'> & { form: string; motion?: string; surface?: SurfaceId };

export type Foot = Omit<FootOptions, 'surface' | 'coat'> & { surface?: SurfaceId; coat?: string };

export interface Recipe {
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
  feet: { front: Foot | PartDef; hind?: Foot | PartDef };
  tail: PartDef;
  /** Style, size, wording, surface if not that of the body, and colours of inner side and back. */
  ears: readonly [EarStyle, number, string, SurfaceId?, EarLining?];
  nose: PartDef;
  mouth: PartDef;
  eyes: PartDef;
  horns?: PartDef;
  wings?: PartDef;
}

export function species(id: SpeciesId, r: Recipe): SpeciesDef {
  const build = (end: 'front' | 'hind'): PartDef => {
    const o = r.legs?.[end];
    if (!o) return noLeg();
    if ('traits' in o) return o;
    return leg(end, { motion: 'Federnd', ...o, surface: o.surface ?? r.body, coat: r.coat });
  };
  const [front, hind] = [build('front'), build('hind')];
  const wrist = (front.end ?? hind.end)?.radius ?? 0.06;
  // A foot that no style of `build/feet.ts` describes comes as a finished part.
  const [frontFoot, hindFoot] = [r.feet.front, r.feet.hind ?? r.feet.front].map((o, i) => ('traits' in o ? o : foot({ surface: r.body, coat: r.coat, ...o }, [front, hind][i].end?.radius ?? wrist)));
  const [style, size, form, inner = r.body, lining] = r.ears;
  const listener = ear(style, inner, size, form, r.coat, lining);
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
      ...EXTRAS[id],
    },
  };
}

export const coat = (id: string, kind: SurfaceKind, color: number, under?: number, pattern?: [PatternKind, number]): SurfaceId =>
  surface(id, { kind, color, under, pattern: pattern && { kind: pattern[0], color: pattern[1] } });

export const black = surface('blackNose', { kind: 'wet', color: 0x1b191b });
export const pink = surface('pinkNose', { kind: 'wet', color: 0xc47f7c });
export const ellipsoid = (bone: string, center: Vec3, radii: Vec3, s?: SurfaceId): ShapeDef => ({ kind: 'ellipsoid', bone, center, radii, surface: s });

/** Hair or spikes along the neck and back as upright sheets in the middle. */
export const crest = (bone: string, from: Vec3, to: Vec3, height: number, color: number, tip = color, lean = -0.1): DetailDef => ({
  kind: 'sheet', bone, color, tipColor: tip,
  rows: [0, 0.5, 1].map((t) => Array.from({ length: 6 }, (_, i): Vec3 => {
    const u = i / 5;
    const rise = t * height * (0.55 + 0.45 * Math.sin(Math.PI * (0.1 + 0.8 * u))) - 0.06;
    return [0.04 * t * (i % 2 ? 1 : -1), from[1] + (to[1] - from[1]) * u + rise, from[2] + (to[2] - from[2]) * u + lean * t];
  })),
});

/** Row of upright, pointed scutes on a back: every other station of the sheet is a tooth. */
export const saw = (bone: string, from: Vec3, to: Vec3, height: number, teeth: number, color: number): DetailDef => ({
  kind: 'sheet', bone, color,
  rows: Array.from({ length: teeth * 2 + 1 }, (_, i): Vec3[] => {
    const u = i / (teeth * 2);
    const at: Vec3 = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - 0.3 * (2 * u - 1) ** 2 * Math.abs(to[1] - from[1] || 0.12), from[2] + (to[2] - from[2]) * u];
    const tooth = i % 2 === 1 ? height * (0.7 + 0.3 * Math.sin(Math.PI * u)) : 0.015;
    return [[at[0], at[1] - 0.06, at[2]], [at[0] * 1.04, at[1] + tooth, at[2] - 0.4 * tooth]];
  }),
});

export const paws = (form: string, thick: number, reach: number, more: Partial<Legs> = {}): Legs => ({ style: 'paw', form, thick, reach, ...more });
export const yellow = surface('birdLeg', { kind: 'scales', color: 0xe0a02c });
export const beakDark = surface('beakDark', { kind: 'smooth', color: 0x3a3532 });
export const birdNose = (s: SurfaceId): PartDef => ({ ...nose('nostrils', s, 0.4, 'Zwei Nasenlöcher im Schnabel', 'Glattes Horn') });
export const birdLegs = (form: string, thick: number, reach: number, s: SurfaceId, foot = yellow): Recipe['legs'] => ({ front: noLeg('Keine, dafür Flügel'), hind: { style: 'bird', form, thick, reach, surface: s, footSurface: foot } });
