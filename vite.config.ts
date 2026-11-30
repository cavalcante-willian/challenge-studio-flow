import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

import pkg from './package.json' with { type: 'json' };
import { legacyEntries, toGlob } from './scripts/legacyIgnore.mjs';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@tests': fileURLToPath(new URL('./tests', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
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
    setupFiles: ['./src/test/setup.ts'],
    // Os testes do código herdado (`.legacyignore`) não rodam: ele só fica como referência.
    exclude: [...configDefaults.exclude, ...legacyEntries().map(toGlob)],
    env: { VITE_API_URL: 'http://api.test' },
    restoreMocks: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: 'hidden',
  },
});
