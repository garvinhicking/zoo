import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MOTION_IDS } from '../src/animation/motion';
import { SLOT_IDS } from '../src/catalog';
import { FIGURES, ICON_NAMES, placeIcon } from '../src/app/icons';
import { relatedTo } from '../src/app/labels';
import { PictureStore } from '../src/app/pictureStore';

test('every way to move has a drawing of its own', () => {
  const drawings = MOTION_IDS.map((motion) => FIGURES[motion].join(' '));
  expect(drawings.every((path) => /^M[-\dA-Za-z .]+$/.test(path))).toBe(true);
  expect(new Set(drawings).size).toBe(MOTION_IDS.length);
});

test('pictures work without a database, and only the last ones stay', async () => {
  const store = new PictureStore('1', undefined);
  const picture = new Blob(['x']);
  const first = store.add('a', picture);
  expect([store.get('a'), await store.load('a'), await store.load('b')]).toEqual([first, first, undefined]);
  for (let i = 0; i < 79; i++) store.add(`n${i}`, picture);
  // It was asked for, so another one goes first.
  store.get('a');
  store.add('last', picture);
  expect([store.get('a'), store.get('n0')]).toEqual([first, undefined]);
});

test('every short way has a drawing, and the page only names drawings that exist', () => {
  for (const slot of SLOT_IDS) for (const other of relatedTo(slot)) expect(placeIcon(other), other).not.toBeNull();
  expect([placeIcon('footFrontLeft'), placeIcon('legHindRight'), placeIcon('hairBelly'), placeIcon('wings')]).toEqual(['body.foot', 'body.leg', 'body.hairBelly', null]);
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const named = [...page.matchAll(/data-icon="([^"]*)"/g)].map(([, name]) => name);
  expect(named.length).toBeGreaterThan(15);
  expect(named.filter((name) => !(ICON_NAMES as string[]).includes(name))).toEqual([]);
});
