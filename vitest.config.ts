import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** The two trees, as in vite.config.ts. */
const TREES = { '@setting': fileURLToPath(new URL('./uncivil/src', import.meta.url)), '@core': fileURLToPath(new URL('./src', import.meta.url)) };

// The tests run without a browser: the rules, the campaigns and the saves don't draw anything.
export default defineConfig({
  define: { __VERSION__: '"test"', __BUILD__: '"test"' },
  resolve: { alias: TREES },
  test: { include: ['tests/**/*.test.ts', 'uncivil/tests/**/*.test.ts'], setupFiles: ['tests/setup.ts'], testTimeout: 60_000 },
});
