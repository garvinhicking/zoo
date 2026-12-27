import { Quaternion, type Group, type Object3D, type Vector3 } from 'three';
import type { MotionState } from '../animation/motion';
import type { Poser } from '../animation/poser';
import { DATA_MATRICES, type SoftBody } from '../animation/softBody';
import { CreatureGeometry, CreatureInstance, boxesOfBones, type Look } from '../render/creature';
import type { CreatureMaterials } from '../render/materials';
import { boneMatrices } from '../render/boneMatrices';
import type { Guest, GuestTouch, Kneading } from '../render/stage';
import { Squish } from '../animation/squish';
import type { KneadData } from '../clay/knead';
import { clayParts, type ClayParts } from './clay';
import type { PlanPose, PlanWeights } from './posture';
import { potatoBody } from './rubber';
import type { MeshSuccess } from '../worker/meshJob';
import { PotatoPoser } from './poser';
import type { PotatoBuild } from './skin';

/**
 * A build in the form that the drawing of animals expects. Skin, details, paint and bones have the same layout;
 * of the skeleton the drawing only reads bones and surfaces, which a creature has as well.
 */
const asAnimal = (build: PotatoBuild): MeshSuccess => ({ id: 0, preview: false, ...build } as unknown as MeshSuccess);

/** Folds, muscles and swinging skin of animals; a creature has none, so all values stay zero. */
const NO_SOFT_BODY = { data: new Float32Array(DATA_MATRICES * 16), ears: null } as unknown as SoftBody;

/** Geometry of a creature for the materials of animals. */
export function potatoGeometry(build: PotatoBuild, look: Look): CreatureGeometry {
  return new CreatureGeometry(asAnimal(build), look);
}

/** What a stage has to know about a creature that it did not make itself: water, shadow and the flat look depend on it. */
export function guestOf(actor: PotatoActor, follow: Vector3): Guest {
  const { poser, build } = actor;
  return {
    // Other weights give the actor another poser.
    get poser() { return actor.poser; },
    level: poser.level, hull: poser.outline, boxes: boxesOfBones(asAnimal(build)), group: actor.group, follow, touch: actor,
  };
}

/** One visible creature: its bones, its meshes and what moves them. */
export class PotatoActor implements GuestTouch {
  poser: PotatoPoser;
  private readonly instance: CreatureInstance;
  /** Made once somebody pulls at the creature. */
  private rubber: Squish | null = null;
  private parts: ClayParts | null = null;

  constructor(readonly build: PotatoBuild, readonly geometry: CreatureGeometry, materials: CreatureMaterials, shadows: boolean) {
    this.poser = new PotatoPoser(build.skeleton);
    this.instance = new CreatureInstance(geometry, materials, NO_SOFT_BODY, shadows);
  }

  get group(): Group {
    return this.instance.group;
  }

  /** Sizes and turns that lie on top of the pose until the next build, by the bone at the plug of a piece. */
  private readonly adjusted = new Map<number, { bone: Object3D; size: number; turn: Quaternion | null }>();

  /**
   * Shows a piece and everything on it in another size or turned around its plug without building anything:
   * what a pinch looks like while it lasts. Size 1 without a turn takes the change back.
   */
  adjust(piece: number, size: number, turn: Quaternion | null = null): void {
    const core = this.build.skeleton.pieces[piece]?.core ?? -1;
    const known = this.adjusted.get(piece);
    const bone = known?.bone ?? this.instance.group.getObjectByName(this.build.skeleton.bones[core]?.name ?? '');
    if (!bone) return;
    if (size === 1 && !turn) {
      bone.scale.setScalar(1);
      this.adjusted.delete(piece);
    } else {
      this.adjusted.set(piece, { bone, size, turn: turn ? (known?.turn ?? new Quaternion()).copy(turn) : null });
    }
  }

  /** Takes all such changes back. */
  settle(): void {
    for (const piece of [...this.adjusted.keys()]) this.adjust(piece, 1);
  }

  /** Other weights: the creature balances anew. Joints that were moved stay. */
  reweigh(weights: PlanWeights | undefined, pose: PlanPose | undefined): void {
    const { frozen, rising, terrain, ease } = this.poser;
    this.poser = new PotatoPoser(this.build.skeleton, weights);
    Object.assign(this.poser, { frozen, rising, terrain, ease });
    this.poser.setPosture(pose);
    this.rubber?.setWeights(weights);
  }

  // --- what fingers do, see `GuestTouch` -------------------------------------

  squish(): Squish | null {
    if (this.poser.frozen) return null;
    this.rubber ??= new Squish(potatoBody(this.build.skeleton, this.poser), this.poser.weights);
    if (!this.rubber.active) this.rubber.rest(this.poser);
    return this.rubber;
  }

  kneading(): Kneading | null {
    const { build, poser } = this;
    this.parts ??= clayParts(build.skeleton);
    const data = build as unknown as KneadData;
    data.parts ??= this.parts;
    return { data, clay: build.skeleton.plan.kneading, matrices: boneMatrices(build.skeleton.bones, poser.worldRotation, poser.worldPosition) };
  }

  reshape(skin: readonly [number, number] | null, details: readonly [number, number] | null): void {
    this.geometry.reshape(skin, details);
  }

  get stride(): number {
    return this.poser.stride;
  }

  get tempo(): number {
    return this.poser.heft.tempo;
  }

  get ease(): number {
    return this.poser.ease;
  }

  update(state: MotionState): void {
    this.poser.update(state);
    const pulled = this.rubber?.active === true;
    if (pulled) this.rubber!.apply(this.poser);
    this.instance.apply(this.poser as unknown as Poser, null);
    if (pulled) this.instance.stretch(this.rubber!);
    for (const { bone, size, turn } of this.adjusted.values()) {
      bone.scale.setScalar(size);
      if (turn) bone.quaternion.premultiply(turn);
    }
  }

  dispose(): void {
    this.instance.dispose();
  }
}
