import { act, createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POPOVER_TRANSITION_MS } from '@/hooks/usePopoverTransition';
import { render } from '@/test-utils/render';
import PopoverMenu from './PopoverMenu';
import type { PopoverMenuPlacement } from './PopoverMenu';

const q = (id: string) => document.querySelector(`[data-testid="${id}"]`);

describe('PopoverMenu open', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders without transition when open is omitted', () => {
    render(<PopoverMenu data-testid="m">x</PopoverMenu>);
    expect(q('m')?.className).not.toMatch(/transition/);
  });

  it('renders nothing when closed', () => {
    render(
      <PopoverMenu open={false} data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')).toBeNull();
  });

  it('stays mounted through the exit, then unmounts and calls onExited', () => {
    const onExited = vi.fn();
    const { rerender } = render(
      <PopoverMenu open onExited={onExited} data-testid="m">
        x
      </PopoverMenu>,
    );
    rerender(
      <PopoverMenu open={false} onExited={onExited} data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')).not.toBeNull();
    expect(onExited).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(POPOVER_TRANSITION_MS + 1);
    });
    expect(q('m')).toBeNull();
    expect(onExited).toHaveBeenCalledTimes(1);
  });
});

describe('PopoverMenu ref', () => {
  it('forwards the ref to the surface root', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PopoverMenu ref={ref} data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(ref.current).toBe(q('m'));
  });

  it('forwards the ref while transitioning', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PopoverMenu ref={ref} open data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(ref.current).toBe(q('m'));
  });
});

describe('PopoverMenu placement', () => {
  const PLACEMENTS: PopoverMenuPlacement[] = [
    'top',
    'top-start',
    'top-end',
    'bottom',
    'bottom-start',
    'bottom-end',
    'left',
    'left-start',
    'left-end',
    'right',
    'right-start',
    'right-end',
  ];

  it.each(PLACEMENTS)('%s adds its modifier class (origin and slide)', (p) => {
    render(
      <PopoverMenu open placement={p} data-testid="m">
        x
      </PopoverMenu>,
    );
    // The origin and slide each placement maps to are asserted on the compiled
    // CSS in PopoverMenu.styles.test.ts.
    expect(q('m')?.className).toMatch(
      new RegExp(`popover-menu--placement-${p}_`),
    );
  });

  it('does not render placement as a DOM attribute', () => {
    render(
      <PopoverMenu open placement="bottom-end" data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')?.hasAttribute('placement')).toBe(false);
  });

  it('adds no placement class when placement is omitted', () => {
    render(
      <PopoverMenu open data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')?.className).not.toMatch(/placement/);
  });

  it('ignores placement while open is omitted (always mounted, no transition)', () => {
    render(
      <PopoverMenu placement="top-end" data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')?.className).not.toMatch(/placement|transition/);
  });

  it('lets a host --popover-transform-origin override stay on the layer, not the surface', () => {
    render(
      <div style={{ ['--popover-transform-origin' as string]: 'top right' }}>
        <PopoverMenu open placement="bottom-start" data-testid="m">
          x
        </PopoverMenu>
      </div>,
    );
    // The surface sets no inline origin of its own, so the inherited host value wins in CSS.
    expect((q('m') as HTMLElement).style.transformOrigin).toBe('');
  });
});

describe('PopoverMenu inert while exiting', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('is not inert while open, or when open is omitted', () => {
    const { rerender } = render(
      <PopoverMenu open data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')?.hasAttribute('inert')).toBe(false);
    rerender(<PopoverMenu data-testid="m">x</PopoverMenu>);
    expect(q('m')?.hasAttribute('inert')).toBe(false);
  });

  it('is inert, without aria-hidden, while mounted only to play the exit', () => {
    const { rerender } = render(
      <PopoverMenu open data-testid="m">
        x
      </PopoverMenu>,
    );
    rerender(
      <PopoverMenu open={false} data-testid="m">
        x
      </PopoverMenu>,
    );
    const el = q('m');
    expect(el).not.toBeNull();
    expect(el?.hasAttribute('inert')).toBe(true);
    expect(el?.hasAttribute('aria-hidden')).toBe(false);
    act(() => {
      vi.advanceTimersByTime(POPOVER_TRANSITION_MS + 1);
    });
    expect(q('m')).toBeNull();
  });

  it('is interactive again when reopened mid-exit', () => {
    const { rerender } = render(
      <PopoverMenu open data-testid="m">
        x
      </PopoverMenu>,
    );
    rerender(
      <PopoverMenu open={false} data-testid="m">
        x
      </PopoverMenu>,
    );
    rerender(
      <PopoverMenu open data-testid="m">
        x
      </PopoverMenu>,
    );
    expect(q('m')?.hasAttribute('inert')).toBe(false);
  });
});

describe('PopoverMenu backwards compatibility', () => {
  it('keeps the default classes and no extra attributes when placement is omitted', () => {
    render(
      <PopoverMenu open data-testid="m" className="host">
        x
      </PopoverMenu>,
    );
    const el = q('m') as HTMLElement;
    expect(el.className).toMatch(/popover-menu--parent/);
    expect(el.className).toMatch(/popover-menu--transition/);
    expect(el.className).toMatch(/host$/);
    expect(el.getAttributeNames().sort()).toEqual(['class', 'data-testid']);
  });

  it('passes className, style and other attributes to the root', () => {
    render(
      <PopoverMenu
        placement="bottom"
        data-testid="m"
        className="host"
        style={{ width: 123 }}
        aria-label="Actions"
      >
        x
      </PopoverMenu>,
    );
    const el = q('m') as HTMLElement;
    expect(el.className).toMatch(/host$/);
    expect(el.style.width).toBe('123px');
    expect(el.getAttribute('aria-label')).toBe('Actions');
  });
});
