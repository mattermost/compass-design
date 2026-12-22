// @vitest-environment node
// Sass rejects importer URLs built from happy-dom's URL class.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as sass from 'sass';
import { describe, expect, it } from 'vitest';

/**
 * Surfaces theme every `ShortcutTag` inside them with `--shortcut-tag-bg` / `--shortcut-tag-color`
 * (custom properties inherit; jsdom can't resolve them, so this checks the compiled CSS). Each
 * `location` only supplies the fallback, so a host value always wins.
 */
const ADDITIONAL_DATA = `@use "@/styles/breakpoints" as *;\n@use "@/styles/mixins" as *;\n`;
const srcDir = path.resolve(__dirname, '../..');
const aliasImporter: sass.FileImporter<'sync'> = {
  findFileUrl: (url) =>
    url.startsWith('@/')
      ? pathToFileURL(path.join(srcDir, url.slice(2)))
      : null,
};

function compile(file: string): string {
  const full = path.join(__dirname, '..', file);
  return sass.compileString(ADDITIONAL_DATA + fs.readFileSync(full, 'utf8'), {
    url: pathToFileURL(full),
    importers: [aliasImporter],
  }).css;
}

function rule(css: string, selector: string): string {
  const match = css.match(
    new RegExp(`(?:^|\\n)${selector.replace(/[.]/g, '\\.')}\\s*\\{([^}]*)\\}`),
  );
  return match?.[1] ?? '';
}

describe('ShortcutTag theming custom properties', () => {
  const css = compile('ShortcutTag/ShortcutTag.module.scss');

  it('reads the host properties, falling back to the location defaults', () => {
    const base = rule(css, '.shortcut-tag__key');
    expect(base).toMatch(
      /background-color:\s*var\(--shortcut-tag-bg,\s*var\(--shortcut-tag-location-bg\)\)/,
    );
    expect(base).toMatch(
      /color:\s*var\(--shortcut-tag-color,\s*var\(--shortcut-tag-location-color\)\)/,
    );
  });

  it.each(['default', 'tooltips', 'inverted'])(
    'location %s only sets the fallback properties',
    (location) => {
      const body = rule(css, `.shortcut-tag__key--location-${location}`);
      expect(body).toContain('--shortcut-tag-location-bg');
      expect(body).toContain('--shortcut-tag-location-color');
      expect(body).not.toMatch(/(?:^|[\s;])(?:background-color|color):/);
    },
  );

  it('MenuItem themes its trailing slot through the properties', () => {
    const menu = compile('MenuItem/MenuItem.module.scss');
    const slot = rule(menu, '.menu-item__trailing-visual');
    expect(slot).toContain('--shortcut-tag-bg: transparent');
    expect(slot).toContain('--shortcut-tag-color:');
  });

  it('Tooltip themes its shortcut tags through the properties', () => {
    const tooltip = compile('Tooltip/Tooltip.module.scss');
    const shortcuts = rule(tooltip, '.tooltip__shortcuts');
    expect(shortcuts).toContain('--shortcut-tag-bg:');
    expect(shortcuts).toContain('--shortcut-tag-color:');
  });
});
