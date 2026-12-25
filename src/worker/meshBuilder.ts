import type { MeshRequest, MeshResponse, MeshSuccess } from './meshJob';

/** The part of the Worker interface that the builder relies on. */
export interface MeshWorker {
  postMessage(request: MeshRequest): void;
  onmessage: ((event: MessageEvent<MeshResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
}

/**
 * Sends one job at a time to the worker. While it is busy only the newest
 * request is kept, so a slow device never works through outdated choices.
 */
export class MeshBuilder {
  private lastId = 0;
  private busy = false;
  private waiting: MeshRequest | null = null;

  constructor(
    private readonly worker: MeshWorker,
    onReady: (result: MeshSuccess) => void,
    private readonly onError: (message: string) => void,
  ) {
    worker.onmessage = ({ data }) => {
      if (data.id === this.lastId || ('preview' in data && data.preview)) {
        if ('error' in data) onError(data.error);
        else onReady(data);
      }
      this.next();
    };
    worker.onerror = (event) => {
      this.onError(event.message);
      this.next();
    };
  }

  request(job: Omit<MeshRequest, 'id'>): void {
    this.waiting = { ...job, id: ++this.lastId };
    if (!this.busy) this.next();
  }

  private next(): void {
    const job = this.waiting;
    this.waiting = null;
    this.busy = job !== null;
    if (job) this.worker.postMessage(job);
  }
}
