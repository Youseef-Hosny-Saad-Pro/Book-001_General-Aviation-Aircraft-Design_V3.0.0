import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Multi-page build: every chapter folder ships a real, deep-linkable index.html.
 * Once loaded, ChapterManager navigates with the History API so the shared
 * WebGL scene is never torn down while the reader moves between chapters.
 */
const chapterDirs = existsSync(resolve(import.meta.dirname, 'chapters'))
  ? readdirSync(resolve(import.meta.dirname, 'chapters'), { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^chapter-\d+/.test(d.name))
      .map((d) => d.name)
      .sort()
  : [];

const input: Record<string, string> = {
  main: resolve(import.meta.dirname, 'index.html'),
};
for (const dir of chapterDirs) {
  input[dir] = resolve(import.meta.dirname, 'chapters', dir, 'index.html');
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  // Relative asset URLs so the build also runs under an unknown hosted prefix
  // (the preview proxies /computer/a/... instead of serving from the root).
  base: './',
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      input,
      output: {
        manualChunks(id: string) {
          if (
            id.includes('/node_modules/three/') ||
            id.includes('/node_modules/@react-three/')
          ) {
            return 'three';
          }
          if (id.includes('/node_modules/katex/')) return 'katex';
          return undefined;
        },
      },
    },
  },
});
