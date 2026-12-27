import type { DetailDef, Vec3 } from '../types';

/* The shell of an armadillo: the bands that let it bend, as lines around a dome. */

/**
 * Grooves around a shell that is an ellipsoid with the given centre and radii: at each depth `z` (measured from the
 * centre) a thin dark tube from flank to flank over the back. It lies half in the skin, so a shell that the body
 * pushes out by a few centimetres still shows it. `reach` is the angle from the top down to which a band runs.
 */
export function shellBands(bone: string, center: Vec3, [rx, ry, rz]: Vec3, depths: readonly number[], color: number, thick = 0.018, reach = 100, lift = 0.012): DetailDef[] {
  return depths.map((z): DetailDef => {
    const k = Math.sqrt(Math.max(0.01, 1 - (z / rz) ** 2));
    const points = Array.from({ length: 15 }, (_, i): Vec3 => {
      const a = ((i / 14) * 2 - 1) * reach * (Math.PI / 180);
      return [center[0] + (rx * k + lift) * Math.sin(a), center[1] + (ry * k + lift) * Math.cos(a), center[2] + z];
    });
    return { kind: 'tube', bone, color, points, radii: points.map((_, i) => (i === 0 || i === 14 ? thick * 0.4 : thick)) };
  });
}
