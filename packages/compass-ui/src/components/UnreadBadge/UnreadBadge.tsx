import styles from './UnreadBadge.module.scss';

export type UnreadBadgeSize = '6' | '8';

/** Where the dot sits — controls colour. Matches `MentionBadge` locations. */
export type UnreadBadgeLocation = 'sidebar' | 'content';

/** @deprecated Use `UnreadBadgeLocation` (`'team-icon'` → `'sidebar'`, `'icon-button'` → `'content'`). */
export type UnreadBadgeContext = 'team-icon' | 'icon-button';

export interface UnreadBadgeProps {
  /** Dot size in px. Default: 8. */
  size?: UnreadBadgeSize;
  /** Colour context. Default: `'sidebar'` (same fill as the sidebar MentionBadge). Use `'content'` for normal content surfaces (thread rows, toolbar and app-bar icons). */
  location?: UnreadBadgeLocation;
  /** @deprecated Use `location`. `'team-icon'` is `'sidebar'`, `'icon-button'` is `'content'`. Ignored when `location` is set. */
  context?: UnreadBadgeContext;
  /** Optional CSS class name. */
  className?: string;
  /** Accessible label. Default: "unread". */
  'aria-label'?: string;
}

const SIZE_CLASS: Record<UnreadBadgeSize, string> = {
  '6': styles['unread-badge--size-6'],
  '8': styles['unread-badge--size-8'],
};

const LOCATION_CLASS: Record<UnreadBadgeLocation, string> = {
  sidebar: styles['unread-badge--location-sidebar'],
  content: styles['unread-badge--location-content'],
};

const CONTEXT_TO_LOCATION: Record<UnreadBadgeContext, UnreadBadgeLocation> = {
  'team-icon': 'sidebar',
  'icon-button': 'content',
};

/**
 * The Unread Badge is a small dot that signals "something's new here" without specifying how
 * much. Reach for it when the count would be noisy, distracting, or simply isn't useful — a
 * Team has unread channels, an icon button has a new state, a tab has activity behind it.
 */
export default function UnreadBadge({
  'aria-label': ariaLabel = 'unread',
  className = '',
  context,
  location = context ? CONTEXT_TO_LOCATION[context] : 'sidebar',
  size = '8',
}: UnreadBadgeProps) {
  const rootClass = [
    styles['unread-badge'],
    SIZE_CLASS[size],
    LOCATION_CLASS[location],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={rootClass} role="status" aria-label={ariaLabel} />;
}
