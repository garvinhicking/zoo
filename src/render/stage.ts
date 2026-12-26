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
import type { MotionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { SoftBody } from '../animation/softBody';
import type { RenderMode } from '../mesh/quality';
import type { Scenery } from '../scenery/scenery';
import { LEVEL, hullAt, waterline, type Hull, type Terrain } from '../scenery/terrain';
import { FIELD_OF_VIEW, viewPosition, type View } from '../view/camera';
import type { MeshSuccess } from '../worker/meshJob';
import { CreatureGeometry, CreatureInstance } from './creature';
import { Ground, createBlobShadow } from './ground';
import { createMaterials, type CreatureMaterials } from './materials';
import { Surroundings } from './surroundings';

const SKY = 0xcfe3ee;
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
  unsettle(point: Vector3): Vector3 {
    return this.animals[0]?.poser.unsettle(point) ?? point;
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
    this.fillAnimals();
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
      const state = timeShift ? { ...motion, time: motion.time + timeShift, phase: motion.phase + timeShift } : motion;
      poser.update(state);
      soft.update(poser, state);
      instance.apply(poser, this.mode === 'highQuality' ? soft.ears : null);
    }
    this.travel = motion.ground;
    this.ground?.update(motion.ground);
    // On a slope the camera follows the animal, whose views are all planned for level ground.
    const poser = this.count === 1 ? this.animals[0]?.poser : undefined;
    const target = poser ? poser.settle(view.target.clone()) : view.target;
    this.camera.position.copy(viewPosition({ ...view, target }));
    this.camera.lookAt(target);
    this.surroundings?.update({ travel: motion.ground, time: motion.time, eye: this.camera.position, level: this.level, hull: this.hull });
    this.renderer.render(this.scene, this.camera);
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

  /** Screen position of a point in the rest pose and the size of one metre there, in pixels. */
  projectPoint(point: Vector3): { x: number; y: number; metre: number } | null {
    const posed = this.animals[0]?.poser.settle(point.clone()) ?? point;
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
