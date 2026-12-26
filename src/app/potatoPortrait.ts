import { Vector3 } from 'three';
import { motionState } from '../animation/motion';
import type { PotatoPlan } from '../potato/plan';
import { PotatoActor, potatoGeometry } from '../potato/render';
import { SkinClient, type SkinWorker } from '../potato/skinClient';
import { adoptSkin, type SkinSuccess } from '../potato/skinJob';
import type { PotatoBuild } from '../potato/skin';
import type { PortraitStudio } from '../render/portraits';
import { FIELD_OF_VIEW, viewPosition, type View } from '../view/camera';

const STANDING = motionState('stand', { time: 1 });
/** Share of the picture that the creature may fill. */
const FILL = 0.88;

/** Draws small pictures of creatures for lists. Their skins are made in a worker, one after the other. */
export class PotatoPortraits {
  private waiting: { resolve(answer: SkinSuccess): void; reject(error: Error): void } | null = null;
  private readonly client: SkinClient;

  constructor(createWorker: () => SkinWorker) {
    this.client = new SkinClient(createWorker, (answer) => this.waiting?.resolve(answer), (message) => this.waiting?.reject(new Error(message)));
  }

  async draw(plan: PotatoPlan, studio: PortraitStudio, canvas: HTMLCanvasElement): Promise<void> {
    const answer = await new Promise<SkinSuccess>((resolve, reject) => {
      this.waiting = { resolve, reject };
      this.client.request({ plan, joint: 'soft', mode: 'performance', level: 2 });
    });
    const build = adoptSkin(plan, answer);
    if (!build) throw new Error('Skin and plan do not match');
    await studio.show(canvas, (stage, aspect) => {
      const { scene, materials, shadows, look } = stage.workbench(build.skeleton.surfaces);
      const geometry = potatoGeometry(build, look);
      const actor = new PotatoActor(build, geometry, materials, shadows);
      actor.update(STANDING);
      scene.add(actor.group);
      return { view: viewOf(build, actor, aspect), motion: STANDING, after: () => (actor.dispose(), geometry.dispose()) };
    });
  }

  dispose(): void {
    this.waiting?.reject(new Error('Closed'));
    this.waiting = null;
    this.client.dispose();
  }
}

/** A little from ahead, as close as possible without cutting anything off. */
function viewOf({ mesh, details }: PotatoBuild, { poser }: PotatoActor, aspect: number): View {
  const points: Vector3[] = [];
  const [root, turn, place] = [new Vector3(...poser.skeleton.bones[0].rest), poser.worldRotation[0], poser.worldPosition[0]];
  for (const { positions } of [mesh, details]) for (let i = 0; i < positions.length; i += 9) points.push(new Vector3(positions[i], positions[i + 1], positions[i + 2]).sub(root).applyQuaternion(turn).add(place));
  const [min, max] = [points[0].clone(), points[0].clone()];
  for (const p of points) {
    min.min(p);
    max.max(p);
  }
  const view: View = { target: min.add(max).multiplyScalar(0.5), distance: 1, azimuth: 1.05, polar: 1.42 };
  const back = viewPosition(view).sub(view.target);
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const tall = Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * FILL;
  for (const p of points) {
    p.sub(view.target);
    view.distance = Math.max(view.distance, Math.max(Math.abs(p.dot(up)) / tall, Math.abs(p.dot(right)) / (tall * aspect)) + p.dot(back));
  }
  return view;
}
