import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { FadingHint, HINT_TIME, HintTimer, PROBLEM_TIME } from '../src/app/hint';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('a hint ends after its time, and only once', () => {
  const ended = vi.fn();
  const timer = new HintTimer(() => false, ended);
  timer.start(HINT_TIME);
  vi.advanceTimersByTime(HINT_TIME - 300);
  expect(ended).not.toHaveBeenCalled();
  vi.advanceTimersByTime(300);
  expect(ended).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60000);
  expect(ended).toHaveBeenCalledTimes(1);
});

test('the time stands still while a hint is held, and a rest is always left', () => {
  const ended = vi.fn();
  let held = false;
  const timer = new HintTimer(() => held, ended);
  timer.start(HINT_TIME);
  vi.advanceTimersByTime(4750);
  held = true;
  vi.advanceTimersByTime(60000);
  held = false;
  vi.advanceTimersByTime(1250);
  expect(ended).not.toHaveBeenCalled();
  vi.advanceTimersByTime(500);
  expect(ended).toHaveBeenCalledTimes(1);
});

test('time in which the page was asleep does not count', () => {
  const ended = vi.fn();
  new HintTimer(() => false, ended).start(HINT_TIME);
  const now = performance.now.bind(performance);
  let asleep = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => now() + asleep);
  vi.advanceTimersByTime(1000);
  asleep = 60000;
  vi.advanceTimersByTime(1000);
  expect(ended).not.toHaveBeenCalled();
});

/** As much of an element as a hint needs. */
function fakeElement() {
  const listeners: Record<string, () => void> = {};
  const classes = new Set<string>();
  const state = { visible: true, focused: false, inert: false };
  return {
    state, classes, hidden: true, textContent: '',
    classList: { add: (name: string) => classes.add(name), remove: (name: string) => classes.delete(name) },
    addEventListener: (type: string, listener: () => void) => void (listeners[type] = listener),
    fire: (type: string) => listeners[type](),
    querySelector: () => (state.focused ? {} : null),
    closest: () => (state.inert ? {} : null),
    getClientRects: () => (state.visible ? [{}] : []),
  };
}

function hint(gone = () => {}) {
  const [part, spoken] = [fakeElement(), fakeElement()];
  vi.stubGlobal('document', { hidden: false, getElementById: () => spoken });
  const own = new FadingHint(part as unknown as HTMLElement, part as unknown as HTMLElement, gone);
  return { part, spoken, own };
}

test('a hint fades away, and what it says stays for screen readers', () => {
  const gone = vi.fn();
  const { part, spoken, own } = hint(gone);
  own.show(HINT_TIME, 'Dein Tier wurde ersetzt.');
  expect([part.hidden, spoken.textContent]).toEqual([false, 'Dein Tier wurde ersetzt.']);
  vi.advanceTimersByTime(HINT_TIME);
  expect([part.hidden, part.classes.has('leaving')]).toEqual([false, true]);
  vi.advanceTimersByTime(600);
  expect([part.hidden, gone.mock.calls.length, spoken.textContent]).toEqual([true, 1, 'Dein Tier wurde ersetzt.']);
  own.show(HINT_TIME, 'Dein Tier wurde ersetzt.');
  expect(spoken.textContent, 'the same words are news again').not.toBe('Dein Tier wurde ersetzt.');
});

test('finger, keyboard, a dialog and a covering panel hold a hint', () => {
  const { part, own } = hint();
  own.show(HINT_TIME, 'x');
  part.fire('pointerenter');
  vi.advanceTimersByTime(20000);
  expect(part.classes.size).toBe(0);
  part.fire('pointerleave');
  for (const [key, value] of [['focused', true], ['inert', true], ['visible', false]] as const) {
    part.state[key] = value;
    vi.advanceTimersByTime(20000);
    expect([key, part.hidden, part.classes.size]).toEqual([key, false, 0]);
    part.state[key] = !value;
  }
  vi.advanceTimersByTime(5000 + 600);
  expect(part.hidden).toBe(true);
});

test('a touch at the last moment brings a hint back', () => {
  const gone = vi.fn();
  const { part, own } = hint(gone);
  own.show(HINT_TIME, 'x');
  vi.advanceTimersByTime(HINT_TIME + 200);
  part.fire('pointerenter');
  vi.advanceTimersByTime(5000);
  expect([part.hidden, part.classes.size, gone.mock.calls.length]).toEqual([false, 0, 0]);
});

test('a problem stands longer, and closing leaves nothing behind', () => {
  const gone = vi.fn();
  const { part, own } = hint(gone);
  own.show(PROBLEM_TIME, 'x');
  vi.advanceTimersByTime(PROBLEM_TIME - 500);
  expect(part.classes.size).toBe(0);
  own.hide();
  vi.advanceTimersByTime(60000);
  expect([part.hidden, gone.mock.calls.length]).toEqual([true, 0]);
});
