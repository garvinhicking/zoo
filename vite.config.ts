import { defineConfig } from 'vitest/config';
import { readBuildInfo } from './tools/buildInfo.ts';

// Old Fire tablets run an outdated Chromium: compile syntax down and avoid
// module workers, which only exist since Chrome 80.
export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(readBuildInfo()) },
  build: {
    target: 'es2017',
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { input: ['index.html', 'probe.html'] },
  },
  worker: { format: 'iife' },
  // Long calculations share the machine with other work; the limit only catches endless loops.
  test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: 20_000 },
});
