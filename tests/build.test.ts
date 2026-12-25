import { expect, test } from 'vitest';
import { formatBuild } from '../tools/buildInfo';

test('build times use Berlin time in winter and summer', () => {
  expect(formatBuild('12', 'a1b65b7', false, new Date('2026-12-25T23:30:00Z'))).toBe('Build 12 (a1b65b7), 26.12.2026, 00:30 Uhr');
  expect(formatBuild('12', 'a1b65b7', true, new Date('2026-07-01T12:05:00Z'))).toBe('Build 12 (a1b65b7+), 01.07.2026, 14:05 Uhr');
});
