import type { CreatureField, ActiveShapes } from '../mesh/field';
import { INFLUENCE, smoothMin } from '../mesh/field';
import { pieceField } from './donor';
import { inverse, matrix } from './math';
import { toWorld, type Piece, type PotatoSkeleton } from './skeleton';

/** Width in metres over which the bones of two fused parts share the skin. */
const BONE_FADE = 0.22;

/** Local cells come from this ladder, so that parts of similar size share their fields and meshes. */
export function ladder(cell: number): number {
  return Math.round(0.02 * 1.19 ** Math.round(Math.log(cell / 0.02) / Math.log(1.19)) * 1e5) / 1e5;
}

interface FieldPiece {
  piece: Piece;
  field: CreatureField | null;
  /** Rows of the turn from the world to the donor. */
  m: number[];
  scale: number;
  parent: number;
  blend: number;
  min: [number, number, number];
  max: [number, number, number];
}

/** Pieces that matter in one region and, for each, its shapes that do. */
export interface ActivePieces {
  list: number[];
  shapes: ActiveShapes[];
}

/**
 * Skins name bones and surfaces by their numbers in the donor, so that they can be used again when the numbers in the
 * creature change; those of the carrier begin here. The last number of each half is the bone at the plug.
 */
export const CARRIER_CODE = 256;
export const CORE_CODE = CARRIER_CODE - 1;

/** Share of the width of a transition beyond which the skin of a piece ends on its carrier. */
const FAMILY_REACH = 0.85;

/**
 * Distance field of a whole creature for skin that grows together. Every piece keeps the field of its
 * donor, with mouth and soles as there; a piece fuses with the one that carries it and with nothing else.
 * Each piece gets a skin of its own, which runs out smoothly on its carrier (`family`): pieces side by side, such as
 * two legs that stand close, would otherwise share one skin, which tears as soon as they move apart.
 */
export class PotatoField {
  readonly pieces: FieldPiece[];
  /** Distance per piece from the last call of `distance`, and whether it was part of that call. */
  private readonly d: Float64Array;
  private readonly stamp: Int32Array;
  private call = 0;
  private readonly local = new Float64Array(3);
  private readonly scratch = { bones: new Uint8Array(4), weights: new Float32Array(4), surfaces: new Float32Array(64) };
  private readonly score = new Float32Array(2 * CARRIER_CODE);
  readonly bounds: { min: [number, number, number]; max: [number, number, number] };

  /** Metres below the skin of its carrier at which the skin of a piece is cut off: nobody sees it there. */
  private readonly inner: number;

