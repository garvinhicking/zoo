// Runs in a browser: takes the pictures of single parts with the real materials.
import { Color, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { motionState } from '../../../src/animation/motion';
import { Poser } from '../../../src/animation/poser';
import { SoftBody } from '../../../src/animation/softBody';
import { HAIR_SLOTS, SLOT_IDS, type HairSlot, type SlotId } from '../../../src/catalog';
import { paintBody } from '../../../src/mesh/colors';
import { buildDetails } from '../../../src/mesh/details';
import { cornersOf, growHair, type Lock } from '../../../src/mesh/hair';
import { cellSize } from '../../../src/mesh/quality';
import { shapeDistance } from '../../../src/mesh/shapeDistance';
import { meshCreature } from '../../../src/mesh/surfaceNets';
import { buildTissue } from '../../../src/mesh/tissue';
import { cellSizeOf, type SheetId } from '../../../src/pictures/cells';
import { CreatureGeometry, CreatureInstance } from '../../../src/render/creature';
import { createMaterials } from '../../../src/render/materials';
import { buildSkeleton, type PlacedShape, type Skeleton } from '../../../src/skeleton/build';
import { FIELD_OF_VIEW, viewPosition } from '../../../src/view/camera';
import { animalFor, viewFor, type PictureView } from './views';

/** Quiet middle tone from which black, white and coloured animals all stand out. */
const BACKDROP = 0xa9c6d6;
/** Colour into which everything but the part fades, and how far. */
const HAZE = new Color(0xa3bccb);
const FADE = 0.9;
/** How much of the shading of everything else is left. */
const REST = 0.6;
/** Share of the picture that the part may fill. */
const FILL = 0.86;
const OVERSAMPLING = 3;
const SEGMENTS = 20;
const DENSITY = { density: 1.45, corners: 5, budget: Infinity };

const renderer = new WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
const scene = new Scene();
const materials = createMaterials('highQuality');
const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 100);
const fill = new HemisphereLight(0xf2f6ff, 0x9a9a80, 1.7);
const even = new HemisphereLight(0xffffff, 0xffffff, 3.6);
const sun = new DirectionalLight(0xfff4e2, 2.6);
scene.add(fill, sun, sun.target);

/** An animal and, for every vertex, to which part it belongs. */
interface Model {
  skeleton: Skeleton;
  geometry: CreatureGeometry;
  instance: CreatureInstance;
  poser: Poser;
  soft: SoftBody;
  bodyColors: Float32Array;
  detailColors: Float32Array;
  patternMix: Float32Array;
  /** Relief and shine, which would disturb the mask. */
  surfaceMix: Float32Array;
  surfaceMore: Float32Array;
  gloss: Float32Array;
  /** Part of every detail vertex. */
  owners: SlotId[];
  /** Part whose shape is closest to every vertex of the skin, and how clearly. */
  distances: Map<SlotId, Float32Array>;
}

