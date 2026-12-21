import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import type { IconSize } from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import { toKebab } from '@/utils/string';
import styles from './MentionBadge.module.scss';

/** Figma Mention Badge location context — controls color scheme. */
export type MentionBadgeLocation =
  | 'sidebar'
  | 'sidebar-plain'
  | 'menu-item'
  | 'icon-button'
  | 'channel';

/** Figma Mention Badge size. */
export type MentionBadgeSize = 'small' | 'medium' | 'large';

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
  /** Color context. Figma: Location. Default: Sidebar. Use `'sidebar-plain'` for counts with no background and sidebar text color. */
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
      styles[`mention-badge--size-${toKebab(size)}`],
      styles[`mention-badge--digits-${digitCount}`],
      effectiveLocation !== 'sidebar'
        ? styles[`mention-badge--location-${toKebab(effectiveLocation)}`]
        : '',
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
