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

const COMPASS_ICON_COMPONENT =
  /^@mattermost\/compass-icons\/components\/[^/]+$/;
const UNWRAPPED_ICON_PREFIX = '\0compass-icon-unwrapped:';

/**
 * compass-icons components are CommonJS (`exports.default = Icon`). Vite 8
 * resolves a default import of CJS to the whole `module.exports` object, so
 * `<Icon />` would render an object (React error #130). Re-export the real
 * component from a virtual module so only these imports are affected, instead
 * of the deprecated global `legacy.inconsistentCjsInterop` flag.
 */
function unwrapCompassIconsDefault(): Plugin {
  return {
    name: 'unwrap-compass-icons-default',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (importer?.startsWith(UNWRAPPED_ICON_PREFIX)) return;
      const bare = source.endsWith('.js') ? source.slice(0, -3) : source;
      if (!COMPASS_ICON_COMPONENT.test(bare)) return;
      const resolved = await this.resolve(bare, importer, { skipSelf: true });
      if (!resolved) return;
      return UNWRAPPED_ICON_PREFIX + resolved.id;
    },
    load(id) {
      if (!id.startsWith(UNWRAPPED_ICON_PREFIX)) return;
      const file = JSON.stringify(id.slice(UNWRAPPED_ICON_PREFIX.length));
      return `import mod from ${file};\nexport default mod && mod.default ? mod.default : mod;\n`;
    },
  };
}

export default defineConfig({
  // Served from the domain root on both Vercel and compass.mattermost.com.
  base: '/',
  plugins: [
    unwrapCompassIconsDefault(),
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