function build({ selection, shaping }: ReturnType<typeof animalFor>): Model {
  const skeleton = buildSkeleton(selection, shaping);
  const cell = cellSize('highQuality', 3);
  const mesh = meshCreature(skeleton, cell);
  const tissue = buildTissue(skeleton, mesh, cell);
  let locks: Lock[] = [];
  const details = buildDetails(skeleton, mesh, SEGMENTS, cell, () => (locks = growHair(skeleton, mesh, tissue, cell, DENSITY)));
  // The writer keeps the order of the details, hair comes last.
  const owners = skeleton.details.flatMap((placed) => {
    const { bones } = buildDetails({ ...skeleton, details: [placed] }, mesh, SEGMENTS, cell);
    return new Array<SlotId>(bones.length).fill(placed.slot);
  });
  for (const lock of locks) owners.push(...new Array<SlotId>((lock.rings.length - 1) * cornersOf(lock.round === true, DENSITY.corners) + 1).fill(lock.slot));
  if (owners.length !== details.bones.length) throw new Error(`${owners.length} owners for ${details.bones.length} vertices`);

  const paint = paintBody(mesh, skeleton.surfaces, skeleton.pitch);
  const groups = new Map<SlotId, PlacedShape[]>();
  for (const shape of skeleton.shapes) groups.set(shape.part, [...(groups.get(shape.part) ?? []), shape]);
  const count = mesh.positions.length / 3;
  const distances = new Map([...groups].map(([part, shapes]) => {
    const list = new Float32Array(count);
    for (let v = 0; v < count; v++) {
      const [x, y, z] = mesh.positions.subarray(v * 3, v * 3 + 3);
      list[v] = Math.min(...shapes.map((s) => shapeDistance(s, x, y, z)));
    }
    return [part, list] as const;
  }));
  // Skin that has taken on the colour of hair belongs to the hair that has its roots there.
  const dyed = skeleton.hair.filter(({ def }) => !def.fine);
  const roots = locks.filter(({ slot }) => dyed.some((hair) => hair.slot === slot)).map(({ slot, rings }) => ({ slot, at: rings[0].at }));
  for (const { slot, def } of dyed) {
    const index = skeleton.surfaces.indexOf(def.surface);
    const list = distances.get(slot) ?? new Float32Array(count).fill(1);
    distances.set(slot, list);
    for (let v = 0; v < count; v++) {
      const weight = mesh.surfaceWeights[v * skeleton.surfaces.length + index];
      if (weight < 0.02) continue;
      const [x, y, z] = mesh.positions.subarray(v * 3, v * 3 + 3);
      let [nearest, gap] = [slot as SlotId, Infinity];
      for (const root of roots) {
        const d = Math.hypot(root.at[0] - x, root.at[1] - y, root.at[2] - z);
        if (d < gap) [nearest, gap] = [root.slot, d];
      }
      if (nearest === slot && gap < 0.2) list[v] = Math.min(list[v], 1 - 2 * weight);
    }
  }

  const data = { id: 0, skeleton, mesh, tissue, paint, details, preview: false, duration: 0 };
  const geometry = new CreatureGeometry(data, 'highQuality');
  const soft = new SoftBody(skeleton);
  return {
    skeleton, geometry, soft, owners, distances, instance: new CreatureInstance(geometry, materials, soft, false), poser: new Poser(skeleton),
    bodyColors: paint.colors.slice(), detailColors: details.colors.slice(), patternMix: paint.patternMix.slice(),
    surfaceMix: geometry.body.getAttribute('surfaceMix').array.slice() as Float32Array, surfaceMore: geometry.body.getAttribute('surfaceMore').array.slice() as Float32Array, gloss: details.gloss.slice(),
  };
}

const isHair = (slot: SlotId): slot is HairSlot => (HAIR_SLOTS as readonly SlotId[]).includes(slot);

/** Share of every vertex that belongs to the given parts. */
function shares({ owners, distances }: Model, parts: readonly SlotId[]): { body: Float32Array; details: Float32Array } {
  const details = Float32Array.from(owners, (owner) => (parts.includes(owner) ? 1 : 0));
  const count = [...distances.values()][0].length;
  const body = new Float32Array(count);
  const [own, others] = [parts, [...distances.keys()].filter((part) => !parts.includes(part) && !isHair(part))].map((list) => list.flatMap((part) => distances.get(part) ?? []));
  const hair = parts.every(isHair);
  for (let v = 0; v < count; v++) {
    const inside = Math.min(Infinity, ...own.map((list) => list[v]));
    if (inside === Infinity) continue;
    const outside = hair ? 0 : Math.min(Infinity, ...others.map((list) => list[v]));
    body[v] = Math.min(1, Math.max(0, 0.5 + (outside - inside) / (hair ? 1 : 0.06)));
  }
  return { body, details };
}

type Paint = 'mask' | 'picture';

