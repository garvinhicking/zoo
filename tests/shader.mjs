// The shader and the TypeScript reference must move every vertex to the same place.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const started = Date.now();
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tests/shader/index.html`);
  await page.waitForFunction(() => window.result || window.failure, undefined, { timeout: 40000 });
  const { result, failure } = await page.evaluate(() => ({ result: window.result, failure: window.failure }));
  assert.equal(failure, undefined, `${failure}\n${errors.join('\n')}`);
  for (const { name, position, normal, moved } of result) {
    assert.ok(position < 0.0005, `${name}: positions differ by ${position} m`);
    assert.ok(normal < 0.005, `${name}: normals differ by ${normal}`);
    assert.ok(moved > 0.01, `${name}: soft tissue moves nothing (${moved} m)`);
  }
  const worst = Math.max(...result.map((r) => r.position));
  console.log(`Shader test passed in ${((Date.now() - started) / 1000).toFixed(1)} s, largest difference ${(worst * 1000).toFixed(3)} mm`);
} finally {
  await browser.close();
  await server.close();
}
