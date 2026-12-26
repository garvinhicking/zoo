import { Vector3, type Mesh, type Scene } from 'three';
import { motionState, type MotionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { SoftBody } from '../animation/softBody';
import { hullAt, waterline, type Hull, type Terrain } from '../scenery/terrain';
import type { MeshSuccess } from '../worker/meshJob';
import { CreatureGeometry, CreatureInstance, boxesOfBones, type Look } from './creature';
import { outline, type Outline } from './flatLook';
import type { CreatureMaterials } from './materials';

/** Where one of the two is and what it does. Changed from outside and read in every frame. */
export interface Partner {
  motion: MotionState;
  /** Distance from the middle between both to the origin of this animal. */
  away: number;
}

/** Box around an animal in the world. */
export interface Bounds {
  min: Vector3;
  max: Vector3;
}

/** What a couple needs from its stage. */
export interface CoupleHost {
  look: Look;
  materials: readonly [CreatureMaterials, CreatureMaterials];
  terrain: Terrain;
  shadows: boolean;
  /** Everything that shows an animal belongs in here. */
  scene: Scene;
  /** Makes the dark spot below an animal. It shares its geometry and material with others. */
  spot: (() => Mesh) | null;
}

/** The first one stands ahead, on the left of the picture, and looks back; the second one looks ahead. */
const FACING = [-1, 1] as const;
const STANDING = motionState('stand');

/** Ground as an animal sees it that walks in the opposite direction. */
const reversed = (terrain: Terrain): Terrain => ({ ...terrain, height: (x, along) => terrain.height(-x, -along), base: (travel) => terrain.base(-travel) });

interface Mate {
  data: MeshSuccess;
  geometry: CreatureGeometry;
  instance: CreatureInstance;
  poser: Poser;
  soft: SoftBody;
  boxes: Float32Array;
  spot: Mesh | null;
  /** Reach while standing, in its own direction. */
  reach: Outline;
  side: number;
  /** Height above the ground that water gives it. */
  lift: number;
}

/** Two animals that stand opposite each other. Exists only in the breeding mode. */
export class Couple {
  /** Height of the water, for which both are lifted. */
  readonly level: number;
  readonly hull: Hull;
  private readonly mates: readonly Mate[];
  private readonly point = new Vector3();

  constructor(readonly data: readonly [MeshSuccess, MeshSuccess], readonly partners: readonly [Partner, Partner], private readonly host: CoupleHost) {
    const levels = data.map(({ skeleton }) => waterline(skeleton.shapes, skeleton.swims));
    this.level = Math.max(...levels);
    const hulls = data.map(({ skeleton }, i) => hullAt(skeleton.shapes, levels[i]));
    this.hull = { z: 0, halfWidth: Math.max(...hulls.map(({ halfWidth }) => halfWidth)), halfLength: 1 };
    this.mates = data.map((own, i): Mate => {
      const geometry = new CreatureGeometry(own, host.look, i === 0);
      const soft = new SoftBody(own.skeleton);
      const instance = new CreatureInstance(geometry, host.materials[i], soft, host.shadows);
      const poser = new Poser(own.skeleton, i === 0 ? reversed(host.terrain) : host.terrain);
      poser.update(STANDING);
      const boxes = boxesOfBones(own);
      if (i === 0) instance.group.rotation.y = Math.PI;
      host.scene.add(instance.group);
      const spot = host.spot?.() ?? null;
      let side = 0;
      for (const { positions } of [own.mesh, own.details]) for (let k = 0; k < positions.length; k += 3) side = Math.max(side, Math.abs(positions[k]));
      return { data: own, geometry, instance, poser, soft, boxes, spot, reach: outline(poser, boxes), side, lift: host.terrain.afloat ? this.level - levels[i] : 0 };
    });
  }

  get triangles(): number {
    return this.mates.reduce((sum, { geometry }) => sum + geometry.triangles, 0);
  }

  /** Metres from the origin of an animal to its nose while standing. */
  front(index: number): number {
    return this.mates[index].reach.front;
  }

  stride(index: number): { stride: number; tempo: number } {
    const { poser } = this.mates[index];
    return { stride: poser.stride, tempo: poser.heft.tempo };
  }

  /** Place of an animal along the path. */
  private at(index: number): number {
    return -FACING[index] * this.partners[index].away;
  }

  /** Middle between both and half of their distance, for the dark spots on the ground. */
  get apart(): readonly [number, number] {
    const [a, b] = [this.at(0) + FACING[0] * 0.2, this.at(1) + FACING[1] * 0.2];
    return [(a + b) / 2, Math.max(0, (a - b) / 2)];
  }

  /** Box around an animal as it stands. */
  bounds(index: number): Bounds {
    const { reach, side, lift } = this.mates[index];
    const ends = [this.at(index) + FACING[index] * reach.front, this.at(index) + FACING[index] * reach.back];
    return { min: new Vector3(-side, Math.max(0, reach.bottom) + lift, Math.min(...ends)), max: new Vector3(side, reach.top + lift, Math.max(...ends)) };
  }

  /** Moves both to where they belong. `travel` is the way that the world has passed. */
  update(travel: number, fine: boolean): void {
    const { terrain } = this.host;
    this.mates.forEach(({ instance, poser, soft, spot, lift }, i) => {
      const { motion } = this.partners[i];
      const z = this.at(i);
      // On its own way it is where the world is at this place.
      motion.ground = FACING[i] * (travel + z);
      poser.update(motion);
      soft.update(poser, motion);
      instance.apply(poser, fine ? soft.ears : null);
      instance.group.position.set(0, terrain.base(travel + z) - terrain.base(travel) + lift, z);
      if (spot) spot.position.z = z + FACING[i] * 0.2;
    });
    this.hull.halfLength = Math.max(...this.partners.map(({ away }, i) => away + this.mates[i].reach.front));
  }

  /** Reach of both together for the flat style. */
  outline(): Outline {
    const all = this.mates.map(({ poser, boxes, instance: { group: { position } } }, i) => {
      const { front, back, top, bottom } = outline(poser, boxes);
      const [a, b] = [position.z + FACING[i] * front, position.z + FACING[i] * back];
      return { front: Math.max(a, b), back: Math.min(a, b), top: top + position.y, bottom: bottom + position.y };
    });
    return { front: Math.max(all[0].front, all[1].front), back: Math.min(all[0].back, all[1].back), top: Math.max(all[0].top, all[1].top), bottom: Math.min(all[0].bottom, all[1].bottom) };
  }

  /** Where a point of the rest pose of one of them is right now. */
  attach(index: number, point: Vector3): Vector3 {
    const { poser, instance: { group } } = this.mates[index];
    return poser.attach(this.point.copy(point)).applyMatrix4(group.matrixWorld);
  }

  dispose(): void {
    for (const { geometry, instance, spot } of this.mates) {
      instance.dispose();
      geometry.dispose();
      spot?.removeFromParent();
    }
  }
}
