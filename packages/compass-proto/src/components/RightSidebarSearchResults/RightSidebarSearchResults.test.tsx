import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RightSidebarSearchResults from './RightSidebarSearchResults';
import { splitSearchHighlight } from './splitSearchHighlight';
import type { SearchResultMessageData } from './SearchResultMessage';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const results: SearchResultMessageData[] = [
  {
    id: 'p1',
    avatarAlt: 'Aiko Tan',
    username: 'Aiko Tan',
    timestamp: 'Today at 9:48 AM',
    channelLabel: 'Design',
    teamLabel: 'Compass',
    body: 'Shipping the new Sidebar header today',
  },
  {
    id: 'p2',
    avatarAlt: 'Leonard Riley',
    username: 'Leonard Riley',
    timestamp: 'Yesterday',
    channelLabel: 'Town Square',
    body: 'Nothing to see',
    pinned: true,
  },
];

let root: Root | undefined;
let host: HTMLElement | undefined;

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = host = undefined;
});

function mount(ui: React.ReactElement) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(ui));
  return host;
}

describe('splitSearchHighlight', () => {
  it('marks case-insensitive matches and keeps the original casing', () => {
    expect(splitSearchHighlight('The Sidebar sidebar', ['sidebar'])).toEqual([
      { text: 'The ', match: false },
      { text: 'Sidebar', match: true },
      { text: ' ', match: false },
      { text: 'sidebar', match: true },
    ]);
  });

  it('escapes regex characters and ignores blank terms', () => {
    expect(splitSearchHighlight('a (b) c', ['(b)', ' '])).toEqual([
      { text: 'a ', match: false },
      { text: '(b)', match: true },
      { text: ' c', match: false },
    ]);
  });

  it('returns the text untouched when there are no terms', () => {
    expect(splitSearchHighlight('plain', [])).toEqual([
      { text: 'plain', match: false },
    ]);
  });
});

