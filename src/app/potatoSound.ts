import { SAMPLE_RATE, sizeOfStep, sizeStep, soundOf, type SoundKind } from '../potato/sounds';

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Plays the sounds of the workshop. Browsers only let a page make noise after somebody has touched it, so the first
 * touch wakes the loudspeaker. Without sound nothing happens: no call here ever throws.
 */
export class PotatoSound {
  on = true;
  private context: AudioContext | null = null;
  private broken = false;
  private readonly buffers = new Map<string, AudioBuffer>();
  /** Sounds that were played, for tests. */
  readonly played: string[] = [];

  /** Call from a touch, a click or a key. */
  unlock(): void {
    if (this.broken || !this.on) return;
    try {
      const Context = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
      if (!Context) {
        this.broken = true;
        return;
      }
      this.context ??= new Context();
      if (this.context.state === 'suspended') void this.context.resume().catch(() => undefined);
    } catch {
      this.broken = true;
    }
  }

  /** `size` is the size of the part: large parts sound deeper. */
  play(kind: SoundKind, size = 1): void {
    const step = sizeStep(size);
    this.playOwn(`${kind}${step}`, () => soundOf(kind, sizeOfStep(step)));
  }

  /** Plays a sound that is made elsewhere, at `SAMPLE_RATE`; `key` names it, so that it is only made once. */
  playOwn(key: string, make: () => Float32Array): void {
    this.played.push(key);
    if (this.played.length > 40) this.played.shift();
    const { context } = this;
    if (!this.on || !context || this.broken || context.state !== 'running') return;
    try {
      let buffer = this.buffers.get(key);
      if (!buffer) {
        const samples = make();
        buffer = context.createBuffer(1, samples.length, SAMPLE_RATE);
        buffer.getChannelData(0).set(samples);
        this.buffers.set(key, buffer);
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.start();
    } catch {
      // A page without sound is still a game.
    }
  }

  get state(): string {
    return this.broken ? 'none' : this.context?.state ?? 'asleep';
  }

  dispose(): void {
    void this.context?.close().catch(() => undefined);
    this.context = null;
    this.buffers.clear();
  }
}
