import type { DetailDef, TeethDef, Vec3 } from './types';

const TOOTH = 0xefe6d0;
const GUM = 0xc0666c;

const mirror = ([x, y, z]: Vec3): Vec3 => [-x, y, z];

interface Row {
  bone: string;
  /** Height at which the teeth leave the gum. */
  y: number;
  /** -1 for teeth of the skull, 1 for teeth of the jaw. */
  up: 1 | -1;
  incisors?: { count: number; radius: number; z: number; length: number; width: number };
  canine?: { x: number; z: number; length: number; width: number };
  /** Cheek teeth of one side, from front to back. */
  molars: { count: number; from: readonly [number, number]; to: readonly [number, number]; length: number; width: number };
}

/** Builds the teeth of one jaw together with the gum they stand in. */
export function dentition({ bone, y, up, incisors, canine, molars }: Row): DetailDef[] {
  const base = { bone, color: TOOTH, kind: 'teeth' } as const;
  // Roots reach into the gum, so that coarse meshes show no gap.
  const root = y - up * 0.012;
  const result: DetailDef[] = [];
  const front: Vec3[] = [];
  if (incisors) {
    for (let i = 0; i <= 6; i++) {
      const angle = ((i / 6) * 2 - 1) * 0.95;
      front.push([Math.sin(angle) * incisors.radius, root, incisors.z + Math.cos(angle) * incisors.radius]);
    }
    result.push({ ...base, shape: 'incisor', along: front, count: incisors.count, length: up * (incisors.length + 0.012), radii: [incisors.width, 0.008] });
  }
  if (canine) {
    for (const side of [1, -1]) {
      const at: Vec3 = [canine.x * side, root, canine.z];
      result.push({ ...base, shape: 'canine', along: [at, at], count: 1, length: up * (canine.length + 0.012), radii: [canine.width, canine.width] });
    }
  }
  const cheek: Vec3[] = [
    [molars.from[0], root, molars.from[1]],
    [molars.to[0], root, molars.to[1]],
  ];
  for (const along of [cheek, cheek.map(mirror)]) {
    result.push({ ...base, shape: 'molar', along, count: molars.count, length: up * (molars.length + 0.012), radii: [molars.width, 0.016] });
  }

  const arch = [...cheek].reverse();
  if (canine) arch.push([canine.x, root, canine.z]);
  const curve = [...arch, ...[...front].reverse(), ...arch.map(mirror).reverse()];
  const pieces = front.length > 0 ? [curve] : [arch, arch.map(mirror)];
  for (const points of pieces) {
    result.push({ kind: 'tube', bone, color: GUM, points, radii: points.map(() => 0.02), gum: true });
  }
  return result;
}

export function countTeeth(details: readonly DetailDef[]): Record<TeethDef['shape'], number> {
  const counts = { incisor: 0, canine: 0, molar: 0 };
  for (const detail of details) if (detail.kind === 'teeth') counts[detail.shape] += detail.count;
  return counts;
}
