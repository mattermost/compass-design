import { act, createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import PortalMenu from './PortalMenu';

const MENU_HEIGHT = 274;

function renderAt(triggerTop: number) {
  const anchorRef = createRef<HTMLButtonElement>();
  render(
    <>
      <button ref={anchorRef} type="button">
        Trigger
      </button>
      <PortalMenu open anchorRef={anchorRef} label="Options" onClose={vi.fn()}>
        <button type="button">One</button>
      </PortalMenu>
    </>,
  );
  anchorRef.current!.getBoundingClientRect = () =>
    ({
      top: triggerTop,
      bottom: triggerTop + 40,
      left: 20,
      right: 220,
      width: 200,
      height: 40,
    }) as DOMRect;
  // Re-run placement now that the trigger has a position.
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
  return document.querySelector<HTMLElement>('[class*="portal-menu__layer"]')!;
}

describe('PortalMenu placement', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(
      MENU_HEIGHT,
    );
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(240);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(860);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens below the trigger when it fits', () => {
    const layer = renderAt(100);
    expect(layer.style.top).toBe('144px');
    expect(layer.style.getPropertyValue('--popover-transform-origin')).toBe(
      'top left',
    );
  });

  it('flips above the trigger instead of covering it when there is no room below', () => {
    const layer = renderAt(600);
    expect(layer.style.top).toBe(`${600 - 4 - MENU_HEIGHT}px`);
    expect(layer.style.getPropertyValue('--popover-transform-origin')).toBe(
      'bottom left',
    );
  });
});
