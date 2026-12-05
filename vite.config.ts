import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

import pkg from './package.json' with { type: 'json' };
import { legacyAlias } from './scripts/legacy/legacyAlias.mjs';

const projectSrc = fileURLToPath(new URL('./src/', import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), legacyAlias(projectSrc)],
  resolve: {
    alias: {
      '@tests': fileURLToPath(new URL('./tests', import.meta.url)),
      '@': projectSrc.slice(0, -1),
    },
  },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: {
    port: 3000,
    open: true,
  },
  envDir: './env/',
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    // O código original não está na árvore: antes da bateria ele é extraído do histórico do git
    // para uma pasta de cache, e a pasta é apagada depois.
    globalSetup: ['./scripts/legacy/extractLegacy.mjs'],
    exclude: [...configDefaults.exclude],
    env: { VITE_API_URL: 'http://api.test' },
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Só liga `mountApp` ao documento e carrega o CSS; a montagem em si é testada em `mountApp`.
      exclude: ['src/main.tsx'],
      reporter: ['text-summary', 'text'],
      thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: 'hidden',
  },
});
