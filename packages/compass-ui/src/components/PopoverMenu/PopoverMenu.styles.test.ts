// @vitest-environment node
// Sass rejects importer URLs built from happy-dom's URL class.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as sass from 'sass';
import { describe, expect, it } from 'vitest';

// Same alias as the scss options in vite.config.ts.
const srcDir = path.resolve(__dirname, '../..');
const aliasImporter: sass.FileImporter<'sync'> = {
  findFileUrl: (url) =>
    url.startsWith('@/')
      ? pathToFileURL(path.join(srcDir, url.slice(2)))
      : null,
};

const css = sass.compile(path.join(__dirname, 'PopoverMenu.module.scss'), {
  importers: [aliasImporter],
}).css;
/** The declaration block of the first rule with exactly this selector. */
function block(selector: string): string {
  const escaped = selector.replace(/[.\\^$*+?()[\]{}|]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  if (!match) throw new Error(`no rule for ${selector}`);
  return match[1];
}

const XS = 'var(--spacing-xs)';
const NEG_XS = 'calc(-1 * var(--spacing-xs))';

// placement → [origin, shift-x, shift-y]
const EXPECTED: Record<string, [string, string, string]> = {
  top: ['bottom center', '0', XS],
  'top-start': ['bottom left', '0', XS],
  'top-end': ['bottom right', '0', XS],
  bottom: ['top center', '0', NEG_XS],
  'bottom-start': ['top left', '0', NEG_XS],
  'bottom-end': ['top right', '0', NEG_XS],
  right: ['top left', NEG_XS, '0'],
  'right-start': ['top left', NEG_XS, '0'],
  'right-end': ['top left', NEG_XS, '0'],
  left: ['top right', XS, '0'],
  'left-start': ['top right', XS, '0'],
  'left-end': ['top right', XS, '0'],
};

describe('PopoverMenu placement styles', () => {
  it.each(Object.entries(EXPECTED))(
    '%s sets the origin and slide direction',
    (placement, [origin, x, y]) => {
      const decls = block(`.popover-menu--placement-${placement}`);
      expect(decls).toContain(`--popover-menu-origin: ${origin};`);
      expect(decls).toContain(`--popover-menu-shift-x: ${x};`);
      expect(decls).toContain(`--popover-menu-shift-y: ${y};`);
    },
  );

  it('keeps --popover-transform-origin as the override, then placement, then top left', () => {
    expect(block('.popover-menu--transition')).toMatch(
      /transform-origin:\s*var\(\s*--popover-transform-origin,\s*var\(\s*--popover-menu-origin,\s*top left\s*\)\s*\)/,
    );
  });

  it('defaults to no slide without a placement', () => {
    expect(block('.popover-menu--transition')).toMatch(
      /transform:\s*translate\(\s*var\(--popover-menu-shift-x, 0\),\s*var\(--popover-menu-shift-y, 0\)\s*\)\s*scale\(0\.9\)/,
    );
  });

  it('animates only opacity and one transform, with entrance and exit easing', () => {
    expect(css).not.toMatch(/will-change/);
    const closed = block('.popover-menu--transition');
    const open = block('.popover-menu--visible');
    for (const decls of [closed, open]) {
      const transition = /transition:([^;]*);/.exec(decls)?.[1] ?? '';
      expect(transition.match(/(?:^|,)\s*([a-z-]+)\s/g)?.length).toBe(2);
      expect(transition).toMatch(/opacity var\(--duration-quick\)/);
      expect(transition).toMatch(/transform var\(--duration-quick\)/);
    }
    expect(closed).toContain('--ease-exit');
    expect(open).toContain('--ease-entrance');
    expect(open).toMatch(/transform:\s*translate\(0,\s*0\)\s*scale\(1\)/);
  });

  it('drops the transform and the transition under prefers-reduced-motion', () => {
    const reduced = [
      ...css.matchAll(
        /@media \(prefers-reduced-motion: reduce\)\s*\{\s*(\.popover-menu--[a-z]+)\s*\{([^}]*)\}/g,
      ),
    ];
    expect(reduced.map((m) => m[1]).sort()).toEqual([
      '.popover-menu--transition',
      '.popover-menu--visible',
    ]);
    for (const [, , decls] of reduced) {
      expect(decls).toContain('transform: none;');
      expect(decls).toContain('transition: none;');
    }
  });
});
