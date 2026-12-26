import { initialMotion } from '../animation/motion';
import { uniformSelection, type SpeciesId } from '../catalog';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import { portraitView } from '../view/portrait';
import type { MeshSuccess } from '../worker/meshJob';
import type { MeshWorker } from '../worker/meshBuilder';
import { Stage } from './stage';

export type StoppableWorker = MeshWorker & { terminate(): void };

/** Rendered at twice the size of the picture, which smooths the edges in both modes. */
const OVERSAMPLING = 2;

/**
 * Renders one frame per species into the canvas of its card. One worker and one
 * WebGL context serve all of them, because browsers only allow a few contexts.
 */
export class PortraitStudio {
  private worker: StoppableWorker | null = null;
  private stage: Stage | null = null;
  private cancel: ((reason: Error) => void) | null = null;
  private disposed = false;

  constructor(
    private readonly createWorker: () => StoppableWorker,
    private readonly mode: RenderMode,
    private readonly level: DetailLevel,
  ) {}

  /** One animal at a time. Rejects if it cannot be shown or the studio is disposed. */
  async render(species: SpeciesId, canvas: HTMLCanvasElement): Promise<void> {
    const data = await this.build(species);
    // Lets the page react to touches between two animals and rests while the tab is hidden.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (this.disposed) throw new Error('Studio is closed');
    if (this.draw(data, canvas)) return;
    // The context got lost: a fresh one usually works.
    this.closeStage();
    if (!this.draw(data, canvas)) {
      this.closeStage();
      throw new Error('WebGL context lost');
    }
  }

  dispose(): void {
    this.disposed = true;
    this.closeWorker();
    this.closeStage();
    this.cancel?.(new Error('Studio is closed'));
  }

  private build(species: SpeciesId): Promise<MeshSuccess> {
    return new Promise<MeshSuccess>((resolve, reject) => {
      this.cancel = reject;
      const worker = (this.worker ??= this.createWorker());
      worker.onmessage = ({ data }) => ('error' in data ? reject(new Error(data.error)) : resolve(data));
      worker.onerror = (event) => {
        // It may never answer again, so the next animal gets a new one.
        this.closeWorker();
        reject(new Error(event.message));
      };
      worker.postMessage({ id: 0, selection: uniformSelection(species), mode: this.mode, level: this.level });
    });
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

  private closeWorker(): void {
    this.worker?.terminate();
    this.worker = null;
  }

  private closeStage(): void {
    this.stage?.dispose();
    this.stage = null;
  }
}
