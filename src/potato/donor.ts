import { FOOT_SLOTS, catalog, uniformSelection, type MotionDef, type SlotId, type SpeciesId, type SurfaceId, type Vec3 } from '../catalog';
import { buildDetails, type DetailMesh } from '../mesh/details';
import { CreatureField } from '../mesh/field';
import { shapeDistance } from '../mesh/shapeDistance';
import { MIN_RADIUS_IN_CELLS, faceFactor, meshCreature, type CreatureMesh } from '../mesh/surfaceNets';
import { buildTissue } from '../mesh/tissue';
import { buildSkeleton, placeOnPart, type JawJoint, type PlacedDetail, type PlacedShape, type Skeleton } from '../skeleton/build';
import { add, length, scale, sub, unit } from './math';
import type { PotatoKind } from './plan';

/** German names for the list of parts. */
export const KIND_LABELS: Record<PotatoKind, string> = {
  body: 'Bauch', legFront: 'Vorderbein', legHind: 'Hinterbein', footFront: 'Vorderfuß', footHind: 'Hinterfuß', head: 'Kopf mit allem', skull: 'Kopf',
  mouth: 'Maul', nose: 'Nase', eye: 'Auge', ear: 'Ohr', horns: 'Hörner', tail: 'Schwanz', wing: 'Flügel',
};

/** Width over which a part fuses with the one that carries it, in metres at size 1. */
const BLEND: Record<PotatoKind, number> = {
  body: 0.3, legFront: 0.3, legHind: 0.3, footFront: 0.2, footHind: 0.2, head: 0.3, skull: 0.3, mouth: 0.2, nose: 0.18, eye: 0.08, ear: 0.12, horns: 0.1, tail: 0.15, wing: 0.1,
};

/** How far the plug of a part sinks into its hole, compared to its radius. */
const SINK: Record<PotatoKind, number> = {
  body: 0, legFront: 0.55, legHind: 0.55, footFront: 0.3, footHind: 0.3, head: 0.3, skull: 0.3, mouth: 0.15, nose: 0.3, eye: 0.5, ear: 0.3, horns: 0.3, tail: 0.3, wing: 0,
};

export interface LegBones {
  upper: number;
  lower: number;
  foot: number;
  /** Point on the sole below the ankle. */
  contact: Vec3;
}

/**
 * One part of one species, cut out of an animal that the catalog has built as usual. All points are those of
 * that animal, the donor; `plug` is the point that sits in the hole and `axis` the direction in which the part leaves it.
 */
export interface PieceDef {
  key: string;
  kind: PotatoKind;
  species: SpeciesId;
  flipped: boolean;
  /** The donor with nothing but the shapes and details of this part, for everything that expects a skeleton. */
  view: Skeleton;
  /** Bones of the donor that belong to the part, parents first. */
  bones: number[];
  plug: Vec3;
  axis: Vec3;
  /** Decides how the part lies when it has to turn right around. */
  hinge: Vec3;
  /** Radius of the part at its plug. */
  radius: number;
  sink: number;
  blend: number;
  /** Ball around everything. */
  center: Vec3;
  reach: number;
  /** Points of everything that is no skin: feathers, thin legs, horns. */
  outline: Vec3[];
  /** Rough share of the weight. */
  mass: number;
  /** Only for legs that can carry. */
  leg: LegBones | null;
  jaw: JawJoint | null;
  surfaces: readonly SurfaceId[];
  /** Slot of the catalog whose movement the bones with the given prefix follow. */
  motions: Record<string, MotionDef>;
  /** Folding of a wing, turned for its side. */
  wing: { side: 1 | -1 } | null;
  /** Lean of the donor in radians, for parts that lie in the plane of its back. */
  pitch: number;
}

const donors = new Map<string, Skeleton>();

/** The whole animal of a species as the catalog builds it, or without its feet. */
function donorOf(species: SpeciesId, bare: boolean): Skeleton {
  const key = `${species}|${bare ? 1 : 0}`;
  let donor = donors.get(key);
  if (!donor) {
    donor = buildSkeleton(uniformSelection(species), { removed: bare ? FOOT_SLOTS : [], sizes: {} });
    donors.set(key, donor);
  }
  return donor;
}

