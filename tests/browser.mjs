// Shared helpers for scripts that need a real browser. Needs Chromium with WebGL 2.
import { chromium } from 'playwright-core';
import { preview } from 'vite';

process.chdir(new URL('..', import.meta.url).pathname);

export async function open(viewport, options = {}) {
  // ZOO_DIST lets a script test another build than dist/.
  const server = await preview({ build: { outDir: process.env.ZOO_DIST ?? 'dist' }, preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' });
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', ...(options.args ?? [])],
  });
  const context = await browser.newContext({ viewport, hasTouch: true, ...options.context });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);
  const debug = () => page.evaluate(() => window.zoo?.debug);
  const until = async (check, what, timeout = 20000) => {
    for (const end = Date.now() + timeout; Date.now() < end; await page.waitForTimeout(50)) {
      const state = await debug();
      if (state && check(state)) return state;
    }
    throw new Error(`Timeout: ${what}; ${JSON.stringify(await debug())}; ${errors.join('; ')}`);
  };
  const close = async () => {
    await browser.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  };
  return { page, debug, until, errors, close };
}
