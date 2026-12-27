import type { Vec3 } from '../catalog';
import type { Unkneaded } from '../clay/warp';
import { linearRgb, paintBody, type Paint } from '../mesh/colors';
import type { DetailMesh } from '../mesh/details';
import { PERFORMANCE_TRIANGLE_LIMIT, cellSize, type DetailLevel, type RenderMode } from '../mesh/quality';
import type { CreatureMesh } from '../mesh/surfaceNets';
import type { Tissue } from '../mesh/tissue';
import { kneadPotato } from './clay';
import { pieceDetails, pieceMesh, type PieceMesh } from './donor';
import { CARRIER_CODE, CORE_CODE, PotatoField, ladder, type ActivePieces } from './field';
import { anyNormal, cross, matrix, rotate, scale as times, add, unit } from './math';
import type { PotatoPlan } from './plan';
import { buildPotatoSkeleton, toWorld, type Piece, type PotatoSkeleton } from './skeleton';

/** How parts are joined: their skin grows together, or they stay single parts with a ring around every plug. */
export type Joint = 'soft' | 'plugged';

export interface PotatoRequest {
  plan: PotatoPlan;
  joint: Joint;
  mode: RenderMode;
  level: DetailLevel;
  /** Parts that somebody drags around: the first one need not be a belly and shows its plug. */
  fragment?: boolean;
}

/** Everything that is needed to draw a creature; the same fields as for an animal, so that the same materials draw it. */
export interface PotatoBuild {
  skeleton: PotatoSkeleton;
  mesh: CreatureMesh;
  tissue: Tissue;
  paint: Paint;
  details: DetailMesh;
  /** Piece of every vertex of the skin and of the details. */
  owners: Uint16Array;
  detailOwners: Uint16Array;
  joint: Joint;
  /** Grid of the skin in metres and corners of round details, which both get coarser with the number of parts. */
  cell: number;
  segments: number;
  triangles: number;
  /** Milliseconds that the build took. */
  duration: number;
  /** Skin and details as they were before the clay of the plan moved them; missing without clay. */
  unkneaded?: Unkneaded;
}

/** Triangles that a creature may have in high quality; more would take too long to build on a tablet. */
export const FINE_TRIANGLE_LIMIT = 150_000;
/** Coarsest grid of a skin; beyond it legs fall apart. */
const MAX_CELL = 0.36;
/**
 * Triangles per part once that is more than the budget of an animal, from the 24th part on: eyes, teeth and feathers cannot
 * get any simpler, 25 wild parts already have 13,000 of them. The slowest tablet shows sixteen whole animals at once.
 */
const TRIANGLES_PER_PART = 650;

/** Budget of a creature. Up to about the number of parts at which the game warns it is that of an animal. */
export function triangleLimit(pieces: number, mode: RenderMode): number {
  return mode === 'highQuality' ? FINE_TRIANGLE_LIMIT : Math.max(PERFORMANCE_TRIANGLE_LIMIT, pieces * TRIANGLES_PER_PART);
}

/** Colours of the rings, like those of a box of toys. */
export const RING_COLORS = [0xe8483c, 0xf2b632, 0x3d8ee0, 0x56b04a, 0xf08a2c, 0x9a5fd0];
const HOLE_RIM = 0x4a4038;
const HOLE_INSIDE = 0x16110e;
const PIN = 0xf2e6c8;

/** Skin of all shapes of a piece in square metres, counted as if nothing overlapped. */
function areaOf({ def, scale }: Piece): number {
  let area = 0;
  for (const shape of def.view.shapes) {
    if (shape.kind === 'capsule') {
      const [r0, r1] = shape.radii;
      area += Math.PI * (r0 + r1) * Math.hypot(shape.to[0] - shape.from[0], shape.to[1] - shape.from[1], shape.to[2] - shape.from[2]) + 2 * Math.PI * (r0 * r0 + r1 * r1);
    } else {
      const [a, b, c] = shape.radii;
      area += 4 * Math.PI * (((a * b) ** 1.6 + (a * c) ** 1.6 + (b * c) ** 1.6) / 3) ** (1 / 1.6);
    }
  }
  return area * scale * scale;
}

