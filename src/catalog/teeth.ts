import type { DetailDef, Vec3 } from './types';

const TOOTH = 0xefe6d0;
const GUM = 0xc0666c;

const mirror = ([x, y, z]: Vec3): Vec3 => [-x, y, z];

interface JawTeeth {
  bone: string;
  /** Height of the gum line. */
  y: number;
  /** -1 for teeth of the skull, 1 for teeth of the jaw. */
  up: 1 | -1;
  /** One side of the row as [x, z], from back to front. */
  back: readonly [number, number];
  corner: readonly [number, number];
  /** Rounded front that joins both sides; without it the row has a gap there. */
  front?: { radius: number; z: number };
  length: number;
  /** Number of notches that hint at single teeth. */
  notches: number;
  canine?: { x: number; z: number; length: number; width: number };
}

/**
 * Teeth of one jaw: a coarse row for the many small ones, single pieces only
 * for the few that characterise the species, and the gum below.
 */
export function dentition({ bone, y, up, back, corner, front, length, notches, canine }: JawTeeth): DetailDef[] {
  // Roots reach into the gum, so that coarse meshes show no gap.
  const root = y - up * 0.012;
  const side: Vec3[] = [[back[0], root, back[1]], [corner[0], root, corner[1]]];
  const arc: Vec3[] = [];
  if (front) {
    for (let i = 0; i <= 6; i++) {
      const angle = (1 - i / 3) * 0.95;
      arc.push([Math.sin(angle) * front.radius, root, front.z + Math.cos(angle) * front.radius]);
    }
  }
  const curves = front ? [[...side, ...arc, ...side.map(mirror).reverse()]] : [side, side.map(mirror)];
  const base = { kind: 'teeth', bone, color: TOOTH } as const;
  const result: DetailDef[] = curves.flatMap((points): DetailDef[] => [
    { ...base, shape: 'row', points, notches, length: up * (length + 0.012), width: 0.012 },
    { kind: 'tube', bone, color: GUM, points: points.map(([x, , z]): Vec3 => [x, y, z]), radii: points.map(() => 0.015), gum: true },
  ]);
  if (canine) {
    for (const x of [canine.x, -canine.x]) {
      result.push({ ...base, shape: 'canine', points: [[x, root, canine.z]], notches: 0, length: up * (canine.length + 0.012), width: canine.width });
    }
  }
  return result;
}
