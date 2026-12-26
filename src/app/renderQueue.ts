/** Works through items one after the other, always taking the first open one of the current order. */
export class RenderQueue<T> {
  /** May change at any time; finished items are never repeated. */
  order: readonly T[] = [];
  private readonly results = new Map<T, 'done' | 'failed'>();
  private running: T | null = null;
  /** Changes whenever a run ends early, so that its late results are ignored. */
  private session = 0;

  stateOf(item: T): 'waiting' | 'running' | 'done' | 'failed' {
    return this.results.get(item) ?? (item === this.running ? 'running' : 'waiting');
  }

  count(result: 'done' | 'failed'): number {
    return [...this.results.values()].filter((value) => value === result).length;
  }

  /** Resolves to true when every item was tried, to false after `stop`. A failure does not hold up the others. */
  async run(render: (item: T) => Promise<void>, changed: (item: T) => void): Promise<boolean> {
    this.stop();
    const session = this.session;
    // A new run is a new chance for whatever failed before.
    for (const item of this.order) if (this.results.get(item) === 'failed') this.results.delete(item);
    for (;;) {
      const item = this.order.find((candidate) => !this.results.has(candidate));
      if (item === undefined) return true;
      this.running = item;
      changed(item);
      let result: 'done' | 'failed' = 'done';
      try {
        await render(item);
      } catch (error) {
        if (session === this.session) console.warn(`No picture of ${item}:`, error);
        result = 'failed';
      }
      if (session !== this.session) return false;
      this.running = null;
      this.results.set(item, result);
      changed(item);
    }
  }

  stop(): void {
    this.session++;
    this.running = null;
  }

  /** Forgets all results. */
  reset(): void {
    this.stop();
    this.results.clear();
  }
}