/**
 * Grid and roundness for a creature. Both follow the chosen level as for animals, until the creature has so many
 * parts that it would exceed the budget of triangles: then the grid grows with the square root of its skin.
 */
export function qualityFor(skeleton: PotatoSkeleton, mode: RenderMode, level: DetailLevel): { cell: number; segments: number } {
  const count = skeleton.pieces.length;
  const high = mode === 'highQuality';
  const segments = high ? (count <= 12 ? 20 : count <= 25 ? 14 : 10) : count <= 12 ? 8 : count <= 25 ? 6 : 5;
  const area = skeleton.pieces.reduce((sum, piece) => sum + areaOf(piece), 0);
  // About two triangles per cell of skin; shapes overlap by a third, details take a quarter of the budget.
  const budget = (high ? FINE_TRIANGLE_LIMIT : PERFORMANCE_TRIANGLE_LIMIT) * 0.75;
  const needed = Math.sqrt((2 * area * 0.67) / budget);
  return { cell: coarser(cellSize(mode, level), needed), segments };
}

/** The grid grows in steps, so that one more part seldom changes the skin of all others. */
const STEP = 1.08;
const coarser = (cell: number, needed: number): number => (needed <= cell ? cell : cell * STEP ** Math.ceil(Math.log(needed / cell) / Math.log(STEP) - 1e-9));

/** Builds a creature. Changing nothing but the place of a part meshes nothing again when parts are plugged. */
export function buildPotato(request: PotatoRequest): PotatoBuild {
  const start = performance.now();
  const skeleton = buildPotatoSkeleton(request.plan, request.fragment === true);
  let { cell, segments } = qualityFor(skeleton, request.mode, request.level);
  const limit = triangleLimit(skeleton.pieces.length, request.mode);
  for (let round = 0; ; round++) {
    const build = request.joint === 'soft' ? growTogether(skeleton, cell, segments) : plugTogether(skeleton, cell, segments, request.fragment === true);
    if (build.triangles <= limit || round === 3) {
      // Clay comes last, as for animals: it moves the finished skin, whatever its mesh looks like.
      const unkneaded = request.fragment === true ? undefined : kneadPotato({ skeleton, mesh: build.mesh, details: build.details });
      return { ...build, joint: request.joint, ...(unkneaded && { unkneaded }), duration: performance.now() - start };
    }
    // Coarser by what is missing. Eyes, teeth and feathers hardly get smaller, so the skin gives way for them.
    const detailTriangles = build.details.indices.length / 3;
    if (detailTriangles > limit * 0.4 && segments > 3) segments = Math.max(3, Math.floor(segments * 0.7));
    const room = Math.max(limit * 0.2, limit * 0.95 - detailTriangles);
    cell = Math.min(MAX_CELL, coarser(cell, cell * Math.max(1.08, Math.sqrt(build.mesh.indices.length / 3 / room))));
  }
}

class Skin {
  positions: number[] = [];
  normals: number[] = [];
  indices: number[] = [];
  boneIndices: number[] = [];
  boneWeights: number[] = [];
  surfaceWeights: number[] = [];
  owners: number[] = [];
}

/** Collects details of all pieces, rings and plugs. */
class Extras {
  positions: number[] = [];
  normals: number[] = [];
  colors: number[] = [];
  gloss: number[] = [];
  bones: number[] = [];
  boneIndices: number[] = [];
  boneWeights: number[] = [];
  indices: number[] = [];
  owners: number[] = [];

  get count(): number {
    return this.bones.length;
  }

  vertex(p: Vec3, n: Vec3, color: readonly number[], gloss: number, bone: number, owner: number): number {
    this.positions.push(p[0], p[1], p[2]);
    this.normals.push(n[0], n[1], n[2]);
    this.colors.push(color[0], color[1], color[2]);
    this.gloss.push(gloss);
    this.bones.push(bone);
    this.boneIndices.push(bone, 0, 0, 0);
    this.boneWeights.push(1, 0, 0, 0);
    this.owners.push(owner);
    return this.count - 1;
  }

