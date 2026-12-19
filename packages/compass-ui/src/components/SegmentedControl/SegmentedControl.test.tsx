import { describe, expect, it, vi } from 'vitest';
import { act, cloneElement, type ReactElement, type Ref } from 'react';
import { click, focus, getByRole, keyDown, render } from '@/test-utils/render';
import Icon from '@/components/Icon/Icon';
import SegmentedControl from './SegmentedControl';
import type {
  SegmentedControlOption,
  SegmentedControlOptionState,
} from './SegmentedControl';

const OPTIONS: SegmentedControlOption[] = [
  { key: 'channels', label: 'Channels' },
  {
    key: 'files',
    label: 'Files',
    disabled: true,
    title: 'Files search is unavailable',
  },
  { key: 'people', label: 'People' },
];

function renderControl(
  onChange = vi.fn(),
  value = 'channels',
  role?: 'tablist' | 'radiogroup',
) {
  render(
    <SegmentedControl
      aria-label="Search mode"
      options={OPTIONS}
      value={value}
      onChange={onChange}
      role={role}
    />,
  );
  return onChange;
}

describe('SegmentedControl tabs', () => {
  it('renders a tablist and marks the selected segment', () => {
    renderControl();
    const list = getByRole('tablist', 'Search mode');
    expect(list.getAttribute('aria-orientation')).toBe('horizontal');
    const channels = getByRole('tab', 'Channels');
    expect(channels.getAttribute('aria-selected')).toBe('true');
    expect(channels.tabIndex).toBe(0);
    expect(getByRole('tab', 'People').getAttribute('aria-selected')).toBe(
      'false',
    );
    expect(getByRole('tab', 'People').tabIndex).toBe(-1);
    expect(channels.hasAttribute('aria-checked')).toBe(false);
  });

  it('selects a segment on click', () => {
    const onChange = renderControl();
    click(getByRole('tab', 'People'));
    expect(onChange).toHaveBeenCalledWith('people');
  });

  it('does not call onChange when the selected segment is activated again', () => {
    const onChange = renderControl();
    const channels = getByRole('tab', 'Channels');
    click(channels);
    keyDown(channels, 'Enter');
    keyDown(channels, ' ');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('moves focus with arrows, Home, and End without selecting', () => {
    const onChange = renderControl();
    const channels = getByRole('tab', 'Channels');
    const people = getByRole('tab', 'People');
    focus(channels);

    keyDown(channels, 'ArrowRight');
    expect(document.activeElement).toBe(people);
    expect(onChange).not.toHaveBeenCalled();

    keyDown(people, 'ArrowLeft');
    expect(document.activeElement).toBe(channels);

    keyDown(channels, 'ArrowLeft');
    expect(document.activeElement).toBe(people);

    keyDown(people, 'Home');
    expect(document.activeElement).toBe(channels);

    keyDown(channels, 'End');
    expect(document.activeElement).toBe(people);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('leaves Alt, Ctrl, and Meta shortcuts to the browser', () => {
    const onChange = renderControl();
    const channels = getByRole('tab', 'Channels');
    focus(channels);

    for (const init of [
      { key: 'ArrowLeft', altKey: true },
      { key: 'Home', ctrlKey: true },
      { key: 'End', metaKey: true },
    ]) {
      const event = new KeyboardEvent('keydown', {
        ...init,
        bubbles: true,
        cancelable: true,
      });
      act(() => {
        channels.dispatchEvent(event);
      });
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(channels);
    }

    const shifted = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      channels.dispatchEvent(shifted);
    });
    expect(document.activeElement).toBe(getByRole('tab', 'People'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('puts the tab stop back on the selected segment after focus leaves', async () => {
    renderControl();
    const channels = getByRole('tab', 'Channels');
    const people = getByRole('tab', 'People');
    focus(channels);
    keyDown(channels, 'ArrowRight');
    expect(people.tabIndex).toBe(0);

    await act(async () => {
      people.blur();
    });

    expect(channels.tabIndex).toBe(0);
    expect(people.tabIndex).toBe(-1);
  });

  it('selects the focused segment with Enter and Space', () => {
    const onChange = renderControl();
    const people = getByRole('tab', 'People');
    focus(people);
    keyDown(people, 'Enter');
    expect(onChange).toHaveBeenCalledWith('people');
    keyDown(people, ' ');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('links a tab to its panel', () => {
    render(
      <SegmentedControl
        aria-label="Search mode"
        options={[
          {
            key: 'messages',
            label: 'Messages',
            id: 'tab-messages',
            panelId: 'panel-messages',
          },
        ]}
        value="messages"
        onChange={vi.fn()}
      />,
    );
    const tab = getByRole('tab', 'Messages');
    expect(tab.id).toBe('tab-messages');
    expect(tab.getAttribute('aria-controls')).toBe('panel-messages');
  });
});

describe('SegmentedControl radiogroup', () => {
  it('renders radios and selects with arrow keys', () => {
    const onChange = renderControl(vi.fn(), 'channels', 'radiogroup');
    const list = getByRole('radiogroup', 'Search mode');
    expect(list.getAttribute('role')).toBe('radiogroup');
    const channels = getByRole('radio', 'Channels');
    const people = getByRole('radio', 'People');
    expect(channels.getAttribute('aria-checked')).toBe('true');
    expect(channels.hasAttribute('aria-selected')).toBe(false);
    focus(channels);
    keyDown(channels, 'ArrowDown');
    expect(document.activeElement).toBe(people);
    expect(onChange).toHaveBeenCalledWith('people');
  });

  it('does not expose a panel id on a radio', () => {
    render(
      <SegmentedControl
        aria-label="Density"
        role="radiogroup"
        options={[
          { key: 'day', label: 'Day', panelId: 'ignored' },
          { key: 'week', label: 'Week' },
        ]}
        value="day"
        onChange={vi.fn()}
      />,
    );
    expect(getByRole('radio', 'Day').hasAttribute('aria-controls')).toBe(false);
  });
});

describe('SegmentedControl disabled', () => {
  it('marks the disabled segment and skips it', () => {
    renderControl();
    const files = getByRole('tab', 'Files');
    expect(files.getAttribute('aria-disabled')).toBe('true');
    expect(files.getAttribute('title')).toBe('Files search is unavailable');
    expect(files.tabIndex).toBe(-1);
    expect(getByRole('tab', 'Channels').hasAttribute('aria-disabled')).toBe(
      false,
    );
  });

  it('ignores clicks and Enter on a disabled segment', () => {
    const onChange = renderControl();
    click(getByRole('tab', 'Files'));
    keyDown(getByRole('tab', 'Files'), 'Enter');
    keyDown(getByRole('tab', 'Files'), ' ');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not take focus when a disabled segment is pressed', () => {
    renderControl();
    const mousedown = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      getByRole('tab', 'Files').dispatchEvent(mousedown);
    });
    expect(mousedown.defaultPrevented).toBe(true);
  });

  it('keeps every segment out of the tab sequence when all are disabled', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Search mode"
        options={OPTIONS.map((option) => ({ ...option, disabled: true }))}
        value="channels"
        onChange={vi.fn()}
      />,
    );
    const tabs = container.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(Array.from(tabs, (tab) => tab.tabIndex)).toEqual([-1, -1, -1]);
  });

  it('keeps a disabled selected segment out of the tab sequence', () => {
    renderControl(vi.fn(), 'files');
    expect(getByRole('tab', 'Files').tabIndex).toBe(-1);
    expect(getByRole('tab', 'Channels').tabIndex).toBe(0);
  });
});

describe('SegmentedControl indicator', () => {
  function stubBox(
    el: HTMLElement,
    box: { x: number; y: number; width: number; height: number },
  ) {
    Object.defineProperties(el, {
      offsetLeft: { configurable: true, get: () => box.x },
      offsetTop: { configurable: true, get: () => box.y },
      offsetWidth: { configurable: true, get: () => box.width },
      offsetHeight: { configurable: true, get: () => box.height },
    });
  }

  it('slides the surface to the selected segment', () => {
    const { rerender } = render(
      <SegmentedControl
        aria-label="Search mode"
        options={OPTIONS}
        value="channels"
        onChange={vi.fn()}
      />,
    );
    const channels = getByRole('tab', 'Channels');
    const people = getByRole('tab', 'People');
    stubBox(channels, { x: 4, y: 4, width: 72, height: 24 });
    stubBox(people, { x: 96, y: 4, width: 64, height: 24 });

    rerender(
      <SegmentedControl
        aria-label="Search mode"
        options={OPTIONS}
        value="people"
        onChange={vi.fn()}
      />,
    );

    const indicator = document.querySelector('[aria-hidden="true"]');
    expect(indicator).not.toBeNull();
    expect(indicator?.getAttribute('style')).toContain('translate(96px, 4px)');
    expect(indicator?.getAttribute('style')).toContain('width: 64px');
  });
});

describe('SegmentedControl size', () => {
  it('defaults to the small Button icon size', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Search mode"
        options={[
          { key: 'channels', label: 'Channels', icon: <Icon glyph={null} /> },
        ]}
        value="channels"
        onChange={vi.fn()}
      />,
    );
    expect(container.firstElementChild?.className).toMatch(
      /segmented-control--size-small/,
    );
    expect(container.querySelector('[class*="icon--size-12"]')).not.toBeNull();
  });

  it('uses the medium Button icon size', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Search mode"
        size="medium"
        options={[
          { key: 'channels', label: 'Channels', icon: <Icon glyph={null} /> },
        ]}
        value="channels"
        onChange={vi.fn()}
      />,
    );
    expect(container.firstElementChild?.className).toMatch(
      /segmented-control--size-medium/,
    );
    expect(container.querySelector('[class*="icon--size-16"]')).not.toBeNull();
    expect(container.querySelector('[class*="icon--size-12"]')).toBeNull();
  });
});