function dress(model: Model, { body, details }: ReturnType<typeof shares>, paint: Paint): void {
  const haze = HAZE.toArray();
  const color = (from: Float32Array, share: Float32Array) => from.map((value, i) => {
    const s = share[Math.floor(i / 3)];
    return paint === 'mask' ? Number(s > 0.5) : value * s + (haze[i % 3] * FADE + value * (1 - FADE)) * (1 - s);
  });
  const set = (geometry: CreatureGeometry['body'], name: string, values: Float32Array) => {
    const attribute = geometry.getAttribute(name);
    (attribute.array as Float32Array).set(values);
    attribute.needsUpdate = true;
  };
  set(model.geometry.body, 'color', color(model.bodyColors, body));
  set(model.geometry.details!, 'color', color(model.detailColors, details));
  set(model.geometry.body, 'patternMix', model.patternMix.map((value, i) => (paint === 'mask' ? 0 : value * body[Math.floor(i / 4)])));
  const plain = (values: Float32Array) => (paint === 'mask' ? new Float32Array(values.length) : values);
  set(model.geometry.body, 'surfaceMix', plain(model.surfaceMix));
  set(model.geometry.body, 'surfaceMore', plain(model.surfaceMore));
  set(model.geometry.details!, 'gloss', plain(model.gloss));
}

/** Sphere around the parts, roughly in the pose of the picture. */
function guess({ geometry, poser }: Model, { body, details }: ReturnType<typeof shares>, tall: number): { target: Vector3; distance: number } {
  const [min, max] = [new Vector3(Infinity, Infinity, Infinity), new Vector3(-Infinity, -Infinity, -Infinity)];
  for (const [mesh, share] of [[geometry.body, body], [geometry.details!, details]] as const) {
    const position = mesh.getAttribute('position');
    for (let v = 0; v < share.length; v += 3) {
      if (share[v] < 0.5) continue;
      const point = poser.attach(new Vector3().fromBufferAttribute(position, v));
      min.min(point);
      max.max(point);
    }
  }
  if (min.x === Infinity) throw new Error('nothing belongs to the part');
  return { target: min.clone().add(max).multiplyScalar(0.5), distance: Math.max(1.2, (min.distanceTo(max) * 1.3) / tall) };
}

/** Shows the given parts in plain white and everything else in black. */
function drawMask(model: Model, share: ReturnType<typeof shares>, width: number, height: number): void {
  dress(model, share, 'mask');
  scene.background = new Color(0);
  sun.visible = false;
  // Bright enough for white, but the shine of black skin stays dark.
  scene.remove(fill);
  scene.add(even);
  renderer.setSize(width, height, false);
  renderer.render(scene, camera);
  scene.remove(even);
  scene.add(fill);
  sun.visible = true;
}

