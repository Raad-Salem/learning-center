import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { contentPlugin } from './vite-plugins/content.ts';
import { sandboxPlugin } from './vite-plugins/sandbox.ts';

export default defineConfig({
  // Relative paths plus hash routing let the build run from any folder or host.
  base: './',
  plugins: [react(), contentPlugin(), sandboxPlugin()],
  worker: { format: 'es', plugins: () => [sandboxPlugin()] },
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  build: { target: 'es2023', chunkSizeWarningLimit: 4500 },
  test: { include: ['src/**/*.test.ts'] },
});