describe('SegmentedControl options', () => {
  it('renders a leading icon and lets buttonProps veto selection', () => {
    const onChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        aria-label="Search mode"
        options={[
          {
            key: 'channels',
            label: 'Channels',
            icon: <Icon glyph={null} />,
            buttonProps: {
              onClick: (event) => event.preventDefault(),
            },
          },
        ]}
        value="channels"
        onChange={onChange}
      />,
    );
    expect(container.querySelector('[class*="icon"]')).not.toBeNull();
    click(getByRole('tab', 'Channels'));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('SegmentedControl appearance', () => {
  it('omits the inverted modifier by default', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Search mode"
        options={OPTIONS}
        value="channels"
        onChange={vi.fn()}
      />,
    );
    expect(container.firstElementChild?.className).not.toMatch(
      /segmented-control--appearance-inverted/,
    );
  });

  it('applies the inverted modifier when appearance="inverted"', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Search mode"
        appearance="inverted"
        options={OPTIONS}
        value="channels"
        onChange={vi.fn()}
      />,
    );
    expect(container.firstElementChild?.className).toMatch(
      /segmented-control--appearance-inverted/,
    );
  });
});

describe('SegmentedControl icon-only segments', () => {
  const ICON_OPTIONS: SegmentedControlOption[] = [
    {
      key: 'rendered',
      icon: <Icon glyph={null} />,
      'aria-label': 'Preview',
    },
    {
      key: 'raw',
      icon: <Icon glyph={null} />,
      'aria-label': 'Code',
    },
  ];

  it('renders square icon-only segments without a label span and uses 16px icons at small', () => {
    const onChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        aria-label="Markdown view"
        role="radiogroup"
        options={ICON_OPTIONS}
        value="rendered"
        onChange={onChange}
      />,
    );

    const preview = getByRole('radio', 'Preview');
    const code = getByRole('radio', 'Code');
    expect(preview.className).toMatch(/segmented-control__segment--icon-only/);
    expect(
      container.querySelector('[class*="segmented-control__label"]'),
    ).toBeNull();
    expect(container.querySelectorAll('[class*="icon--size-16"]')).toHaveLength(
      2,
    );

    focus(preview);
    keyDown(preview, 'ArrowRight');
    expect(document.activeElement).toBe(code);
    expect(onChange).toHaveBeenCalledWith('raw');
  });

  it('uses 20px icons for icon-only segments at medium size', () => {
    const { container } = render(
      <SegmentedControl
        aria-label="Markdown view"
        size="medium"
        options={ICON_OPTIONS}
        value="rendered"
        onChange={vi.fn()}
      />,
    );
    expect(container.querySelectorAll('[class*="icon--size-20"]')).toHaveLength(
      2,
    );
  });

  it('falls back to buttonProps aria-label when option aria-label is omitted', () => {
    render(
      <SegmentedControl
        aria-label="Markdown view"
        options={[
          {
            key: 'rendered',
            icon: <Icon glyph={null} />,
            buttonProps: { 'aria-label': 'Preview via buttonProps' },
          },
        ]}
        value="rendered"
        onChange={vi.fn()}
      />,
    );
    expect(getByRole('tab', 'Preview via buttonProps')).not.toBeNull();
  });
});