  /** Closed tube along a path; `closed` joins its ends to a ring. */
  tube(path: readonly Vec3[], radii: readonly number[], sides: number, hex: number, gloss: number, bone: number, owner: number, closed = false): void {
    const color = linearRgb(hex);
    const first = this.count;
    const n = path.length;
    let side = anyNormal(unit([path[1][0] - path[0][0], path[1][1] - path[0][1], path[1][2] - path[0][2]]));
    for (let i = 0; i < n; i++) {
      const before = path[closed ? (i + n - 1) % n : Math.max(0, i - 1)];
      const after = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const along = unit([after[0] - before[0], after[1] - before[1], after[2] - before[2]]);
      // Carries the side along the path, so that the tube does not twist.
      side = unit(cross(cross(along, side), along), anyNormal(along));
      const up = cross(along, side);
      for (let k = 0; k < sides; k++) {
        const angle = (k / sides) * Math.PI * 2;
        const out: Vec3 = [side[0] * Math.cos(angle) + up[0] * Math.sin(angle), side[1] * Math.cos(angle) + up[1] * Math.sin(angle), side[2] * Math.cos(angle) + up[2] * Math.sin(angle)];
        this.vertex([path[i][0] + out[0] * radii[i], path[i][1] + out[1] * radii[i], path[i][2] + out[2] * radii[i]], out, color, gloss, bone, owner);
      }
    }
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b] = [first + i * sides, first + ((i + 1) % n) * sides];
      for (let k = 0; k < sides; k++) {
        const l = (k + 1) % sides;
        this.indices.push(a + k, b + k, b + l, a + k, b + l, a + l);
      }
    }
    if (closed) return;
    for (const [ring, at, sign] of [[first, path[0], -1], [first + (n - 1) * sides, path[n - 1], 1]] as const) {
      const along = unit([path[n - 1][0] - path[0][0], path[n - 1][1] - path[0][1], path[n - 1][2] - path[0][2]]);
      const centre = this.vertex(at, times(along, sign), color, gloss, bone, owner);
      for (let k = 0; k < sides; k++) {
        const l = (k + 1) % sides;
        if (sign > 0) this.indices.push(ring + k, centre, ring + l);
        else this.indices.push(ring + k, ring + l, centre);
      }
    }
  }

  /** Ring around `axis`. */
  ring(at: Vec3, axis: Vec3, radius: number, thickness: number, sides: number, hex: number, gloss: number, bone: number, owner: number): void {
    const u = anyNormal(axis);
    const v = cross(axis, u);
    const steps = Math.max(8, sides * 2);
    const path = Array.from({ length: steps }, (_, i): Vec3 => {
      const angle = (i / steps) * Math.PI * 2;
      return [at[0] + (u[0] * Math.cos(angle) + v[0] * Math.sin(angle)) * radius, at[1] + (u[1] * Math.cos(angle) + v[1] * Math.sin(angle)) * radius, at[2] + (u[2] * Math.cos(angle) + v[2] * Math.sin(angle)) * radius];
    });
    this.tube(path, path.map(() => thickness), Math.max(4, Math.round(sides * 0.7)), hex, gloss, bone, owner, true);
  }

  /** Details of one piece, moved from its donor into the creature. */
  piece(piece: Piece, { details, lids }: Pick<PieceMesh, 'details' | 'lids'>, skeleton: PotatoSkeleton): void {
    const first = this.count;
    const m = matrix(piece.turn);
    const count = details.bones.length;
    const { bones } = piece.def.view;
    // A stiff piece cannot open its eyes, so it has no lids.
    const hidden = (bone: number) => piece.rigid && bones[bone].name.endsWith('Lid');
    for (let v = 0; v < count; v++) {
      const p = toWorld(piece, [details.positions[v * 3], details.positions[v * 3 + 1], details.positions[v * 3 + 2]]);
      const [x, y, z] = [details.normals[v * 3], details.normals[v * 3 + 1], details.normals[v * 3 + 2]];
      this.positions.push(p[0], p[1], p[2]);
      this.normals.push(m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z);
      this.colors.push(details.colors[v * 3], details.colors[v * 3 + 1], details.colors[v * 3 + 2]);
      this.gloss.push(details.gloss[v]);
      this.bones.push(piece.bones[details.bones[v]]);
      for (let k = 0; k < 4; k++) {
        this.boneIndices.push(piece.bones[details.boneIndices[v * 4 + k]]);
        this.boneWeights.push(details.boneWeights[v * 4 + k]);
      }
      this.owners.push(piece.index);
    }
    for (let i = 0; i < details.indices.length; i += 3) {
      const [a, b, c] = [details.indices[i], details.indices[i + 1], details.indices[i + 2]];
      if (hidden(details.bones[a]) && hidden(details.bones[b]) && hidden(details.bones[c])) continue;
      this.indices.push(first + a, first + b, first + c);
    }
    // Lids turn around the middle of their eye, which depends on the skin.
    if (!piece.rigid) for (const [bone, rest] of lids) skeleton.bones[piece.bones[bone]].rest = toWorld(piece, rest);
  }

  finish(): DetailMesh {
    const count = this.count;
    return {
      positions: new Float32Array(this.positions), normals: new Float32Array(this.normals), colors: new Float32Array(this.colors), gloss: new Float32Array(this.gloss),
      bones: new Uint8Array(this.bones), boneIndices: new Uint8Array(this.boneIndices), boneWeights: new Float32Array(this.boneWeights),
      hair: new Float32Array(count * 4), guard: new Float32Array(count * 3), sway: new Float32Array(count * 2), indices: new Uint32Array(this.indices),
    };
  }
}

