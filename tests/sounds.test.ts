import { describe, expect, it } from 'vitest';
import { BOING_PEAK, PLOP_PEAK, SAMPLE_RATE, SMACK_PEAK, boing, measure, plop, sizeOfStep, sizeStep, smack, soundOf, spectrum } from '../src/potato/sounds';

const SIZES = [0.4, 0.7, 1, 1.6, 2.5];

describe('sounds of the workshop', () => {
  it('are short, begin and end silently and never jump', () => {
    for (const size of SIZES) {
      for (const [name, samples] of [['plop', plop(size)], ['smack', smack(size)]] as const) {
        const facts = measure(samples);
        expect(facts.seconds, `${name} ${size}`).toBeGreaterThan(0.09);
        expect(facts.seconds, `${name} ${size}`).toBeLessThan(0.26);
        // No click: the first and last samples are next to nothing, and no step is larger than a pure tone at 5 kHz would make.
        expect(facts.edge, `${name} ${size} edge`).toBeLessThan(0.02);
        expect(facts.jump, `${name} ${size} jump`).toBeLessThan(0.45);
        expect(samples.every(Number.isFinite), `${name} ${size}`).toBe(true);
      }
    }
  });

  it('a boing wobbles, fades out and gets deeper and longer the wider the pull was', () => {
    const facts = SIZES.map((size) => measure(boing(size)));
    facts.forEach((f, i) => {
      expect(f.peak).toBeCloseTo(BOING_PEAK, 3);
      expect(f.edge, `${SIZES[i]} edge`).toBeLessThan(0.02);
      expect(f.jump, `${SIZES[i]} jump`).toBeLessThan(0.45);
      expect(f.seconds).toBeGreaterThan(0.35);
      expect(f.seconds).toBeLessThan(0.85);
      expect(f.rms).toBeLessThan(0.2);
      // Small loudspeakers have to play it as well, about as loud as the smack.
      expect(f.small / measure(smack(SIZES[i])).small, `${SIZES[i]}`).toBeGreaterThan(0.6);
      if (i > 0) expect([f.loudest < facts[i - 1].loudest + 30, f.seconds > facts[i - 1].seconds]).toEqual([true, true]);
    });
    const samples = boing(1);
    const loud = (from: number, to: number) => measure(samples.slice(Math.round(from * samples.length), Math.round(to * samples.length))).rms;
    expect(loud(0.7, 1)).toBeLessThan(loud(0, 0.3) / 3);
  });

  it('are not too loud', () => {
    for (const size of SIZES) {
      const [p, s] = [measure(plop(size)), measure(smack(size))];
      expect(p.peak).toBeCloseTo(PLOP_PEAK, 3);
      expect(s.peak).toBeCloseTo(SMACK_PEAK, 3);
      expect(p.peak).toBeLessThanOrEqual(0.5);
      expect(p.rms).toBeLessThan(0.2);
      expect(s.rms).toBeLessThan(0.12);
      expect(p.rms).toBeGreaterThan(0.06);
      expect(s.rms).toBeGreaterThan(0.025);
    }
  });

  it('are clearly different: a deep full plop and a bright smack', () => {
    for (const size of SIZES) {
      const [p, s] = [measure(plop(size)), measure(smack(size))];
      // Full, but with a knock that a loudspeaker without bass can play, about as loud there as the smack.
      expect(p.low, `plop ${size}`).toBeGreaterThan(0.5);
      expect(p.knock, `plop ${size}`).toBeGreaterThan(0.1);
      expect(p.small / s.small, `plop ${size}`).toBeGreaterThan(0.6);
      expect(p.small / s.small, `plop ${size}`).toBeLessThan(1.5);
      expect(p.loudest, `plop ${size}`).toBeLessThan(420);
      expect(s.high, `smack ${size}`).toBeGreaterThan(0.2);
      expect(s.low, `smack ${size}`).toBeLessThan(0.1);
      expect(p.high, `plop ${size}`).toBeLessThan(0.01);
      expect(s.centroid, `smack ${size}`).toBeGreaterThan(p.centroid * 3);
      expect(s.centroid, `smack ${size}`).toBeLessThan(3600);
    }
  });

  it('get deeper and a little longer with the size of the part', () => {
    const plops = SIZES.map((size) => measure(plop(size)));
    const smacks = SIZES.map((size) => measure(smack(size)));
    for (let i = 1; i < SIZES.length; i++) {
      expect(plops[i].loudest).toBeLessThan(plops[i - 1].loudest);
      expect(plops[i].seconds).toBeGreaterThan(plops[i - 1].seconds);
      expect(smacks[i].centroid).toBeLessThan(smacks[i - 1].centroid);
      expect(smacks[i].seconds).toBeGreaterThan(smacks[i - 1].seconds);
    }
    expect(plops[0].loudest / plops[4].loudest).toBeGreaterThan(1.8);
  });

  it('share a few buffers among all sizes and are the same every time', () => {
    const steps = new Set(Array.from({ length: 200 }, (_, i) => sizeStep(0.4 + (i * 2.1) / 199)));
    expect(steps.size).toBeLessThanOrEqual(10);
    expect(sizeStep(sizeOfStep(3))).toBe(3);
    expect(sizeStep(1)).toBe(0);
    expect(sizeStep(NaN)).toBe(0);
    expect(soundOf('plop', 1)).toEqual(plop(1));
    expect(soundOf('smack', 1.3)).toEqual(smack(1.3));
    const power = spectrum(plop(1));
    expect(power.length).toBeGreaterThan(100);
    expect(SAMPLE_RATE).toBe(32000);
  });
});
