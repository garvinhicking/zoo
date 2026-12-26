/**
 * The two sounds of the workshop as plain numbers, so that they can be judged without a loudspeaker:
 * a full "plop" when a part is plugged in and a wet "smack" when it is pulled off. Larger parts sound deeper.
 */

export const SAMPLE_RATE = 32000;
/** Loudest sample of each sound; the smack is the quieter one because its pitch is where ears are most sensitive. */
export const PLOP_PEAK = 0.5;
/** Strength of the knock in a plop compared to its deep tone. */
const KNOCK = 0.6;
export const SMACK_PEAK = 0.34;

export const BOING_PEAK = 0.4;

export type SoundKind = 'plop' | 'smack' | 'boing';

/** The same noise every time, so that a sound never surprises with a loud grain. */
function noise(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 2147483648) - 1;
  };
}

const clampSize = (size: number) => Math.min(2.5, Math.max(0.4, Number.isFinite(size) ? size : 1));
/** Rises from 0 to 1 within `length` seconds and stays there. */
const fadeIn = (t: number, length: number) => (t >= length ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * t) / length));

function normalise(samples: Float32Array, peak: number): Float32Array {
  // Nothing may stay of a constant push on the membrane.
  let mean = 0;
  for (const value of samples) mean += value;
  mean /= samples.length;
  let loudest = 0;
  for (let i = 0; i < samples.length; i++) {
    samples[i] -= mean * Math.min(1, i / 64, (samples.length - 1 - i) / 64);
    loudest = Math.max(loudest, Math.abs(samples[i]));
  }
  if (loudest > 0) for (let i = 0; i < samples.length; i++) samples[i] *= peak / loudest;
  return samples;
}

/** Pitch of the hollow knock in a plop: what small loudspeakers, which have no bass, play of it. */
export const knockPitch = (size: number): number => Math.min(900, Math.max(500, 690 * clampSize(size) ** -0.3));

/**
 * A cork that goes in: a deep tone that drops quickly and ends like a bubble, with a soft "p" in front and the short
 * hollow knock of the hole above it. The deep tone makes it full; the knock is what is left of it on a tablet.
 * `size` is the size of the part, 1 for a part as its species has it.
 */
export function plop(size = 1): Float32Array {
  const s = clampSize(size);
  const length = 0.17 * s ** 0.22;
  const count = Math.round(length * SAMPLE_RATE);
  const out = new Float32Array(count);
  const base = 150 * s ** -0.5;
  const random = noise(7);
  const knock = knockPitch(s);
  let phase = 0;
  let over = 0;
  let low = 0;
  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    const part = t / length;
    // Falls from nearly three times the pitch within a few hundredths of a second, then rises a little like a bubble.
    const pitch = base * (1 + 1.9 * Math.exp(-t / 0.011) + 0.35 * part * part);
    phase += (2 * Math.PI * pitch) / SAMPLE_RATE;
    const body = Math.sin(phase) + 0.22 * Math.sin(2 * phase + 0.4) + 0.06 * Math.sin(3 * phase);
    const envelope = fadeIn(t, 0.004) * Math.exp(-t / (0.05 * s ** 0.2)) * fadeIn(length - t, 0.02);
    // The lips of the "p": a breath of dull noise at the very beginning.
    low += 0.16 * (random() - low);
    const breath = low * 0.5 * fadeIn(t, 0.002) * Math.exp(-t / 0.006);
    // The knock starts a little higher and falls onto its pitch, like the deep tone below it.
    over += (2 * Math.PI * knock * (1 + 0.25 * Math.exp(-t / 0.009))) / SAMPLE_RATE;
    const hollow = (Math.sin(over) + 0.3 * Math.sin(1.52 * over + 1)) * fadeIn(t, 0.003) * Math.exp(-t / (0.03 * s ** 0.2)) * fadeIn(length - t, 0.02);
    out[i] = body * envelope + KNOCK * hollow + breath;
  }
  return normalise(out, PLOP_PEAK);
}

/** A band of noise around a pitch that may change from sample to sample. */
class Band {
  private low = 0;
  private band = 0;

  constructor(private readonly damping: number) {}

  next(input: number, pitch: number): number {
    const f = 2 * Math.sin((Math.PI * Math.min(pitch, SAMPLE_RATE / 6.5)) / SAMPLE_RATE);
    this.low += f * this.band;
    const high = input - this.low - this.damping * this.band;
    this.band += f * high;
    return this.band;
  }
}

/**
 * A part that comes off: air is sucked through a narrowing gap, which hisses higher and higher, then the gap
 * snaps open with a short click. Sounds like a kiss.
 */
export function smack(size = 1): Float32Array {
  const s = clampSize(size);
  const stretch = s ** 0.18;
  const suck = 0.085 * stretch;
  const gap = 0.012;
  const snap = 0.05 * stretch;
  const length = suck + gap + snap;
  const count = Math.round(length * SAMPLE_RATE);
  const out = new Float32Array(count);
  const tune = s ** -0.4;
  const random = noise(23);
  const hiss = new Band(0.35);
  const click = new Band(0.5);
  let phase = 0;
  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    const grain = random();
    let value = 0;
    if (t < suck + gap) {
      const part = Math.min(1, t / suck);
      // Louder and higher until the skin lets go.
      const envelope = fadeIn(t, 0.012) * (0.35 + 0.65 * part * part) * fadeIn(suck + gap - t, gap + 0.006);
      value += hiss.next(grain, tune * (700 + 1500 * part * part)) * envelope * 0.9;
      // The wet part: the hiss flutters a little.
      value *= 1 + 0.35 * Math.sin(2 * Math.PI * 95 * t);
    }
    const after = t - suck - gap * 0.5;
    if (after > 0) {
      const pitch = tune * (500 + 600 * Math.min(1, after / 0.018));
      phase += (2 * Math.PI * pitch) / SAMPLE_RATE;
      const envelope = fadeIn(after, 0.0025) * Math.exp(-after / (0.013 * stretch)) * fadeIn(length - t, 0.012);
      value += (0.9 * Math.sin(phase) + 0.7 * click.next(grain, tune * 2400)) * envelope;
    }
    out[i] = value;
  }
  return normalise(out, SMACK_PEAK);
}