/** Free holes look the same in both kinds of joints: a dark opening with a rim. */
function addHoles(extras: Extras, skeleton: PotatoSkeleton, segments: number): void {
  for (const hole of skeleton.holes) {
    const out = add(hole.at, times(hole.dir, 0.012));
    extras.ring(out, hole.dir, 0.085, 0.022, segments, HOLE_RIM, 0.3, hole.bone, hole.piece);
    extras.tube([add(hole.at, times(hole.dir, -0.02)), add(hole.at, times(hole.dir, 0.014))], [0.085, 0.085], Math.max(8, segments), HOLE_INSIDE, 0, hole.bone, hole.piece);
  }
}

function emptyTissue(count: number): Tissue {
  return {
    fold: new Float32Array(count * 4), foldSlope: new Float32Array(count * 3), muscles: new Float32Array(count * 4),
    muscleSlopeA: new Float32Array(count * 3), muscleSlopeB: new Float32Array(count * 3), sway: new Float32Array(count * 2),
  };
}

type Built = Omit<PotatoBuild, 'joint' | 'duration'>;

function finish(skeleton: PotatoSkeleton, mesh: CreatureMesh, owners: Uint16Array, extras: Extras, cell: number, segments: number): Built {
  const details = extras.finish();
  return {
    skeleton, mesh, details, owners, detailOwners: new Uint16Array(extras.owners), cell, segments,
    tissue: emptyTissue(mesh.positions.length / 3), paint: paintBody(mesh, skeleton.surfaces),
    triangles: (mesh.indices.length + details.indices.length) / 3,
  };
}

