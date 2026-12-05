import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import path from 'path';
import { ensureCompassUiStyles } from './vite-plugin-ensure-compass-ui-styles';

const compassUiDist = path.resolve(__dirname, 'packages/compass-ui/dist');
const compassProtoDist = path.resolve(__dirname, 'packages/compass-proto/dist');

function compassUiDistReload(): Plugin {
  let reloadTimer: ReturnType<typeof setTimeout> | undefined;

  const scheduleReload = (server: ViteDevServer) => {
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(() => {
      server.ws.send({ type: 'full-reload', path: '*' });
    }, 500);
  };

  const isDistRoot = (file: string) =>
    /\/(index\.(js|css)|compass-ui\.css)$/.test(file);

  return {
    name: 'compass-ui-dist-reload',
    configureServer(server) {
      server.watcher.add(compassUiDist);
      server.watcher.add(compassProtoDist);
      server.watcher.on('change', (file) => {
        if (
          (file.startsWith(compassUiDist) && isDistRoot(file)) ||
          (file.startsWith(compassProtoDist) && isDistRoot(file))
        ) {
          scheduleReload(server);
        }
      });
    },
    // Suppress Vite's own HMR for individual dist files (e.g. illustrations/*.svg.js).
    // Those files may be partially written mid-rebuild, causing "no default export"
    // errors. The full-reload above fires once the build completes (index.js lands).
    handleHotUpdate({ file }) {
      if (
        (file.startsWith(compassUiDist) && !isDistRoot(file)) ||
        (file.startsWith(compassProtoDist) && !isDistRoot(file))
      ) {
        return [];
      }
    },
  };
}

export default defineConfig({
  // Vite 8 resolves a default import of CJS `module.exports` to the whole
  // exports object; compass-icons components are CJS, so without this every
  // icon import renders an object (React error #130). Deprecated bridge.
  legacy: { inconsistentCjsInterop: true },
  // Served from the domain root on both Vercel and compass.mattermost.com.
  base: '/',
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: 'wrap' }],
        ],
      }),
    },
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
    svgr(),
    ensureCompassUiStyles(),
    compassUiDistReload(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/breakpoints" as *;\n@use "@/styles/mixins" as *;\n`,
      },
    },
  },
  optimizeDeps: {
    exclude: ['@mattermost/compass-ui', '@mattermost/compass-proto'],
  },
  server: {
    watch: {
      // Rebuilds land in dist/; ignore source saves so the app reloads after the library build finishes.
      ignored: [
        '**/packages/compass-ui/src/**',
        '**/packages/compass-proto/src/**',
      ],
    },
  },
});
