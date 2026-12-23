import type { StorybookConfig } from '@storybook/react-vite';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compassUiSvgrPlugin } from '../svgr-plugin.ts';
import { unwrapCompassIconsDefault } from '../../../vite-plugin-unwrap-compass-icons-default.ts';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const repoSrc = path.resolve(dirname, '../../../src');

// Guideline specimens import `@mattermost/compass-ui/components/<kebab-name>`, which
// resolves to `dist` for consumers. Point it at source here so stories and story tests
// don't need `npm run build:ui` first and never run against a stale build.
const componentsDir = path.resolve(dirname, '../src/components');
const componentSourceAliases = readdirSync(componentsDir, {
  withFileTypes: true,
})
  .filter(
    (entry) =>
      entry.isDirectory() &&
      existsSync(path.join(componentsDir, entry.name, 'index.ts')),
  )
  .map((entry) => ({
    find: `@mattermost/compass-ui/components/${entry.name
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase()}`,
    replacement: path.join(componentsDir, entry.name, 'index.ts'),
  }));

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  // Actions, controls, viewport, backgrounds, interactions etc. are built into Storybook 11;
  // only Docs (autodocs, MDX) is a separate addon.
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  async viteFinal(viteConfig) {
    // CI sets STORYBOOK_BASE_PATH=/storybook/ for compass.mattermost.com.
    viteConfig.base = process.env.STORYBOOK_BASE_PATH ?? '/';

    // compass-icons components are CommonJS; Vite 8 resolves a default import of one to the
    // whole `module.exports` object, so icons would render as objects (React error #130).
    viteConfig.plugins = [
      unwrapCompassIconsDefault(),
      ...(viteConfig.plugins ?? []),
      compassUiSvgrPlugin(),
    ];

    // Storybook icon selects import the full compass-icons set. Without this,
    // Vite emits hundreds of tiny chunks per story and GitHub Pages loads fail
    // with "Failed to fetch dynamically imported module".
    viteConfig.build ??= {};
    viteConfig.build.rollupOptions ??= {};
    const { output } = viteConfig.build.rollupOptions;
    const outputs =
      output == null ? [{}] : Array.isArray(output) ? output : [output];
    if (output == null) {
      viteConfig.build.rollupOptions.output = outputs[0];
    }
    for (const out of outputs) {
      const previous = out.manualChunks;
      out.manualChunks = (id, ...rest) => {
        if (
          id.includes(`${path.sep}compass-icons${path.sep}`) ||
          id.includes('@mattermost/compass-icons')
        ) {
          return 'compass-icons';
        }
        if (typeof previous === 'function') {
          return previous(id, ...rest);
        }
        return undefined;
      };
    }

    viteConfig.resolve ??= {};
    const compassSrc = path.resolve(dirname, '../src');
    viteConfig.resolve.alias = [
      ...componentSourceAliases,
      { find: '@/guidelines', replacement: path.join(repoSrc, 'guidelines') },
      { find: '@/styles', replacement: path.join(repoSrc, 'styles') },
      { find: '@/assets', replacement: path.join(repoSrc, 'assets') },
      { find: '@/contexts', replacement: path.join(repoSrc, 'contexts') },
      {
        find: '@mattermost/compass-ui/illustrations',
        replacement: path.join(compassSrc, 'illustrations'),
      },
      { find: '@', replacement: compassSrc },
      ...(Array.isArray(viteConfig.resolve.alias)
        ? viteConfig.resolve.alias
        : viteConfig.resolve.alias
          ? Object.entries(viteConfig.resolve.alias).map(
              ([find, replacement]) => ({
                find,
                replacement,
              }),
            )
          : []),
    ];
    viteConfig.css ??= {};
    viteConfig.css.preprocessorOptions = {
      scss: {
        additionalData: `@use "@/styles/breakpoints" as *;\n@use "@/styles/mixins" as *;\n`,
      },
    };
    return viteConfig;
  },
};

export default config;