const HEAD_PARTS: readonly SlotId[] = ['head', 'mouth', 'nose', 'eyes', 'earLeft', 'earRight', 'horns', 'tongue'];
const BODY_BONES = ['pelvis', 'spine', 'chest'];
const SKULL_BONES = ['neck', 'nape', 'head'];

const pointsOf = (shape: PlacedShape): Vec3[] => (shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]);

function detailPoints(placed: PlacedDetail): Vec3[] {
  const { detail } = placed;
  const local = detail.kind === 'sheet' ? detail.rows.flat() : detail.kind === 'limb' || detail.kind === 'tube' || detail.kind === 'teeth' || detail.kind === 'tongue' ? detail.points : detail.kind === 'ball' ? [detail.center] : [detail.from];
  return local.map((p) => placeOnPart(placed, p));
}

const defs = new Map<string, PieceDef | null>();

/** The part of a species, or null if the species has nothing there, like a snake without legs. */
export function pieceDef(kind: PotatoKind, species: SpeciesId, flipped = false, bare = false): PieceDef | null {
  const key = `${kind}|${species}|${flipped ? 1 : 0}|${bare ? 1 : 0}`;
  if (!defs.has(key)) defs.set(key, cutOut(key, kind, species, flipped, bare));
  return defs.get(key)!;
}

/** Kinds that a species offers. */
export const kindsOf = (species: SpeciesId, kinds: readonly PotatoKind[]): PotatoKind[] => kinds.filter((kind) => pieceDef(kind, species) !== null);

