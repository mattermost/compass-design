import { describe, expect, it } from 'vitest';
import { render } from '@/test-utils/render';
import { SVG_SIZE_MAP } from '../Icon/iconSlot';
import StatusBadge from './StatusBadge';
import type { StatusBadgeSize, StatusBadgeStatus } from './StatusBadge';

/** StatusBadge size → Icon container size its glyph uses. */
const GLYPH_ICON_SIZE = {
  'xx-small': '10',
  'x-small': '12',
  small: '16',
  medium: '20',
  large: '28',
  'x-large': '32',
} as const satisfies Record<StatusBadgeSize, keyof typeof SVG_SIZE_MAP>;

describe('StatusBadge', () => {
  it.each(Object.entries(GLYPH_ICON_SIZE))(
    'draws the %s glyph SVG at the Icon SVG size, like Icon does',
    (size, iconSize) => {
      const { container } = render(
        <StatusBadge size={size as StatusBadgeSize} />,
      );
      const svg = container.querySelector('svg');
      const expected = String(
        SVG_SIZE_MAP[iconSize as keyof typeof SVG_SIZE_MAP],
      );
      expect(svg?.getAttribute('width')).toBe(expected);
      expect(svg?.getAttribute('height')).toBe(expected);
    },
  );

  it.each(['online', 'away', 'do-not-disturb', 'offline'] as const)(
    'exposes the %s status as an image with an accessible name',
    (status: StatusBadgeStatus) => {
      const { container } = render(<StatusBadge status={status} />);
      expect(
        container.querySelector('[role="img"]')?.getAttribute('aria-label'),
      ).toBe(status);
    },
  );

  it('uses a translated label when one is passed', () => {
    const { container } = render(<StatusBadge label="En ligne" />);
    expect(
      container.querySelector('[role="img"]')?.getAttribute('aria-label'),
    ).toBe('En ligne');
  });
});
