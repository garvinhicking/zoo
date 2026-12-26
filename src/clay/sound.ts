/**
 * The sound of kneading as plain numbers: a short, soft squelch of dull noise that swells and ebbs, with a low wobble
 * below it. It is much quieter than the plop of the workshop, because it comes with every stroke.
 */
export const KNEAD_RATE = 32000;
export const KNEAD_PEAK = 0.16;
/** Strengths share a sound when they are this close. */
export const KNEAD_STEPS = 4;

/** `strength` from 0, a light touch, to 1, a long pull: stronger strokes sound longer and deeper. */
export function knead(strength = 0.5): Float32Array {
  const s = Math.min(1, Math.max(0, Number.isFinite(strength) ? strength : 0.5));
  const length = 0.11 + 0.1 * s;
  const count = Math.round(length * KNEAD_RATE);
  const out = new Float32Array(count);
  let seed = 41;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 1073741823.5 - 1;
  };
  let low = 0;
  let lower = 0;
  let phase = 0;
  let loudest = 0;
  for (let i = 0; i < count; i++) {
    const t = i / KNEAD_RATE;
    const part = t / length;
    // The dull noise opens a little in the middle, like clay that gives way.
    const open = 0.035 + 0.05 * Math.sin(Math.PI * part) * (1 - 0.4 * s);
    low += open * (random() - low);
    lower += open * (low - lower);
    phase += (2 * Math.PI * (95 - 30 * s) * (1 + 0.5 * part)) / KNEAD_RATE;
    const swell = Math.sin(Math.PI * Math.min(1, part * 1.6) * 0.5) ** 2 * Math.cos(Math.PI * part * 0.5) ** 2;
    out[i] = (lower * 3 + 0.25 * Math.sin(phase)) * swell;
    loudest = Math.max(loudest, Math.abs(out[i]));
  }
  if (loudest > 0) for (let i = 0; i < count; i++) out[i] *= KNEAD_PEAK / loudest;
  return out;
}
