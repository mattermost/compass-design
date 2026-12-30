import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import ChannelsSidebar from '../components/ChannelsSidebar/ChannelsSidebar';
import { ConfluxPageBar } from './components/ConfluxPageBar';
import { ConfluxPageTree } from './components/ConfluxPageTree';
import { ConfluxShareModal } from './components/ConfluxShareModal';
import { ConfluxSpaceHome } from './components/ConfluxSpaceHome';
import { ConfluxStatusTag } from './components/ConfluxStatusTag';
import {
  CONFLUX_PAGES,
  CONFLUX_RECENT_PAGES,
  CONFLUX_SPACE,
} from './fixtures/handbook';
import { CONFLUX_PEOPLE } from './fixtures/people';
import {
  confluxAncestorIds,
  confluxChildPages,
  confluxHasChildren,
  confluxHeadingSlug,
  confluxTextCounts,
  formatConfluxTextCounts,
} from './utils/pageTree';
import { CONFLUX_FOLD_ORDER, confluxFoldToolbar } from './utils/toolbarFold';

const ids = (pages: { id: string }[]) => pages.map((page) => page.id);

describe('page tree helpers', () => {
  it('lists the top-level pages and a page’s children in order', () => {
    expect(ids(confluxChildPages(CONFLUX_PAGES))).toEqual([
      'welcome',
      'onboarding',
      'engineering',
      'design',
      'meetings',
    ]);
    expect(ids(confluxChildPages(CONFLUX_PAGES, 'engineering'))).toEqual([
      'release',
      'on-call',
      'code-review',
    ]);
    expect(confluxChildPages(CONFLUX_PAGES, 'release')).toEqual([]);
  });

  it('knows which pages have children', () => {
    expect(confluxHasChildren(CONFLUX_PAGES, 'meetings')).toBe(true);
    expect(confluxHasChildren(CONFLUX_PAGES, 'welcome')).toBe(false);
  });

  it('returns ancestors top-level first', () => {
    const pages = [
      ...CONFLUX_PAGES,
      { ...CONFLUX_PAGES[0], id: 'deep', parentId: 'release' },
    ];
    expect(confluxAncestorIds(pages, 'deep')).toEqual([
      'engineering',
      'release',
    ]);
    expect(confluxAncestorIds(pages, 'welcome')).toEqual([]);
    expect(confluxAncestorIds(pages, 'missing')).toEqual([]);
  });

  it('counts words and characters across blocks', () => {
    expect(
      confluxTextCounts([
        { type: 'paragraph', content: ['Two ', { text: 'words', bold: true }] },
        { type: 'bullet-list', items: ['one', 'more item'] },
        { type: 'divider' },
      ]),
    ).toEqual({ words: 5, characters: 21 });
    // The live plugin shows the Release process page as 62 words · 395 characters.
    const release = CONFLUX_PAGES.find((page) => page.id === 'release');
    expect(
      formatConfluxTextCounts(confluxTextCounts(release?.blocks ?? [])),
    ).toBe('62 words · 395 characters');
    expect(formatConfluxTextCounts({ words: 1, characters: 1 })).toBe(
      '1 word · 1 character',
    );
  });

  it('slugs headings for anchors', () => {
    expect(confluxHeadingSlug('Weekly sync: Dec 29')).toBe(
      'weekly-sync-dec-29',
    );
  });

  it('lists every page once in recent order', () => {
    expect(CONFLUX_RECENT_PAGES).toHaveLength(CONFLUX_PAGES.length);
    expect(CONFLUX_RECENT_PAGES[0].id).toBe('release');
  });
});

