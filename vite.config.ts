import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    // three.js (~550 kB) is a single third-party engine that cannot be split further and only loads
    // with the lazy 3D arena; every first-party chunk stays under 500 kB.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three')) return 'three-vendor';
            if (id.includes('lucide-react')) return 'lucide-icons';
            if (id.includes('react') || id.includes('zustand')) return 'react-vendor';
            return undefined;
          }
          const norm = id.split('\\').join('/');
          // Split game data along its one-way (acyclic) import graph so no chunk exceeds 500 kB
          // and chunks never import each other in a loop:
          //   game-data -> game-data-combat -> game-data-items   (game-data-hero is standalone)
          if (
            /\/src\/data\/(items|luckyDropTable|itemSort|bankTabRules|xp|skills)\.ts$/.test(norm) ||
            norm.endsWith('/src/engine/progressionCurve.ts')
          ) {
            return 'game-data-items';
          }
          if (/\/src\/data\/(combat|supportSystems|collectionMilestones)\.ts$/.test(norm)) {
            return 'game-data-combat';
          }
          if (/\/src\/data\/(modularPortrait|paintedHero)\.ts$/.test(norm)) {
            return 'game-data-hero';
          }
          if (norm.includes('/src/data/')) {
            return 'game-data';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
});
