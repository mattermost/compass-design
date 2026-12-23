import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import type { IconSize } from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import styles from './MentionBadge.module.scss';

/** Figma Mention Badge location context — controls color scheme. */
export type MentionBadgeLocation =
  | 'sidebar'
  | 'sidebar-plain'
  | 'menu-item'
  | 'content'
  /** @deprecated Use `'content'`. Renders identically. */
  | 'icon-button'
  /** @deprecated Use `'content'`. Renders identically. */
  | 'channel';

/** Figma Mention Badge size. */
export type MentionBadgeSize = 'small' | 'medium' | 'large';

const SIZE_CLASS: Record<MentionBadgeSize, string> = {
  small: styles['mention-badge--size-small'],
  medium: styles['mention-badge--size-medium'],
  large: styles['mention-badge--size-large'],
};

/** `sidebar` is the base style and has no modifier class. */
const LOCATION_CLASS: Record<MentionBadgeLocation, string> = {
  sidebar: '',
  'sidebar-plain': styles['mention-badge--location-sidebar-plain'],
  'menu-item': styles['mention-badge--location-menu-item'],
  content: styles['mention-badge--location-content'],
  // Deprecated aliases of `content`.
  'icon-button': styles['mention-badge--location-content'],
  channel: styles['mention-badge--location-content'],
};

const MENTION_BADGE_ICON_SIZE: Record<MentionBadgeSize, IconSize> = {
  small: '10',
  medium: '12',
  large: '12',
};

export interface MentionBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Optional CSS class name. */
  className?: string;
  /** Mention count. Displays as-is up to 99; shows "99+" above that. */
  count: number;
  /** Color context. Figma: Location. Default: Sidebar. Use `'content'` for normal content surfaces (thread rows, toolbar and app-bar icons) and `'sidebar-plain'` for counts with no background and sidebar text color. `'icon-button'` and `'channel'` are deprecated aliases of `'content'`. */
  location?: MentionBadgeLocation;
  /** Size variant. Figma: Size. Default: Medium. */
  size?: MentionBadgeSize;
  /** Highlights the badge with urgent styling. Ignored when `leadingIcon` is provided. Default: false. */
  urgent?: boolean;
  /** Optional leading icon — pass `<Icon glyph={<SomeIcon />} />`; MentionBadge provides the correct size via context (`"10"` for small, `"12"` for medium and large). Badges with a `leadingIcon` always render without a background color (`sidebar-plain`). */
  leadingIcon?: ReactNode;
  /** Accessible name. Default: `{count} mention(s)`. */
  formatLabel?: (count: number) => string;
}

const defaultFormatMentionLabel = (count: number) =>
  `${count} mention${count === 1 ? '' : 's'}`;

/**
 * Mention Badges show a numerical count of pending mentions. They appear next to channel
 * names in the sidebar, on app-bar icons, inline in menu items, and on center-channel lists
 * such as thread rows — small, high-contrast pills that pull the eye without dominating the
 * row.
 */
const MentionBadge = forwardRef<HTMLSpanElement, MentionBadgeProps>(
  function MentionBadge(
    {
      className = '',
      count,
      location = 'sidebar',
      size = 'medium',
      urgent = false,
      leadingIcon,
      formatLabel = defaultFormatMentionLabel,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) {
    const displayText = count > 99 ? '99+' : String(count);
    const digitCount = displayText.length; // 1, 2, or 3 (for "99+")
    const hasLeadingIcon = Boolean(leadingIcon);
    const effectiveLocation: MentionBadgeLocation = hasLeadingIcon
      ? 'sidebar-plain'
      : location;
    const isUrgent = urgent && !hasLeadingIcon;

    const rootClass = [
      styles['mention-badge'],
      SIZE_CLASS[size],
      styles[`mention-badge--digits-${digitCount}`],
      LOCATION_CLASS[effectiveLocation],
      isUrgent ? styles['mention-badge--urgent'] : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span
        {...rest}
        ref={ref}
        className={rootClass}
        aria-label={ariaLabel ?? formatLabel(count)}
      >
        {hasLeadingIcon && (
          <span className={styles['mention-badge__icon']} aria-hidden>
            <IconSlotContext.Provider
              value={{ size: MENTION_BADGE_ICON_SIZE[size] }}
            >
              {leadingIcon}
            </IconSlotContext.Provider>
          </span>
        )}
        {displayText}
      </span>
    );
  },
);

MentionBadge.displayName = 'MentionBadge';

export default MentionBadge;
