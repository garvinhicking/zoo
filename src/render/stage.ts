import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { initialMotion, type MotionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { SoftBody } from '../animation/softBody';
import type { RenderMode } from '../mesh/quality';
import type { Scenery } from '../scenery/scenery';
import { LEVEL, hullAt, waterline, type Hull, type Terrain } from '../scenery/terrain';
import type { Shaping } from '../catalog';
import type { Skeleton } from '../skeleton/build';
import { FIELD_OF_VIEW, viewPosition, type View } from '../view/camera';
import { inPose } from '../view/posed';
import type { MeshSuccess } from '../worker/meshJob';
import { CreatureGeometry, CreatureInstance } from './creature';
import { Ground, createBlobShadow } from './ground';
import { createMaterials, type CreatureMaterials } from './materials';
import { Surroundings, paleness } from './surroundings';

const SKY = 0xcfe3ee;
/** Seconds within which the camera has caught up with most of a movement; it follows a tumbling animal even more calmly. */
const FOLLOWING = 0.38;
const NO_HULL: Hull = { z: 0, halfWidth: 1, halfLength: 1 };

interface Animal {
  instance: CreatureInstance;
  poser: Poser;
  soft: SoftBody;
  blob: Mesh | null;
  timeShift: number;
}

/** Everything that lives on the GPU. A mode change replaces the whole stage. */
export class Stage {
  readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);
  /** Plain meadow of the overview and of all measurements; null while other surroundings are shown. */
  private ground: Ground | null = null;
  private surroundings: Surroundings | null = null;
  private readonly fill = new HemisphereLight();
  private readonly materials: CreatureMaterials;
  private readonly sun: DirectionalLight;
  private readonly blobTemplate: ReturnType<typeof createBlobShadow> | null;
  private geometry: CreatureGeometry | null = null;
  private animals: Animal[] = [];
  private count = 1;
  private width = 1;
  private height = 1;
  private travel = 0;
  private level = 0;
  private hull = NO_HULL;
  /** How far the camera has followed the animal, and at which time. */
  private readonly follow = new Vector3();
  private followed = NaN;
  /** Farthest point of the animal from its middle. */
  private reach = 0;
  /** Holds the tongue out while somebody chooses one. */
  showTongue = false;
  /** Share of the idle movement; little while somebody moves the joints. */
  idle = 1;
  /** Nothing swings, so that a point stays below the finger that pulls it. */
  held = false;
  private readonly aim = new Vector3();
  private readonly spot = new Vector3();
  private readonly shifted = initialMotion();

  /** Throws if the browser cannot provide WebGL 2. Without a host the picture stays invisible. */
  constructor(
    host: HTMLElement | null,
    readonly mode: RenderMode,
    pixelRatio = Math.min(window.devicePixelRatio || 1, mode === 'highQuality' ? 2 : 1),
  ) {
    const high = mode === 'highQuality';
    this.renderer = new WebGLRenderer({ antialias: high, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.shadowMap.enabled = high;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.canvas = this.renderer.domElement;
    host?.append(this.canvas);

    this.sun = new DirectionalLight();
    this.sun.castShadow = high;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 5;
    this.sun.shadow.normalBias = 0.03;
    Object.assign(this.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 });
    this.scene.add(this.fill, this.sun, this.sun.target);
    this.materials = createMaterials(mode);
    this.blobTemplate = high ? null : createBlobShadow();
    this.setScenery(null);
  }

  /** Exchanges everything around the animal. Null is the same plain meadow for every measurement. */
  setScenery(scenery: Scenery | null): void {
    const high = this.mode === 'highQuality';
    this.surroundings?.dispose();
    this.ground?.group.removeFromParent();
    this.ground?.dispose();
    this.surroundings = this.ground = null;
    if (scenery) {
      this.surroundings = new Surroundings(scenery, high);
      this.scene.add(this.surroundings.group);
      const { sky, fog, fill, sun } = this.surroundings.atmosphere;
      const horizon = new Color().setRGB(...sky[0]);
      this.scene.background = horizon;
      this.scene.fog = new Fog(horizon, ...fog);
      this.fill.color.setRGB(...fill.sky);
      this.fill.groundColor.setRGB(...fill.ground);
      this.fill.intensity = fill.intensity;
      this.sun.color.setRGB(...sun.color);
      this.sun.intensity = sun.intensity;
      this.sun.position.set(...sun.from);
    } else {
      this.ground = new Ground(high);
      this.scene.add(this.ground.group);
      this.scene.background = new Color(SKY);
      this.scene.fog = new Fog(SKY, 14, 48);
      this.fill.color.set(0xe6f1ff);
      this.fill.groundColor.set(0x8b8a63);
      this.fill.intensity = high ? 1.5 : 1.7;
      this.sun.color.set(0xfff1da);
      this.sun.intensity = high ? 2.9 : 2.3;
      this.sun.position.set(5, 9, 6);
    }
    for (const animal of this.animals) {
      animal.poser.terrain = this.terrain;
      if (animal.blob) animal.blob.visible = this.showsBlob;
    }
  }

  get terrain(): Terrain {
    return this.surroundings?.landscape.terrain ?? LEVEL;
  }

  private get showsBlob(): boolean {
    return this.surroundings?.needsBlob ?? true;
  }

  /** Lowest height at which a camera is neither in the ground nor under water. */
  floorAt(x: number, z: number): number {
    const { terrain } = this;
    if (terrain.afloat) return this.level;
    return terrain.flat ? 0 : terrain.height(x, z + this.travel) - terrain.base(this.travel);
  }

  /** Point of the rest pose that belongs to a point in the current picture. */
  detach(point: Vector3): Vector3 {
    return this.animals[0]?.poser.detach(point) ?? point;
  }

  get eye(): Vector3 {
    return this.camera.position;
  }

  /** GPU name for the benchmark report. */
  static gpuName(): string {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return '';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return name;
  }

  get animalTriangles(): number {
    return this.geometry?.triangles ?? 0;
  }

  /** Draw calls and triangles of the last frame. */
  get drawn(): { calls: number; triangles: number } {
    const { calls, triangles } = this.renderer.info.render;
    return { calls, triangles };
  }

  get memory(): { geometries: number; textures: number } {
    const { geometries, textures } = this.renderer.info.memory;
    return { geometries, textures };
  }

  /** The browser has taken the GPU away; whatever was drawn since is empty. */
  get lost(): boolean {
    return this.renderer.getContext().isContextLost();
  }

  setAnimal(data: MeshSuccess): void {
    this.clear();
    this.geometry = new CreatureGeometry(data, this.mode === 'highQuality');
    this.level = waterline(data.skeleton.shapes, data.skeleton.swims);
    this.hull = hullAt(data.skeleton.shapes, this.level);
    this.reach = reachOf(inPose(data.skeleton));
    this.fillAnimals();
  }

  /** Moves joints and changes weights without a new skin. The pose has to fit already, see animation/fit.ts. */
  setPosture(shaping: Shaping): void {
    if (!this.geometry) return;
    this.geometry.data.skeleton.shaping = shaping;
    for (const { poser, soft } of this.animals) {
      poser.setPosture(shaping);
      soft.setWeights(shaping.weights);
    }
  }

  /** Measures the animal again after its posture has changed for good. */
  settlePosture(): void {
    if (this.geometry) this.reach = reachOf(inPose(this.geometry.data.skeleton));
  }

  /** Length of the steps and pace of the legs, which depend on pose and weights. */
  get stride(): number {
    return this.animals[0]?.poser.stride ?? 1;
  }

  get tempo(): number {
    return this.animals[0]?.poser.heft.tempo ?? 1;
  }

  /** Current share of the idle movement. */
  get ease(): number {
    return this.animals[0]?.poser.ease ?? 1;
  }

  /** Gives back all memory of the current animal. */
  clear(): void {
    this.clearAnimals();
    this.geometry?.dispose();
    this.geometry = null;
  }

  setAnimalCount(count: number): void {
    if (count === this.count) return;
    this.count = count;
    this.clearAnimals();
    this.fillAnimals();
    const reach = 5 + 3 * (Math.sqrt(count) - 1);
    Object.assign(this.sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
    this.sun.shadow.camera.updateProjectionMatrix();
  }

  /** `inset` is the height at the bottom that is covered by controls. */
  resize(width: number, height: number, inset: number): void {
    if (width !== this.width || height !== this.height) this.renderer.setSize(width, height, false);
    this.width = width;
    this.height = height;
    const free = Math.max(1, height - inset);
    this.camera.aspect = width / free;
    this.camera.setViewOffset(width, free, 0, 0, width, height);
  }

  render(view: View, motion: MotionState): void {
    for (const { instance, poser, soft, timeShift } of this.animals) {
      const state = timeShift ? Object.assign(this.shifted, motion) : motion;
      if (timeShift) {
        state.time += timeShift;
        state.beat += timeShift;
        state.phase += timeShift;
      }
      poser.showTongue = this.showTongue;
      poser.heft.calm = this.held;
      if (!this.held && poser.ease !== this.idle) poser.ease = Math.abs(this.idle - poser.ease) < 0.004 ? this.idle : poser.ease + (this.idle - poser.ease) * 0.12;
      poser.update(state);
      soft.update(poser, state);
      instance.apply(poser, this.mode === 'highQuality' ? soft.ears : null);
    }
    this.travel = motion.ground;
    this.ground?.update(motion.ground);
    // On a slope the camera follows the animal, whose views are all planned for level ground.
    const poser = this.count === 1 ? this.animals[0]?.poser : undefined;
    const target = this.aim.copy(view.target);
    let { distance } = view;
    if (poser) {
      const { figure, carry } = poser;
      poser.settle(target);
      this.catchUp(carry, motion.time, FOLLOWING + 0.9 * figure.spin);
      target.add(this.follow);
      distance = Math.max(distance * figure.room, figure.spin * this.reach);
    }
    this.camera.position.copy(viewPosition({ ...view, distance, target }));
    if (this.follow.y !== 0) {
      const { position } = this.camera;
      position.y = Math.max(position.y, this.floorAt(position.x, position.z) + 0.25);
    }
    this.camera.lookAt(target);
    const height = poser?.carry.y ?? 0;
    if (this.blobTemplate) this.blobTemplate.material.opacity = paleness(height);
    this.surroundings?.update({ travel: motion.ground, time: motion.time, eye: this.camera.position, level: this.level, hull: this.hull, height });
    this.renderer.render(this.scene, this.camera);
  }

  /** A leap or a flight stays in the picture, but the camera only follows softly. */
  private catchUp(carry: Vector3, time: number, seconds: number): void {
    const dt = time - this.followed;
    this.followed = time;
    if (!(dt >= 0 && dt < 0.5)) this.follow.copy(carry);
    else this.follow.lerp(carry, 1 - Math.exp(-dt / seconds));
  }

  /** Screen position of a joint and its distance to the camera. */
  projectBone(bone: number, offset: Vector3): { x: number; y: number; distance: number; point: Vector3 } | null {
    const poser = this.animals[0]?.poser;
    if (!poser) return null;
    const point = offset.clone().applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
    const distance = point.distanceTo(this.camera.position);
    const screen = point.clone().project(this.camera);
    if (screen.z > 1) return null;
    return { x: ((screen.x + 1) / 2) * this.width, y: ((1 - screen.y) / 2) * this.height, distance, point };
  }

  /** Like `projectBone`, but fills `out` with screen position and distance, so that it can run for many points per frame. False behind the camera. */
  locate(bone: number, [x, y, z]: readonly [number, number, number], out: { x: number; y: number; distance: number }): boolean {
    const poser = this.animals[0]?.poser;
    if (!poser) return false;
    const point = this.spot.set(x, y, z).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
    out.distance = point.distanceTo(this.camera.position);
    point.project(this.camera);
    out.x = ((point.x + 1) / 2) * this.width;
    out.y = ((1 - point.y) / 2) * this.height;
    return point.z <= 1;
  }

  /** Pixels that a length of one metre covers at a distance. */
  metreAt(distance: number): number {
    return this.width / this.camera.aspect / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * distance);
  }

  /**
   * Point below a place on the screen, as far away as `through`: on a plane parallel
   * to the screen, or on a level one for `flat`. Null if the finger points past it.
   */
  under(x: number, y: number, through: Vector3, flat: boolean, out: Vector3): Vector3 | null {
    const { camera } = this;
    out.set((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
    const normal = flat ? this.spot.set(0, 1, 0) : camera.getWorldDirection(this.spot);
    const slope = normal.dot(out);
    const way = (normal.dot(through) - normal.dot(camera.position)) / slope;
    if (Math.abs(slope) < 1e-3 || way <= 0) return null;
    return out.multiplyScalar(way).add(camera.position);
  }

  /** Directions to the right and up as they are on the screen. */
  axes(right: Vector3, up: Vector3): void {
    right.setFromMatrixColumn(this.camera.matrixWorld, 0);
    up.setFromMatrixColumn(this.camera.matrixWorld, 1);
  }

  /** Screen position of a point in the rest pose and the size of one metre there, in pixels. */
  projectPoint(point: Vector3): { x: number; y: number; metre: number } | null {
    const posed = this.animals[0]?.poser.attach(point.clone()) ?? point;
    const distance = posed.distanceTo(this.camera.position);
    const screen = posed.project(this.camera);
    if (screen.z > 1) return null;
    const free = this.width / this.camera.aspect;
    const metre = free / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * distance);
    return { x: ((screen.x + 1) / 2) * this.width, y: ((1 - screen.y) / 2) * this.height, metre };
  }

  dispose(): void {
    this.clear();
    this.materials.dispose();
    this.ground?.dispose();
    this.surroundings?.dispose();
    this.blobTemplate?.geometry.dispose();
    this.blobTemplate?.material.dispose();
    this.sun.dispose();
    this.renderer.dispose();
    // Browsers only allow a few contexts at once, so give this one back now.
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }

  private fillAnimals(): void {
    const { geometry } = this;
    if (!geometry) return;
    const columns = Math.ceil(Math.sqrt(this.count));
    const rows = Math.ceil(this.count / columns);
    for (let i = 0; i < this.count; i++) {
      const soft = new SoftBody(geometry.data.skeleton);
      const instance = new CreatureInstance(geometry, this.materials, soft, this.mode === 'highQuality');
      const x = ((i % columns) - (columns - 1) / 2) * 2.8;
      const z = (Math.floor(i / columns) - (rows - 1) / 2) * 5.8;
      instance.group.position.set(x, 0, z);
      this.scene.add(instance.group);
      let blob: Mesh | null = null;
      if (this.blobTemplate) {
        blob = this.blobTemplate.clone();
        blob.position.x += x;
        blob.position.z += z;
        blob.visible = this.showsBlob;
        this.scene.add(blob);
      }
      this.animals.push({ instance, poser: new Poser(geometry.data.skeleton, this.terrain), soft, blob, timeShift: i * 0.37 });
    }
  }

  private clearAnimals(): void {
    for (const { instance, blob } of this.animals) {
      instance.dispose();
      blob?.removeFromParent();
    }
    this.animals = [];
  }
}

/** Distance that keeps the camera out of an animal that turns over. */
function reachOf({ shapes, bones }: Skeleton): number {
  const root = new Vector3(...bones[0].rest);
  const at = new Vector3();
  let reach = 0;
  for (const shape of shapes) {
    for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) reach = Math.max(reach, at.set(...p).distanceTo(root) + Math.max(...shape.radii));
  }
  return reach + 0.9;
}