/** Points the camera so that the parts fill the picture. */
function frame(model: Model, view: PictureView, aspect: number): void {
  const [w, h] = [Math.round(256 * aspect), 256];
  const tall = 2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const share = shares(model, view.frame);
  const start = guess(model, share, tall);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  const gl = renderer.getContext();
  const pixels = new Uint8Array(w * h * 4);
  const look = ({ target, distance }: typeof start, [azimuth, polar]: readonly [number, number]) => {
    camera.position.copy(viewPosition({ target, distance, azimuth: (azimuth * Math.PI) / 180, polar: (polar * Math.PI) / 180 }));
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
  const measure = () => {
    drawMask(model, share, w, h);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    let [x0, x1, y0, y1, count] = [w, -1, h, -1, 0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (pixels[(y * w + x) * 4 + 1] < 130) continue;
      count++;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x0, x1, y0, y1, count };
  };
  let [best, most] = [view.angles[0], -1];
  for (const angles of view.angles.length > 1 ? view.angles : []) {
    look(start, angles);
    const { count } = measure();
    if (count > most) [best, most] = [angles, count];
  }
  const { target } = start;
  let { distance } = start;
  for (let round = 0; round < 6; round++) {
    look({ target, distance }, best);
    const { x0, x1, y0, y1, count } = measure();
    if (count === 0) throw new Error('the part is hidden');
    const metre = (distance * tall) / h;
    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    target.addScaledVector(right, ((x0 + x1 + 1) / 2 - w / 2) * metre).addScaledVector(up, ((y0 + y1 + 1) / 2 - h / 2) * metre);
    distance = Math.max(view.least, ((y1 - y0 + 1) * metre) / FILL, ((x1 - x0 + 1) * metre) / aspect / FILL) / tall;
  }
  look({ target, distance }, best);
  // From above the left shoulder of the camera, so that every side of an animal is lit alike.
  sun.position.set(-0.75, 1.1, 1).applyQuaternion(camera.quaternion).add(target);
  sun.target.position.copy(target);
}

/** The current drawing in the size of a cell. */
function shrink(width: number, height: number): CanvasRenderingContext2D {
  const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(renderer.domElement, 0, 0, width, height);
  return context;
}

function take(model: Model, sheet: SheetId, cell: string): string {
  const view = viewFor(sheet, cell);
  const [width, height] = cellSizeOf(sheet);
  const { poser, soft, instance } = model;
  poser.showTongue = sheet === 'tongue';
  for (let i = 0; i < 30; i++) {
    const state = motionState('stand', { time: 3 + i / 30 });
    poser.update(state);
    soft.update(poser, state);
  }
  instance.apply(poser, soft.ears);
  frame(model, view, width / height);
  const share = shares(model, view.parts);
  drawMask(model, share, width * OVERSAMPLING, height * OVERSAMPLING);
  const mask = shrink(width, height).getImageData(0, 0, width, height).data;
  dress(model, share, 'picture');
  scene.background = new Color(BACKDROP);
  renderer.render(scene, camera);
  const context = shrink(width, height);
  if (view.parts.length < SLOT_IDS.length) {
    const picture = context.getImageData(0, 0, width, height);
    const quiet = [BACKDROP >> 16, (BACKDROP >> 8) & 255, BACKDROP & 255];
    for (let i = 0; i < mask.length; i++) {
      if (i % 4 === 3) continue;
      // Even black skin shines a bit.
      const strength = REST + (1 - REST) * Math.min(1, Math.max(0, (mask[i] - 105) / 75));
      picture.data[i] = picture.data[i] * strength + quiet[i % 4] * (1 - strength);
    }
    context.putImageData(picture, 0, 0);
  }
  return context.canvas.toDataURL('image/png');
}

/** Pictures of several cells that show the same animal, or what went wrong. */
function shoot(jobs: readonly (readonly [SheetId, string])[]): string[] {
  const model = build(animalFor(...jobs[0]));
  scene.add(model.instance.group);
  try {
    return jobs.map((job) => {
      try {
        return take(model, ...job);
      } catch (error) {
        return `${job.join('/')}: ${error instanceof Error ? error.message : error}`;
      }
    });
  } finally {
    model.instance.dispose();
    model.geometry.dispose();
  }
}

const load = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};

/** Puts cells into a sheet; `from` keeps the other cells of an older one. */
async function compose(size: readonly [number, number], columns: number, cells: number, fresh: [number, string][], old: { url: string; moves: [number, number][] } | null, quality: number): Promise<string> {
  const [w, h] = size;
  const canvas = Object.assign(document.createElement('canvas'), { width: w * columns, height: h * Math.ceil(cells / columns) });
  // Without transparency the file only holds the picture itself.
  const context = canvas.getContext('2d', { alpha: false })!;
  context.fillStyle = `#${BACKDROP.toString(16)}`;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const at = (i: number): [number, number] => [(i % columns) * w, Math.floor(i / columns) * h];
  if (old) {
    const image = await load(old.url);
    for (const [from, to] of old.moves) context.drawImage(image, ...at(from), w, h, ...at(to), w, h);
  }
  for (const [i, url] of fresh) context.drawImage(await load(url), ...at(i));
  return canvas.toDataURL('image/webp', quality);
}

Object.assign(window, { studio: { shoot, compose } });
