import { describe, expect, it } from 'vitest';
import { Fingers, PULL_ANGLE, SoftTimer, Swing, WHEEL_REST, WheelTurn, pullOrScroll, type SoftState } from '../src/potato/gestures';

const idle: SoftState = { wanted: true, shown: false, busy: false, working: false, key: 'a' };

/** Runs frames until the skin is ordered; returns the time of the order or -1. */
function ordered(timer: SoftTimer, from: number, state: SoftState, frames = 200): number {
  for (let now = from; now < from + frames * 16; now += 16) if (timer.tick(now, state)) return now;
  return -1;
}

describe('soft skin timer', () => {
  it('orders the skin a quiet moment after a change, and not while fingers are busy', () => {
    const timer = new SoftTimer(450);
    timer.bump(1000, true);
    expect(timer.tick(1200, idle)).toBe(false);
    expect(timer.tick(1500, { ...idle, busy: true })).toBe(false);
    expect(timer.tick(1500, idle)).toBe(true);
    expect(timer.awaits('a')).toBe(true);
    // The order is out; nothing more happens until the answer is there.
    expect(ordered(timer, 1500, { ...idle, working: true })).toBe(-1);
  });

  it('orders again after anything that only took the skin away', () => {
    const timer = new SoftTimer(450);
    timer.bump(0, true);
    expect(ordered(timer, 0, idle)).toBeGreaterThan(0);
    const shown = { ...idle, shown: true };
    expect(ordered(timer, 1000, shown)).toBe(-1);
    // A pinch that changes nothing, a hole let go in the air, a tiny turn of the wheel: the plugs are shown, no step follows.
    timer.stop();
    expect(ordered(timer, 2000, { ...idle, busy: true })).toBe(-1);
    const again = ordered(timer, 3000, idle);
    expect(again).toBeGreaterThanOrEqual(3000 + 450);
    expect(again).toBeLessThan(3000 + 450 + 40);
  });

  it('orders again when the worker was still busy with the skin that was thrown away', () => {
    const timer = new SoftTimer(450);
    timer.bump(0, true);
    ordered(timer, 0, idle);
    // A part is taken while the worker computes and let go in the air: same creature, worker still at work.
    timer.stop();
    expect(timer.awaits('a')).toBe(false);
    expect(ordered(timer, 1000, { ...idle, working: true })).toBeGreaterThan(1000);
    expect(timer.awaits('a')).toBe(true);
  });

  it('gives up on a creature whose skin fails and tries the next one', () => {
    const timer = new SoftTimer(450);
    timer.bump(0, true);
    ordered(timer, 0, idle);
    timer.failed('a');
    expect(ordered(timer, 1000, idle)).toBe(-1);
    timer.bump(5000, true);
    expect(ordered(timer, 5000, { ...idle, key: 'b' })).toBeGreaterThan(5000);
  });

  it('wants nothing while parts stay plugged', () => {
    const timer = new SoftTimer(450);
    timer.bump(0, false);
    expect(ordered(timer, 0, { ...idle, wanted: false })).toBe(-1);
  });
});

describe('mouse wheel', () => {
  it('becomes one step once the wheel rests', () => {
    const wheel = new WheelTurn();
    wheel.turn('7', 1.08, 0);
    wheel.turn('7', wheel.factorOf('7') * 1.08, 100);
    expect(wheel.due(100 + WHEEL_REST - 1)).toBeNull();
    expect(wheel.pending).toBe(true);
    const step = wheel.due(100 + WHEEL_REST);
    expect(step?.part).toBe('7');
    expect(step?.factor).toBeCloseTo(1.1664);
    expect(wheel.pending).toBe(false);
  });

  it('hands its step out exactly once to whatever happens first', () => {
    const wheel = new WheelTurn();
    wheel.turn('7', 1.2, 0);
    // A finger takes the part, a button is pressed or the mode is left before the wheel has rested.
    expect(wheel.finish()).toEqual({ part: '7', factor: 1.2 });
    expect(wheel.finish()).toBeNull();
    // Nothing is left that could arrive later.
    expect(wheel.due(10_000)).toBeNull();
    expect(wheel.factorOf('7')).toBe(1);
  });

  it('forgets its turns when the mode is left without them', () => {
    const wheel = new WheelTurn();
    wheel.turn('7', 1.2, 0);
    wheel.drop();
    expect(wheel.pending).toBe(false);
    expect(wheel.due(10_000)).toBeNull();
  });
});

describe('fingers', () => {
  it('forgets fingers that were down when the mode was left', () => {
    const fingers = new Fingers();
    fingers.passing.set(1, { x: 0, y: 0, time: 0, moved: false, part: null });
    fingers.ignored.add(2);
    expect(fingers.count).toBe(2);
    fingers.letGo();
    expect(fingers.count).toBe(0);
    // Their ends arrive later, or never: nothing waits for them.
    expect(fingers.lift(1)).toBeNull();
    expect(fingers.lift(2)).toBeNull();
  });

  it('tells what a lifted finger was', () => {
    const fingers = new Fingers();
    fingers.passing.set(1, { x: 3, y: 4, time: 5, moved: false, part: 'a' });
    fingers.ignored.add(2);
    expect(fingers.lift(2)).toBe('ignored');
    expect(fingers.lift(1)).toMatchObject({ part: 'a', moved: false });
    expect(fingers.count).toBe(0);
  });
});

describe('finger on the list', () => {
  const at = (degrees: number, length: number): [number, number] => [Math.sin((degrees * Math.PI) / 180) * length, -Math.cos((degrees * Math.PI) / 180) * length];

  it('takes a part out on every way that does not run along the list', () => {
    expect(pullOrScroll(3, -4, false, true)).toBe('wait');
    for (const degrees of [0, 20, 40, 50, 60, -60]) expect(pullOrScroll(...at(degrees, 30), false, true), `${degrees}`).toBe('pull');
    for (const degrees of [70, 80, 90, -75]) expect(pullOrScroll(...at(degrees, 30), false, true), `${degrees}`).toBe('scroll');
    expect(PULL_ANGLE).toBeGreaterThanOrEqual(60);
  });

  it('counts sideways for a list that stands at the side', () => {
    expect(pullOrScroll(30, 10, true, true)).toBe('pull');
    expect(pullOrScroll(20, 28, true, true)).toBe('pull');
    expect(pullOrScroll(4, 30, true, true)).toBe('scroll');
  });

  it('always pulls with a mouse, which scrolls with its wheel', () => {
    expect(pullOrScroll(30, 0, false, false)).toBe('pull');
  });

  it('lets a swiped list move on and come to rest', () => {
    const swing = new Swing();
    for (let t = 0; t <= 80; t += 16) swing.track(-t * 1.5, t);
    expect(swing.release(85)).toBe(true);
    let way = 0;
    let frames = 0;
    for (; frames < 600; frames++) {
      const step = swing.step(16);
      if (step === 0) break;
      expect(step).toBeLessThan(0);
      way += step;
    }
    expect(frames).toBeLessThan(600);
    // 1.5 pixels per millisecond carry the list a few hundred pixels further.
    expect(way).toBeLessThan(-250);
    expect(way).toBeGreaterThan(-700);
  });

  it('leaves a list where it is when the finger rested before it lifted', () => {
    const swing = new Swing();
    for (let t = 0; t <= 80; t += 16) swing.track(-t, t);
    expect(swing.release(400)).toBe(false);
    expect(swing.step(16)).toBe(0);
  });
});
