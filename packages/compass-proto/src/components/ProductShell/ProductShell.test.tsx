import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { useOverlayRoot } from '../OverlayRoot';
import { ProductRail } from '../ProductRail';
import ProductShell from './ProductShell';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;
function render(ui: React.ReactElement) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(ui));
  return container;
}
afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
});

const rail = (
  <ProductRail items={[{ id: 'channels', label: 'Channels', icon: <svg /> }]} />
);

describe('ProductShell', () => {
  it('renders the rail, sidebar and main content with no team sidebar', () => {
    const c = render(
      <ProductShell
        productRail={rail}
        sidebar={<div data-testid="sidebar" />}
        trailing={<aside data-testid="trailing" />}
      >
        <div data-testid="main" />
      </ProductShell>,
    );
    expect(c.querySelector('nav[aria-label="Products"]')).not.toBeNull();
    expect(c.querySelector('[data-testid="sidebar"]')).not.toBeNull();
    expect(c.querySelector('[data-testid="main"]')).not.toBeNull();
    expect(c.querySelector('[data-testid="trailing"]')).not.toBeNull();
    expect(c.querySelector('[aria-label="Add team"]')).toBeNull();
  });

  it('omits the sidebar column when none is given', () => {
    const c = render(<ProductShell productRail={rail} />);
    expect(c.querySelector('[class*="channels-sidebar"]')).toBeNull();
  });

  it('hides the Global Header product name, unless asked to show it', () => {
    const hidden = render(<ProductShell productRail={rail} product="boards" />);
    expect(hidden.querySelector('header')!.textContent).not.toContain('Boards');
    act(() => root?.unmount());
    const shown = render(
      <ProductShell
        productRail={rail}
        product="boards"
        globalHeaderProps={{ showProductBranding: true }}
      />,
    );
    expect(shown.querySelector('header')!.textContent).toContain('Boards');
  });

  it('provides its root as the overlay root, so overlays stage in the frame', () => {
    let seen: HTMLElement | null | undefined;
    function Probe() {
      seen = useOverlayRoot();
      return <div data-testid="probe" />;
    }
    const c = render(<ProductShell productRail={rail} overlay={<Probe />} />);
    const shell = c.firstElementChild as HTMLElement;
    expect(seen).toBe(shell);
    expect(shell.contains(c.querySelector('[data-testid="probe"]'))).toBe(true);
  });

  it('follows the web app header: no navigator, 44px, overridable', () => {
    const c = render(
      <ProductShell
        productRail={rail}
        globalHeaderProps={{ siteName: 'Mattermost' }}
      />,
    );
    expect(c.querySelector('button[aria-label="Back"]')).toBeNull();
    expect(c.querySelector('header')!.className).toContain(
      'global-header--tall',
    );
    expect(
      c.querySelector('button[aria-label="Open product menu"]')!.textContent,
    ).toBe('Mattermost');
    act(() => root?.unmount());
    const withNavigator = render(
      <ProductShell
        productRail={rail}
        globalHeaderProps={{ showNavigator: true }}
      />,
    );
    expect(
      withNavigator.querySelector('button[aria-label="Back"]'),
    ).not.toBeNull();
  });
});