describe('ConfluxPageTree', () => {
  it('renders nested rows with tree semantics', () => {
    const { container } = render(
      <ConfluxPageTree
        pages={CONFLUX_PAGES}
        activeId="release"
        expandedIds={['engineering']}
        onToggle={() => {}}
        onOpen={() => {}}
        label="Product Handbook"
      />,
    );
    const tree = container.querySelector('[role="tree"]');
    expect(tree?.getAttribute('aria-label')).toBe('Product Handbook');

    const items = Array.from(container.querySelectorAll('[role="treeitem"]'));
    const byTitle = (title: string) =>
      items.find((item) =>
        item.querySelector('a')?.textContent?.endsWith(title),
      );
    // Every page stays mounted; collapsed groups are hidden and inert.
    expect(items).toHaveLength(CONFLUX_PAGES.length);
    const shown = items.filter((item) => !item.closest('[aria-hidden="true"]'));
    // 5 top-level pages + Engineering's 3 children.
    expect(shown).toHaveLength(8);

    const engineering = byTitle('Engineering');
    expect(engineering?.getAttribute('aria-level')).toBe('1');
    expect(engineering?.getAttribute('aria-expanded')).toBe('true');
    const group = engineering?.querySelector('[role="group"]');
    expect(group?.querySelectorAll('[role="treeitem"]')).toHaveLength(3);

    const release = byTitle('Release process');
    expect(release?.getAttribute('aria-level')).toBe('2');
    expect(release?.hasAttribute('aria-expanded')).toBe(false);
    expect(release?.querySelector('a')?.getAttribute('aria-current')).toBe(
      'page',
    );

    const design = byTitle('Design');
    expect(design?.getAttribute('aria-expanded')).toBe('false');
    const collapsed = design
      ?.querySelector('[role="group"]')
      ?.closest('[aria-hidden="true"]');
    expect(collapsed).not.toBeNull();
    expect(collapsed?.hasAttribute('inert')).toBe(true);
    expect(
      engineering
        ?.querySelector('[role="group"]')
        ?.closest('[aria-hidden]')
        ?.getAttribute('aria-hidden'),
    ).toBe('false');
  });

  it('toggles and opens pages', () => {
    const onToggle = vi.fn();
    const onOpen = vi.fn();
    const { container } = render(
      <ConfluxPageTree
        pages={CONFLUX_PAGES}
        expandedIds={[]}
        onToggle={onToggle}
        onOpen={onOpen}
        label="Product Handbook"
      />,
    );
    const expand = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Expand Meeting notes"]',
    );
    act(() => expand?.click());
    expect(onToggle).toHaveBeenCalledWith('meetings');

    const link = Array.from(container.querySelectorAll('a')).find(
      (a) => a.textContent === '📝Meeting notes',
    );
    act(() => link?.click());
    expect(onOpen).toHaveBeenCalledWith('meetings');
  });
});

describe('ConfluxSpaceHome', () => {
  it('lists at most 8 recent pages but counts them all', () => {
    const { container } = render(
      <ConfluxSpaceHome space={CONFLUX_SPACE} pages={CONFLUX_RECENT_PAGES} />,
    );
    const rows = container.querySelectorAll('section ul a');
    expect(rows).toHaveLength(8);
    expect(rows[0].textContent).toContain('Release process');
    expect(container.querySelector('dd')?.textContent).toBe(
      String(CONFLUX_PAGES.length),
    );
  });
});

describe('ConfluxStatusTag', () => {
  it('labels each status and renders nothing without one', () => {
    const { container, rerender } = render(
      <ConfluxStatusTag status="in-review" />,
    );
    expect(container.textContent).toBe('In review');
    rerender(<ConfluxStatusTag status="" />);
    expect(container.textContent).toBe('');
  });
});

describe('ChannelsSidebar slots', () => {
  it('renders row children after the row and a group footer', () => {
    const { container } = render(
      <ChannelsSidebar
        model={{
          topGroupItems: [],
          groups: [
            {
              key: 'spaces',
              category: { label: 'SPACES' },
              items: [
                {
                  name: 'Product Handbook',
                  actions: <button type="button">Toggle</button>,
                  actionsReveal: 'always',
                  children: <ul data-testid="tree" />,
                },
              ],
              footer: <div data-testid="footer" />,
            },
          ],
        }}
      />,
    );
    const tree = container.querySelector('[data-testid="tree"]');
    expect(tree?.previousElementSibling?.textContent).toContain(
      'Product Handbook',
    );
    expect(container.textContent).toContain('Toggle');
    expect(container.querySelector('[data-testid="footer"]')).not.toBeNull();
  });
});

describe('confluxFoldToolbar', () => {
  // Fixed: 6 buttons and 3 separators (279). Foldable: 7 buttons and link's separator (273).
  it('keeps all 17 toolbar buttons at 1600px, where the slot fits the whole row', () => {
    expect(confluxFoldToolbar(Number.POSITIVE_INFINITY).size).toBe(0);
    expect(confluxFoldToolbar(552).size).toBe(0);
  });

  it('folds Checklist and Link at 1280px, as live does', () => {
    // At 1280 the slot is between 459 (Link and Checklist gone) and 495 (Link gone).
    for (const width of [460, 480, 494]) {
      expect([...confluxFoldToolbar(width)]).toEqual(['link', 'checklist']);
    }
  });

  it('folds from the right as the bar narrows, link first and underline last', () => {
    expect([...confluxFoldToolbar(551)]).toEqual(['link']);
    expect([...confluxFoldToolbar(0)]).toEqual([...CONFLUX_FOLD_ORDER]);
    expect(confluxFoldToolbar(700, { table: true }).size).toBeGreaterThan(
      confluxFoldToolbar(700).size,
    );
  });
});