/** Every piece keeps its own skin; a ring marks where it is plugged in. */
function plugTogether(skeleton: PotatoSkeleton, cell: number, segments: number, fragment: boolean): Built {
  const skin = new Skin();
  const extras = new Extras();
  const surfaces = skeleton.surfaces.length;
  for (const piece of skeleton.pieces) {
    const own = pieceMesh(piece.def, ladder(cell / piece.scale), segments);
    const { mesh } = own;
    const first = skin.positions.length / 3;
    const m = matrix(piece.turn);
    const count = mesh.positions.length / 3;
    const donorSurfaces = piece.def.surfaces.length;
    for (let v = 0; v < count; v++) {
      const p = toWorld(piece, [mesh.positions[v * 3], mesh.positions[v * 3 + 1], mesh.positions[v * 3 + 2]]);
      const [x, y, z] = [mesh.normals[v * 3], mesh.normals[v * 3 + 1], mesh.normals[v * 3 + 2]];
      skin.positions.push(p[0], p[1], p[2]);
      skin.normals.push(m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z);
      for (let k = 0; k < 4; k++) {
        skin.boneIndices.push(piece.bones[mesh.boneIndices[v * 4 + k]]);
        skin.boneWeights.push(mesh.boneWeights[v * 4 + k]);
      }
      const at = skin.surfaceWeights.length;
      for (let s = 0; s < surfaces; s++) skin.surfaceWeights.push(0);
      for (let s = 0; s < donorSurfaces; s++) {
        const weight = mesh.surfaceWeights[v * donorSurfaces + s];
        if (weight > 0) skin.surfaceWeights[at + piece.surfaces[s]] += weight;
      }
      skin.owners.push(piece.index);
    }
    for (let i = 0; i < mesh.indices.length; i++) skin.indices.push(first + mesh.indices[i]);
    extras.piece(piece, own, skeleton);
    const radius = piece.def.radius * piece.scale;
    const thick = Math.min(0.055, Math.max(0.018, radius * 0.22));
    const color = RING_COLORS[piece.index % RING_COLORS.length];
    if (piece.joint) {
      // The ring lies on the skin of the carrying piece and belongs to it, like the rim of a socket.
      extras.ring(add(piece.joint.at, times(piece.joint.dir, thick * 0.3)), piece.joint.dir, radius * 1.04 + thick, thick, segments, color, 0.45, piece.attach, piece.parent);
    } else if (fragment) {
      // The plug of a part that is not plugged in.
      const back = rotate(piece.turn, times(piece.def.axis, -1));
      const wide = Math.min(0.075, radius * 0.55);
      const from = add(piece.origin, times(back, radius * 0.5));
      extras.tube([from, add(from, times(back, 0.13)), add(from, times(back, 0.17))], [wide, wide, wide * 0.6], Math.max(6, segments), PIN, 0.45, piece.core, piece.index);
      extras.ring(from, back, radius * 1.04 + thick, thick, segments, color, 0.45, piece.core, piece.index);
    }
  }
  addHoles(extras, skeleton, segments);
  const mesh: CreatureMesh = {
    positions: new Float32Array(skin.positions), normals: new Float32Array(skin.normals), indices: new Uint32Array(skin.indices),
    boneIndices: new Uint8Array(skin.boneIndices), boneWeights: new Float32Array(skin.boneWeights), surfaceWeights: new Float32Array(skin.surfaceWeights),
  };
  return finish(skeleton, mesh, new Uint16Array(skin.owners), extras, cell, segments);
}

/** One skin over all pieces. */
function growTogether(skeleton: PotatoSkeleton, cell: number, segments: number): Built {
  const field = new PotatoField(skeleton, cell);
  const solid = field.pieces.some((piece) => piece.field);
  const { mesh, owners, keys } = solid ? meshField(field, skeleton, cell) : { mesh: plugTogether({ ...skeleton, pieces: [], holes: [] }, cell, segments, false).mesh, owners: new Uint16Array(0), keys: [] };
  const extras = new Extras();
  // Eyes and nails look for the skin of their piece: every piece gets the part of the skin that it owns, in the coordinates of its donor.
  const count = owners.length;
  const local = skeleton.pieces.map(() => ({ vertices: [] as number[], indices: [] as number[] }));
  const place = new Int32Array(count);
  for (let v = 0; v < count; v++) place[v] = local[owners[v]].vertices.push(v) - 1;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const [a, b, c] = [mesh.indices[i], mesh.indices[i + 1], mesh.indices[i + 2]];
    if (owners[a] === owners[b] && owners[b] === owners[c]) local[owners[a]].indices.push(place[a], place[b], place[c]);
  }
  for (const piece of skeleton.pieces) {
    if (piece.def.view.details.length === 0) continue;
    // The skin of a piece consists of its own and of what the pieces on it have changed about it.
    const key = `${segments}|${keys[piece.index] ?? piece.def.key}|${skeleton.pieces.flatMap((other) => (other.parent === piece.index && keys[other.index]) || []).join('|')}`;
    const known = remembered(detailCache, key);
    if (known) {
      extras.piece(piece, known, skeleton);
      continue;
    }
    const { vertices, indices } = local[piece.index];
    const m = matrix(piece.turn);
    const positions = new Float32Array(vertices.length * 3);
    vertices.forEach((v, k) => {
      const [dx, dy, dz] = [mesh.positions[v * 3] - piece.origin[0], mesh.positions[v * 3 + 1] - piece.origin[1], mesh.positions[v * 3 + 2] - piece.origin[2]];
      // The transposed turn leads back to the donor.
      positions[k * 3] = piece.def.plug[0] + (m[0] * dx + m[3] * dy + m[6] * dz) / piece.scale;
      positions[k * 3 + 1] = piece.def.plug[1] + (m[1] * dx + m[4] * dy + m[7] * dz) / piece.scale;
      positions[k * 3 + 2] = piece.def.plug[2] + (m[2] * dx + m[5] * dy + m[8] * dz) / piece.scale;
    });
    const own = { positions, indices: new Uint32Array(indices) } as CreatureMesh;
    const made = pieceDetails(piece.def, own, segments, ladder(cell / piece.scale));
    remember(detailCache, key, made);
    extras.piece(piece, made, skeleton);
  }
  addHoles(extras, skeleton, segments);
  return finish(skeleton, mesh, owners, extras, cell, segments);
}