function cutOut(key: string, kind: PotatoKind, species: SpeciesId, flipped: boolean, bare: boolean): PieceDef | null {
  const isLeg = kind === 'legFront' || kind === 'legHind';
  const isFoot = kind === 'footFront' || kind === 'footHind';
  const donor = donorOf(species, bare && isLeg);
  const side = flipped ? 'Right' : 'Left';
  const index = (name: string) => donor.bones.findIndex((bone) => bone.name === name);
  const withPrefix = (prefixes: readonly string[]) => donor.bones.flatMap((bone, i) => (prefixes.some((prefix) => bone.name.startsWith(`${prefix}.`)) ? [i] : []));
  const named = (names: readonly string[]) => names.map(index).filter((i) => i >= 0);

  let shapes: PlacedShape[] = [];
  let details: PlacedDetail[] = [];
  let bones: number[] = [];
  let plug: Vec3 | undefined;
  let axis: Vec3 | undefined;
  let leg: LegBones | null = null;
  let jaw: JawJoint | null = null;
  let wing: PieceDef['wing'] = null;
  const motions: Record<string, MotionDef> = {};
  const motionOf = (slot: SlotId, prefix: string = slot) => (motions[prefix] = catalog[species].parts[slot].motion);
  const take = (parts: readonly SlotId[]) => {
    shapes = donor.shapes.filter((shape) => parts.includes(shape.part));
    details = donor.details.filter((placed) => parts.includes(placed.slot));
  };

  if (kind === 'body') {
    take(['chest', 'belly', 'rump']);
    bones = named(BODY_BONES);
    axis = [0, Math.sin(donor.pitch), Math.cos(donor.pitch)];
  } else if (isLeg || isFoot) {
    const slot = `leg${kind.endsWith('Front') ? 'Front' : 'Hind'}${side}` as 'legFrontLeft';
    const footSlot = `foot${kind.endsWith('Front') ? 'Front' : 'Hind'}${side}` as 'footFrontLeft';
    const frame = donor.frames[slot];
    if (!frame || index(`${slot}.upper`) < 0 && isFoot) return null;
    if (isFoot) {
      take([footSlot]);
      bones = named([`${slot}.foot`]);
      if (bones.length === 0) return null;
      plug = donor.bones[bones[0]].rest;
      axis = [0, -1, 0];
    } else {
      take([slot, footSlot]);
      bones = withPrefix([slot]);
      if (bones.length === 0) return null;
      plug = donor.bones[bones[0]].rest;
      const found = donor.legs[slot];
      if (found && found.upper >= 0 && found.lower >= 0 && found.foot >= 0) {
        // Arms hang in the air on their animal; the lowest point below the wrist is their sole.
        const ankle = donor.bones[found.foot].rest;
        const low = Math.min(ankle[1], ...shapes.flatMap((shape) => pointsOf(shape).map((p) => p[1] - Math.min(...shape.radii))), ...details.filter((placed) => placed.slot === footSlot).flatMap(detailPoints).map((p) => p[1] - 0.02));
        leg = { upper: found.upper, lower: found.lower, foot: found.foot, contact: donor.legSlots.includes(slot) ? found.contact : [ankle[0], low, ankle[2]] };
        axis = [0, -1, 0];
      }
      motionOf(slot);
    }
  } else if (kind === 'head' || kind === 'skull') {
    take(kind === 'head' ? HEAD_PARTS : ['head']);
    bones = [...named(SKULL_BONES), ...(kind === 'head' ? withPrefix(HEAD_PARTS) : [])].sort((a, b) => a - b);
    plug = donor.bones[index('neck')].rest;
    axis = unit(sub(donor.bones[index('head')].rest, plug), [0, 0, 1]);
    if (kind === 'head') {
      jaw = donor.jaw;
      for (const slot of ['mouth', 'nose', 'eyes', 'earLeft', 'earRight', 'horns'] as const) motionOf(slot);
    }
  } else if (kind === 'mouth') {
    take(['mouth', 'tongue']);
    bones = withPrefix(['mouth', 'tongue']);
    jaw = donor.jaw;
    motionOf('mouth');
  } else if (kind === 'eye') {
    const name = flipped ? 'right' : 'left';
    const bone = index(`eyes.${name}`);
    if (bone < 0) return null;
    shapes = donor.shapes.filter((shape) => shape.part === 'eyes' && shape.bone === bone);
    details = donor.details.filter(({ slot, detail }) => slot === 'eyes' && detail.bone === name);
    bones = named([`eyes.${name}`, `eyes.${name}Lid`]);
    plug = donor.bones[bone].rest;
    const eye = catalog[species].parts.eyes.eye;
    const yaw = ((eye?.yaw ?? 0) * Math.PI) / 180;
    axis = [Math.sin(yaw) * (flipped ? -1 : 1), 0, Math.cos(yaw)];
    motionOf('eyes');
  } else if (kind === 'wing') {
    const suffix = flipped ? 'R' : 'L';
    details = donor.details.filter(({ slot, detail }) => slot === 'wings' && detail.bone.endsWith(suffix));
    bones = donor.bones.flatMap((bone, i) => (bone.name.startsWith('wings.') && bone.name.endsWith(suffix) ? [i] : []));
    if (bones.length === 0) return null;
    plug = donor.bones[bones[0]].rest;
    wing = { side: flipped ? -1 : 1 };
    motionOf('wings');
  } else {
    const slot: SlotId = kind === 'ear' ? `ear${side}` : kind;
    take([slot]);
    bones = withPrefix([slot]);
    motionOf(slot);
  }
  if (shapes.length === 0 && details.length === 0) return null;

  // Ball around everything, and the middle of all points as the direction in which the part extends.
  const points = [...shapes.flatMap(pointsOf), ...details.flatMap(detailPoints)];
  const middle = scale(points.reduce(add, [0, 0, 0] as Vec3), 1 / points.length);
  const reach = Math.max(...shapes.flatMap((shape) => pointsOf(shape).map((p) => length(sub(p, middle)) + Math.max(...shape.radii))), ...details.flatMap(detailPoints).map((p) => length(sub(p, middle)) + 0.05));
  if (kind === 'body') {
    // The rear third of a belly sits in the hole.
    const along = points.map((p) => p[1] * axis![1] + p[2] * axis![2]);
    const [low, high] = [Math.min(...along), Math.max(...along)];
    const at = low + 0.2 * (high - low) - (middle[1] * axis![1] + middle[2] * axis![2]);
    plug = [0, middle[1] + axis![1] * at, middle[2] + axis![2] * at];
  }
  plug ??= donor.frames[kind === 'ear' ? (`ear${side}` as const) : (kind as SlotId)]?.origin ?? (bones.length > 0 ? donor.bones[bones[0]].rest : middle);
  const symmetric = kind !== 'ear' && kind !== 'wing' && kind !== 'eye' && !isLeg && !isFoot;
  const out = sub(middle, plug);
  axis ??= unit(symmetric ? [0, out[1], out[2]] : out, [0, 0, 1]);
  const volume = shapes.reduce((sum, shape) => sum + (shape.kind === 'capsule' ? Math.PI * ((shape.radii[0] + shape.radii[1]) / 2) ** 2 * (length(sub(shape.to, shape.from)) + shape.radii[0]) : (4 / 3) * Math.PI * shape.radii[0] * shape.radii[1] * shape.radii[2]), 0);
  const inside = shapes.length > 0 ? -Math.min(...shapes.map((shape) => shapeDistance(shape, plug![0], plug![1], plug![2]))) : 0;
  const radius = Math.min(0.6, Math.max(0.05, inside));
  const view: Skeleton = { ...donor, shapes, details, hair: [], tongue: kind === 'head' || kind === 'mouth' ? donor.tongue : null, jaw };
  return {
    key, kind, species, flipped, view, bones, plug, axis, hinge: [0, 0, 1], radius, sink: SINK[kind] * radius, blend: BLEND[kind],
    center: middle, reach, outline: details.flatMap(detailPoints), mass: Math.max(0.002, volume), leg, jaw, surfaces: donor.surfaces, motions, wing, pitch: donor.pitch,
  };
}

