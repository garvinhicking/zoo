import type { DetailDef, PartDef, Vec3 } from '../types';

/* Antlers of a moose and tusks of a boar: horn that is broad or bent and has to stay sharp on the coarsest grid. */

const add = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: Vec3): Vec3 => add([0, 0, 0], a, 1 / Math.hypot(...a));
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Antlers of a moose: a short beam that leaves the forehead sideways, and on it a broad shovel that opens upwards like
 * a bowl, with short tines along its front and outer rim. The shovel is a closed blade, the tines are tubes.
 */
export function palmAntlers(color: number, tip: number, size: number, form: string, coat: string): PartDef {
  const details: DetailDef[] = [];
  for (const side of [1, -1]) {
    const v = ([x, y, z]: Vec3): Vec3 => [x * side * size, y * size, z * size];
    const m = ([x, y, z]: Vec3): Vec3 => [x * side, y, z];
    // The shovel grows outwards, up and a little back; its chord runs from the rear to the front and rises to the front.
    const out = unit([0.8, 0.46, -0.28]);
    const chord = unit(cross(cross(out, [0, 0.8, 0.6]), out));
    const normal = cross(chord, out);
    const root: Vec3 = [0.4, 0.12, -0.1];
    const stations = [0, 0.14, 0.34, 0.56, 0.78, 0.93, 1];
    const half = [0.07, 0.2, 0.3, 0.33, 0.29, 0.18, 0.06];
    const long = 0.92;
    const middle = (t: number): Vec3 => add(add(root, out, long * t), normal, -0.12 * Math.sin(Math.PI * t));
    details.push(
      { kind: 'tube', bone: 'base', color, points: [v([0.07, -0.12, -0.04]), v([0.22, 0.03, -0.08]), v([0.42, 0.13, -0.1])], radii: [0.06, 0.055, 0.05].map((r) => r * size) },
      {
        kind: 'limb', bone: 'base', color, tipColor: tip, gloss: 0.12,
        points: stations.map((t) => v(middle(t))), radii: [0.04, 0.036, 0.032, 0.03, 0.026, 0.02, 0.012].map((r) => r * size), widths: half.map((w) => w * size),
        across: [m(chord), m(normal)],
      },
    );
    // Tines: along the front rim and around the outer end.
    for (const [t, lean] of [[0.2, 0.9], [0.42, 1], [0.64, 1], [0.84, 0.8]] as const) {
      const k = stations.findIndex((s) => s >= t);
      const w = half[k - 1] + ((half[k] - half[k - 1]) * (t - stations[k - 1])) / (stations[k] - stations[k - 1]);
      const from = add(middle(t), chord, w * 0.8);
      const to = add(add(add(from, chord, 0.2 * lean), normal, -0.12), out, 0.06);
      details.push({ kind: 'tube', bone: 'base', color: tip, points: [v(from), v(add(from, chord, 0.1 * lean)), v(to)], radii: [0.04, 0.034, 0.006].map((r) => r * size) });
    }
    for (const w of [0.35, -0.3]) {
      const from = add(middle(0.95), chord, w * 0.3);
      details.push({ kind: 'tube', bone: 'base', color: tip, points: [v(from), v(add(add(from, out, 0.12), normal, -0.04)), v(add(add(from, out, 0.24), normal, -0.12))], radii: [0.036, 0.03, 0.006].map((r) => r * size) });
    }
    // The brow tine: a short fork that points forwards from the beam.
    details.push({ kind: 'tube', bone: 'base', color: tip, points: [v([0.26, 0.05, -0.08]), v([0.34, 0.1, 0.08]), v([0.38, 0.2, 0.2])], radii: [0.042, 0.034, 0.006].map((r) => r * size) });
  }
  return {
    traits: { form, surface: coat, motion: 'Unbewegt' },
    surface: 'mouthInside',
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [{ name: 'base', at: [0, 0, 0] }],
    shapes: [],
    details,
    hornPlace: 'brow',
  };
}

/**
 * Tusks of a boar for a mouth made by `muzzle`: the lower ones leave the lips at the sides and bend up and back in
 * front of the upper lip, the upper ones are short stumps against which they grind. `w` and `l` are width and length of the muzzle.
 */
export function tusks(w: number, l: number, long: number, color: number): DetailDef[] {
  const z = 0.5 * l;
  return [1, -1].flatMap((side): DetailDef[] => [
    { kind: 'tube', bone: 'jaw', color, points: [[0.05 * w * side, -0.09 * w, z - 0.05], [0.115 * w * side, -0.05 * w, z - 0.02], [(0.15 * w + 0.25 * long) * side, -0.05 * w + 0.55 * long, z - 0.03], [(0.15 * w + 0.3 * long) * side, -0.05 * w + long, z - 0.1]], radii: [0.03, 0.03, 0.022, 0.003] },
    { kind: 'tube', bone: 'snout', color, points: [[0.06 * w * side, -0.03 * w, z - 0.1], [0.125 * w * side, -0.01 * w, z - 0.08], [(0.14 * w + 0.12 * long) * side, 0.02 * w + 0.3 * long, z - 0.1]], radii: [0.026, 0.024, 0.004] },
  ]);
}
