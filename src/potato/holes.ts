import type { Vec3 } from '../catalog';
import { pieceDef, type PieceDef } from './donor';
import { add, arc, cross, dot, rotate, scale, sub, unit } from './math';
import type { Hole, PotatoKind } from './plan';
import { holeAt, toSkin, type Piece } from './skeleton';

/** A hole that the game suggests keeps the natural direction of a part unless the skin faces away by more than this. */
const KEEPS_DIRECTION = (72 * Math.PI) / 180;

/** Half the size of the box around the shapes of a part. */
function extents(def: PieceDef): Vec3 {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const shape of def.view.shapes) {
    for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
      for (let a = 0; a < 3; a++) {
        const radius = shape.kind === 'capsule' ? Math.max(...shape.radii) : shape.radii[a];
        min[a] = Math.min(min[a], p[a] - radius);
        max[a] = Math.max(max[a], p[a] + radius);
      }
    }
  }
  return def.view.shapes.length > 0 ? [(max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2] : [def.reach, def.reach, def.reach];
}

/**
 * A hole on the skin of a part, described without knowing its measures: `from` counts from its middle in halves of
 * its size (1 is the edge of its box), `dir` is the direction of the hole. `depth` sinks the plug below the skin.
 */
export function holeOn(def: PieceDef, from: Vec3, dir: Vec3, depth = 0): Hole {
  const size = extents(def);
  const out = unit(dir);
  const start = add(def.center, [from[0] * size[0], from[1] * size[1], from[2] * size[2]]);
  const skin = toSkin(def, start, out);
  return { at: sub(add(skin, scale(out, -depth)), def.plug), dir: out };
}

/** The hole in which the species of `on` carries such a part itself, or null if it has none. */
export function naturalHole(on: PieceDef, kind: PotatoKind, flipped = false): Hole | null {
  const own = pieceDef(kind, on.species, flipped);
  if (!own) return null;
  // Legs are cut from an animal on four feet; the hole is where the animal itself carries the limb.
  const first = own.view.bones[own.bones[0]]?.name;
  const there = kind.startsWith('leg') || kind.startsWith('foot') ? on.view.bones.find((bone) => bone.name === first) : undefined;
  return { at: sub(there?.rest ?? own.plug, on.plug), dir: own.axis };
}

/**
 * The hole that fits a part which somebody drops onto the skin of `piece`: it keeps the direction that is natural for it,
 * such as a leg that points down, as long as the skin does not face away too far. `at` and `normal` are those of the built creature.
 */
export function suggestHole(piece: Piece, at: Vec3, normal: Vec3, part: PieceDef, size = 1): { hole: Hole; turn: number } {
  const n = unit(normal);
  const natural = unit(part.axis);
  const angle = Math.acos(Math.min(1, Math.max(-1, dot(n, natural))));
  let dir = natural;
  if (angle > KEEPS_DIRECTION) {
    // As far towards the natural direction as allowed.
    const side = unit(sub(natural, scale(n, dot(natural, n))), unit(cross(n, [0, 0, 1]), [1, 0, 0]));
    dir = unit(add(scale(n, Math.cos(KEEPS_DIRECTION)), scale(side, Math.sin(KEEPS_DIRECTION))));
  }
  return { hole: holeAt(piece, sub(at, scale(dir, part.sink * size)), dir), turn: uprightTurn(piece, dir, part) };
}

/** Whole degrees by which a part is turned in a hole of the given direction so that it stands as upright as the hole allows. */
export function uprightTurn(piece: Piece, dir: Vec3, part: PieceDef): number {
  const placed = arc(rotate(piece.turn, part.axis), dir, rotate(piece.turn, part.hinge));
  const reference = Math.abs(part.axis[1]) < 0.9 ? ([0, 1, 0] as Vec3) : ([0, 0, 1] as Vec3);
  const now = rotate(placed, rotate(piece.turn, reference));
  const flat = (v: Vec3) => unit(sub(v, scale(dir, dot(v, dir))), [0, 0, 0]);
  const [a, b] = [flat(now), flat(reference)];
  const turn = (Math.atan2(dot(cross(a, b), dir), dot(a, b)) * 180) / Math.PI;
  return Math.round(Number.isFinite(turn) ? turn : 0) * (piece.mirrored ? -1 : 1);
}