/** Skin and details of one part in the coordinates and with the bones of its donor. */
export interface PieceMesh {
  mesh: CreatureMesh;
  details: DetailMesh;
  /** Where the lids of this mesh turn: bone of the donor and its place. */
  lids: [number, Vec3][];
}

const EMPTY_MESH = (surfaces: number): CreatureMesh => ({
  positions: new Float32Array(0), normals: new Float32Array(0), indices: new Uint32Array(0), boneIndices: new Uint8Array(0), boneWeights: new Float32Array(0), surfaceWeights: new Float32Array(surfaces * 0),
});

const meshes = new Map<string, PieceMesh>();
const MESH_CACHE = 400;

/** Details of a part on the given skin. The donor is not touched, although `buildDetails` moves the bones of the lids. */
export function pieceDetails(def: PieceDef, mesh: CreatureMesh, segments: number, cell: number): Pick<PieceMesh, 'details' | 'lids'> {
  const bones = def.view.bones.map((bone) => ({ ...bone }));
  const details = buildDetails({ ...def.view, bones }, mesh, segments, cell);
  return { details, lids: bones.flatMap((bone, i): [number, Vec3][] => (bone.rest !== def.view.bones[i].rest ? [[i, bone.rest]] : [])) };
}

/**
 * The part on its own, as it is shown while it is plugged in visibly or dragged around. Kept for later:
 * the same part of the same species in the same quality is never meshed twice.
 */
export function pieceMesh(def: PieceDef, cell: number, segments: number): PieceMesh {
  const key = `${def.key}|${cell}|${segments}`;
  const found = meshes.get(key);
  if (found) return found;
  let mesh = EMPTY_MESH(def.surfaces.length);
  if (def.view.shapes.length > 0) {
    mesh = meshCreature(def.view, cell);
    // Spreads the skin of knee and ankle by its angle around the hinge, like that of an animal.
    if (def.leg) buildTissue(def.view, mesh, cell);
  }
  const result: PieceMesh = { mesh, ...pieceDetails(def, mesh, segments, cell) };
  if (meshes.size >= MESH_CACHE) meshes.delete(meshes.keys().next().value!);
  meshes.set(key, result);
  return result;
}

const fields = new Map<string, CreatureField>();

/** Distance field of the part alone, in the coordinates of its donor. */
export function pieceField(def: PieceDef, cell: number): CreatureField {
  const key = `${def.key}|${cell}`;
  let field = fields.get(key);
  if (!field) {
    field = new CreatureField(def.view, cell * MIN_RADIUS_IN_CELLS, cell * faceFactor(def.view, cell) * MIN_RADIUS_IN_CELLS);
    if (fields.size >= MESH_CACHE) fields.delete(fields.keys().next().value!);
    fields.set(key, field);
  }
  return field;
}

/** Forgets all meshes, for measurements that want to see the first build. */
export function clearPieceCache(): void {
  meshes.clear();
  fields.clear();
}