/** Soft skin of one piece, seen from the plug of the belly and with the codes of `PotatoField.weights`, whatever else the creature consists of. */
interface FamilySkin {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  bones: Uint16Array;
  weights: Float32Array;
  /** Vertex and code of every surface weight. */
  surfaceAt: Uint32Array;
  surfaceWeights: Float32Array;
  /** 1 for points that belong to the carrier. */
  carried: Uint8Array;
}

/** Skins and details that were made last. While somebody builds, all but a few pieces stay as they are. */
const familyCache = new Map<string, FamilySkin>();
const detailCache = new Map<string, Pick<PieceMesh, 'details' | 'lids'>>();
/** Two creatures as large as people build them. */
const REMEMBERED = 240;

function remembered<T>(cache: Map<string, T>, key: string): T | undefined {
  const found = cache.get(key);
  if (found) {
    cache.delete(key);
    cache.set(key, found);
  }
  return found;
}

function remember<T>(cache: Map<string, T>, key: string, value: T): void {
  cache.set(key, value);
  if (cache.size > REMEMBERED) cache.delete(cache.keys().next().value!);
}

export function clearSkinCache(): void {
  familyCache.clear();
  detailCache.clear();
}

/** Everything on which the skin of a piece depends: itself, its carrier, where both are and the grid. */
function familyKey(field: PotatoField, piece: Piece, pieces: readonly Piece[], cell: number): string {
  const [root] = pieces;
  const placed = ({ def, scale, turn, origin }: Piece) => `${def.key} ${scale} ${turn.map((v) => v.toFixed(5)).join(' ')} ${origin.map((v, a) => (v - root.origin[a]).toFixed(5)).join(' ')}`;
  const carrier = field.carrierOf(piece.index);
  return `${cell.toFixed(6)} ${placed(piece)}${carrier < 0 ? '' : ` on ${placed(pieces[carrier])}`}`;
}

/** Surface nets over the field of every piece with its transition to the carrier, like `meshCreature` for an animal. */
function meshField(field: PotatoField, skeleton: PotatoSkeleton, cell: number): { mesh: CreatureMesh; owners: Uint16Array; keys: string[] } {
  const { pieces } = skeleton;
  const keys: string[] = [];
  const skins = field.pieces.map((one, i) => {
    if (!one.field) return null;
    keys[i] = familyKey(field, pieces[i], pieces, cell);
    let skin = remembered(familyCache, keys[i]);
    if (!skin) remember(familyCache, keys[i], (skin = meshFamily(field, i, pieces[0].origin, cell)));
    return skin;
  });
  const count = skins.reduce((sum, skin) => sum + (skin ? skin.carried.length : 0), 0);
  const corners = skins.reduce((sum, skin) => sum + (skin ? skin.indices.length : 0), 0);
  const surfaces = skeleton.surfaces.length;
  const mesh: CreatureMesh = {
    positions: new Float32Array(count * 3), normals: new Float32Array(count * 3), indices: new Uint32Array(corners),
    boneIndices: new Uint8Array(count * 4), boneWeights: new Float32Array(count * 4), surfaceWeights: new Float32Array(count * surfaces),
  };
  const owners = new Uint16Array(count);
  let [first, corner] = [0, 0];
  skins.forEach((skin, i) => {
    if (!skin) return;
    const both = [pieces[i], pieces[field.carrierOf(i)] ?? pieces[i]];
    const { origin } = pieces[0];
    for (let k = 0; k < skin.positions.length; k++) mesh.positions[first * 3 + k] = skin.positions[k] + origin[k % 3];
    mesh.normals.set(skin.normals, first * 3);
    mesh.boneWeights.set(skin.weights, first * 4);
    for (let k = 0; k < skin.indices.length; k++) mesh.indices[corner + k] = first + skin.indices[k];
    for (let k = 0; k < skin.bones.length; k++) {
      const piece = both[skin.bones[k] >= CARRIER_CODE ? 1 : 0];
      const bone = skin.bones[k] % CARRIER_CODE;
      mesh.boneIndices[first * 4 + k] = bone === CORE_CODE ? piece.core : piece.bones[bone];
    }
    for (let k = 0; k < skin.surfaceWeights.length; k++) {
      const code = skin.surfaceAt[k * 2 + 1];
      mesh.surfaceWeights[(first + skin.surfaceAt[k * 2]) * surfaces + both[code >= CARRIER_CODE ? 1 : 0].surfaces[code % CARRIER_CODE]] += skin.surfaceWeights[k];
    }
    for (let v = 0; v < skin.carried.length; v++) owners[first + v] = both[skin.carried[v]].index;
    first += skin.carried.length;
    corner += skin.indices.length;
  });
  return { mesh, owners, keys };
}