describe('ConfluxPageBar', () => {
  it('lays out the 17 toolbar buttons in the plugin’s order and labels', () => {
    const { container } = render(<ConfluxPageBar />);
    const toolbar = container.querySelector('[role="toolbar"]')!;
    const row = Array.from(toolbar.children).map((child) =>
      child.getAttribute('role') === 'separator'
        ? '|'
        : (child.querySelector('button')?.getAttribute('aria-label') ?? ''),
    );
    expect(row).toEqual([
      'Text style',
      '|',
      'Bold',
      'Underline',
      'Italic',
      'More formatting',
      '|',
      'Bullet list',
      'Numbered list',
      'Text alignment',
      'Color',
      '|',
      'Checklist',
      'Emoji',
      'Insert',
      '|',
      'Link',
    ]);
  });

  it('shows the comment count on Comments when there are comments', () => {
    const { container, rerender } = render(<ConfluxPageBar commentCount={1} />);
    const comments = () =>
      container.querySelector('button[aria-label="Comments"]')!;
    expect(comments().textContent).toContain('1');
    rerender(<ConfluxPageBar commentCount={0} />);
    expect(comments().textContent).not.toContain('0');
  });
});

/** Types into a React-controlled input. */
function type(input: HTMLInputElement, value: string) {
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

const buttonNamed = (name: string) =>
  Array.from(document.querySelectorAll('button')).find(
    (b) =>
      b.textContent?.trim() === name || b.getAttribute('aria-label') === name,
  );

describe('ConfluxShareModal', () => {
  it('opens with the page title and closes from its Close button', () => {
    const onClose = vi.fn();
    render(
      <ConfluxShareModal
        open
        pageTitle="Release process"
        people={CONFLUX_PEOPLE}
        onClose={onClose}
      />,
    );
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.textContent).toContain('Share \u201cRelease process\u201d');
    expect(buttonNamed('Copy link')).toBeDefined();
    expect(buttonNamed('More actions')).toBeDefined();
    click(buttonNamed('Close')!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders nothing while closed', () => {
    render(
      <ConfluxShareModal
        open={false}
        pageTitle="Release process"
        people={CONFLUX_PEOPLE}
        onClose={() => {}}
      />,
    );
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('turns a search pick into a chip with Cancel and Share, and Share lists them', () => {
    const onShare = vi.fn();
    render(
      <ConfluxShareModal
        open
        pageTitle="Release process"
        people={CONFLUX_PEOPLE}
        onClose={() => {}}
        onShare={onShare}
      />,
    );
    // General access in the footer before anyone is picked.
    expect(buttonNamed('General access')).toBeDefined();
    expect(buttonNamed('Share')).toBeUndefined();

    const input = document.querySelector<HTMLInputElement>(
      '[role="dialog"] input',
    )!;
    type(input, 'aiko');
    const option = Array.from(
      document.querySelectorAll('[role="option"]'),
    ).find((o) => o.textContent?.includes('Aiko Tan'))!;
    expect(option.textContent).toContain('@aiko.tan');
    click(option);

    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.textContent).toContain('Aiko Tan');
    expect(
      buttonNamed('Remove Aiko Tan') ??
        dialog.querySelector('[aria-label*="Aiko Tan"]'),
    ).toBeTruthy();
    expect(buttonNamed('Cancel')).toBeDefined();
    expect(buttonNamed('Share')).toBeDefined();
    expect(buttonNamed('General access')).toBeUndefined();
    expect(
      buttonNamed('Role for the people you\u2019re adding')!.textContent,
    ).toContain('Can edit');

    click(buttonNamed('Share')!);
    expect(onShare).toHaveBeenCalledWith(['aiko-tan'], 'edit');
    const grants = dialog.querySelector('ul[aria-label="Specific access"]')!;
    expect(grants.textContent).toContain('Aiko Tan');
    expect(buttonNamed('Share')).toBeUndefined();
    expect(buttonNamed('General access')).toBeDefined();
  });

  it('Cancel drops the picks', () => {
    render(
      <ConfluxShareModal
        open
        pageTitle="Release process"
        people={CONFLUX_PEOPLE}
        onClose={() => {}}
      />,
    );
    type(
      document.querySelector<HTMLInputElement>('[role="dialog"] input')!,
      'leila',
    );
    click(document.querySelector('[role="option"]')!);
    click(buttonNamed('Cancel')!);
    expect(buttonNamed('Cancel')).toBeUndefined();
    expect(buttonNamed('General access')).toBeDefined();
  });

  it('switches general access between Open and Restricted', () => {
    const onModeChange = vi.fn();
    render(
      <ConfluxShareModal
        open
        pageTitle="Release process"
        people={CONFLUX_PEOPLE}
        onClose={() => {}}
        onModeChange={onModeChange}
      />,
    );
    const footer = () => buttonNamed('General access')!.closest('div')!;
    expect(document.body.textContent).toContain('Anyone in');
    expect(buttonNamed('General access role')!.textContent).toContain(
      'Can edit',
    );

    click(buttonNamed('General access')!);
    const restricted = Array.from(
      document.querySelectorAll('[role="menuitemradio"]'),
    ).find((item) => item.textContent?.includes('Restricted'))!;
    click(restricted);

    expect(onModeChange).toHaveBeenCalledWith('restricted');
    expect(footer().textContent).toContain('Restricted');
    expect(document.body.textContent).toContain(
      'Only people with specific access can view or edit',
    );
    expect(buttonNamed('General access role')).toBeUndefined();
  });
});
