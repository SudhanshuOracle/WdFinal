import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base ensures assets resolve cleanly on GitHub Pages subpaths
// (username.github.io/repo-name/) as well as custom root domains.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
