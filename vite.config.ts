import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => mode === 'single'
  ? { base: './', publicDir: false, plugins: [viteSingleFile()], build: { outDir: '.tmp/single', emptyOutDir: true, chunkSizeWarningLimit: 2000 } }
  : { base: './', build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 2000 } });
