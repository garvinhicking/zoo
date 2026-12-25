import { expect, test } from 'vitest';
import { decodeShareCode, encodeShareCode } from '../src/share/code';
import { qrPath } from '../src/share/qr';

const REPORT = `Zoo Geschwindigkeitstest
Mittlere Bildrate (FPS): Performance 60,0 | High Quality 30,3
Bildzeit, 95 % (ms): Performance 16,8 | High Quality 50,0
Dreiecke pro Tier: Performance 10036 | High Quality 86400
Umbaudauer (ms): Performance 625 | High Quality 3110
Tiere mit mind. 30 FPS: Performance 16 oder mehr | High Quality 1
Silk 138.21.1, Mali-G72 MP3, 1280 x 800, Faktor 1.5`;

test.each(['', 'a', 'ab', 'abc', 'Größe: 4 × 3 🐘', REPORT])('text survives packing (%#)', async (text) => {
  expect(await decodeShareCode(await encodeShareCode(text))).toBe(text);
});

test('codes tolerate line breaks and lower case', async () => {
  const code = await encodeShareCode(REPORT);
  expect(await decodeShareCode(` ${code.slice(0, 40)}\n${code.slice(40).toLowerCase()} `)).toBe(REPORT);
});

test('damaged codes are rejected instead of giving wrong numbers', async () => {
  const code = await encodeShareCode(REPORT);
  const swapped = code.slice(0, 60) + (code[60] === 'A' ? 'B' : 'A') + code.slice(61);
  await expect(decodeShareCode(swapped)).rejects.toThrow();
  await expect(decodeShareCode(code.slice(0, -12))).rejects.toThrow();
  await expect(decodeShareCode('hello')).rejects.toThrow('Not a Zoo code');
});

test('a report fits into a code that is easy to scan', async () => {
  const code = await encodeShareCode(REPORT);
  expect(code).toMatch(/^[A-Z0-9]+$/);
  // 81 modules correspond to QR version 16.
  expect(qrPath(code).size - 8).toBeLessThanOrEqual(81);
});
