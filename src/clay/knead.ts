import type { Skeleton } from '../skeleton/build';
import { AT_LIMIT, AT_STEPS, MAX_STROKES, WAY_LIMIT, WAY_STEPS, packUp, sizeFor, tidyStroke, type Clay, type ClayKind, type ClayStroke } from './clay';
import { applySweep, applySweepToDetails, fromBox, kneadAll, partBoxes, piecesOf, reachOf, reachOfDetails, sweepOf, toBox, unkneadedOf, type PartBox, type Pieces, type Sweep, type Unkneaded } from './warp';

export type Vec = [number, number, number];

/** What the kneader needs of a finished animal. It changes places and normals of skin and details in place. */
export interface KneadData {
  skeleton: Pick<Skeleton, 'bones' | 'shapes'>;
  /** For a body that is not made of the parts of one animal: the boxes of its parts and the part of every bone. */
  parts?: { boxes: Map<string, PartBox>; ofBone: readonly (string | null)[] };
  mesh: { positions: Float32Array; normals: Float32Array; indices: Uint32Array; boneIndices: Uint8Array; boneWeights: Float32Array };
  details: { positions: Float32Array; normals: Float32Array; indices: Uint32Array; bones: Uint8Array; boneIndices: Uint8Array; boneWeights: Float32Array };
  unkneaded?: Unkneaded;
}

/** A place on the skin below a finger. */
export interface Hit {
  /** In the animal as it is built and kneaded. */
  point: Vec;
  /** Away from the skin and towards the viewer. */
  normal: Vec;
  /** Where the point is in the picture. */
  posed: Vec;
  bone: number;
  /** Name of the part, see `ClayStroke.part`. */
  part: string;
  /** Metres from the start of the ray. */
  distance: number;
  /** How far the skin has left its built place here. */
  moved: number;
}

/**
 * The ball of a stroke is wider than the finger: of a dent only the middle goes down and the rim comes up around it,
 * and what is pulled takes its surroundings along, so that the skin behind it is not stretched thin.
 */
export const WIDER = { dent: 1.4, bulge: 1, pull: 1.3 } as const;
/** Deepest dent and highest bulge of one press, as shares of the radius, and the seconds after which most of it is there. */
export const PRESS = { dent: { first: 0.07, most: 0.8, seconds: 0.9 }, bulge: { first: 0.12, most: 1.5, seconds: 1.1 } } as const;
/** A pull is cut into straight pieces of at most this share of the radius. */
export const PIECE = 2.4;
/** Further than this, in metres, no hand brings clay from where it was built; the worker never has to hold it back then (`REACH_FREE`). */
export const FAR_ENOUGH = 0.8;
/** The skin between two neighbouring points gets at most this many times longer or shorter than it was built. Beyond that it would look torn or crumpled. */
export const STRETCH = 3.5;
export const SQUEEZE = 4.5;
/** One touch with the smoothing tool takes this share of the clay below its middle away. */
const SMOOTHING = 0.55;
/** Ways shorter than this, in steps, are no clay any more. */
const FAINT = 3;

interface Patch {
  before: Clay;
  after: Clay;
  skin: Uint32Array;
  details: Uint32Array;
  /** Places and normals before the stroke, six numbers per point. */
  old: Float32Array;
}

/** Range of points that have changed since the last call of `takeDirty`. */
export interface Dirty {
  skin: [number, number] | null;
  details: [number, number] | null;
}

/**
 * Kneads one animal by hand, without a screen: finds the skin below a ray, lets a stroke grow while a finger holds it and
 * keeps the result exactly as the worker would build it from the same clay.
 */
