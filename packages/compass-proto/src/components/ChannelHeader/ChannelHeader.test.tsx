import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import ChannelHeader from './ChannelHeader';

describe('ChannelHeader', () => {
  it('shows Open in new window only when onPopoutClick is given, before the info button', () => {
    const onPopoutClick = vi.fn();
    const { container } = render(
      <ChannelHeader name="Town Square" onPopoutClick={onPopoutClick} />,
    );
    const popout = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Open in new window"]',
    )!;
    expect(popout).not.toBeNull();
    const info = container.querySelector('button[aria-label="Channel info"]')!;
    expect(popout.compareDocumentPosition(info)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    click(popout);
    expect(onPopoutClick).toHaveBeenCalledTimes(1);

    const { container: plain } = render(<ChannelHeader name="Town Square" />);
    expect(
      plain.querySelector('button[aria-label="Open in new window"]'),
    ).toBeNull();
  });

  it('shows the Add a channel header placeholder only when there is no description', () => {
    const onAddHeaderClick = vi.fn();
    const { container } = render(
      <ChannelHeader
        name="Town Square"
        headerPlaceholder
        onAddHeaderClick={onAddHeaderClick}
      />,
    );
    const button = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Add a channel header',
    )!;
    expect(button).toBeDefined();
    click(button);
    expect(onAddHeaderClick).toHaveBeenCalledTimes(1);

    const { container: described } = render(
      <ChannelHeader
        name="Town Square"
        description="Team-wide"
        headerPlaceholder
      />,
    );
    expect(described.textContent).toContain('Team-wide');
    expect(described.textContent).not.toContain('Add a channel header');
  });
});