/** The skin of one piece. */
function meshFamily(field: PotatoField, piece: number, anchor: Vec3, cell: number): FamilySkin {
  const margin = 2.5 * cell;
  const bounds = field.boundsOf(piece);
  const axes = [0, 1, 2].map((a) => {
    // On the same grid for every piece, which begins at the belly, so that a skin does not change when a part far away does.
    const from = anchor[a] + Math.floor((bounds.min[a] - margin - anchor[a]) / cell + 1e-6) * cell;
    const steps = Math.ceil((bounds.max[a] + margin - from) / cell) + 1;
    return Float64Array.from({ length: steps }, (_, i) => from + i * cell);
  });
  const [xs, ys, zs] = axes;
  const [nx, ny, nz] = [xs.length, ys.length, zs.length];
  const stepY = nx;
  const stepZ = nx * ny;
  const values = new Float32Array(nx * ny * nz);
  const BLOCK = cell > 0.07 ? 4 : 8;
  const blocks: { x: number; y: number; z: number; active: ActivePieces }[] = [];
  const reach = Math.sqrt(3) * (BLOCK / 2 + 1) * cell;
  const middle = (axis: Float64Array, start: number) => (axis[start] + axis[Math.min(start + BLOCK, axis.length - 1)]) / 2;
  for (let bz = 0; bz < nz; bz += BLOCK) {
    for (let by = 0; by < ny; by += BLOCK) {
      for (let bx = 0; bx < nx; bx += BLOCK) {
        const [cx, cy, cz] = [middle(xs, bx), middle(ys, by), middle(zs, bz)];
        const active = field.familyAt(piece, cx, cy, cz, reach);
        const centre = active ? field.family(cx, cy, cz, active) : 9;
        const near = active !== null && Math.abs(centre) <= reach * 1.5;
        if (near) blocks.push({ x: bx, y: by, z: bz, active });
        for (let z = bz; z < Math.min(bz + BLOCK, nz); z++) {
          for (let y = by; y < Math.min(by + BLOCK, ny); y++) {
            for (let x = bx; x < Math.min(bx + BLOCK, nx); x++) values[x + y * stepY + z * stepZ] = near ? field.family(xs[x], ys[y], zs[z], active) : centre;
          }
        }
      }
    }
  }

  const vertexAt = new Int32Array(values.length).fill(-1);
  const cells: number[] = [];
  const cellBlocks: number[] = [];
  const positions: number[] = [];
  const corners = [0, 1, stepY, stepY + 1, stepZ, stepZ + 1, stepZ + stepY, stepZ + stepY + 1];
  const edges = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  blocks.forEach((block, b) => {
    for (let z = block.z; z < Math.min(block.z + BLOCK, nz - 1); z++) {
      for (let y = block.y; y < Math.min(block.y + BLOCK, ny - 1); y++) {
        for (let x = block.x; x < Math.min(block.x + BLOCK, nx - 1); x++) {
          const at = x + y * stepY + z * stepZ;
          let inside = 0;
          for (let c = 0; c < 8; c++) if (values[at + corners[c]] < 0) inside++;
          if (inside === 0 || inside === 8) continue;
          let [sx, sy, sz, count] = [0, 0, 0, 0];
          for (let e = 0; e < 24; e += 2) {
            const a = edges[e];
            const c = edges[e + 1];
            const va = values[at + corners[a]];
            const vc = values[at + corners[c]];
            if (va < 0 === vc < 0) continue;
            const t = va / (va - vc);
            sx += (a & 1) + ((c & 1) - (a & 1)) * t;
            sy += ((a >> 1) & 1) + (((c >> 1) & 1) - ((a >> 1) & 1)) * t;
            sz += (a >> 2) + ((c >> 2) - (a >> 2)) * t;
            count++;
          }
          vertexAt[at] = cells.length;
          cells.push(at);
          cellBlocks.push(b);
          positions.push(xs[x] + (sx / count) * cell, ys[y] + (sy / count) * cell, zs[z] + (sz / count) * cell);
        }
      }
    }
  });

  const indices: number[] = [];
  const steps = [1, stepY, stepZ];
  for (const at of cells) {
    for (let axis = 0; axis < 3; axis++) {
      const startsInside = values[at] < 0;
      if (startsInside === values[at + steps[axis]] < 0) continue;
      const u = steps[(axis + 1) % 3];
      const v = steps[(axis + 2) % 3];
      const [a, b, c, d] = [vertexAt[at], vertexAt[at - u], vertexAt[at - u - v], vertexAt[at - v]];
      // At the rim of the grid a neighbour may be missing.
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      if (startsInside) indices.push(a, b, c, a, c, d);
      else indices.push(a, c, b, a, d, c);
    }
  }

  const count = cells.length;
  const skin: Omit<FamilySkin, 'surfaceAt' | 'surfaceWeights'> = {
    positions: new Float32Array(count * 3), normals: new Float32Array(count * 3), indices: new Uint32Array(indices),
    bones: new Uint16Array(count * 4), weights: new Float32Array(count * 4), carried: new Uint8Array(count),
  };
  const surfaceAt: number[] = [];
  const surfaceWeights: number[] = [];
  const bones = new Uint16Array(4);
  const weights = new Float32Array(4);
  const shares = new Float32Array(CARRIER_CODE * 2);
  /** Donors have at most this many surfaces. */
  const most = Math.max(...field.pieces.map((one) => one.piece.def.surfaces.length));
  const e = cell * 0.4;
  for (let i = 0; i < count; i++) {
    const { active } = blocks[cellBlocks[i]];
    const [x, y, z] = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    const n0 = field.family(x + e, y - e, z - e, active);
    const n1 = field.family(x - e, y - e, z + e, active);
    const n2 = field.family(x - e, y + e, z - e, active);
    const n3 = field.family(x + e, y + e, z + e, active);
    const [gx, gy, gz] = [n0 - n1 - n2 + n3, -n0 - n1 + n2 + n3, -n0 + n1 - n2 + n3];
    const length = Math.hypot(gx, gy, gz) || 1;
    skin.normals.set([gx / length, gy / length, gz / length], i * 3);
    skin.positions.set([x - anchor[0], y - anchor[1], z - anchor[2]], i * 3);
    bones.fill(0);
    weights.fill(0);
    skin.carried[i] = field.weights(x, y, z, active, bones, weights, shares) ? 1 : 0;
    skin.bones.set(bones, i * 4);
    skin.weights.set(weights, i * 4);
    let total = 0;
    for (const from of [0, CARRIER_CODE]) for (let s = from; s < from + most; s++) total += shares[s];
    for (const from of [0, CARRIER_CODE]) {
      for (let s = from; s < from + most; s++) {
        if (shares[s] === 0) continue;
        surfaceAt.push(i, s);
        surfaceWeights.push(shares[s] / (total || 1));
        shares[s] = 0;
      }
    }
  }
  return { ...skin, surfaceAt: new Uint32Array(surfaceAt), surfaceWeights: new Float32Array(surfaceWeights) };
}
