import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Stories import compass-icons glyphs lazily (hundreds of CJS modules). Unless they
// are pre-bundled up front, Vite discovers them mid-run, re-optimizes, and reloads
// the test iframes ("Failed to import setup-file…", "iframe did not become ready").
const iconsDir = path.join(
  path.dirname(
    createRequire(import.meta.url).resolve(
      '@mattermost/compass-icons/package.json',
    ),
  ),
  'components',
);
const compassIconModules = readdirSync(iconsDir)
  .filter((file) => file.endsWith('.js'))
  .map((file) => `@mattermost/compass-icons/components/${file.slice(0, -3)}`);

// Two projects share this config:
//   - `unit`: happy-dom component/utility tests (`npm test`)
//   - `storybook`: every story rendered and its play function run in headless
//     Chromium (`npm run test:storybook`). Needs `npx playwright install chromium`.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/breakpoints" as *;\n@use "@/styles/mixins" as *;\n`,
      },
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'happy-dom',
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(import.meta.dirname, '.storybook'),
          }),
        ],
        optimizeDeps: { include: compassIconModules },
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
