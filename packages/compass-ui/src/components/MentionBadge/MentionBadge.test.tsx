import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import Icon from '@/components/Icon/Icon';
import iconStyles from '@/components/Icon/Icon.module.scss';
import MentionBadge from './MentionBadge';
import type { MentionBadgeSize } from './MentionBadge';
import styles from './MentionBadge.module.scss';

const ICON_SIZE_CLASS: Record<MentionBadgeSize, string> = {
  small: iconStyles['icon--size-10'],
  medium: iconStyles['icon--size-12'],
  large: iconStyles['icon--size-12'],
};

describe('MentionBadge', () => {
  it('defaults to medium size', () => {
    const { container } = render(<MentionBadge count={3} />);
    const badge = container.querySelector('span');
    expect(
      badge?.classList.contains(styles['mention-badge--size-medium']),
    ).toBe(true);
  });

  it('renders count up to 99 and caps above 99 as 99+', () => {
    const { container, rerender } = render(<MentionBadge count={1} />);
    const badge = container.querySelector('span');
    expect(badge?.textContent).toBe('1');
    expect(badge?.getAttribute('aria-label')).toBe('1 mention');

    rerender(<MentionBadge count={99} />);
    expect(badge?.textContent).toBe('99');
    expect(badge?.getAttribute('aria-label')).toBe('99 mentions');

    rerender(<MentionBadge count={120} />);
    expect(badge?.textContent).toBe('99+');
    expect(badge?.getAttribute('aria-label')).toBe('120 mentions');
  });

  it('applies urgent modifier when urgent is true', () => {
    const { container, rerender } = render(<MentionBadge count={3} />);
    const badge = container.querySelector('span');
    expect(badge?.classList.contains(styles['mention-badge--urgent'])).toBe(
      false,
    );

    rerender(<MentionBadge count={3} urgent />);
    expect(badge?.classList.contains(styles['mention-badge--urgent'])).toBe(
      true,
    );
  });

  it('supports sidebar-plain location with no background and sidebar text color', () => {
    const { container } = render(
      <MentionBadge count={3} location="sidebar-plain" />,
    );
    const badge = container.querySelector('span');
    expect(
      badge?.classList.contains(
        styles['mention-badge--location-sidebar-plain'],
      ),
    ).toBe(true);
  });

  it('keeps urgent styling on sidebar-plain badges without a leading icon', () => {
    const { container } = render(
      <MentionBadge count={3} location="sidebar-plain" urgent />,
    );
    const badge = container.querySelector('span');
    expect(badge?.classList.contains(styles['mention-badge--urgent'])).toBe(
      true,
    );
  });

  it('enforces no background (sidebar-plain) whenever leadingIcon is provided', () => {
    const { container } = render(
      <MentionBadge
        count={2}
        location="content"
        urgent
        leadingIcon={<Icon glyph={<svg data-testid="glyph" />} />}
      />,
    );
    const badge = container.querySelector('span');
    expect(
      badge?.classList.contains(
        styles['mention-badge--location-sidebar-plain'],
      ),
    ).toBe(true);
    expect(
      badge?.classList.contains(styles['mention-badge--location-content']),
    ).toBe(false);
    expect(badge?.classList.contains(styles['mention-badge--urgent'])).toBe(
      false,
    );
  });

  it.each<MentionBadgeSize>(['small', 'medium', 'large'])(
    'sizes the leading icon for %s badges via context',
    (size) => {
      const { container } = render(
        <MentionBadge
          count={2}
          size={size}
          leadingIcon={<Icon glyph={<svg data-testid="glyph" />} />}
        />,
      );
      const iconWrapper = container.querySelector(
        `.${styles['mention-badge__icon']}`,
      );
      expect(iconWrapper?.getAttribute('aria-hidden')).toBe('true');
      const iconRoot = iconWrapper?.querySelector(`.${iconStyles['icon']}`);
      expect(iconRoot?.classList.contains(ICON_SIZE_CLASS[size])).toBe(true);
      expect(
        iconWrapper?.querySelector('[data-testid="glyph"]'),
      ).not.toBeNull();
    },
  );

  it('omits the icon wrapper when leadingIcon is unset', () => {
    const { container } = render(<MentionBadge count={2} />);
    expect(
      container.querySelector(`.${styles['mention-badge__icon']}`),
    ).toBeNull();
  });

  it('does not render a falsy-but-valid leadingIcon as text', () => {
    const { container } = render(<MentionBadge count={2} leadingIcon={0} />);
    const badge = container.querySelector('span');
    expect(badge?.textContent).toBe('2');
    expect(
      container.querySelector(`.${styles['mention-badge__icon']}`),
    ).toBeNull();
  });

  it('forwards ref to the root <span> element', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<MentionBadge ref={ref} count={5} />);
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current?.textContent).toBe('5');
  });

  it('passes through HTML attributes such as id, data-testid, and event handlers', () => {
    const onMouseEnter = vi.fn();
    const { container } = render(
      <MentionBadge
        count={4}
        id="unreadMentions"
        data-testid="scheduled-post-badge"
        onMouseEnter={onMouseEnter}
      />,
    );
    const badge = container.querySelector('span');
    expect(badge?.id).toBe('unreadMentions');
    expect(badge?.getAttribute('data-testid')).toBe('scheduled-post-badge');
    badge?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  it('sets displayName', () => {
    expect(MentionBadge.displayName).toBe('MentionBadge');
  });

  it.each(['icon-button', 'channel'] as const)(
    'treats deprecated location "%s" as content',
    (location) => {
      const { container } = render(
        <MentionBadge count={2} location={location} />,
      );
      expect(
        container
          .querySelector('span')
          ?.classList.contains(styles['mention-badge--location-content']),
      ).toBe(true);
    },
  );
});
