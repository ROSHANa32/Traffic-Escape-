import { defineConfig } from 'vite';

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
