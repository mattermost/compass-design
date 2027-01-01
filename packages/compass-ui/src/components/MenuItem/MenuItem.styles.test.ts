// @vitest-environment node
// Sass rejects importer URLs built from happy-dom's URL class.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as sass from 'sass';
import { describe, expect, it } from 'vitest';

// Same preamble and alias as the scss options in vite.config.ts.
const ADDITIONAL_DATA = `@use "@/styles/breakpoints" as *;\n@use "@/styles/mixins" as *;\n`;
const srcDir = path.resolve(__dirname, '../..');
const aliasImporter: sass.FileImporter<'sync'> = {
  findFileUrl: (url) =>
    url.startsWith('@/')
      ? pathToFileURL(path.join(srcDir, url.slice(2)))
      : null,
};

const file = path.join(__dirname, 'MenuItem.module.scss');
const { css } = sass.compileString(
  ADDITIONAL_DATA + fs.readFileSync(file, 'utf8'),
  { importers: [aliasImporter], url: pathToFileURL(file) },
);

/** Declarations of every rule whose selector list is exactly `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(
    new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`),
  );
  return match?.[1] ?? '';
}

describe('MenuItem styles for aria-disabled rows', () => {
  it('does not paint hover or press on an aria-disabled row', () => {
    expect(css).toContain(
      '.menu-item:hover:not(:disabled, [aria-disabled=true])',
    );
    expect(css).toContain(
      '.menu-item:active:not(:disabled, [aria-disabled=true])',
    );
  });

  it('dims the label row but not the secondary label', () => {
    expect(rule('.menu-item[aria-disabled=true]')).toContain(
      'cursor: not-allowed',
    );
    const dimmed = rule(
      '.menu-item[aria-disabled=true] .menu-item__left,\n.menu-item[aria-disabled=true] .menu-item__top-row,\n.menu-item[aria-disabled=true] .menu-item__right',
    );
    expect(dimmed).toContain('opacity: var(--opacity-56)');
    expect(css).not.toMatch(
      /\[aria-disabled=true\] \.menu-item__(bottom-row|secondary-label-below)/,
    );
  });
});
