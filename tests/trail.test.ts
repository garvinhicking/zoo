import { expect, test } from 'vitest';
import { GALLERY_HASH, Trail } from '../src/app/trail';

/** A browser with a page before the game. Steps through the history take a moment, as in reality. */
function browser(hash = '', state: unknown = null) {
  const entries: { state: unknown; hash: string }[] = [{ state: 'before', hash: '' }, { state, hash }];
  let at = 1;
  const listeners = { popstate: [] as (() => void)[], hashchange: [] as (() => void)[] };
  const hashOf = (url: string) => (url.includes('#') ? url.slice(url.indexOf('#')) : '');
  const steps: number[] = [];
  const arrive = (to: number) => {
    const changed = entries[at].hash !== entries[to].hash;
    at = to;
    if (at === 0) return;
    listeners.popstate.forEach((f) => f());
    if (changed) listeners.hashchange.forEach((f) => f());
  };
  const win = {
    history: {
      get state() { return entries[at].state; },
      pushState(state: unknown, _: string, url: string) { entries.splice(++at, Infinity, { state, hash: hashOf(url) }); },
      replaceState(state: unknown, _: string, url: string) { entries[at] = { state, hash: hashOf(url) }; },
      go(by: number) { steps.push(by); },
    },
    location: { get hash() { return entries[at].hash; }, pathname: '/zoo/', search: '' },
    addEventListener: (type: 'popstate' | 'hashchange', f: () => void) => void listeners[type].push(f),
  };
  /** Open things, the lowest first. */
  const open: string[] = [];
  const links: string[] = [];
  const time = { now: 0 };
  const host = {
    count: () => open.length,
    closeTop: () => { open.pop(); trail.changed(); },
    galleryOpen: () => open.includes('gallery'),
    showGallery: (on: boolean) => { if (on) open.push('gallery'); else open.splice(open.indexOf('gallery'), 1); trail.changed(); },
    readAddress: () => {
      if (!win.location.hash.startsWith('#tier')) return;
      links.push(win.location.hash);
      win.history.replaceState(win.history.state, '', '/zoo/');
      open.length = 0;
    },
  };
  let trail = new Trail(host, win, () => time.now);
  trail.begin();
  const idle = async () => {
    await Promise.resolve();
    while (steps.length > 0) {
      arrive(at + steps.shift()!);
      await Promise.resolve();
    }
  };
  return {
    open, links, idle, time,
    get hash() { return entries[at].hash; },
    get left() { return at === 0; },
    /** Entries of the game below the current one. */
    get below() { return at - 1; },
    /** The browser swallows the steps that are on their way. */
    lose() { steps.length = 0; },
    async reload() {
      for (const list of Object.values(listeners)) list.length = 0;
      open.length = 0;
      trail = new Trail(host, win, () => time.now);
      trail.begin();
      await idle();
    },
    async set(...things: string[]) { open.splice(0, Infinity, ...things); trail.changed(); await idle(); },
    async quick(...things: string[]) { open.splice(0, Infinity, ...things); trail.changed(); await Promise.resolve(); },
    async back() { arrive(at - 1); await idle(); },
    async forward() { arrive(at + 1); await idle(); },
    async visit(address: string) { entries.splice(at + 1, Infinity, { state: null, hash: address }); arrive(at + 1); await idle(); },
  };
}

test('with nothing open, one step back leaves the game', async () => {
  const b = browser();
  await b.back();
  expect(b.left).toBe(true);
});

test('each step back closes the topmost thing', async () => {
  const b = browser();
  await b.set('part');
  await b.set('part', 'panel');
  await b.set('part', 'panel', 'share');
  for (const rest of [['part', 'panel'], ['part'], []]) {
    await b.back();
    expect(b.open).toEqual(rest);
  }
  await b.back();
  expect(b.left).toBe(true);
});

test('things closed on the page leave no steps behind', async () => {
  const b = browser();
  await b.set('part');
  await b.set('part', 'panel');
  await b.set();
  expect(b.below).toBe(0);
  await b.set('panel');
  await b.set('part');
  expect(b.below).toBe(1);
  await b.set();
  await b.back();
  expect(b.left).toBe(true);
});

test('something opened while the last step is still on its way stays open', async () => {
  const b = browser();
  await b.set('part');
  await b.quick();
  await b.quick('panel');
  await b.idle();
  expect(b.open).toEqual(['panel']);
  await b.back();
  expect([b.open, b.left]).toEqual([[], false]);
  await b.back();
  expect(b.left).toBe(true);
});

test('a step forward to something closed changes nothing', async () => {
  const b = browser();
  await b.set('part');
  await b.back();
  await b.forward();
  expect([b.open, b.below]).toEqual([[], 0]);
});

test('the overview has its address and goes with it', async () => {
  const b = browser();
  await b.set('panel');
  await b.set('gallery');
  expect([b.hash, b.below]).toEqual([GALLERY_HASH, 1]);
  await b.back();
  expect([b.open, b.hash]).toEqual([[], '']);
  await b.forward();
  expect(b.open).toEqual(['gallery']);
  await b.set();
  expect([b.hash, b.below]).toEqual(['', 0]);
});

test('the overview above a chosen part gives the part back', async () => {
  const b = browser();
  await b.set('part');
  await b.visit(GALLERY_HASH);
  expect(b.open).toEqual(['part', 'gallery']);
  await b.back();
  expect([b.open, b.hash]).toEqual([['part'], '']);
  await b.back();
  await b.back();
  expect(b.left).toBe(true);
});

test('the overview as first address closes without a trace', async () => {
  const b = browser(GALLERY_HASH);
  expect(b.open).toEqual(['gallery']);
  await b.set();
  expect([b.hash, b.below]).toEqual(['', 0]);
  const c = browser(GALLERY_HASH);
  await c.idle();
  await c.back();
  expect(c.left).toBe(true);
});

test('a link is read once and adds no step', async () => {
  const b = browser();
  await b.set('part');
  await b.visit('#tier1-ABC');
  expect([b.links, b.open, b.hash, b.below]).toEqual([['#tier1-ABC'], [], '', 0]);
  await b.visit('#nonsense');
  expect([b.hash, b.below]).toEqual(['', 0]);
});

test('after a reload the entries of closed things are left behind', async () => {
  const b = browser();
  await b.set('part', 'panel');
  await b.reload();
  expect(b.below).toBe(0);
  await b.set('part');
  await b.visit(GALLERY_HASH);
  await b.reload();
  expect([b.open, b.below]).toEqual([['gallery'], 2]);
  await b.back();
  expect([b.open, b.below]).toEqual([[], 0]);
});

test('an answer that never comes holds up nothing for long', async () => {
  const b = browser();
  await b.set('part');
  await b.quick();
  b.lose();
  b.time.now = 5000;
  await b.quick('panel');
  await b.quick('panel', 'share');
  await b.idle();
  expect(b.open).toEqual(['panel', 'share']);
});
