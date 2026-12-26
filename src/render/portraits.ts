import { initialMotion, type MotionState } from '../animation/motion';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import type { Animal } from '../save/animal';
import type { View } from '../view/camera';
import { portraitView } from '../view/portrait';
import { MeshClient, type StoppableWorker } from '../worker/meshClient';
import type { MeshSuccess } from '../worker/meshJob';
import { Stage } from './stage';

export type { StoppableWorker };

/** Rendered at twice the size of the picture, which smooths the edges in both modes. */
const OVERSAMPLING = 2;

/**
 * Renders one frame per animal into the canvas of its card. One worker and one
 * WebGL context serve all of them, because browsers only allow a few contexts.
 */
export class PortraitStudio {
  private readonly client: MeshClient;
  private stage: Stage | null = null;
  private disposed = false;

  constructor(
    createWorker: () => StoppableWorker,
    private readonly mode: RenderMode,
    private readonly level: DetailLevel,
  ) {
    this.client = new MeshClient(createWorker);
  }

  /** One animal at a time. Rejects if it cannot be shown or the studio is disposed. */
  async render(animal: Animal, canvas: HTMLCanvasElement): Promise<void> {
    const data = await this.client.build(animal, this.mode, this.level);
    // Lets the page react to touches between two animals and rests while the tab is hidden.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    this.check();
    if (!this.stage) await this.prepare(data);
    if (this.draw(data, canvas)) return;
    // The context got lost: a fresh one usually works.
    this.closeStage();
    if (!this.draw(data, canvas)) {
      this.closeStage();
      throw new Error('WebGL context lost');
    }
  }

  /** The same for anything that brings its own meshes: `put` places them on the stage, `after` takes them away again. */
  async show(canvas: HTMLCanvasElement, put: (stage: Stage, aspect: number) => { view: View; motion: MotionState; after(): void }): Promise<void> {
    this.check();
    const stage = (this.stage ??= new Stage(null, this.mode, 1));
    stage.resize(canvas.width * OVERSAMPLING, canvas.height * OVERSAMPLING, 0);
    stage.clear();
    const { view, motion, after } = put(stage, canvas.width / canvas.height);
    await stage.prepare().catch(() => {});
    const context = canvas.getContext('2d');
    try {
      this.check();
      stage.render(view, motion);
      context?.drawImage(stage.canvas, 0, 0, canvas.width, canvas.height);
    } finally {
      after();
    }
    if (!stage.lost && context) return;
    this.closeStage();
    throw new Error('No picture');
  }

  /** Context and shaders are the slow part. The main view goes on between the steps. */
  private async prepare(data: MeshSuccess): Promise<void> {
    const stage = (this.stage = new Stage(null, this.mode, 1));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    this.check();
    stage.setAnimal(data);
    // A lost context is noticed while drawing.
    await stage.prepare().catch(() => {});
    this.check();
  }

  private check(): void {
    if (this.disposed) throw new Error('Studio is closed');
  }

  dispose(): void {
    this.disposed = true;
    this.client.dispose();
    this.closeStage();
  }

  /** False if the browser has taken the context away. */
  private draw(data: MeshSuccess, canvas: HTMLCanvasElement): boolean {
    const stage = (this.stage ??= new Stage(null, this.mode, 1));
    stage.resize(canvas.width * OVERSAMPLING, canvas.height * OVERSAMPLING, 0);
    stage.setAnimal(data);
    stage.render(portraitView(data, canvas.width / canvas.height), initialMotion());
    // Without a pause in between, the browser still holds the frame.
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No 2D canvas');
    context.drawImage(stage.canvas, 0, 0, canvas.width, canvas.height);
    const ok = !stage.lost;
    stage.clear();
    return ok;
  }

  private closeStage(): void {
    this.stage?.dispose();
    this.stage = null;
  }
}
