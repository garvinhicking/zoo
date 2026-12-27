import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* Parts of a snail: the house it carries and the short feelers below its eyes. */

export interface ShellOptions {
  /** Soft skin of the stalk on which the house sits. */
  surface: SurfaceId;
  size?: number;
  /** Colour of the outer whorl and of the middle of the spiral. */
  color: number;
  apex: number;
  /** Colour of the line between the whorls and of the lip around the opening. */
  line: number;
  lip: number;
  form: string;
  coat: string;
}

/** How much smaller a whorl is than the one around it. */
const SHRINK = 0.6;
/** Radius of the tube compared to that of its way; a quarter would just touch the next whorl. */
const TUBE = 0.34;
/** Angle at which the opening lies: in front and below. */
const OPENING = -62;

/**
 * House of a snail in the place of a tail, so that it sits in the middle of the back of whatever animal carries it:
 * a dome with the spiral on both of its sides, and around it the last and largest whorl, which ends in the opening
 * at the front. All of it is closed detail and keeps its form on the coarsest grid; only the short stalk is skin.
 */
export function snailShell({ surface, size: s = 1, color, apex, line, lip, form, coat }: ShellOptions): PartDef {
  surfaceOf(surface);
  const middle: Vec3 = [0, 0.52 * s, 0.14 * s];
  const [high, wide] = [0.42 * s, 0.4 * s];
  const radius = (turns: number): number => 0.45 * s * SHRINK ** turns;
  const on = (turns: number, r: number, x = 0): Vec3 => {
    const angle = ((OPENING + 360 * turns) * Math.PI) / 180;
    return [x, middle[1] + Math.sin(angle) * r, middle[2] + Math.cos(angle) * r];
  };
  // The last whorl: from the opening up over the top and down the back, then it dives into the dome.
  const steps = 26;
  const whorl = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * 1.22);
  const details: DetailDef[] = [
    { kind: 'ball', bone: 'seg0', color, center: middle, radii: [wide, high, high] },
    { kind: 'limb', bone: 'seg0', color, tipColor: apex, gloss: 0.35, points: whorl.map((t) => on(t, radius(t))), radii: whorl.map((t) => radius(t) * TUBE * (t > 1.05 ? 1 - (t - 1.05) * 3 : 1)) },
    // The lip around the opening.
    { kind: 'limb', bone: 'seg0', color: lip, gloss: 0.3, points: [on(-0.012, radius(0)), on(0.004, radius(0)), on(0.02, radius(0))], radii: [radius(0) * TUBE * 0.9, radius(0) * TUBE * 1.1, radius(0) * TUBE * 1.02] },
  ];
  // The line between the whorls on both sides: along the inner rim of the last whorl and on over the dome to its middle.
  const turns = Array.from({ length: 40 }, (_, i) => (i / 39) * 3.3);
  for (const side of [1, -1]) {
    details.push({
      kind: 'tube', bone: 'seg0', color: line,
      points: turns.map((t) => {
        const r = radius(t) * (1 - TUBE * 0.96);
        // A little inside of the dome, whose facets lie below its true form on a coarse grid.
        return on(t, r, side * (wide * Math.sqrt(Math.max(0, 1 - (r / high) ** 2)) * 0.95 - 0.004 * s));
      }),
      radii: turns.map((_, i) => (0.03 - 0.012 * (i / 39)) * s),
    });
    details.push({ kind: 'ball', bone: 'seg0', color: apex, center: [middle[0] + side * wide * 0.99, middle[1], middle[2]], radii: [0.02 * s, 0.05 * s, 0.05 * s] });
  }
  return {
    traits: { form, surface: coat, motion: 'Wippt beim Kriechen ganz leicht' },
    surface,
    motion: { frequency: 0.3, amplitude: 1.5 },
    bones: [{ name: 'seg0', at: [0, 0, 0.02 * s] }, { name: 'seg1', parent: 'seg0', at: [0, 0.2 * s, 0.08 * s] }],
    // The stalk: soft skin that reaches from the back into the opening.
    shapes: [{ kind: 'capsule', bone: 'seg0', from: [0, -0.04 * s, 0.02 * s], to: [0, 0.16 * s, 0.12 * s], radii: [0.2 * s, 0.17 * s] }],
    details,
  };
}

/** The short pair of feelers of a snail, with which it tastes the ground: two soft pegs that point ahead and down. */
export function feelers(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const { color } = surfaceOf(surface);
  const s = size;
  return {
    traits: { form, surface: coat, motion: 'Tasten vor und zurück' },
    surface,
    motion: { frequency: 0.7, amplitude: 7 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.06,
    shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.01 * s, -0.05 * s], radii: [0.09 * s, 0.05 * s, 0.05 * s] }],
    details: [1, -1].map((side): DetailDef => ({
      kind: 'limb', bone: 'tip', color, gloss: 0.3,
      points: [[0.05 * side * s, -0.01 * s, -0.05 * s], [0.07 * side * s, -0.03 * s, 0.03 * s], [0.085 * side * s, -0.06 * s, 0.1 * s], [0.092 * side * s, -0.075 * s, 0.13 * s]],
      radii: [0.03 * s, 0.026 * s, 0.024 * s, 0.03 * s],
    })),
  };
}