  constructor(skeleton: PotatoSkeleton, cell: number) {
    this.inner = Math.max(2.5 * cell, 0.07);
    this.pieces = skeleton.pieces.map((piece): FieldPiece => {
      const { shapes } = piece.def.view;
      const min: [number, number, number] = [Infinity, Infinity, Infinity];
      const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
      for (const shape of shapes) {
        const radius = Math.max(...shape.radii, cell / piece.scale) * piece.scale;
        for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
          const at = toWorld(piece, p);
          for (let a = 0; a < 3; a++) {
            min[a] = Math.min(min[a], at[a] - radius);
            max[a] = Math.max(max[a], at[a] + radius);
          }
        }
      }
      return {
        piece, min, max, parent: piece.parent, scale: piece.scale, m: matrix(inverse(piece.turn)),
        field: shapes.length > 0 ? pieceField(piece.def, ladder(cell / piece.scale)) : null,
        // A thin part would vanish in a wide transition.
        blend: Math.min(piece.def.blend, piece.def.radius * 1.5) * piece.scale,
      };
    });
    this.d = new Float64Array(this.pieces.length);
    this.stamp = new Int32Array(this.pieces.length).fill(-1);
    const solid = this.pieces.filter(({ field }) => field);
    this.bounds = {
      min: [0, 1, 2].map((a) => Math.min(...solid.map(({ min }) => min[a]))) as [number, number, number],
      max: [0, 1, 2].map((a) => Math.max(...solid.map(({ max }) => max[a]))) as [number, number, number],
    };
  }

  private toLocal({ piece, m, scale }: FieldPiece, x: number, y: number, z: number): Float64Array {
    const [dx, dy, dz] = [x - piece.origin[0], y - piece.origin[1], z - piece.origin[2]];
    const { plug } = piece.def;
    this.local[0] = plug[0] + (m[0] * dx + m[1] * dy + m[2] * dz) / scale;
    this.local[1] = plug[1] + (m[3] * dx + m[4] * dy + m[5] * dz) / scale;
    this.local[2] = plug[2] + (m[6] * dx + m[7] * dy + m[8] * dz) / scale;
    return this.local;
  }

  /** The carrier of a piece if both have skin, else -1. */
  carrierOf(i: number): number {
    const { parent } = this.pieces[i];
    return parent >= 0 && this.pieces[parent].field ? parent : -1;
  }

  /** Box around the skin of a piece and its transition to the carrier. */
  boundsOf(i: number): { min: [number, number, number]; max: [number, number, number] } {
    const { min, max, blend } = this.pieces[i];
    const more = this.carrierOf(i) >= 0 ? blend : 0;
    return { min: [min[0] - more, min[1] - more, min[2] - more], max: [max[0] + more, max[1] + more, max[2] + more] };
  }

  /** A piece and its carrier around a point, for `family`; null if the piece is too far away. The piece comes first. */
  familyAt(i: number, x: number, y: number, z: number, radius: number): ActivePieces | null {
    const list: number[] = [];
    const shapes: ActiveShapes[] = [];
    const reach = radius + INFLUENCE;
    const carrier = this.carrierOf(i);
    for (const k of carrier >= 0 ? [i, carrier] : [i]) {
      const piece = this.pieces[k];
      const more = k === i ? piece.blend : this.pieces[i].blend;
      const { min, max } = piece;
      const far = x < min[0] - reach - more || x > max[0] + reach + more || y < min[1] - reach - more || y > max[1] + reach + more || z < min[2] - reach - more || z > max[2] + reach + more;
      if (far && k === i) return null;
      if (far) continue;
      const p = this.toLocal(piece, x, y, z);
      list.push(k);
      shapes.push(piece.field!.activeShapes(p[0], p[1], p[2], radius / piece.scale));
    }
    return { list, shapes };
  }

  /**
   * Distance to the skin of one piece alone: its own shapes, fused with its carrier where they meet. The skin ends
   * where the transition has run out on the carrier, and a little below the skin of the carrier.
   */
  family(x: number, y: number, z: number, active: ActivePieces): number {
    const { d, stamp, pieces } = this;
    const { list, shapes } = active;
    const call = ++this.call;
    const i = list[0];
    const own = pieces[i];
    let p = this.toLocal(own, x, y, z);
    const di = own.field!.distance(p[0], p[1], p[2], shapes[0]) * own.scale;
    d[i] = di;
    stamp[i] = call;
    if (list.length < 2) return di;
    const carrier = pieces[list[1]];
    p = this.toLocal(carrier, x, y, z);
    const dc = carrier.field!.distance(p[0], p[1], p[2], shapes[1]) * carrier.scale;
    d[list[1]] = dc;
    stamp[list[1]] = call;
    return Math.max(smoothMin(di, dc, own.blend), di - FAMILY_REACH * own.blend, -dc - this.inner);
  }

  /**
   * Writes the four strongest bones and all surface weights of a point on the skin, as codes of the donors (`CARRIER_CODE`).
   * True if the point belongs to the carrier.
   */
  weights(x: number, y: number, z: number, active: ActivePieces, bones: Uint16Array, boneWeights: Float32Array, surfaces: Float32Array): boolean {
    this.family(x, y, z, active);
    const { d, pieces, score, scratch } = this;
    const { list } = active;
    let home = 0;
    for (let k = 1; k < list.length; k++) if (d[list[k]] < d[list[home]]) home = k;
    // The neighbour with which the skin has grown together here, if any.
    let next = -1;
    const i = list[home];
    for (let k = 0; k < list.length; k++) {
      const j = list[k];
      if (k === home || (pieces[j].parent !== i && pieces[i].parent !== j)) continue;
      if (next < 0 || d[j] < d[list[next]]) next = k;
    }
    const touched: number[] = [];
    const give = (k: number, share: number) => {
      const piece = pieces[list[k]];
      const p = this.toLocal(piece, x, y, z);
      const donorSurfaces = piece.piece.def.surfaces.length;
      scratch.surfaces.fill(0, 0, donorSurfaces);
      scratch.weights.fill(0);
      piece.field!.weights(p[0], p[1], p[2], active.shapes[k], 0, scratch.bones, scratch.weights, scratch.surfaces);
      for (let b = 0; b < 4; b++) {
        if (!(scratch.weights[b] > 0)) continue;
        const bone = k * CARRIER_CODE + scratch.bones[b];
        if (score[bone] === 0) touched.push(bone);
        score[bone] += scratch.weights[b] * share;
      }
      for (let s = 0; s < donorSurfaces; s++) if (scratch.surfaces[s] > 0) surfaces[k * CARRIER_CODE + s] += scratch.surfaces[s] * share;
    };
    let other = 0;
    if (next >= 0) {
      const fade = BONE_FADE * Math.min(pieces[i].scale, pieces[list[next]].scale, 1.5);
      other = Math.max(0, 1 - (d[list[next]] - d[i]) / fade) ** 2 * 0.5;
    }
    give(home, 1 - other);
    if (other > 0) give(next, other);
    let sum = 0;
    for (let slot = 0; slot < 4; slot++) {
      let best = -1;
      for (const bone of touched) if (score[bone] > 0 && (best < 0 || score[bone] > score[best])) best = bone;
      if (best < 0) break;
      bones[slot] = best;
      boneWeights[slot] = score[best];
      sum += score[best];
      score[best] = 0;
    }
    for (const bone of touched) score[bone] = 0;
    if (sum === 0) {
      bones[0] = home * CARRIER_CODE + CORE_CODE;
      boneWeights[0] = sum = 1;
    }
    for (let slot = 0; slot < 4; slot++) boneWeights[slot] /= sum;
    return home === 1;
  }
}
