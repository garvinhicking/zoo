import { Quaternion, Vector3 } from 'three';
import type { Vec3 } from '../catalog';
import type { Terrain } from '../scenery/terrain';
import { boneName, placeOnPart } from '../skeleton/build';
import { toRadius } from '../skeleton/frame';
import type { PieceDef } from './donor';
import { toWorld, type Piece, type PotatoSkeleton } from './skeleton';

/** A ball, an ellipsoid (half axes) or a point of something fine, as it lies in the donor. */
interface Lump {
  bone: number;
  at: Vec3;
  radius: number;
  axes: readonly Vec3[] | null;
}

/** The same in the built creature, seen from the bone that moves it. */
interface Element {
  at: Vector3;
  radius: number;
  axes: readonly Vector3[] | null;
}

const DIRECTIONS: readonly Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]];
const lumps = new Map<string, readonly Lump[]>();
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);

/** Everything a part consists of, in few and simple bodies. */
function lumpsOf(def: PieceDef): readonly Lump[] {
  const known = lumps.get(def.key);
  if (known) return known;
  const { shapes, details, bones } = def.view;
  const all: Lump[] = [];
  for (const shape of shapes) {
    if (shape.kind === 'capsule') {
      [shape.from, shape.to].forEach((at, i) => all.push({ bone: shape.bone, at, radius: shape.radii[i], axes: null }));
      continue;
    }
    const turn = new Quaternion().setFromAxisAngle(X, -shape.pitch).multiply(new Quaternion().setFromAxisAngle(Y, shape.yaw));
    const axes = [0, 1, 2].map((a) => new Vector3().setComponent(a, shape.radii[a]).applyQuaternion(turn).toArray() as Vec3);
    all.push({ bone: shape.bone, at: shape.center, radius: 0, axes });
  }
  // Of feathers, thin legs and horns only the outermost points of every bone matter.
  const fine = new Map<number, { at: Vec3; radius: number }[]>();
  for (const placed of details) {
    const { detail, slot, frame } = placed;
    if (detail.kind === 'eye' || detail.kind === 'teeth' || detail.kind === 'tongue') continue;
    const put = (p: Vec3, radius: number, bone = detail.bone) => {
      const index = bones.findIndex((one) => one.name === boneName(slot, bone));
      if (index >= 0) fine.set(index, [...(fine.get(index) ?? []), { at: placeOnPart(placed, p), radius }]);
    };
    if (detail.kind === 'sheet') detail.rows.forEach((row, i) => row.forEach((p) => put(p, 0.01, detail.bones?.[i])));
    else if (detail.kind === 'limb' || detail.kind === 'tube') detail.points.forEach((p, i) => put(p, detail.kind === 'limb' && detail.widths ? 0.02 : toRadius(frame, detail.radii[i])));
    else if (detail.kind === 'ball') put(detail.center, toRadius(frame, Math.min(...detail.radii)));
    else put(detail.from, 0.02);
  }
  for (const [bone, points] of fine) {
    const reach = ({ at, radius }: { at: Vec3; radius: number }, d: Vec3) => at[0] * d[0] + at[1] * d[1] + at[2] * d[2] + radius * Math.hypot(...d);
    const outermost = new Set(DIRECTIONS.map((d) => points.reduce((best, p) => (reach(p, d) > reach(best, d) ? p : best))));
    for (const { at, radius } of outermost) all.push({ bone, at, radius, axes: null });
  }
  lumps.set(def.key, all);
  return all;
}

/** Bones that give way when they meet the ground instead of holding a body up: tails, trunks, ears and wings. */
export const isLimp = (piece: Piece, bone: string): boolean => piece.def.kind === 'wing' || /^(tail|nose|ear(Left|Right)|wings)\./.test(bone);

/**
 * The outside of a creature, bone by bone, as far as the ground is concerned. Works on the poser's arrays, so that
 * nothing has to be copied or allocated in a frame.
 */
export class Footing {
  private readonly elements: Element[][];
  private readonly m = new Float64Array(9);
  private readonly tip = new Vector3();
  private readonly aim = new Vector3();
  private readonly q = new Quaternion();
  private readonly spot = { low: Infinity, element: -1 };
  terrain!: Terrain;
  ground = 0;
  private base = 0;

