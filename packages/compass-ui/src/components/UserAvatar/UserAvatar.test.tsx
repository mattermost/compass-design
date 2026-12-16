import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test-utils/render';
import UserAvatar, { USER_AVATAR_FALLBACK_COLORS } from './UserAvatar';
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

  it('uses xx-small at 20–28px, x-small at 32–40px, small at 48–72px, medium at 80–120px and large at 128px', () => {
    for (const size of ['20', '24', '28'] as const) {
      expect(badgeClass(size)).toMatch(/size-xx-small/);
    }
    for (const size of ['32', '36', '40'] as const) {
      expect(badgeClass(size)).toMatch(/size-x-small/);
    }
    for (const size of ['48', '50', '56', '64', '72'] as const) {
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

describe('UserAvatar semantic fallbacks', () => {
  it('hashes names deterministically across the 12 semantic fallback colours', () => {
    const seen = new Set<string>();
    const names = [
      'Aiko Tan',
      'Arjun Patel',
      'Darius Cole',
      'David Liang',
      'Emma Novak',
      'Ethan Brooks',
      'Isabella Cruz',
      'Leila Haddad',
      'Leonard Riley',
      'Lukas Meyer',
      'Marco Rinaldi',
      'Sofia Bauer',
      'Danielle Okoro',
      'Nadia Hassan',
      'Owen Park',
      'Priya Nair',
    ];

    for (const name of names) {
      const first = render(<UserAvatar alt={name} name={name} />);
      const second = render(<UserAvatar alt={name} name={name} />);
      const firstClass =
        first.container.querySelector('[role="img"]')!.className;
      const secondClass =
        second.container.querySelector('[role="img"]')!.className;
      expect(firstClass).toBe(secondClass);

      const match = firstClass.match(/user-avatar__fallback--([a-z]+)/);
      expect(match).not.toBeNull();
      expect(USER_AVATAR_FALLBACK_COLORS).toContain(match![1]);
      seen.add(match![1]!);
    }

    expect(seen.size).toBeGreaterThanOrEqual(6);
  });

  it('keeps the legacy purple fallbackColor mapped to a fill', () => {
    const { container } = render(
      <UserAvatar alt="Sofia Bauer" fallbackColor="purple" />,
    );
    const fallback = container.querySelector('[role="img"]')!;
    expect(fallback.className).toContain('user-avatar__fallback--purple');
  });

  it('applies each explicit semantic fallbackColor modifier', () => {
    for (const color of USER_AVATAR_FALLBACK_COLORS) {
      const { container } = render(
        <UserAvatar alt="Sofia Bauer" fallbackColor={color} />,
      );
      const fallback = container.querySelector('[role="img"]')!;
      expect(fallback.className).toContain(`user-avatar__fallback--${color}`);
    }
  });

  it('applies or omits the 1px outline when fallbackOutline is forced', () => {
    const { container, rerender } = render(
      <UserAvatar alt="Sofia Bauer" fallbackOutline={true} />,
    );
    expect(
      container
        .querySelector('[role="img"]')!
        .getAttribute('data-fallback-outlined'),
    ).toBe('true');

    rerender(<UserAvatar alt="Sofia Bauer" fallbackOutline={false} />);
    expect(
      container
        .querySelector('[role="img"]')!
        .hasAttribute('data-fallback-outlined'),
    ).toBe(false);
  });

  it('auto-applies the 1px outline when computed fill contrast vs surface is < 3:1', () => {
    const origGetComputedStyle = window.getComputedStyle;
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((el: Element) => {
        const base = origGetComputedStyle(el);
        if (el.getAttribute('role') === 'img') {
          return {
            ...base,
            backgroundColor: 'rgb(99, 105, 126)',
          } as CSSStyleDeclaration;
        }
        if ((el as HTMLElement).dataset?.surface === 'midtone') {
          return {
            ...base,
            backgroundColor: 'rgb(119, 123, 136)',
          } as CSSStyleDeclaration;
        }
        if ((el as HTMLElement).dataset?.surface === 'white') {
          return {
            ...base,
            backgroundColor: 'rgb(255, 255, 255)',
          } as CSSStyleDeclaration;
        }
        return {
          ...base,
          backgroundColor: 'rgba(0, 0, 0, 0)',
        } as CSSStyleDeclaration;
      });

    try {
      const lowContrast = render(
        <div data-surface="midtone">
          <UserAvatar alt="Darius Cole" fallbackColor="neutral" />
        </div>,
      );
      expect(
        lowContrast.container
          .querySelector('[role="img"]')!
          .getAttribute('data-fallback-outlined'),
      ).toBe('true');

      const highContrast = render(
        <div data-surface="white">
          <UserAvatar alt="Darius Cole" fallbackColor="neutral" />
        </div>,
      );
      expect(
        highContrast.container
          .querySelector('[role="img"]')!
          .hasAttribute('data-fallback-outlined'),
      ).toBe(false);
    } finally {
      spy.mockRestore();
    }
  });

  it('composites translucent ancestor backgrounds over the opaque surface behind them', () => {
    const origGetComputedStyle = window.getComputedStyle;
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((el: Element) => {
        const base = origGetComputedStyle(el);
        if (el.getAttribute('role') === 'img') {
          return {
            ...base,
            backgroundColor: 'rgb(99, 105, 126)',
          } as CSSStyleDeclaration;
        }
        if ((el as HTMLElement).dataset?.surface === 'translucent') {
          return {
            ...base,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          } as CSSStyleDeclaration;
        }
        if ((el as HTMLElement).dataset?.surface === 'white') {
          return {
            ...base,
            backgroundColor: 'rgb(255, 255, 255)',
          } as CSSStyleDeclaration;
        }
        return {
          ...base,
          backgroundColor: 'rgba(0, 0, 0, 0)',
        } as CSSStyleDeclaration;
      });

    try {
      const { container } = render(
        <div data-surface="white">
          <div data-surface="translucent">
            <UserAvatar alt="Darius Cole" fallbackColor="neutral" />
          </div>
        </div>,
      );
      expect(
        container
          .querySelector('[role="img"]')!
          .getAttribute('data-fallback-outlined'),
      ).toBe('true');
    } finally {
      spy.mockRestore();
    }
  });

  it('re-evaluates auto outline when an ancestor surface attribute changes', async () => {
    const origGetComputedStyle = window.getComputedStyle;
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((el: Element) => {
        const base = origGetComputedStyle(el);
        if (el.getAttribute('role') === 'img') {
          return {
            ...base,
            backgroundColor: 'rgb(99, 105, 126)',
          } as CSSStyleDeclaration;
        }
        if (el.classList.contains('surface-midtone')) {
          return {
            ...base,
            backgroundColor: 'rgb(119, 123, 136)',
          } as CSSStyleDeclaration;
        }
        if (el.classList.contains('surface-white')) {
          return {
            ...base,
            backgroundColor: 'rgb(255, 255, 255)',
          } as CSSStyleDeclaration;
        }
        return {
          ...base,
          backgroundColor: 'rgba(0, 0, 0, 0)',
        } as CSSStyleDeclaration;
      });

    try {
      const { container } = render(
        <div className="surface-white">
          <UserAvatar alt="Darius Cole" fallbackColor="neutral" />
        </div>,
      );
      const wrapper = container.firstElementChild as HTMLElement;
      const fallback = container.querySelector('[role="img"]')!;
      expect(fallback.hasAttribute('data-fallback-outlined')).toBe(false);

      await act(async () => {
        wrapper.className = 'surface-midtone';
        await Promise.resolve();
      });

      expect(fallback.getAttribute('data-fallback-outlined')).toBe('true');
    } finally {
      spy.mockRestore();
    }
  });
});