export class Kneader {
  readonly rest: Unkneaded;
  private current: Clay;
  /** Skin and details before the stroke that a finger holds right now. */
  private readonly base: Unkneaded;
  private readonly boxes: Map<string, PartBox>;
  private readonly partOfBone: (string | null)[];
  private readonly anyPart: string;
  private readonly skinCount: number;
  private readonly detailCount: number;
  /** Places in the picture, for finding the finger. */
  private readonly posedSkin: Float32Array;
  private readonly posedDetails: Float32Array;
  private matrices: Float32Array = new Float32Array(0);
  private readonly scratchSkin: Uint32Array;
  private readonly scratchDetails: Uint32Array;
  /** Neighbours of every point of the skin along the edges of its triangles: those of point i from `firstNeighbour[i]` on. */
  private readonly firstNeighbour: Uint32Array;
  private readonly neighbours: Uint32Array;
  private readonly pieces: Pieces;
  private live: { stroke: ClayStroke; sweep: Sweep | null; box: PartBox; radius: number; skin: number; details: number; normal: Vec; bone: number; start: Vec } | null = null;
  private patches: Patch[] = [];
  private dirty: Dirty = { skin: null, details: null };

  constructor(private readonly data: KneadData, clay: Clay | undefined) {
    this.current = clay ?? [];
    // Kept with the animal, so that whoever kneads it next starts from the same built form.
    this.rest = data.unkneaded ??= unkneadedOf(data);
    this.base = unkneadedOf(data);
    this.pieces = piecesOf(this.rest.detailPositions, data.details.indices);
    this.boxes = data.parts?.boxes ?? partBoxes(data.skeleton);
    this.skinCount = data.mesh.positions.length / 3;
    this.detailCount = data.details.positions.length / 3;
    this.posedSkin = new Float32Array(this.skinCount * 3);
    this.posedDetails = new Float32Array(this.detailCount * 3);
    this.scratchSkin = new Uint32Array(this.skinCount);
    this.scratchDetails = new Uint32Array(this.detailCount);
    const { indices } = data.mesh;
    this.firstNeighbour = new Uint32Array(this.skinCount + 1);
    for (let i = 0; i < indices.length; i++) this.firstNeighbour[indices[i] + 1] += 2;
    for (let i = 0; i < this.skinCount; i++) this.firstNeighbour[i + 1] += this.firstNeighbour[i];
    this.neighbours = new Uint32Array(indices.length * 2);
    const filled = this.firstNeighbour.slice(0, this.skinCount);
    for (let i = 0; i < indices.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const v = indices[i + k];
        this.neighbours[filled[v]++] = indices[i + ((k + 1) % 3)];
        this.neighbours[filled[v]++] = indices[i + ((k + 2) % 3)];
      }
    }
    if (data.parts) {
      this.partOfBone = [...data.parts.ofBone];
      this.anyPart = this.partOfBone.find((part) => part !== null) ?? '';
      return;
    }
    const { bones, shapes } = data.skeleton;
    this.anyPart = shapes[0]?.part ?? '';
    const own: (string | null)[] = bones.map(() => null);
    for (const shape of shapes) own[shape.bone] ??= shape.part;
    // A bone without skin of its own, such as a feather or an eye, belongs to the part that carries it.
    const fallback = shapes[0]?.part ?? null;
    this.partOfBone = bones.map((_, i) => {
      for (let bone = i; bone >= 0; bone = bones[bone].parent) if (own[bone]) return own[bone];
      return fallback;
    });
  }

  get clay(): Clay {
    return this.current;
  }

  get holding(): boolean {
    return this.live !== null;
  }

  /** Whether another stroke still fits. */
  get full(): boolean {
    return this.current.length >= MAX_STROKES;
  }

  // --- finding the finger -------------------------------------------------------

  /** Tells where the bones are in the picture: twelve numbers per bone, three rows of a matrix that moves a built point. */
  pose(matrices: Float32Array): void {
    this.matrices = matrices;
    const { mesh, details } = this.data;
    for (let i = 0; i < this.skinCount; i++) this.poseOne(mesh.positions, mesh.boneIndices, mesh.boneWeights, i, this.posedSkin);
    for (let i = 0; i < this.detailCount; i++) this.poseOne(details.positions, details.boneIndices, details.boneWeights, i, this.posedDetails);
  }

  private poseOne(positions: Float32Array, indices: Uint8Array, weights: Float32Array, i: number, out: Float32Array): void {
    const m = this.matrices;
    const [x, y, z] = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    let [px, py, pz] = [0, 0, 0];
    for (let k = 0; k < 4; k++) {
      const w = weights[i * 4 + k];
      if (w === 0) continue;
      const at = indices[i * 4 + k] * 12;
      px += w * (m[at] * x + m[at + 1] * y + m[at + 2] * z + m[at + 3]);
      py += w * (m[at + 4] * x + m[at + 5] * y + m[at + 6] * z + m[at + 7]);
      pz += w * (m[at + 8] * x + m[at + 9] * y + m[at + 10] * z + m[at + 11]);
    }
    out[i * 3] = px;
    out[i * 3 + 1] = py;
    out[i * 3 + 2] = pz;
  }

  /** A direction of the picture, seen from a bone of the built animal. */
  private unturn(bone: number, [x, y, z]: Vec): Vec {
    const m = this.matrices;
    const at = bone * 12;
    return [m[at] * x + m[at + 4] * y + m[at + 8] * z, m[at + 1] * x + m[at + 5] * y + m[at + 9] * z, m[at + 2] * x + m[at + 6] * y + m[at + 10] * z];
  }

  /** First skin that a ray meets in the picture; `pose` must have been called. Null if it misses the animal. */
  pick(origin: Vec, direction: Vec): Hit | null {
    const { mesh, details } = this.data;
    let best = { t: Infinity, detail: false, a: 0, b: 0, c: 0, u: 0, v: 0 };
    for (const detail of [false, true]) {
      const posed = detail ? this.posedDetails : this.posedSkin;
      const { indices } = detail ? details : mesh;
      for (let i = 0; i < indices.length; i += 3) {
        const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
        const [e1x, e1y, e1z] = [posed[b] - posed[a], posed[b + 1] - posed[a + 1], posed[b + 2] - posed[a + 2]];
        const [e2x, e2y, e2z] = [posed[c] - posed[a], posed[c + 1] - posed[a + 1], posed[c + 2] - posed[a + 2]];
        const [hx, hy, hz] = [direction[1] * e2z - direction[2] * e2y, direction[2] * e2x - direction[0] * e2z, direction[0] * e2y - direction[1] * e2x];
        const det = e1x * hx + e1y * hy + e1z * hz;
        if (det > -1e-12 && det < 1e-12) continue;
        const [sx, sy, sz] = [origin[0] - posed[a], origin[1] - posed[a + 1], origin[2] - posed[a + 2]];
        const u = (sx * hx + sy * hy + sz * hz) / det;
        if (u < 0 || u > 1) continue;
        const [qx, qy, qz] = [sy * e1z - sz * e1y, sz * e1x - sx * e1z, sx * e1y - sy * e1x];
        const v = (direction[0] * qx + direction[1] * qy + direction[2] * qz) / det;
        if (v < 0 || u + v > 1) continue;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        if (t > 1e-6 && t < best.t) best = { t, detail, a: indices[i], b: indices[i + 1], c: indices[i + 2], u, v };
      }
    }
    if (best.t === Infinity) return null;
    const { positions, normals } = best.detail ? details : mesh;
    const rest = best.detail ? this.rest.detailPositions : this.rest.positions;
    const share = [1 - best.u - best.v, best.u, best.v];
    const corners = [best.a, best.b, best.c];
    const mix = (values: Float32Array): Vec => [0, 1, 2].map((k) => corners.reduce((sum, corner, j) => sum + values[corner * 3 + k] * share[j], 0)) as Vec;
    const point = mix(positions);
    const built = mix(rest);
    const nearest = corners[share.indexOf(Math.max(...share))];
    const bone = best.detail ? details.bones[nearest] : mesh.boneIndices[nearest * 4];
    let normal = mix(normals);
    const length = Math.hypot(...normal) || 1;
    normal = [normal[0] / length, normal[1] / length, normal[2] / length];
    // Leaves and feathers have two sides; clay is always pushed from the side of the viewer.
    const view = this.unturn(bone, direction);
    if (normal[0] * view[0] + normal[1] * view[1] + normal[2] * view[2] > 0) normal = [-normal[0], -normal[1], -normal[2]];
    return {
      point, normal, bone, part: this.partOfBone[bone] ?? this.anyPart,
      posed: [origin[0] + direction[0] * best.t, origin[1] + direction[1] * best.t, origin[2] + direction[2] * best.t],
      distance: best.t, moved: Math.hypot(point[0] - built[0], point[1] - built[1], point[2] - built[2]),
    };
  }

  // --- one stroke -----------------------------------------------------------------

  /** A finger starts a stroke of the given radius in metres. False if the animal can take no more clay or has no such part. */
  begin(kind: ClayKind, hit: Hit, radius: number): boolean {
    this.cancel();
    const box = this.boxes.get(hit.part);
    if (!box || this.full) return false;
    const inside = toBox(box, [0, 1, 2].map((a) => hit.point[a] - box.center[a]));
    const at = [0, 1, 2].map((a) => Math.min(AT_LIMIT, Math.max(-AT_LIMIT, Math.round((inside[a] / box.half[a]) * AT_STEPS))) + 0) as Vec;
    const stroke: ClayStroke = { part: hit.part, kind, size: sizeFor((radius * WIDER[kind]) / box.scale), at, way: [0, 0, 0], ...(kind === 'pull' && { up: packUp(...toBox(box, hit.normal)) }) };
    const probe = sweepOf({ ...stroke, way: [1, 0, 0] }, this.boxes)!;
    this.live = { stroke, sweep: null, box, radius: probe.radius, skin: 0, details: 0, normal: hit.normal, bone: hit.bone, start: [probe.cx, probe.cy, probe.cz] };
    return true;
  }

  /** Radius in metres that the stroke in hand really has; it follows the steps in which clay is stored. */
  get radius(): number {
    return this.live?.radius ?? 0;
  }

  /** For `dent` and `bulge`: the finger has been down for so many seconds. */
  press(seconds: number): void {
    const { live } = this;
    if (!live || live.stroke.kind === 'pull') return;
    const { first, most, seconds: pace } = PRESS[live.stroke.kind];
    const depth = (first + (most - first) * (1 - Math.exp(-Math.max(0, seconds) / pace))) * (live.stroke.kind === 'dent' ? -1 : 1);
    this.setWay(live.normal.map((n) => n * depth * live.radius) as Vec);
  }

  /** For `pull`: the finger has gone this way in the picture, in metres. */
  drag(posedWay: Vec): void {
    const { live } = this;
    if (!live || live.stroke.kind !== 'pull') return;
    this.setWay(this.unturn(live.bone, posedWay));
  }

  /** Where the clay below the finger is now, in the built animal, and how much of the longest piece is used. */
  get reached(): { point: Vec; share: number } | null {
    const { live } = this;
    if (!live) return null;
    // The ball itself knows best how far it came: the ground may have held it up.
    const way = live.sweep ? [live.sweep.vx, live.sweep.vy, live.sweep.vz] : fromBox(live.box, live.stroke.way.map((v) => (v / WAY_STEPS) * live.radius));
    return { point: [live.start[0] + way[0], live.start[1] + way[1], live.start[2] + way[2]], share: Math.hypot(...way) / (PIECE * live.radius) };
  }

  /** Sets the way of the stroke in hand, in metres of the built animal, and shows it. Clay that has gone far enough follows less and less. */
  private setWay(way: Vec): void {
    const { live } = this;
    if (!live) return;
    let steps = toBox(live.box, way).map((v) => (v / live.radius) * WAY_STEPS);
    const longest = Math.max(...steps.map(Math.abs));
    if (longest > WAY_LIMIT) steps = steps.map((v) => (v * WAY_LIMIT) / longest);
    let rounded = steps.map((v) => Math.round(v) + 0) as Vec;
    if (rounded.every((v, a) => v === live.stroke.way[a])) return;
    for (let attempt = 0; ; attempt++) {
      this.show(rounded);
      if (this.farthest() <= FAR_ENOUGH && !this.overstrained()) return;
      // Nothing of it stays if even a short way leads too far.
      rounded = attempt < 8 ? (rounded.map((v) => Math.trunc(v * 0.8) + 0) as Vec) : [0, 0, 0];
    }
  }

  private show(way: Vec): void {
    const live = this.live!;
    this.restoreLive();
    live.stroke = { ...live.stroke, way };
    const tidy = tidyStroke(live.stroke);
    live.sweep = tidy && sweepOf(tidy, this.boxes);
    if (!live.sweep) return;
    const { mesh, details } = this.data;
    live.skin = reachOf(live.sweep, mesh.positions, this.scratchSkin);
    const { loose, all } = reachOfDetails(live.sweep, details.positions, this.pieces, this.scratchDetails);
    live.details = all;
    applySweep(live.sweep, mesh.positions, mesh.normals, this.rest.positions, 0, 0, this.scratchSkin, live.skin);
    applySweepToDetails(live.sweep, details.positions, details.normals, this.rest.detailPositions, this.pieces, this.scratchDetails, loose, all);
    this.markLive();
  }

  /** How far the stroke in hand has brought any point from where it was built, in metres. */
  private farthest(): number {
    const { live } = this;
    if (!live?.sweep) return 0;
    const { mesh, details } = this.data;
    let most = 0;
    const measure = (positions: Float32Array, rest: Float32Array, indices: Uint32Array, count: number) => {
      for (let k = 0; k < count; k++) {
        const at = indices[k] * 3;
        const far = (positions[at] - rest[at]) ** 2 + (positions[at + 1] - rest[at + 1]) ** 2 + (positions[at + 2] - rest[at + 2]) ** 2;
        if (far > most) most = far;
      }
    };
    measure(mesh.positions, this.rest.positions, this.scratchSkin, live.skin);
    measure(details.positions, this.rest.detailPositions, this.scratchDetails, live.details);
    return Math.sqrt(most);
  }

  /** Whether the stroke in hand pulls the skin apart or pushes it together more than it can take, and more than it already was. */
  private overstrained(): boolean {
    const { live, firstNeighbour, neighbours } = this;
    if (!live?.sweep) return false;
    const [now, before, rest] = [this.data.mesh.positions, this.base.positions, this.rest.positions];
    const [most, least] = [STRETCH * STRETCH, 1 / (SQUEEZE * SQUEEZE)];
    for (let k = 0; k < live.skin; k++) {
      const i = this.scratchSkin[k];
      const a = i * 3;
      for (let n = firstNeighbour[i]; n < firstNeighbour[i + 1]; n++) {
        const b = neighbours[n] * 3;
        const built = (rest[a] - rest[b]) ** 2 + (rest[a + 1] - rest[b + 1]) ** 2 + (rest[a + 2] - rest[b + 2]) ** 2;
        // Slivers say nothing.
        if (built < 1e-4) continue;
        const length = (now[a] - now[b]) ** 2 + (now[a + 1] - now[b + 1]) ** 2 + (now[a + 2] - now[b + 2]) ** 2;
        if (length <= most * built && length >= least * built) continue;
        const was = (before[a] - before[b]) ** 2 + (before[a + 1] - before[b + 1]) ** 2 + (before[a + 2] - before[b + 2]) ** 2;
        if (length > most * built ? length > was * 1.02 : length < was * 0.98) return true;
      }
    }
    return false;
  }

  private markLive(): void {
    const { live } = this;
    if (!live) return;
    for (let k = 0; k < live.skin; k++) this.mark('skin', this.scratchSkin[k]);
    for (let k = 0; k < live.details; k++) this.mark('details', this.scratchDetails[k]);
  }

  private mark(part: 'skin' | 'details', index: number): void {
    const range = this.dirty[part];
    if (!range) this.dirty[part] = [index, index];
    else if (index < range[0]) range[0] = index;
    else if (index > range[1]) range[1] = index;
  }

  /** Takes the stroke in hand out of the picture again. */
  private restoreLive(): void {
    const { live } = this;
    if (!live) return;
    const { mesh, details } = this.data;
    copyPoints(this.base.positions, mesh.positions, this.scratchSkin, live.skin);
    copyPoints(this.base.normals, mesh.normals, this.scratchSkin, live.skin);
    copyPoints(this.base.detailPositions, details.positions, this.scratchDetails, live.details);
    copyPoints(this.base.detailNormals, details.normals, this.scratchDetails, live.details);
    this.markLive();
    live.skin = live.details = 0;
    live.sweep = null;
  }

  /** The finger is gone and nothing stays of its stroke. */
  cancel(): void {
    this.restoreLive();
    this.live = null;
  }

  /** The finger is gone and its stroke stays. Null if it has not changed anything. */
  commit(): ClayStroke | null {
    const { live } = this;
    this.live = null;
    if (!live?.sweep) return null;
    const stroke = tidyStroke(live.stroke);
    if (!stroke) return null;
    const { mesh, details } = this.data;
    const skin = this.scratchSkin.slice(0, live.skin);
    const detail = this.scratchDetails.slice(0, live.details);
    const old = new Float32Array((skin.length + detail.length) * 6);
    skin.forEach((i, k) => old.set([...this.base.positions.subarray(i * 3, i * 3 + 3), ...this.base.normals.subarray(i * 3, i * 3 + 3)], k * 6));
    detail.forEach((i, k) => old.set([...this.base.detailPositions.subarray(i * 3, i * 3 + 3), ...this.base.detailNormals.subarray(i * 3, i * 3 + 3)], (skin.length + k) * 6));
    copyPoints(mesh.positions, this.base.positions, skin, skin.length);
    copyPoints(mesh.normals, this.base.normals, skin, skin.length);
    copyPoints(details.positions, this.base.detailPositions, detail, detail.length);
    copyPoints(details.normals, this.base.detailNormals, detail, detail.length);
    for (const i of skin) this.poseOne(mesh.positions, mesh.boneIndices, mesh.boneWeights, i, this.posedSkin);
    for (const i of detail) this.poseOne(details.positions, details.boneIndices, details.boneWeights, i, this.posedDetails);
    const before = this.current;
    this.current = [...before, stroke];
    this.patches.push({ before, after: this.current, skin, details: detail, old });
    // The memory of old places is worth a few megabytes at most.
    let kept = 0;
    for (let i = this.patches.length - 1; i >= 0; i--) if ((kept += this.patches[i].old.length) > 1_500_000 || this.patches.length - i > 40) {
      this.patches.splice(0, i + 1);
      break;
    }
    return stroke;
  }

  // --- whole lists ------------------------------------------------------------------

  /** Shows other clay: one stroke less or a few more go quickly, anything else builds the form anew. */
  set(clay: Clay): void {
    this.cancel();
    if (clay === this.current) return;
    const { mesh, details } = this.data;
    const last = this.patches[this.patches.length - 1];
    if (last && last.after === this.current && last.before === clay) {
      this.patches.pop();
      const { skin, details: detail, old } = last;
      skin.forEach((i, k) => {
        mesh.positions.set(old.subarray(k * 6, k * 6 + 3), i * 3);
        mesh.normals.set(old.subarray(k * 6 + 3, k * 6 + 6), i * 3);
        this.mark('skin', i);
      });
      detail.forEach((i, k) => {
        const at = (skin.length + k) * 6;
        details.positions.set(old.subarray(at, at + 3), i * 3);
        details.normals.set(old.subarray(at + 3, at + 6), i * 3);
        this.mark('details', i);
      });
      copyPoints(mesh.positions, this.base.positions, skin, skin.length);
      copyPoints(mesh.normals, this.base.normals, skin, skin.length);
      copyPoints(details.positions, this.base.detailPositions, detail, detail.length);
      copyPoints(details.normals, this.base.detailNormals, detail, detail.length);
      for (const i of skin) this.poseOne(mesh.positions, mesh.boneIndices, mesh.boneWeights, i, this.posedSkin);
      for (const i of detail) this.poseOne(details.positions, details.boneIndices, details.boneWeights, i, this.posedDetails);
      this.current = clay;
      return;
    }
    const grown = clay.length >= this.current.length && this.current.every((stroke, i) => stroke === clay[i]);
    if (!grown) {
      mesh.positions.set(this.rest.positions);
      mesh.normals.set(this.rest.normals);
      details.positions.set(this.rest.detailPositions);
      details.normals.set(this.rest.detailNormals);
    }
    kneadAll(this.data, this.rest, (grown ? clay.slice(this.current.length) : clay).flatMap((stroke) => sweepOf(stroke, this.boxes) ?? []), this.pieces);
    this.base.positions.set(mesh.positions);
    this.base.normals.set(mesh.normals);
    this.base.detailPositions.set(details.positions);
    this.base.detailNormals.set(details.normals);
    this.patches = [];
    this.current = clay;
    if (this.skinCount > 0) this.dirty.skin = [0, this.skinCount - 1];
    if (this.detailCount > 0) this.dirty.details = [0, this.detailCount - 1];
    if (this.matrices.length > 0) this.pose(this.matrices);
  }

  /** Clay with less of every stroke near a place: a touch of the smoothing tool. The same list if there is nothing to smooth. */
  smoothed(hit: Hit, radius: number): Clay {
    let changed = false;
    const clay = this.current.flatMap((stroke) => {
      const sweep = sweepOf(stroke, this.boxes);
      if (!sweep) return [stroke];
      const reach = radius + sweep.radius;
      const length2 = sweep.vx ** 2 + sweep.vy ** 2 + sweep.vz ** 2;
      const [px, py, pz] = [hit.point[0] - sweep.cx, hit.point[1] - sweep.cy, hit.point[2] - sweep.cz];
      const t = length2 > 0 ? Math.min(1, Math.max(0, (px * sweep.vx + py * sweep.vy + pz * sweep.vz) / length2)) : 0;
      const near = Math.hypot(px - sweep.vx * t, py - sweep.vy * t, pz - sweep.vz * t) / reach;
      if (near >= 1) return [stroke];
      const keep = 1 - SMOOTHING * (1 - near * near) ** 2;
      const way = stroke.way.map((v) => Math.round(v * keep) + 0) as Vec;
      if (way.every((v, a) => v === stroke.way[a])) return [stroke];
      changed = true;
      return Math.hypot(...way) < FAINT ? [] : [{ ...stroke, way }];
    });
    return changed ? clay : this.current;
  }

  /** What has changed in the picture since the last call. */
  takeDirty(): Dirty {
    const { dirty } = this;
    this.dirty = { skin: null, details: null };
    return dirty;
  }
}

function copyPoints(from: Float32Array, to: Float32Array, indices: Uint32Array, count: number): void {
  for (let k = 0; k < count; k++) {
    const at = indices[k] * 3;
    to[at] = from[at];
    to[at + 1] = from[at + 1];
    to[at + 2] = from[at + 2];
  }
}
