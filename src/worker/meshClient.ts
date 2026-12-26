import type { Animal } from '../save/animal';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import type { MeshWorker } from './meshBuilder';
import type { MeshSuccess } from './meshJob';

export type StoppableWorker = MeshWorker & { terminate(): void };

/** Builds one animal after the other and answers each request, unlike `MeshBuilder`, which only cares about the newest one. */
export class MeshClient {
  private worker: StoppableWorker | null = null;
  private last: Promise<unknown> = Promise.resolve();
  private cancel: ((reason: Error) => void) | null = null;
  private disposed = false;

  constructor(private readonly createWorker: () => StoppableWorker) {}

  build(animal: Animal, mode: RenderMode, level: DetailLevel): Promise<MeshSuccess> {
    const result = this.last.then(() => this.run(animal, mode, level));
    this.last = result.catch(() => undefined);
    return result;
  }

  /** Ends the worker. Whatever was asked for and is not finished fails. */
  dispose(): void {
    this.disposed = true;
    this.close();
    this.cancel?.(new Error('Closed'));
  }

  private run({ selection, shaping }: Animal, mode: RenderMode, level: DetailLevel): Promise<MeshSuccess> {
    return new Promise<MeshSuccess>((resolve, reject) => {
      if (this.disposed) throw new Error('Closed');
      this.cancel = reject;
      const worker = (this.worker ??= this.createWorker());
      worker.onmessage = ({ data }) => ('error' in data ? reject(new Error(data.error)) : resolve(data));
      worker.onerror = (event) => {
        // It may never answer again, so the next animal gets a new one.
        this.close();
        reject(new Error(event.message));
      };
      worker.postMessage({ id: 0, selection, shaping, mode, level });
    });
  }

  private close(): void {
    this.worker?.terminate();
    this.worker = null;
  }
}
