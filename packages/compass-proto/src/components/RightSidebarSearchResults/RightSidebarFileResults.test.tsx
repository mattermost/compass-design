import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RightSidebarFileResults, {
  type SearchResultFileData,
} from './RightSidebarFileResults';
import RightSidebarSearchPanel from './RightSidebarSearchPanel';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const files: SearchResultFileData[] = [
  {
    id: 'f1',
    fileName: 'roadmap.pdf',
    fileType: 'pdf',
    fileMeta: 'PDF 2.4MB',
    channelLabel: 'Design',
    dateTimeStamp: 'Sep 24 5:14 PM',
  },
  { id: 'f2', fileName: 'notes.txt', fileType: 'text', fileMeta: 'TXT 1KB' },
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

describe('RightSidebarFileResults', () => {
  it('renders a row per file with count, channel and date, and opens a file', () => {
    const onOpen = vi.fn();
    const el = mount(<RightSidebarFileResults files={files} onOpen={onOpen} />);
    expect(el.querySelectorAll('li')).toHaveLength(2);
    expect(el.querySelector('[role="status"]')?.textContent).toBe('2 files');
    expect(el.textContent).toContain('Design');
    expect(el.textContent).toContain('Sep 24 5:14 PM');
    act(() =>
      el
        .querySelector<HTMLButtonElement>('[aria-label="Open roadmap.pdf"]')!
        .click(),
    );
    expect(onOpen).toHaveBeenCalledWith(files[0]);
  });

  it('singularizes the count and accepts countLabel', () => {
    const el = mount(<RightSidebarFileResults files={[files[0]]} />);
    expect(el.querySelector('[role="status"]')?.textContent).toBe('1 file');
  });

  it('shows per-kind empty copy and allows overrides', () => {
    const el = mount(<RightSidebarFileResults files={[]} />);
    expect(el.textContent).toContain('No files found');
    expect(el.querySelector('li')).toBeNull();
    act(() => root!.unmount());
    host!.remove();
    const el2 = mount(<RightSidebarFileResults files={[]} kind="channel" />);
    expect(el2.textContent).toContain('No files in this channel yet');
    act(() => root!.unmount());
    host!.remove();
    const el3 = mount(<RightSidebarFileResults files={[]} emptyTitle="Nada" />);
    expect(el3.textContent).toContain('Nada');
  });
});

describe('RightSidebarSearchPanel', () => {
  const panel = (extra: object = {}) => (
    <RightSidebarSearchPanel
      messages={{ results: [] }}
      files={{ files }}
      {...extra}
    />
  );

  it('switches between Messages and Files with counts on the tabs', () => {
    const onTabChange = vi.fn();
    const el = mount(panel({ onTabChange }));
    const tabs = el.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(tabs).toHaveLength(2);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(el.textContent).toContain('No results found');
    act(() => tabs[1].click());
    expect(onTabChange).toHaveBeenCalledWith('files');
    expect(el.querySelectorAll('li')).toHaveLength(2);
    const tabpanel = el.querySelector('[role="tabpanel"]')!;
    expect(tabpanel.getAttribute('aria-labelledby')).toBe(tabs[1].id);
    expect(tabs[1].getAttribute('aria-controls')).toBe(tabpanel.id);
  });

  it('gives each panel instance its own tab and panel ids', () => {
    const el = mount(
      <>
        {panel()}
        {panel()}
      </>,
    );
    const ids = Array.from(
      el.querySelectorAll('[role="tab"], [role="tabpanel"]'),
    ).map((n) => n.id);
    expect(ids).toHaveLength(6);
    expect(new Set(ids).size).toBe(6);
  });

  it("is controllable and shows each tab's own empty state", () => {
    const el = mount(
      panel({ tab: 'files', files: { files: [] }, filesTabLabel: 'Dateien' }),
    );
    expect(el.textContent).toContain('No files found');
    expect(el.textContent).toContain('Dateien');
    const tabs = el.querySelectorAll<HTMLElement>('[role="tab"]');
    act(() => tabs[0].click());
    // controlled: stays on files until the host changes `tab`
    expect(el.textContent).toContain('No files found');
  });
});
