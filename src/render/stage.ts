import {
  type Camera,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  type Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { initialMotion, type MotionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { SoftBody } from '../animation/softBody';
import { Squish } from '../animation/squish';
import type { Clay } from '../clay/clay';
import type { KneadData } from '../clay/knead';
import { boneMatrices } from './boneMatrices';
import type { RenderMode } from '../mesh/quality';
import type { Scenery } from '../scenery/scenery';
import { LEVEL, hullAt, waterline, type Hull, type Terrain } from '../scenery/terrain';
import type { Shaping, SurfaceId } from '../catalog';
import type { Skeleton } from '../skeleton/build';
import { FIELD_OF_VIEW, viewPosition, type View } from '../view/camera';
import { flatWindow } from '../view/flatWindow';
import { inPose } from '../view/posed';
import type { MeshSuccess } from '../worker/meshJob';
import { CreatureGeometry, CreatureInstance, boxesOfBones, type Look } from './creature';
import { Couple, type Partner } from './couple';
import { FlatLook, outline, type Outline } from './flatLook';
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
  /** Made once somebody pulls at the animal. */
  squish: Squish | null;
  blob: Mesh | null;
  timeShift: number;
}

/** A moving creature that brings its own meshes, see `Stage.workbench`. */
export interface Guest {
  poser: Pick<Poser, 'worldPosition' | 'worldRotation' | 'carry'>;
  /** Height of the water in which it stands, and its outline there. */
  level: number;
  hull: Hull;
  /** Skin around every bone, for the flat look. */
  boxes: Float32Array;
  group: Object3D;
  /** How far the camera has followed it. */
  follow: Vector3;
  /** What fingers can do to it, as to an animal: pull it like rubber and knead its skin. Missing for one that is only looked at. */
  touch?: GuestTouch;
}

export interface GuestTouch {
  /** The body of rubber, resting in the pose of this moment. */
  squish(): Squish | null;
  kneading(): Kneading | null;
  reshape(skin: readonly [number, number] | null, details: readonly [number, number] | null, done: boolean): void;
  stride: number;
  tempo: number;
  ease: number;
}

/** A body for kneading: what it is made of, its clay, and where its bones are right now, see `boneMatrices`. */
export interface Kneading {
  data: KneadData;
  clay: Clay | undefined;
  matrices: Float32Array;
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
  /** Two animals that face each other take the place of the single one. */
  private pair: Couple | null = null;
  private width = 1;
  private height = 1;
  /** Height that is not covered by controls. */
  private free = 1;
  /** Width at the left that is covered by controls. */
  private left = 0;
  private travel = 0;
  private level = 0;
  /** Style of the 2D mode; null in 3D. */
  private flat: FlatLook | null = null;
  /** For the 2D mode: the skin around every bone, and the view of the whole animal in which the surroundings are seen. */
  private boxes: Float32Array = new Float32Array(0);
  private whole: View | null = null;
  /** Pixels per metre in the 2D mode, and a viewer straight to the side of whatever is asked for. */
  private flatMetre = 1;
  private readonly aside = new Vector3();
  private scenery: Scenery | null = null;
  private guest: Guest | null = null;
  private guestBlob: Mesh | null = null;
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
    // The 2D mode draws twice per frame, both belong to the same count.
    this.renderer.info.autoReset = false;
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
    this.scenery = scenery;
    this.surroundings?.dispose();
    this.ground?.group.removeFromParent();
    this.ground?.dispose();
    this.surroundings = this.ground = null;
    if (scenery) {
      // The pause knows one look for both modes.
      this.surroundings = this.flat ? new Surroundings(scenery, false, true) : new Surroundings(scenery, high);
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
    this.renewCouple();
    for (const animal of this.animals) {
      animal.poser.terrain = this.terrain;
      if (animal.blob) animal.blob.visible = this.showsBlob;
    }
    if (this.guestBlob) this.guestBlob.visible = this.showsBlob;
    if (this.flat) this.flat.shadow.visible = this.terrain.flat && !this.terrain.afloat;
  }

  /** Water, shadow and the flat look follow this creature until the next call with null. */
  setGuest(guest: Guest | null): void {
    this.guest = guest;
    if (guest && !this.guestBlob && this.blobTemplate) this.scene.add((this.guestBlob = this.blobTemplate.clone()));
    if (this.guestBlob) this.guestBlob.visible = this.showsBlob;
    if (guest) [this.level, this.hull] = [guest.level, guest.hull];
    if (guest) return;
    this.guestBlob?.removeFromParent();
    this.guestBlob = null;
  }

  get isFlat(): boolean {
    return this.flat !== null;
  }

  /** Switches between 3D and the flat style. In that, `render` only heeds target and distance of a view and looks from the left. */
  setFlat(on: boolean): void {
    if (on === this.isFlat) return;
    this.clearAnimals();
    const { pair } = this;
    this.setCouple(null);
    if (on) {
      const ratio = this.renderer.getPixelRatio();
      this.flat = new FlatLook(this.mode === 'highQuality' && ratio < 2 ? 2 : 1);
      this.scene.add(this.flat.picture, this.flat.shadow);
    } else {
      this.flat?.dispose();
      this.flat = null;
      this.fit();
    }
    this.sun.castShadow = !on && this.mode === 'highQuality';
    this.setScenery(this.scenery);
    if (pair) this.setCouple(pair.data, pair.partners);
    if (!this.geometry) return;
    const { data } = this.geometry;
    this.geometry.dispose();
    this.shape(data);
    this.fillAnimals();
  }

  /** View of the whole animal; the surroundings of the 2D mode are always seen from there. */
  setWhole(view: View): void {
    this.whole = view;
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
    if (!this.flat) return this.camera.position;
    const { y, z } = this.flat.lens.position;
    return this.aside.set(1000, y, z);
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
    return this.pair?.triangles ?? this.geometry?.triangles ?? 0;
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
    this.shape(data);
    this.level = waterline(data.skeleton.shapes, data.skeleton.swims);
    this.hull = hullAt(data.skeleton.shapes, this.level);
    this.reach = reachOf(inPose(data.skeleton));
    this.fillAnimals();
  }

  private shape(data: MeshSuccess): void {
    this.geometry = new CreatureGeometry(data, this.flat ? 'flat' : this.mode);
    if (this.flat) this.boxes = boxesOfBones(data);
  }

  /** Shows two animals that face each other instead of the single one, until `setAnimal` or `clear`. */
  setCouple(data: null): void;
  setCouple(data: readonly [MeshSuccess, MeshSuccess], partners: readonly [Partner, Partner]): void;
  setCouple(data: readonly [MeshSuccess, MeshSuccess] | null, partners?: readonly [Partner, Partner]): void {
    if (data) this.clear();
    if (this.pair) {
      this.pair.dispose();
      this.pair = null;
      this.flat?.undress(1);
      this.stretchShadows(5);
      if (this.flat) this.flat.shadow.visible = this.terrain.flat && !this.terrain.afloat;
    }
    if (!data || !partners) return;
    const { flat, blobTemplate } = this;
    const look = flat ? 'flat' : this.mode;
    const dressed = (i: 0 | 1) => flat?.dress(i, data[i].skeleton.surfaces, data[i].skeleton.pitch) ?? this.materials;
    const spot = (): Mesh => {
      const mesh: Mesh = flat ? flat.shadow.clone() : blobTemplate!.clone();
      mesh.visible = flat ? this.terrain.flat && !this.terrain.afloat : this.showsBlob;
      this.scene.add(mesh);
      return mesh;
    };
    this.pair = new Couple(data, partners, {
      look, materials: [dressed(0), dressed(1)], terrain: this.terrain, scene: flat?.scene ?? this.scene,
      shadows: look === 'highQuality', spot: flat || blobTemplate ? spot : null,
    });
    if (flat) flat.shadow.visible = false;
    this.follow.set(0, 0, 0);
    this.level = this.pair.level;
    this.hull = this.pair.hull;
    this.stretchShadows(Math.max(5, ...partners.map(({ away }, i) => away + this.pair!.front(i))));
  }

  get couple(): Couple | null {
    return this.pair;
  }

  /** Other ground needs other steps. */
  private renewCouple(): void {
    if (this.pair) this.setCouple(this.pair.data, this.pair.partners);
  }

  private stretchShadows(reach: number): void {
    const { camera } = this.sun.shadow;
    if (camera.right === reach) return;
    Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach });
    camera.updateProjectionMatrix();
  }

  /** Moves joints and changes weights without a new skin. The pose has to fit already, see animation/fit.ts. */
  setPosture(shaping: Shaping): void {
    if (!this.geometry) return;
    this.geometry.data.skeleton.shaping = shaping;
    for (const { poser, soft, squish } of this.animals) {
      poser.setPosture(shaping);
      soft.setWeights(shaping.weights);
      squish?.setWeights(shaping.weights);
    }
  }

  /** Measures the animal again after its posture has changed for good. */
  settlePosture(): void {
    if (this.geometry) this.reach = reachOf(inPose(this.geometry.data.skeleton));
  }

  /** Length of the steps and pace of the legs, which depend on pose and weights. */
  get stride(): number {
    return this.guest?.touch?.stride ?? this.animals[0]?.poser.stride ?? 1;
  }

  get tempo(): number {
    return this.guest?.touch?.tempo ?? this.animals[0]?.poser.heft.tempo ?? 1;
  }

  /** Current share of the idle movement. */
  get ease(): number {
    return this.guest?.touch?.ease ?? this.animals[0]?.poser.ease ?? 1;
  }

  /** Gives back all memory of the current animal. */
  clear(): void {
    this.setCouple(null);
    this.clearAnimals();
    this.geometry?.dispose();
    this.geometry = null;
  }

  setAnimalCount(count: number): void {
    if (count === this.count) return;
    this.count = count;
    this.clearAnimals();
    this.fillAnimals();
    this.stretchShadows(5 + 3 * (Math.sqrt(count) - 1));
  }

  /** `inset` is the height at the bottom that is covered by controls, `left` the width at the left. */
  resize(width: number, height: number, inset: number, left = 0): void {
    if (width !== this.width || height !== this.height) this.renderer.setSize(width, height, false);
    this.width = width;
    this.height = height;
    this.free = Math.max(1, height - inset);
    this.left = Math.max(0, Math.min(width - 1, left));
    this.fit();
  }

  private fit(): void {
    const wide = this.width - this.left;
    this.camera.aspect = wide / this.free;
    this.camera.setViewOffset(wide, this.free, -this.left, 0, this.width, this.height);
  }

  /** For what brings its own meshes instead of an animal, such as the creatures of the potato mode: where they go and what draws them. */
  workbench(surfaces: readonly SurfaceId[], pitch = 0): { scene: Scene; materials: CreatureMaterials; shadows: boolean; look: Look } {
    const { flat } = this;
    if (flat) return { scene: flat.scene, materials: flat.dress(0, surfaces, pitch), shadows: false, look: 'flat' };
    return { scene: this.scene, materials: this.materials, shadows: this.mode === 'highQuality', look: this.mode };
  }

  /** Lets the browser make all shaders in the background, so that the first picture does not hold up the page. */
  async prepare(): Promise<void> {
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  render(view: View, motion: MotionState): void {
    this.renderer.info.reset();
    for (const { instance, poser, soft, squish, timeShift } of this.animals) {
      const state = timeShift ? Object.assign(this.shifted, motion) : motion;
      if (timeShift) {
        state.time += timeShift;
        state.beat += timeShift;
        state.phase += timeShift;
      }
      poser.showTongue = this.showTongue;
      poser.heft.calm = this.held;
      if (!this.held && poser.ease !== this.idle) poser.ease = Math.abs(this.idle - poser.ease) < 0.004 ? this.idle : poser.ease + (this.idle - poser.ease) * 0.12;
      const pulled = squish?.active === true;
      if (pulled || poser.squint !== 0) poser.squint = pulled ? squish.strain : 0;
      poser.update(state);
      // Whatever follows reads the joints where the rubber body has them.
      if (pulled) squish.apply(poser);
      soft.update(poser, state);
      instance.apply(poser, this.mode === 'highQuality' ? soft.ears : null);
      if (squish?.active) instance.stretch(squish);
    }
    this.travel = motion.ground;
    this.pair?.update(motion.ground, this.mode === 'highQuality');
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
    let wide: number | undefined;
    if (this.flat && (poser || this.pair || this.guest)) {
      wide = this.aimFlat(this.flat, target, distance, view, poser);
    } else {
      this.camera.position.copy(viewPosition({ ...view, distance, target }));
      if (this.follow.y !== 0 || this.guest) {
        const { position } = this.camera;
        position.y = Math.max(position.y, this.floorAt(position.x, position.z) + 0.25);
      }
      this.camera.lookAt(target);
    }
    const height = poser?.carry.y ?? this.guest?.poser.carry.y ?? 0;
    if (this.blobTemplate) this.blobTemplate.material.opacity = paleness(height);
    this.surroundings?.update({ travel: motion.ground, time: motion.time, eye: this.camera.position, level: this.level, hull: this.hull, height, wide, apart: this.pair?.apart });
    this.renderer.render(this.scene, this.camera);
  }

  /** Returns the tangent of half the angle that the whole view covers sideways. */
  private aimFlat(flat: FlatLook, target: Vector3, distance: number, view: View, poser: Poser | undefined): number {
    const whole = this.whole ?? view;
    const eye = this.spot.copy(whole.target);
    if (poser) poser.settle(eye).add(this.follow);
    else if (this.guest) eye.add(this.guest.follow);
    const window = flatWindow({ target, distance }, { target: eye, distance: whole.distance * (poser?.figure.room ?? 1) }, this.width, this.height, this.free);
    this.flatMetre = window.metre;
    flat.aim(this.camera, window, this.renderer.getPixelRatio());
    flat.shadow.material.opacity = 0.3 * paleness(poser?.carry.y ?? this.guest?.poser.carry.y ?? 0);
    const frame = poser ? outline(poser, this.boxes) : this.guest ? this.guestOutline(this.guest) : this.pair!.outline();
    const squish = poser && this.animals[0].squish;
    if (squish?.active) {
      // Stretched skin reaches beyond the boxes of its bones.
      const more = 1.5 * squish.margin + 0.1;
      frame.front += more;
      frame.back -= more;
      frame.top += more;
      frame.bottom -= more;
    }
    flat.draw(this.renderer, frame);
    return (this.width / this.free) * Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  }

  private guestOutline({ poser, boxes, group }: Guest): Outline {
    const { front, back, top, bottom } = outline(poser, boxes);
    return { front, back, top: top + group.position.y, bottom: bottom + group.position.y };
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
    const poser = this.guest?.poser ?? this.animals[0]?.poser;
    if (!poser) return null;
    const point = this.placeOn(poser, bone, offset.x, offset.y, offset.z, offset.clone());
    const distance = point.distanceTo(this.eye);
    const screen = point.clone().project(this.lens);
    if (screen.z > 1) return null;
    return { x: ((screen.x + 1) / 2) * this.width, y: ((1 - screen.y) / 2) * this.height, distance, point };
  }

  /** Like `projectBone`, but fills `out` with screen position and distance, so that it can run for many points per frame. False behind the camera. */
  locate(bone: number, [x, y, z]: readonly [number, number, number], out: { x: number; y: number; distance: number }): boolean {
    const poser = this.guest?.poser ?? this.animals[0]?.poser;
    if (!poser) return false;
    const point = this.placeOn(poser, bone, x, y, z, this.spot);
    out.distance = point.distanceTo(this.eye);
    point.project(this.lens);
    out.x = ((point.x + 1) / 2) * this.width;
    out.y = ((1 - point.y) / 2) * this.height;
    return point.z <= 1;
  }

  /** Where a point of a bone is in the picture, also on a bone that is stretched. */
  private placeOn(poser: Guest['poser'], bone: number, x: number, y: number, z: number, out: Vector3): Vector3 {
    if (poser === this.guest?.poser) {
      const rubber = this.guest.touch?.squish();
      if (rubber?.active) return rubber.place(bone, x, y, z, out);
      // A creature may have been built anew since the points were made.
      if (!poser.worldRotation[bone]) return out.set(x, y, z);
      return out.set(x, y, z).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]).add(this.guest.group.position);
    }
    const squish = this.animals[0].squish;
    if (squish?.active && poser === this.animals[0].poser) return squish.place(bone, x, y, z, out);
    return out.set(x, y, z).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
  }

  /**
   * The single animal as a body of rubber that a finger can pull at, see `Squish`. It knows the
   * pose of this moment. Null while several animals or none are shown.
   */
  get squish(): Squish | null {
    if (this.guest) return this.guest.touch?.squish() ?? null;
    const animal = this.count === 1 ? this.animals[0] : undefined;
    if (!animal || !this.geometry) return null;
    const { skeleton } = this.geometry.data;
    animal.squish ??= new Squish(skeleton, skeleton.shaping.weights);
    if (!animal.squish.active) animal.squish.rest(animal.poser);
    return animal.squish;
  }

  /**
   * The single animal for kneading: what it is made of, and twelve numbers per bone that move a point of the built
   * animal to where it is in the picture right now. Null while several animals or none are shown.
   */
  kneading(): Kneading | null {
    if (this.guest) return this.guest.touch?.kneading() ?? null;
    const animal = this.count === 1 ? this.animals[0] : undefined;
    if (!animal || !this.geometry) return null;
    const { data } = this.geometry;
    return { data, clay: data.skeleton.shaping.clay, matrices: boneMatrices(data.skeleton.bones, animal.poser.worldRotation, animal.poser.worldPosition) };
  }

  /** Shows skin that has been kneaded, see `CreatureGeometry.reshape`. `done` also measures the animal again. */
  reshape(skin: readonly [number, number] | null, details: readonly [number, number] | null, done: boolean): void {
    if (this.guest) return this.guest.touch?.reshape(skin, details, done);
    if (!this.geometry) return;
    this.geometry.reshape(skin, details);
    if (done && this.flat) this.boxes = boxesOfBones(this.geometry.data);
  }

  /** Ray from the viewer through a place on the screen: where it starts and where it goes. */
  ray(x: number, y: number, origin: Vector3, direction: Vector3): void {
    const { lens } = this;
    origin.set((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, -1).unproject(lens);
    direction.set((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 1).unproject(lens).sub(origin).normalize();
  }

  /** Camera that shows the animal. */
  private get lens(): Camera {
    return this.flat?.lens ?? this.camera;
  }

  /** Pixels that a length of one metre covers at a distance. */
  metreAt(distance: number): number {
    if (this.flat) return this.flatMetre;
    return this.free / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * distance);
  }

  /**
   * Point below a place on the screen, as far away as `through`: on a plane parallel
   * to the screen, or on a level one for `flat`. Null if the finger points past it.
   */
  under(x: number, y: number, through: Vector3, flat: boolean, out: Vector3): Vector3 | null {
    const { camera } = this;
    if (this.flat) return out.set((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 0).unproject(this.lens).setX(through.x);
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
    return this.projectWorld(this.animals[0]?.poser.attach(point.clone()) ?? point);
  }

  /** The same for a point that is already where it belongs in the world. Changes the point. */
  projectWorld(posed: Vector3): { x: number; y: number; metre: number } | null {
    const metre = this.metreAt(posed.distanceTo(this.camera.position));
    const screen = posed.project(this.lens);
    if (screen.z > 1) return null;
    return { x: ((screen.x + 1) / 2) * this.width, y: ((1 - screen.y) / 2) * this.height, metre };
  }

  dispose(): void {
    this.clear();
    this.flat?.dispose();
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
    const { skeleton } = geometry.data;
    const materials = this.flat?.dress(0, skeleton.surfaces, skeleton.pitch) ?? this.materials;
    const columns = Math.ceil(Math.sqrt(this.count));
    const rows = Math.ceil(this.count / columns);
    for (let i = 0; i < this.count; i++) {
      const soft = new SoftBody(geometry.data.skeleton);
      const instance = new CreatureInstance(geometry, materials, soft, !this.flat && this.mode === 'highQuality');
      const x = ((i % columns) - (columns - 1) / 2) * 2.8;
      const z = (Math.floor(i / columns) - (rows - 1) / 2) * 5.8;
      instance.group.position.set(x, 0, z);
      (this.flat?.scene ?? this.scene).add(instance.group);
      let blob: Mesh | null = null;
      if (this.blobTemplate && !this.flat) {
        blob = this.blobTemplate.clone();
        blob.position.x += x;
        blob.position.z += z;
        blob.visible = this.showsBlob;
        this.scene.add(blob);
      }
      this.animals.push({ instance, poser: new Poser(geometry.data.skeleton, this.terrain), soft, squish: null, blob, timeShift: i * 0.37 });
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
