import { expect, test } from 'vitest';
import { browserName, loadMode, saveMode, suggestMode } from '../src/app/device';

// Values reported by probe.html on real devices.
const IPHONE = {
  gpu: 'Apple GPU',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3.1 Mobile/15E148 safari',
};
const FIRE = {
  gpu: 'Mali-G72 MP3',
  userAgent: 'Mozilla/5.0 (Linux; Android 9; KFTRWI) AppleWebKit/537.36 (KHTML, like Gecko) Silk/138.21.1 like Chrome/138.0.7204.244 Safari/537.36',
};
const MAC = {
  gpu: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4 Max, Unspecified Version)',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36',
};

test('strong devices start in high quality', () => {
  expect(suggestMode(IPHONE)).toBe('highQuality');
  expect(suggestMode(MAC)).toBe('highQuality');
});

test('weak and unknown devices start in performance mode', () => {
  expect(suggestMode(FIRE)).toBe('performance');
  expect(suggestMode({ gpu: '', userAgent: '' })).toBe('performance');
  expect(suggestMode({ gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620)', userAgent: 'Windows NT 10.0' })).toBe('performance');
});

test('the chosen mode survives a reload', () => {
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  expect(loadMode(storage)).toBeNull();
  saveMode(storage, 'highQuality');
  expect(loadMode(storage)).toBe('highQuality');
});

test('blocked storage does not break the start', () => {
  const blocked = () => {
    throw new Error('denied');
  };
  expect(loadMode({ getItem: blocked })).toBeNull();
  expect(() => saveMode({ setItem: blocked }, 'performance')).not.toThrow();
});

test('browser names for the error message', () => {
  expect(browserName(FIRE.userAgent)).toBe('Silk 138.21.1');
  expect(browserName(IPHONE.userAgent)).toBe('Safari 27.3.1');
  expect(browserName(MAC.userAgent)).toBe('Chrome 156.0.0.0');
});
