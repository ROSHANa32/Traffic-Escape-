import { defineConfig } from 'vite';

// When building for GitHub Pages the site is served from a repo subpath
// (https://roshana32.github.io/Traffic-Escape-/), so assets must resolve
// under that prefix. The deploy workflow sets GITHUB_PAGES=true.
// For local dev (`npm run dev`) and Capacitor mobile builds we keep the
// relative base './' so nothing breaks.
const base = process.env.GITHUB_PAGES ? '/Traffic-Escape-/' : './';

export default defineConfig({
  base,
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser']
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000
  }
});
