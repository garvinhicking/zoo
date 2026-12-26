import type { SkinAnswer, SkinRequest, SkinSuccess } from './skinJob';

export interface SkinWorker {
  postMessage(request: SkinRequest): void;
  onmessage: ((event: { data: SkinAnswer }) => void) | null;
  onerror: ((event: { message: string }) => void) | null;
  terminate(): void;
}

/**
 * Asks a worker for skins and only cares about the newest wish: while one skin is being made, a newer wish waits,
 * and whatever was asked before it is never answered.
 */
export class SkinClient {
  private worker: SkinWorker | null = null;
  private running = 0;
  private waiting: SkinRequest | null = null;
  private wanted = 0;
  private count = 0;

  constructor(private readonly createWorker: () => SkinWorker, private readonly done: (answer: SkinSuccess) => void, private readonly failed: (message: string) => void = () => undefined) {}

  /** Whether a wish is still open. */
  get busy(): boolean {
    return this.running !== 0 || this.waiting !== null;
  }

  request(request: Omit<SkinRequest, 'id'>): number {
    const id = ++this.count;
    this.wanted = id;
    const wish = { ...request, id };
    if (this.running !== 0) this.waiting = wish;
    else this.send(wish);
    return id;
  }

  /** Nothing that was asked for is wanted any more. */
  forget(): void {
    this.wanted = 0;
    this.waiting = null;
  }

  dispose(): void {
    this.forget();
    this.running = 0;
    this.worker?.terminate();
    this.worker = null;
  }

  private send(request: SkinRequest): void {
    try {
      this.worker ??= this.start();
      this.running = request.id;
      this.worker.postMessage(request);
    } catch (error) {
      this.running = 0;
      this.failed(error instanceof Error ? error.message : String(error));
    }
  }

  private start(): SkinWorker {
    const worker = this.createWorker();
    worker.onmessage = ({ data }) => {
      this.running = 0;
      const next = this.waiting;
      this.waiting = null;
      if (next) this.send(next);
      if (data.id !== this.wanted) return;
      if ('error' in data) this.failed(data.error);
      else this.done(data);
    };
    worker.onerror = (event) => {
      // It may never answer again, so the next wish gets a new one.
      worker.terminate();
      this.worker = null;
      this.running = 0;
      const next = this.waiting;
      this.waiting = null;
      this.failed(event.message);
      if (next) this.send(next);
    };
    return worker;
  }
}
