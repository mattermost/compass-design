import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import MobileNavigationBar from './MobileNavigationBar';

describe('MobileNavigationBar', () => {
  it('renders a Start call button instead of Search and calls onCallClick', () => {
    const onCallClick = vi.fn();
    const { container } = render(
      <MobileNavigationBar
        variant="channel"
        name="UX Design"
        memberCount={12}
        onCallClick={onCallClick}
      />,
    );

    expect(container.querySelector('button[aria-label="Search"]')).toBeNull();

    const callButton = container.querySelector(
      'button[aria-label="Start call"]',
    );
    expect(callButton).not.toBeNull();
    click(callButton!);
    expect(onCallClick).toHaveBeenCalledTimes(1);
  });

  it('wires Back and More options actions', () => {
    const onBackClick = vi.fn();
    const onMoreClick = vi.fn();
    const { container } = render(
      <MobileNavigationBar
        name="Town Square"
        onBackClick={onBackClick}
        onMoreClick={onMoreClick}
      />,
    );

    const backButton = container.querySelector('button[aria-label="Back"]');
    const moreButton = container.querySelector(
      'button[aria-label="More options"]',
    );
    expect(backButton).not.toBeNull();
    expect(moreButton).not.toBeNull();

    click(backButton!);
    click(moreButton!);

    expect(onBackClick).toHaveBeenCalledTimes(1);
    expect(onMoreClick).toHaveBeenCalledTimes(1);
  });
});
