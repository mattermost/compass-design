import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import GlobalHeader from './GlobalHeader';

const button = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);

describe('GlobalHeader', () => {
  it('shows Back and Forward by default and hides them with showNavigator={false}', () => {
    const { container, rerender } = render(<GlobalHeader />);
    expect(button(container, 'Back')).not.toBeNull();
    expect(button(container, 'Forward')).not.toBeNull();
    rerender(<GlobalHeader showNavigator={false} />);
    expect(button(container, 'Back')).toBeNull();
    expect(button(container, 'Forward')).toBeNull();
  });

  it('turns the product switcher into the web app’s product menu button with siteName', () => {
    const onProductSwitcherClick = vi.fn();
    const { container, rerender } = render(
      <GlobalHeader
        siteName="Mattermost"
        onProductSwitcherClick={onProductSwitcherClick}
      />,
    );
    expect(button(container, 'Product switcher')).toBeNull();
    const menu = button(container, 'Open product menu')!;
    expect(menu.textContent).toBe('Mattermost');
    expect(menu.querySelector('svg')).not.toBeNull();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    click(menu);
    expect(onProductSwitcherClick).toHaveBeenCalledTimes(1);

    rerender(<GlobalHeader />);
    expect(button(container, 'Open product menu')).toBeNull();
    expect(button(container, 'Product switcher')).not.toBeNull();
  });

  it('uses the web app’s 18px search glyph only when tall', () => {
    const glyph = (container: HTMLElement) =>
      container
        .querySelector('[class*="global-header__search-icon"] svg')
        ?.getAttribute('width');
    const { container, rerender } = render(<GlobalHeader tall />);
    expect(glyph(container)).toBe('18');
    rerender(<GlobalHeader />);
    expect(glyph(container)).not.toBe('18');
  });

  it('is 44px tall only when asked', () => {
    const { container, rerender } = render(<GlobalHeader />);
    const header = () => container.querySelector('header')!;
    expect(header().className).not.toContain('global-header--tall');
    rerender(<GlobalHeader tall />);
    expect(header().className).toContain('global-header--tall');
  });
});
