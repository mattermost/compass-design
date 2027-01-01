import { act, createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import SelectorMenu from './SelectorMenu';
import type {
  SelectorMenuGroup,
  SelectorMenuProps,
  SelectorMenuSelectionMode,
} from './SelectorMenu';

const GROUPS: SelectorMenuGroup[] = [
  {
    id: 'user',
    heading: 'User',
    options: [
      { value: 'program', label: 'Program' },
      { value: 'team', label: 'Team', description: 'From the directory' },
      {
        value: 'clearance',
        label: 'Clearance',
        disabledReason: 'Only admins can use this attribute',
      },
    ],
  },
  {
    id: 'channel',
    heading: 'Channel',
    options: [{ value: 'classification', label: 'Classification' }],
  },
];

function Harness({
  selectionMode = 'single',
  initial = [],
  onSelect,
  ...rest
}: Partial<SelectorMenuProps> & {
  selectionMode?: SelectorMenuSelectionMode;
  initial?: string[];
}) {
  const [value, setValue] = useState<string[]>(initial);
  return (
    <SelectorMenu
      aria-label="Attribute"
      groups={GROUPS}
      value={value}
      selectionMode={selectionMode}
      onSelect={(next, option) => {
        onSelect?.(next, option);
        setValue((current) =>
          selectionMode === 'multiple'
            ? current.includes(next)
              ? current.filter((v) => v !== next)
              : [...current, next]
            : [next],
        );
      }}
      {...rest}
    >
      {value.join(', ') || 'Select'}
    </SelectorMenu>
  );
}

const trigger = () =>
  document.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;
const menu = () => document.querySelector<HTMLElement>('[role="menu"]');
const option = (name: string) =>
  [
    ...document.querySelectorAll<HTMLElement>('[data-selector-menu-option]'),
  ].find((el) => el.textContent?.startsWith(name))!;
const key = (el: Element, k: string) =>
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  });