/**
 * A rubber band that snaps back: a twang whose pitch wobbles up and down, slower and narrower while it fades. A wide
 * pull sounds deeper and wobbles longer.
 */
export function boing(size = 1): Float32Array {
  const s = clampSize(size);
  const length = 0.55 * s ** 0.35;
  const count = Math.round(length * SAMPLE_RATE);
  const out = new Float32Array(count);
  const base = 235 * s ** -0.4;
  let [phase, swing] = [0, 0];
  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    const part = t / length;
    swing += (2 * Math.PI * (15 - 6 * part)) / SAMPLE_RATE;
    const pitch = base * (1 + 0.5 * Math.exp(-t / 0.03) + 0.34 * Math.sin(swing) * (1 - part));
    phase += (2 * Math.PI * pitch) / SAMPLE_RATE;
    // The overtones die first, so that the twang turns into a hum.
    const bright = Math.exp(-t / (0.16 * s ** 0.35));
    const tone = Math.sin(phase) + 0.55 * bright * Math.sin(2 * phase + 0.3) + 0.5 * bright * Math.sin(3 * phase) + 0.25 * bright * Math.sin(5 * phase + 0.7);
    out[i] = tone * fadeIn(t, 0.004) * Math.exp(-t / (0.2 * s ** 0.35)) * fadeIn(length - t, 0.05);
  }
  return normalise(out, BOING_PEAK);
}

const SOUNDS: Record<SoundKind, (size: number) => Float32Array> = { plop, smack, boing };
export const soundOf = (kind: SoundKind, size = 1): Float32Array => SOUNDS[kind](size);

/** Sizes share a sound when they are this close: a handful of buffers is enough for every part. */
export const sizeStep = (size: number): number => Math.round(Math.log(clampSize(size)) / Math.log(1.25));
export const sizeOfStep = (step: number): number => 1.25 ** step;

// --- measuring ------------------------------------------------------------

export interface SoundFacts {
  seconds: number;
  peak: number;
  rms: number;
  /** Loudest of the first and of the last half millisecond, which is what clicks. */
  edge: number;
  /** Largest step between two samples. */
  jump: number;
  /** Pitch around which the energy lies, and the pitch with the most energy. */
  centroid: number;
  loudest: number;
  /** Share of the energy below 400 Hz and above 1500 Hz. */
  low: number;
  high: number;
  /** Share of the energy between 500 and 900 Hz. */
  knock: number;
  /** Loudness without everything below 500 Hz, which is what a small loudspeaker plays. */
  small: number;
}

/** Energy per band of `step` Hz up to `top` Hz, by plain Fourier sums. */
export function spectrum(samples: Float32Array, step = 25, top = 8000, rate = SAMPLE_RATE): Float64Array {
  const bands = new Float64Array(Math.floor(top / step));
  for (let b = 0; b < bands.length; b++) {
    const w = (2 * Math.PI * (b + 0.5) * step) / rate;
    let [re, im] = [0, 0];
    for (let i = 0; i < samples.length; i++) {
      re += samples[i] * Math.cos(w * i);
      im -= samples[i] * Math.sin(w * i);
    }
    bands[b] = re * re + im * im;
  }
  return bands;
}

export function measure(samples: Float32Array, rate = SAMPLE_RATE): SoundFacts {
  const edgeLength = Math.round(rate * 0.0005);
  let [peak, square, edge, jump] = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i++) {
    const value = Math.abs(samples[i]);
    peak = Math.max(peak, value);
    square += value * value;
    if (i < edgeLength || i >= samples.length - edgeLength) edge = Math.max(edge, value);
    if (i > 0) jump = Math.max(jump, Math.abs(samples[i] - samples[i - 1]));
  }
  const step = 25;
  const bands = spectrum(samples, step, 8000, rate);
  let [total, weighted, low, high, most, loudest, knock, above] = [0, 0, 0, 0, 0, 0, 0, 0];
  bands.forEach((energy, b) => {
    const pitch = (b + 0.5) * step;
    total += energy;
    weighted += energy * pitch;
    if (pitch < 400) low += energy;
    if (pitch > 1500) high += energy;
    if (pitch > 500 && pitch < 900) knock += energy;
    if (pitch > 500) above += energy;
    if (energy > most) [most, loudest] = [energy, pitch];
  });
  const rms = Math.sqrt(square / samples.length);
  // The same energy in a shorter sound is louder for a moment, but ears add up over a fifth of a second: energy counts, not power.
  const small = rms * Math.sqrt((above / total) * (samples.length / rate));
  return { seconds: samples.length / rate, peak, rms, edge, jump, centroid: weighted / total, loudest, low: low / total, high: high / total, knock: knock / total, small };
}
