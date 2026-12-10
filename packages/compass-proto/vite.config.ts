import fs from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { libInjectCss } from 'vite-plugin-lib-inject-css';
import path from 'path';
import { compassIconsJsExtensions } from './vite-plugin-compass-icons-ext';

const isWatchBuild = process.argv.includes('--watch');

/** Watch mode only: signals the docs app to reload once after both outputs are written. */
function watchDoneMarker(): Plugin {
  // Formats written so far; a Set so a stale entry from a failed rebuild can't
  // be double-counted by the next one.
  const written = new Set<string>();
  return {
    name: 'compass-proto-watch-done-marker',
    apply: 'build',
    // No reset in buildStart: watch rebuilds run ES and CJS as separate builds,
    // so progress must survive across them and is cleared after the marker.
    writeBundle(options) {
      written.add(String(options.format));
      if (!isWatchBuild || !written.has('es') || !written.has('cjs')) return;
      try {
        const dist = path.resolve(__dirname, 'dist');
        if (fs.existsSync(dist)) {
          fs.writeFileSync(
            path.join(dist, '.watch-build-done'),
            `${Date.now()}\n`,
          );
        }
      } finally {
        written.clear();
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    libInjectCss(),
    compassIconsJsExtensions(),
    watchDoneMarker(),
    dts({
      tsconfigPath: path.resolve(__dirname, 'tsconfig.build.json'),
      include: ['src'],
      exclude: [
        '**/*.stories.tsx',
        '**/*.test.ts',
        '**/*.test.tsx',
        'src/test-utils',
      ],
      rollupTypes: false,
    }),
  ],
  resolve: {
    alias: [
      // Shared Sass (mixins, breakpoints) lives in compass-ui; must precede '@'.
      {
        find: '@/styles',
        replacement: path.resolve(__dirname, '../compass-ui/src/styles'),
      },
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/breakpoints" as *;\n@use "@/styles/mixins" as *;\n`,
      },
    },
  },
  build: {
    emptyOutDir: !isWatchBuild,
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'CompassProto',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rollupOptions: {
      external: (id) => {
        if (
          id === 'react' ||
          id === 'react-dom' ||
          id === 'react/jsx-runtime'
        ) {
          return true;
        }
        if (/^@mattermost\/compass-icons/.test(id)) {
          return true;
        }
        if (/^@mattermost\/compass-ui/.test(id)) {
          return true;
        }
        if (id === 'simplebar-react') {
          return true;
        }
        if (/^simplebar-react\//.test(id) && !id.endsWith('.css')) {
          return true;
        }
        return false;
      },
    },
    // Required by vite-plugin-lib-inject-css (plugin also forces this).
    cssCodeSplit: true,
    sourcemap: true,
  },
});