describe('RightSidebarSearchResults', () => {
  it('renders one row per result with a count and highlighted terms', () => {
    const el = mount(
      <RightSidebarSearchResults results={results} terms={['sidebar']} />,
    );
    expect(el.querySelectorAll('li')).toHaveLength(2);
    expect(el.querySelector('[role="status"]')?.textContent).toBe('2 results');
    const marks = el.querySelectorAll('mark');
    expect(marks).toHaveLength(1);
    expect(marks[0].textContent).toBe('Sidebar');
    expect(el.textContent).toContain('Compass');
  });

  it('puts Jump in each message toolbar, calls onJump and honors jumpLabel', () => {
    const onJump = vi.fn();
    const el = mount(
      <RightSidebarSearchResults
        results={results}
        onJump={onJump}
        jumpLabel="Go to message"
        jumpAriaLabel="Open message in channel"
      />,
    );
    const buttons = Array.from(
      el.querySelectorAll('[role="toolbar"] button'),
    ).filter((b) => b.textContent === 'Go to message');
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-label')).toBe(
      'Open message in channel',
    );
    act(() => buttons[1].click());
    expect(onJump).toHaveBeenCalledWith(results[1]);
  });

  it('wires More, Save and Reply in the toolbar', () => {
    const onMore = vi.fn();
    const onSave = vi.fn();
    const onReply = vi.fn();
    const el = mount(
      <RightSidebarSearchResults
        results={results}
        onMore={onMore}
        onSave={onSave}
        onReply={onReply}
      />,
    );
    const second = el.querySelectorAll('li')[1];
    const btn = (name: string) =>
      second.querySelector<HTMLButtonElement>(`[aria-label="${name}"]`)!;
    act(() => btn('Save message').click());
    act(() => btn('Reply in thread').click());
    act(() => btn('More actions').click());
    expect(onSave).toHaveBeenCalledWith(results[1]);
    expect(onReply).toHaveBeenCalledWith(results[1]);
    expect(onMore).toHaveBeenCalledWith(results[1], btn('More actions'));
  });

  it('shows thread context: a Commented-on line for replies, a footer for roots', () => {
    const onReply = vi.fn();
    const el = mount(
      <RightSidebarSearchResults
        onReply={onReply}
        results={[
          { ...results[0], id: 'r', thread: { rootAuthor: 'Leonard Riley' } },
          { ...results[1], id: 'root', thread: { replyCount: 4 } },
          results[0],
        ]}
      />,
    );
    const items = el.querySelectorAll('li');
    expect(items[0].textContent).toContain(
      'Commented on Leonard Riley’s thread',
    );
    expect(items[0].textContent).not.toContain('replies');
    expect(items[1].textContent).toContain('4 replies');
    expect(items[1].textContent).not.toContain('Commented on');
    expect(items[2].textContent).not.toMatch(/Commented on|repl(y|ies)/);
  });

  it('formats the Commented-on line with formatCommentedLabel', () => {
    const el = mount(
      <RightSidebarSearchResults
        formatCommentedLabel={(a) => <>Antwort im Thread von {a}</>}
        results={[{ ...results[0], thread: { rootAuthor: 'Aiko' } }]}
      />,
    );
    expect(el.textContent).toContain('Antwort im Thread von Aiko');
  });

  it('shows the Pinned + Saved row only for flagged results', () => {
    const el = mount(<RightSidebarSearchResults results={results} />);
    expect(el.querySelectorAll('[aria-label="Pinned"]')).toHaveLength(1);
    expect(el.querySelector('[aria-label="Pinned and Saved"]')).toBeNull();
  });

  it('shows Pinned and Saved separately or together', () => {
    const el = mount(
      <RightSidebarSearchResults
        results={[
          { ...results[0], id: 'a', saved: true },
          { ...results[0], id: 'b', pinned: true },
          { ...results[0], id: 'c', pinned: true, saved: true },
        ]}
      />,
    );
    const rows = Array.from(
      el.querySelectorAll(
        '[aria-label="Saved"], [aria-label="Pinned"], [aria-label="Pinned and Saved"]',
      ),
    ).map((n) => [n.getAttribute('aria-label'), n.textContent]);
    expect(rows).toEqual([
      ['Saved', 'Saved'],
      ['Pinned', 'Pinned'],
      ['Pinned and Saved', 'Pinned•Saved'],
    ]);
  });

  it('shows kind-specific empty copy and allows overrides', () => {
    const el = mount(<RightSidebarSearchResults results={[]} kind="saved" />);
    expect(el.textContent).toContain('No saved messages yet');
    expect(el.querySelector('li')).toBeNull();
    act(() => root!.unmount());
    host!.remove();
    const el2 = mount(
      <RightSidebarSearchResults results={[]} emptyTitle="Nothing here" />,
    );
    expect(el2.textContent).toContain('Nothing here');
  });

  it('uses a different illustration for each kind', () => {
    const markup = (['search', 'mentions', 'saved', 'pinned'] as const).map(
      (kind) => {
        const el = mount(
          <RightSidebarSearchResults results={[]} kind={kind} />,
        );
        const svg = el.querySelector('svg');
        expect(svg).not.toBeNull();
        const html = svg!.outerHTML;
        act(() => root!.unmount());
        host!.remove();
        return html;
      },
    );
    expect(new Set(markup).size).toBe(4);
  });

  it('singularizes the default count and accepts a custom countLabel', () => {
    const el = mount(<RightSidebarSearchResults results={[results[0]]} />);
    expect(el.querySelector('[role="status"]')?.textContent).toBe('1 result');
    act(() => root!.unmount());
    host!.remove();
    const el2 = mount(
      <RightSidebarSearchResults
        results={results}
        countLabel={(n) => `${n} hits`}
      />,
    );
    expect(el2.querySelector('[role="status"]')?.textContent).toBe('2 hits');
  });
});
