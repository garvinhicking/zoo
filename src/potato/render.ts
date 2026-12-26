import type { Group } from 'three';
import type { MotionState } from '../animation/motion';
import type { Poser } from '../animation/poser';
import { DATA_MATRICES, type SoftBody } from '../animation/softBody';
import { CreatureGeometry, CreatureInstance, type Look } from '../render/creature';
import type { CreatureMaterials } from '../render/materials';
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

  update(state: MotionState): void {
    this.poser.update(state);
    this.instance.apply(this.poser as unknown as Poser, null);
  }

  dispose(): void {
    this.instance.dispose();
  }
}
