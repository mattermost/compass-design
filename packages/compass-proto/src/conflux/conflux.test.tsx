import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import ChannelsSidebar from '../components/ChannelsSidebar/ChannelsSidebar';
import { ConfluxPageBar } from './components/ConfluxPageBar';
import { ConfluxPageTree } from './components/ConfluxPageTree';
import { ConfluxPageView } from './components/ConfluxPageView';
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
  confluxHeadingIds,
  confluxHeadingSlug,
  confluxSpacePages,
  confluxTextCounts,
  formatConfluxTextCounts,
} from './utils/pageTree';
import { CONFLUX_FOLD_ORDER, confluxFoldToolbar } from './utils/toolbarFold';

const ids = (pages: readonly { id: string }[]) => pages.map((page) => page.id);

describe('page tree helpers', () => {
  it('makes heading anchors unique on a page', () => {
    expect(
      confluxHeadingIds([
        { type: 'heading', level: 2, text: 'Notes' },
        { type: 'divider' },
        { type: 'heading', level: 3, text: 'Notes' },
        { type: 'heading', level: 2, text: '!!!' },
      ]),
    ).toEqual(['notes', undefined, 'notes-2', 'section']);
    // A heading whose own slug matches a generated id still gets its own.
    expect(
      confluxHeadingIds(
        ['Notes', 'Notes', 'Notes 2', 'Notes-2'].map(
          (text) => ({ type: 'heading', level: 2, text }) as const,
        ),
      ),
    ).toEqual(['notes', 'notes-2', 'notes-2-2', 'notes-2-3']);
  });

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
  it('renders nested lists of links with disclosure chevrons', () => {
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
    const root = container.querySelector('ul');
    expect(root?.getAttribute('aria-label')).toBe('Product Handbook');
    // No tree roles: the plugin has no arrow-key model to back them.
    expect(container.querySelector('[role="tree"], [role="treeitem"]')).toBe(
      null,
    );

    const items = Array.from(container.querySelectorAll('li'));
    const byTitle = (title: string) =>
      items.find((item) =>
        item.querySelector('a')?.textContent?.endsWith(title),
      );
    const chevron = (title: string) =>
      byTitle(title)?.querySelector<HTMLButtonElement>('button[aria-controls]');
    // Every page stays mounted; collapsed groups are hidden and inert.
    expect(items).toHaveLength(CONFLUX_PAGES.length);
    const shown = items.filter((item) => !item.closest('[aria-hidden="true"]'));
    // 5 top-level pages + Engineering's 3 children.
    expect(shown).toHaveLength(8);

    const engineering = chevron('Engineering');
    expect(engineering?.getAttribute('aria-expanded')).toBe('true');
    const group = container.querySelector(
      `#${engineering?.getAttribute('aria-controls')}`,
    );
    expect(
      Array.from(group?.children ?? []).filter((el) => el.tagName === 'LI'),
    ).toHaveLength(3);
    expect(group?.closest('[aria-hidden]')?.getAttribute('aria-hidden')).toBe(
      'false',
    );
    expect((group?.closest('[aria-hidden]') as HTMLElement).inert).toBe(false);

    const release = byTitle('Release process');
    expect(chevron('Release process')).toBeNull();
    expect(release?.querySelector('a')?.getAttribute('aria-current')).toBe(
      'page',
    );

    const design = chevron('Design');
    expect(design?.getAttribute('aria-expanded')).toBe('false');
    const collapsed = container
      .querySelector(`#${design?.getAttribute('aria-controls')}`)
      ?.closest<HTMLElement>('[aria-hidden="true"]');
    expect(collapsed).not.toBeNull();
    // Set as a DOM property, so it holds on React 18 too.
    expect(collapsed?.inert).toBe(true);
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

  it('lets a recent page link navigate when there is no onOpen', () => {
    const clickRow = (container: HTMLElement) => {
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      });
      act(() => {
        container.querySelector('section ul a')!.dispatchEvent(event);
      });
      return event;
    };
    const { container, rerender } = render(
      <ConfluxSpaceHome space={CONFLUX_SPACE} pages={CONFLUX_RECENT_PAGES} />,
    );
    expect(clickRow(container).defaultPrevented).toBe(false);

    const onOpen = vi.fn();
    rerender(
      <ConfluxSpaceHome
        space={CONFLUX_SPACE}
        pages={CONFLUX_RECENT_PAGES}
        onOpen={onOpen}
      />,
    );
    expect(clickRow(container).defaultPrevented).toBe(true);
    expect(onOpen).toHaveBeenCalledWith(CONFLUX_RECENT_PAGES[0].id);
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

describe('confluxSpacePages', () => {
  it('returns the pages as they are when the space has no home page', () => {
    expect(confluxSpacePages(CONFLUX_PAGES, undefined)).toBe(CONFLUX_PAGES);
    expect(confluxSpacePages(CONFLUX_PAGES, 'missing')).toBe(CONFLUX_PAGES);
  });

  it('leaves the home page out and moves its children to the top level', () => {
    const pages = confluxSpacePages(CONFLUX_PAGES, 'engineering');
    expect(pages).toHaveLength(CONFLUX_PAGES.length - 1);
    expect(ids(pages)).not.toContain('engineering');
    expect(ids(confluxChildPages(pages))).toEqual([
      'welcome',
      'onboarding',
      'release',
      'on-call',
      'code-review',
      'design',
      'meetings',
    ]);
    expect(confluxAncestorIds(pages, 'release')).toEqual([]);
    // The fixture itself is untouched.
    expect(CONFLUX_PAGES.find((p) => p.id === 'release')!.parentId).toBe(
      'engineering',
    );
  });
});

const pageById = (id: string) => CONFLUX_PAGES.find((p) => p.id === id)!;

describe('ConfluxPageView', () => {
  const h2 = (text: string) => ({ type: 'heading', level: 2, text }) as const;
  const withHeadings = (id: string, ...texts: string[]) => ({
    ...pageById('release'),
    id,
    blocks: texts.map(h2),
  });
  const minimapItems = (container: HTMLElement) =>
    Array.from(
      container.querySelectorAll<HTMLButtonElement>(
        'nav[aria-label="On this page"] button',
      ),
    );

  it('gives repeated headings their own ids and minimap entries', () => {
    const { container } = render(
      <ConfluxPageView
        page={withHeadings('dupes', 'Notes', 'Notes', 'Next steps')}
        pages={CONFLUX_PAGES}
      />,
    );
    expect(Array.from(container.querySelectorAll('h2'), (h) => h.id)).toEqual([
      'conflux-heading-notes',
      'conflux-heading-notes-2',
      'conflux-heading-next-steps',
    ]);
    expect(minimapItems(container)).toHaveLength(3);
  });

  it('recomputes the current section when the page changes', () => {
    // Headings sit below the top third, so the first section is current.
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        const top = this.id.startsWith('conflux-heading-') ? 1000 : 0;
        return {
          top,
          bottom: top,
          left: 0,
          right: 0,
          width: 0,
          height: 0,
          x: 0,
          y: top,
          toJSON: () => ({}),
        };
      });
    const current = (container: HTMLElement) =>
      minimapItems(container).findIndex(
        (item) => item.getAttribute('aria-current') === 'location',
      );
    const { container, rerender } = render(
      <ConfluxPageView
        page={withHeadings('three', 'One', 'Two', 'Three')}
        pages={CONFLUX_PAGES}
      />,
    );
    click(minimapItems(container)[2]);
    expect(current(container)).toBe(2);

    rerender(
      <ConfluxPageView
        page={withHeadings('two', 'Alpha', 'Beta')}
        pages={CONFLUX_PAGES}
      />,
    );
    expect(current(container)).toBe(0);
    rect.mockRestore();
  });

  it('shows breadcrumbs, title and word count on an ordinary page', () => {
    const { container } = render(
      <ConfluxPageView page={pageById('release')} pages={CONFLUX_PAGES} />,
    );
    expect(
      container.querySelector('nav[aria-label="Breadcrumb"]'),
    ).not.toBeNull();
    expect(container.querySelector('h1')!.textContent).toBe('Release process');
    expect(container.textContent).toContain('62 words');
  });

  it('on the home page, shows the space hero instead, without a word count', () => {
    const space = { ...CONFLUX_SPACE, homePageId: 'welcome' };
    const { container } = render(
      <ConfluxPageView
        page={pageById('welcome')}
        pages={CONFLUX_PAGES}
        space={space}
        home
      />,
    );
    expect(container.querySelector('nav[aria-label="Breadcrumb"]')).toBeNull();
    expect(container.querySelector('h1')!.textContent).toBe(CONFLUX_SPACE.name);
    expect(container.textContent).not.toMatch(/\d+ words/);
    // The hero counts the pages without the home page.
    const pagesMetric = Array.from(container.querySelectorAll('dt')).find(
      (dt) => dt.textContent === 'Pages',
    )!;
    expect(pagesMetric.nextElementSibling!.textContent).toBe(
      String(CONFLUX_PAGES.length - 1),
    );
    // The page bar and the minimap stay.
    expect(
      container.querySelector('button[aria-label="Share"]'),
    ).not.toBeNull();
    expect(
      container.querySelector('nav[aria-label="On this page"]'),
    ).not.toBeNull();
  });

  it('leaves the home page out of the breadcrumbs', () => {
    const { container } = render(
      <ConfluxPageView
        page={pageById('release')}
        pages={CONFLUX_PAGES}
        space={{ ...CONFLUX_SPACE, homePageId: 'engineering' }}
      />,
    );
    const crumbs = container.querySelector('nav[aria-label="Breadcrumb"]')!;
    expect(crumbs.textContent).not.toContain('Engineering');
    expect(crumbs.textContent).toContain('Release process');
  });
});

describe('ConfluxPageBar permissions and status', () => {
  it('renders no formatting toolbar when the page can’t be edited, keeping the slot', () => {
    const { container } = render(<ConfluxPageBar canEdit={false} />);
    expect(container.querySelector('[role="toolbar"]')).toBeNull();
    expect(
      container.querySelector('[class*="conflux-page-bar__tools"]'),
    ).not.toBeNull();
  });

  it('offers Set status for a page with no status, unless setting it isn’t allowed', () => {
    const onStatusClick = vi.fn();
    const { container, rerender } = render(
      <ConfluxPageBar status="" onStatusClick={onStatusClick} />,
    );
    const setStatus = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Set status',
    )!;
    expect(setStatus.getAttribute('aria-haspopup')).toBe('dialog');
    expect(setStatus.getAttribute('aria-expanded')).toBe('false');
    click(setStatus);
    expect(onStatusClick).toHaveBeenCalledTimes(1);

    rerender(<ConfluxPageBar status="" canSetStatus={false} />);
    expect(container.textContent).not.toContain('Set status');
    rerender(<ConfluxPageBar status="draft" />);
    expect(container.textContent).not.toContain('Set status');
    expect(container.textContent).toContain('Draft');
  });
});

describe('ConfluxPageTree page icons', () => {
  it('shows file-text-outline in the emoji slot for a page without an emoji', () => {
    const { container } = render(
      <ConfluxPageTree
        label="Space"
        pages={[
          { ...pageById('welcome'), icon: undefined, title: 'Untitled' },
          pageById('onboarding'),
        ]}
        expandedIds={[]}
        onToggle={() => {}}
        onOpen={() => {}}
      />,
    );
    const slots = container.querySelectorAll(
      '[class*="conflux-page-tree__emoji"]',
    );
    expect(slots).toHaveLength(2);
    expect(slots[0].querySelector('svg')).not.toBeNull();
    expect(slots[1].textContent).toBe('👋');
  });
});

describe('ConfluxSpaceHome with a home page id', () => {
  it('leaves the home page out of Recently updated and the Pages count', () => {
    const { container } = render(
      <ConfluxSpaceHome
        space={{ ...CONFLUX_SPACE, homePageId: 'release' }}
        pages={CONFLUX_RECENT_PAGES}
      />,
    );
    expect(container.textContent).not.toContain('Release process');
    const pagesMetric = Array.from(container.querySelectorAll('dt')).find(
      (dt) => dt.textContent === 'Pages',
    )!;
    expect(pagesMetric.nextElementSibling!.textContent).toBe(
      String(CONFLUX_RECENT_PAGES.length - 1),
    );
  });
});
