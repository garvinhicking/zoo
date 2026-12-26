// Runs in a browser: shows creatures of the potato mode with the materials of the game, standing or in motion.
import { Color, DirectionalLight, Fog, HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { advanceMotion, motionState, type Motion } from '../../../src/animation/motion';
import type { RenderMode } from '../../../src/mesh/quality';
import { CREATURES } from '../../../src/potato/creatures';
import { repairPlan, type PotatoPlan } from '../../../src/potato/plan';
import { PotatoActor, potatoGeometry } from '../../../src/potato/render';
import { buildPotato, type Joint, type PotatoBuild } from '../../../src/potato/skin';
import { Ground } from '../../../src/render/ground';
import { createMaterials, type CreatureMaterials } from '../../../src/render/materials';
import { FIELD_OF_VIEW, viewPosition } from '../../../src/view/camera';

interface Shot {
  /** Name in CREATURES or a plan. */
  creature: string | PotatoPlan;
  joint: Joint;
  mode: RenderMode;
  motion?: Motion;
  /** Seconds of the motion at which pictures are taken. */
  times?: number[];
  azimuth?: number;
  polar?: number;
  zoom?: number;
  width: number;
  height: number;
  /** Shows the creature as it was put together, without any pose. */
  frozen?: boolean;
  fragment?: boolean;
}

const SKY = 0xcfe3ee;
const stages = new Map<RenderMode, { renderer: WebGLRenderer; scene: Scene; materials: CreatureMaterials; ground: Ground; sun: DirectionalLight }>();

function stageFor(mode: RenderMode) {
  let stage = stages.get(mode);
  if (stage) return stage;
  const high = mode === 'highQuality';
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = high;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  scene.background = new Color(SKY);
  scene.fog = new Fog(SKY, 18, 60);
  const fill = new HemisphereLight(0xe6f1ff, 0x8b8a63, high ? 1.5 : 1.7);
  const sun = new DirectionalLight(0xfff1da, high ? 2.9 : 2.3);
  sun.position.set(5, 9, 6);
  sun.castShadow = high;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  const ground = new Ground(high);
  scene.add(fill, sun, sun.target, ground.group);
  stage = { renderer, scene, materials: createMaterials(mode), ground, sun };
  stages.set(mode, stage);
  return stage;
}

const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 200);
const builds = new Map<string, PotatoBuild>();

function planOf(creature: Shot['creature']): PotatoPlan {
  return typeof creature === 'string' ? CREATURES[creature]() : repairPlan(creature);
}

/** Pictures of one creature as data URLs, and what the build cost. */
function shoot(shot: Shot): { pictures: string[]; info: Record<string, number | string> } {
  const { renderer, scene, materials, ground, sun } = stageFor(shot.mode);
  const key = JSON.stringify([shot.creature, shot.joint, shot.mode, shot.fragment]);
  const build = builds.get(key) ?? buildPotato({ plan: planOf(shot.creature), joint: shot.joint, mode: shot.mode, level: 3, fragment: shot.fragment });
  builds.set(key, build);
  const geometry = potatoGeometry(build, shot.mode);
  const actor = new PotatoActor(build, geometry, materials, shot.mode === 'highQuality');
  actor.poser.frozen = shot.frozen === true;
  scene.add(actor.group);
  renderer.setSize(shot.width, shot.height, false);
  camera.aspect = shot.width / shot.height;
  camera.updateProjectionMatrix();
  const { poser } = actor;
  // The whole creature in the picture, wherever its parts stick out.
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  for (const piece of build.skeleton.pieces) {
    const centre = new Vector3(...piece.origin).add(new Vector3(...piece.def.center).sub(new Vector3(...piece.def.plug)).multiplyScalar(piece.scale).applyQuaternion({ x: piece.turn[0], y: piece.turn[1], z: piece.turn[2], w: piece.turn[3] } as never));
    const reach = piece.def.reach * piece.scale * 0.8;
    min.min(centre.clone().subScalar(reach));
    max.max(centre.clone().addScalar(reach));
  }
  min.y = Math.max(min.y, 0);
  const target = min.clone().add(max).multiplyScalar(0.5);
  target.y += poser.stand.lift * 0.6;
  const half = Math.min(0.305, Math.atan(Math.tan(0.305) * camera.aspect));
  const distance = ((min.distanceTo(max) / 2) * 0.9) / Math.sin(half) / (shot.zoom ?? 1);
  const pictures: string[] = [];
  const state = motionState('stand');
  const motion = shot.motion ?? 'stand';
  let now = 0;
  try {
    for (const time of shot.times ?? [0.4]) {
      for (; now < time - 1e-6; now += 1 / 60) advanceMotion(state, 1 / 60, motion, poser.stride, poser.heft.tempo);
      actor.update(state);
      ground.update(state.ground);
      const aim = target.clone().add(poser.carry.clone().multiplyScalar(0.7));
      camera.position.copy(viewPosition({ target: aim, distance, azimuth: shot.azimuth ?? 0.85, polar: shot.polar ?? 1.38 }));
      camera.lookAt(aim);
      sun.target.position.copy(aim);
      renderer.render(scene, camera);
      pictures.push(renderer.domElement.toDataURL('image/png'));
    }
  } finally {
    actor.dispose();
    geometry.dispose();
  }
  return {
    pictures,
    info: {
      pieces: build.skeleton.pieces.length, bones: build.skeleton.bones.length, surfaces: build.skeleton.surfaces.length, triangles: build.triangles, cell: Math.round(build.cell * 1000) / 1000,
      ms: Math.round(build.duration), carrying: poser.legs.filter((leg) => leg.carries).length, legs: poser.legs.length, tipped: Math.round((poser.stand.tipped * 180) / Math.PI),
    },
  };
}

Object.assign(window, { potato: { shoot, creatures: Object.keys(CREATURES) } });
