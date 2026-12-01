import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import UserAvatar from './UserAvatar';
import type { UserAvatarSize } from './UserAvatar';

function fireError(img: Element) {
  act(() => {
    img.dispatchEvent(new Event('error'));
  });
}

describe('UserAvatar image failure', () => {
  it('shows initials and marks the root when the image fails to load', () => {
    const onError = vi.fn();
    const { container } = render(
      <UserAvatar alt="Sofia Bauer" src="/missing.png" onError={onError} />,
    );
    const root = container.firstElementChild!;
    expect(root.hasAttribute('data-image-failed')).toBe(false);

    fireError(container.querySelector('img')!);

    expect(onError).toHaveBeenCalledTimes(1);
    expect(container.querySelector('img')).toBeNull();
    expect(root.getAttribute('data-image-failed')).toBe('true');
    expect(root.textContent).toBe('So');
  });

  it('tries a new src after one failed', () => {
    const { container, rerender } = render(
      <UserAvatar alt="Sofia Bauer" src="/missing.png" />,
    );
    fireError(container.querySelector('img')!);
    rerender(<UserAvatar alt="Sofia Bauer" src="/other.png" />);
    expect(container.querySelector('img')).not.toBeNull();
    expect(container.firstElementChild!.hasAttribute('data-image-failed')).toBe(
      false,
    );
  });
});

describe('UserAvatar status badge size', () => {
  const badgeClass = (size: UserAvatarSize) => {
    const { container } = render(
      <UserAvatar alt="Sofia Bauer" size={size} status="online" />,
    );
    return container.querySelector('[class*="status-badge--size-"]')?.className;
  };

  it('shows no status badge on avatars under 20px, whatever the status', () => {
    for (const size of ['12', '16'] as const) {
      for (const status of [true, 'online', 'away', 'offline'] as const) {
        const { container } = render(
          <UserAvatar alt="Sofia Bauer" size={size} status={status} />,
        );
        expect(container.querySelector('[class*="status-badge"]')).toBeNull();
      }
    }
  });

  it('uses xx-small at 20–28px, x-small at 32–48px, small at 50–72px, medium at 80–120px and large at 128px', () => {
    for (const size of ['20', '24', '28'] as const) {
      expect(badgeClass(size)).toMatch(/size-xx-small/);
    }
    for (const size of ['32', '36', '40', '48'] as const) {
      expect(badgeClass(size)).toMatch(/size-x-small/);
    }
    for (const size of ['50', '56', '64', '72'] as const) {
      expect(badgeClass(size)).toMatch(/size-small/);
    }
    for (const size of ['80', '96', '120'] as const) {
      expect(badgeClass(size)).toMatch(/size-medium/);
    }
    expect(badgeClass('128')).toMatch(/size-large/);
  });
});

describe('UserAvatar ref', () => {
  it('points at the root element for an image and for the fallback', () => {
    const ref = { current: null as HTMLDivElement | null };
    const { container, rerender } = render(
      <UserAvatar alt="Sofia Bauer" src="/a.png" ref={ref} />,
    );
    expect(ref.current).toBe(container.firstElementChild);
    rerender(<UserAvatar alt="Sofia Bauer" ref={ref} />);
    expect(ref.current).toBe(container.firstElementChild);
  });
});
