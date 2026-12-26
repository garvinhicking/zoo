import { Quaternion, type Group, type Object3D, type Vector3 } from 'three';
import type { MotionState } from '../animation/motion';
import type { Poser } from '../animation/poser';
import { DATA_MATRICES, type SoftBody } from '../animation/softBody';
import { CreatureGeometry, CreatureInstance, boxesOfBones, type Look } from '../render/creature';
import type { CreatureMaterials } from '../render/materials';
import type { Guest } from '../render/stage';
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
  return { poser, level: poser.level, hull: poser.outline, boxes: boxesOfBones(asAnimal(build)), group: actor.group, follow };
}

/** One visible creature: its bones, its meshes and what moves them. */
export class PotatoActor {
  readonly poser: PotatoPoser;
  private readonly instance: CreatureInstance;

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

  update(state: MotionState): void {
    this.poser.update(state);
    this.instance.apply(this.poser as unknown as Poser, null);
    for (const { bone, size, turn } of this.adjusted.values()) {
      bone.scale.setScalar(size);
      if (turn) bone.quaternion.premultiply(turn);
    }
  }

  dispose(): void {
    this.instance.dispose();
  }
}
