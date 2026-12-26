import type { PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';
import { chainTail, type ChainOptions } from './chains';

/*
 * Body without legs that lies on the ground in bows. Chest, belly and rump are one half wave each, and each of them
 * begins and ends in the middle: so every one of them also fits between the parts of other animals. The tail goes on
 * with the same wave.
 */

export interface SnakeOptions {
  surface: SurfaceId;
  coat: string;
  /** Radius of the body in metres. */
  radius: number;
  /** How far each bow leaves the middle. */
  sway: number;
  /** Distance between chest and rump compared to an elephant. */
  span: number;
  forms: readonly [string, string, string];
}

const PIECES = 4;
const calm = { frequency: 0.3, amplitude: 1 };

/** Places of chest and rump along the body, as `buildSkeleton` lays them out for this span. */
function layout(span: number) {
  const stretch = 0.55 * (span - 1);
  const [chest, rump] = [0.7 + stretch, -0.95 - stretch];
  return { chest, rump, belly: (chest + rump) / 2 + 0.025, front: chest + 0.5, back: rump - 0.5 };
}

export function snakeBody({ surface, coat, radius: r, sway, span, forms }: SnakeOptions): { chest: PartDef; belly: PartDef; rump: PartDef } {
  const at = layout(span);
  /** One bow from `from` to `to` (depths of the whole body) around the middle `origin` of its part. */
  const bow = (bone: string, origin: number, from: number, to: number, side: number, lift: number, radii: (u: number) => number): ShapeDef[] =>
    Array.from({ length: PIECES }, (_, i): ShapeDef => {
      const point = (u: number): Vec3 => [side * sway * Math.sin(Math.PI * u), lift, from + (to - from) * u - origin];
      return { kind: 'capsule', bone, from: point(i / PIECES), to: point((i + 1) / PIECES), radii: [radii(i / PIECES), radii((i + 1) / PIECES)] };
    });
  // Three bows of the same length.
  const third = (at.front - at.back) / 3;
  const [first, second] = [at.front - third, at.back + third];
  const base = { surface, motion: calm, bones: [] };
  return {
    chest: {
      ...base,
      traits: { form: forms[0], surface: coat, motion: 'Hebt und senkt sich ruhig' },
      // Slimmer towards the neck.
      shapes: bow('chest', at.chest, at.front, first, 1, 0, (u) => r * (0.84 + 0.16 * Math.min(1, u * 2))),
      chest: { legX: r * 0.9, neck: [0, 0, at.front - at.chest - 0.06] },
    },
    belly: {
      ...base,
      traits: { form: forms[1], surface: coat, motion: 'Schwingt kaum nach' },
      // The belly hangs 10 cm below the line from chest to rump; lifted by as much it lies on the ground like they do.
      shapes: bow('spine', at.belly, first, second, -1, 0.1, () => r),
      span,
    },
    rump: {
      ...base,
      traits: { form: forms[2], surface: coat, motion: 'Wiegt sich beim Gehen' },
      shapes: bow('pelvis', at.rump, second, at.back, 1, 0, (u) => r * (1 - 0.06 * u)),
      rump: { legX: r * 0.9, tail: [0, -0.06 * r, at.back - at.rump + 0.04] },
    },
  };
}

export interface SnakeTailOptions extends Pick<ChainOptions, 'surface' | 'form' | 'coat' | 'motion' | 'tip' | 'size'> {
  /** Radius at the root, that of the body. */
  radius: number;
  sway: number;
  /** Length in metres and length of one bow. */
  length: number;
  bow: number;
}

/** Tail that lies on the ground in bows that get smaller towards its thin end. */
export function snakeTail({ radius, sway, length, bow, ...more }: SnakeTailOptions): PartDef {
  const count = Math.max(6, Math.round(length / (bow / 3)));
  const radii = Array.from({ length: count + 1 }, (_, i) => Math.max(0.022, radius * 0.94 * (1 - (i / count) ** 1.25)));
  const points = radii.map((r, i): Vec3 => {
    const d = (i / count) * length;
    // The first bow goes to the other side than the rump before it.
    return [-sway * (1 - 0.45 * (i / count)) * Math.sin((Math.PI * d) / bow), r - radii[0], -d];
  });
  return chainTail({ ...more, points, radii, skin: radii.findIndex((r) => r < 0.1) - 1, gloss: 0.25, frequency: 0.4, amplitude: 7 });
}