describe('SegmentedControl renderOption', () => {
  it('wraps each segment button while preserving role, roving tabindex, keyboard navigation, and refs', () => {
    const onChange = vi.fn();
    const seen: Array<{ key: string; state: SegmentedControlOptionState }> = [];
    const capturedRefs: Array<HTMLButtonElement | null> = [];

    function TooltipLikeWrapper({
      tooltipId,
      children,
    }: {
      tooltipId: string;
      children: ReactElement<{ ref?: Ref<HTMLButtonElement> }>;
    }) {
      const childRef = children.props.ref;
      return (
        <>
          {cloneElement(children, {
            'aria-describedby': tooltipId,
            ref: (node: HTMLButtonElement | null) => {
              capturedRefs.push(node);
              if (typeof childRef === 'function') childRef(node);
            },
          } as Record<string, unknown>)}
          <span id={tooltipId} role="tooltip">
            Tooltip
          </span>
        </>
      );
    }

    render(
      <SegmentedControl
        aria-label="Search mode"
        role="radiogroup"
        options={OPTIONS}
        value="channels"
        onChange={onChange}
        renderOption={(button, option, state) => {
          seen.push({ key: option.key, state });
          return (
            <TooltipLikeWrapper tooltipId={`tip-${option.key}`}>
              {button}
            </TooltipLikeWrapper>
          );
        }}
      />,
    );

    expect(seen).toEqual([
      { key: 'channels', state: { selected: true, disabled: false } },
      { key: 'files', state: { selected: false, disabled: true } },
      { key: 'people', state: { selected: false, disabled: false } },
    ]);

    const channels = getByRole('radio', 'Channels');
    const people = getByRole('radio', 'People');
    expect(channels.getAttribute('aria-describedby')).toBe('tip-channels');
    expect(channels.tabIndex).toBe(0);
    expect(people.tabIndex).toBe(-1);
    expect(capturedRefs).toContain(channels);
    expect(capturedRefs).toContain(people);

    focus(channels);
    keyDown(channels, 'ArrowRight');
    expect(document.activeElement).toBe(people);
    expect(onChange).toHaveBeenCalledWith('people');
  });
});