  constructor(skeleton: PotatoSkeleton) {
    const { bones, pieces } = skeleton;
    this.elements = bones.map(() => []);
    for (const piece of pieces) {
      const turn = new Quaternion(...piece.turn);
      for (const { bone, at, radius, axes } of lumpsOf(piece.def)) {
        const target = piece.bones[bone];
        const world = toWorld(piece, at);
        this.elements[target].push({
          at: new Vector3(world[0] - bones[target].rest[0], world[1] - bones[target].rest[1], world[2] - bones[target].rest[2]), radius: radius * piece.scale,
          axes: axes && axes.map((axis) => new Vector3(...axis).multiplyScalar(piece.scale).applyQuaternion(turn)),
        });
      }
    }
  }

  has(bone: number): boolean {
    return this.elements[bone].length > 0;
  }

  /** From now on questions are about this ground, after the creature has walked the given way. */
  standOn(terrain: Terrain, ground: number): void {
    this.terrain = terrain;
    this.ground = ground;
    this.base = terrain.base(ground);
  }

  heightAt(x: number, z: number): number {
    return this.terrain.flat ? 0 : this.terrain.height(x, z + this.ground) - this.base;
  }

  /** Metres that a foot reaches ahead of and behind the point on which it stands, `offset` metres behind its ankle. */
  span(bone: number, turn: Quaternion, offset: number): [ahead: number, behind: number] {
    let [ahead, behind] = [0, 0];
    for (const { at, radius, axes } of this.elements[bone]) {
      const z = this.tip.copy(at).applyQuaternion(turn).z + offset;
      const wide = axes ? Math.max(...axes.map((axis) => axis.length())) : radius;
      [ahead, behind] = [Math.max(ahead, z + wide), Math.max(behind, wide - z)];
    }
    return [ahead, behind];
  }

  /** Height above the ground of the lowest point of a bone, or of what of it is at most `within` metres from its joint. Infinite if nothing hangs on it. */
  lowest(bone: number, turn: Quaternion, place: Vector3, within = Infinity): number {
    const { m, spot } = this;
    const own = this.elements[bone];
    spot.low = Infinity;
    if (own.length === 0) return Infinity;
    const { x, y, z, w } = turn;
    m[3] = 2 * (x * y + z * w);
    m[4] = 1 - 2 * (x * x + z * z);
    m[5] = 2 * (y * z - x * w);
    const flat = this.terrain.flat;
    if (!flat) {
      m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - z * w); m[2] = 2 * (x * z + y * w);
      m[6] = 2 * (x * z - y * w); m[7] = 2 * (y * z + x * w); m[8] = 1 - 2 * (x * x + y * y);
    }
    for (let i = 0; i < own.length; i++) {
      const { at, radius, axes } = own[i];
      if (at.lengthSq() > within * within) continue;
      let down = radius;
      if (axes) {
        let sum = 0;
        for (const axis of axes) sum += (m[3] * axis.x + m[4] * axis.y + m[5] * axis.z) ** 2;
        down = Math.sqrt(sum);
      }
      let high = place.y + m[3] * at.x + m[4] * at.y + m[5] * at.z - down;
      if (!flat) high -= this.heightAt(place.x + m[0] * at.x + m[1] * at.y + m[2] * at.z, place.z + m[6] * at.x + m[7] * at.y + m[8] * at.z);
      if (high < spot.low) {
        spot.low = high;
        spot.element = i;
      }
    }
    return spot.low;
  }

  /**
   * Bends a bone up until nothing of it is in the ground, so that a tail trails and a trunk lies on the meadow.
   * It leans towards where it points anyway and, if that is straight down, towards `away`. `sunk` metres may stay in the ground.
   * Changes and returns `turn`.
   */
  lay(bone: number, turn: Quaternion, place: Vector3, away: Vector3, sunk = 0): Quaternion {
    for (let round = 0; round < 6; round++) {
      const low = this.lowest(bone, turn, place) + sunk;
      if (low >= -0.004) break;
      const { at } = this.elements[bone][this.spot.element];
      const tip = this.tip.copy(at).applyQuaternion(turn);
      const length = tip.length();
      if (length < 0.02) break;
      const sine = Math.min(0.98, (tip.y - low) / length);
      const aim = this.aim.set(tip.x / length + away.x * 0.8, 0, tip.z / length + away.z * 0.8);
      if (aim.lengthSq() < 1e-4) aim.set(0, 0, 1);
      aim.setLength(Math.sqrt(Math.max(0, 1 - sine * sine)));
      aim.y = sine;
      turn.premultiply(this.q.setFromUnitVectors(tip.divideScalar(length), aim));
    }
    return turn;
  }
}