describe('SelectorMenu', () => {
  it('opens a portaled, named menu and keeps the trigger expanded', () => {
    const { container } = render(<Harness />);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(menu()).toBeNull();

    click(trigger());

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(menu()?.getAttribute('aria-label')).toBe('Attribute');
    // Portaled out of the trigger's container.
    expect(container.contains(menu())).toBe(false);
  });

  it('names each group by its heading', () => {
    render(<Harness />);
    click(trigger());
    const groups = menu()!.querySelectorAll('[role="group"]');
    expect(groups).toHaveLength(2);
    const headingId = groups[0].getAttribute('aria-labelledby')!;
    expect(document.getElementById(headingId)?.textContent).toBe('User');
  });

  it('picks one value and closes in single mode', () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    click(trigger());
    expect(option('Program').getAttribute('role')).toBe('menuitemradio');

    click(option('Program'));

    expect(onSelect).toHaveBeenCalledWith(
      'program',
      expect.objectContaining({ value: 'program' }),
    );
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().textContent).toBe('program');
  });

  it('toggles values and stays open in multiple mode', () => {
    render(<Harness selectionMode="multiple" initial={['team']} />);
    click(trigger());
    expect(option('Program').getAttribute('role')).toBe('menuitemcheckbox');
    expect(option('Team').getAttribute('aria-checked')).toBe('true');
    expect(option('Program').getAttribute('aria-checked')).toBe('false');

    click(option('Program'));

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(option('Program').getAttribute('aria-checked')).toBe('true');
  });

  it('keeps an unavailable option focusable, shows why, and ignores picks', () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    click(trigger());
    const clearance = option('Clearance');

    expect(clearance.getAttribute('aria-disabled')).toBe('true');
    expect((clearance as HTMLButtonElement).disabled).toBe(false);
    expect(clearance.textContent).toContain(
      'Only admins can use this attribute',
    );

    click(clearance);

    expect(onSelect).not.toHaveBeenCalled();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('shows an available option description under its label', () => {
    render(<Harness />);
    click(trigger());
    expect(option('Team').textContent).toContain('From the directory');
  });

  describe('search', () => {
    const type = (input: HTMLInputElement, text: string) =>
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )!.set!;
        setter.call(input, text);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    const search = () =>
      document.querySelector<HTMLInputElement>('input[aria-label="Find"]')!;

    it('sits outside the menu and filters options by their text', () => {
      render(<Harness searchable searchLabel="Find" />);
      click(trigger());
      expect(menu()!.contains(search())).toBe(false);

      type(search(), 'clas');

      const shown = [
        ...document.querySelectorAll('[data-selector-menu-option]'),
      ].map((el) => el.textContent);
      expect(shown).toEqual(['Classification']);
    });

    it('matches searchText when the label is a node', () => {
      const groups: SelectorMenuGroup[] = [
        {
          id: 'all',
          options: [
            { value: 'a', label: <b>Alpha</b>, searchText: 'Alpha' },
            { value: 'b', label: <b>Beta</b>, searchText: 'Beta' },
          ],
        },
      ];
      render(<Harness searchable searchLabel="Find" groups={groups} />);
      click(trigger());
      type(search(), 'bet');
      expect(
        document.querySelectorAll('[data-selector-menu-option]'),
      ).toHaveLength(1);
    });

    it('announces no results with the given label', () => {
      render(
        <Harness
          searchable
          searchLabel="Find"
          formatNoResultsLabel={(q) => `Nothing for ${q}`}
        />,
      );
      click(trigger());
      type(search(), 'zzz');
      expect(document.querySelector('[role="status"]')?.textContent).toBe(
        'Nothing for zzz',
      );
    });

    it('clears the search on Escape before closing', () => {
      render(<Harness searchable searchLabel="Find" />);
      click(trigger());
      type(search(), 'clas');

      key(search(), 'Escape');

      expect(search().value).toBe('');
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('keyboard', () => {
    it('moves from the search into the options and back', () => {
      render(<Harness searchable searchLabel="Find" />);
      click(trigger());
      const input = document.querySelector<HTMLInputElement>(
        'input[aria-label="Find"]',
      )!;
      act(() => input.focus());

      key(input, 'ArrowDown');
      expect(document.activeElement).toBe(option('Program'));

      key(option('Program'), 'ArrowUp');
      expect(document.activeElement).toBe(input);
    });

    it('moves with arrows, Home and End, and wraps', () => {
      render(<Harness />);
      click(trigger());
      act(() => option('Program').focus());

      key(option('Program'), 'ArrowDown');
      expect(document.activeElement).toBe(option('Team'));
      key(option('Team'), 'End');
      expect(document.activeElement).toBe(option('Classification'));
      key(option('Classification'), 'ArrowDown');
      expect(document.activeElement).toBe(option('Program'));
      key(option('Program'), 'ArrowUp');
      expect(document.activeElement).toBe(option('Classification'));
      key(option('Classification'), 'Home');
      expect(document.activeElement).toBe(option('Program'));
    });

    it('reaches unavailable options', () => {
      render(<Harness />);
      click(trigger());
      act(() => option('Team').focus());
      key(option('Team'), 'ArrowDown');
      expect(document.activeElement).toBe(option('Clearance'));
    });

    it('closes on Escape and returns focus to the trigger', () => {
      render(<Harness />);
      click(trigger());
      act(() => option('Program').focus());

      key(option('Program'), 'Escape');

      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(trigger());
    });
  });

  it('forwards its ref and attributes to the trigger', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <SelectorMenu
        ref={ref}
        aria-label="Operator"
        data-testid="operator"
        className="extra"
        groups={GROUPS}
        value={[]}
        onSelect={() => undefined}
      >
        is
      </SelectorMenu>,
    );
    expect(ref.current).toBe(trigger());
    expect(trigger().dataset.testid).toBe('operator');
    expect(trigger().className).toContain('extra');
  });
});
