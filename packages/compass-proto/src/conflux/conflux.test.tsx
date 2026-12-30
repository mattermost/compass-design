import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import ChannelsSidebar from '../components/ChannelsSidebar/ChannelsSidebar';
import { ConfluxPageTree } from './components/ConfluxPageTree';
import { ConfluxSpaceHome } from './components/ConfluxSpaceHome';
import { ConfluxStatusTag } from './components/ConfluxStatusTag';
import {
  CONFLUX_PAGES,
  CONFLUX_RECENT_PAGES,
  CONFLUX_SPACE,
} from './fixtures/handbook';
import {
  confluxAncestorIds,
  confluxChildPages,
  confluxHasChildren,
  confluxHeadingSlug,
  confluxTextCounts,
  formatConfluxTextCounts,
} from './utils/pageTree';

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
