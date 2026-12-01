import type { ElementType } from 'react';
import CheckCircleIcon from '@mattermost/compass-icons/components/check-circle';
import CircleOutlineIcon from '@mattermost/compass-icons/components/circle-outline';
import ClockIcon from '@mattermost/compass-icons/components/clock';
import MinusCircleIcon from '@mattermost/compass-icons/components/minus-circle';
import { toKebab } from '@/utils/string';
import { SVG_SIZE_MAP } from '../Icon/Icon';
import type { IconSize } from '../Icon/Icon';
import styles from './StatusBadge.module.scss';

/** Figma Status Badge size. */
export type StatusBadgeSize =
  | 'xx-small'
  | 'x-small'
  | 'small'
  | 'medium'
  | 'large'
  | 'x-large';

/** Figma Status Badge status variant. */
export type StatusBadgeStatus =
  | 'online'
  | 'away'
  | 'do-not-disturb'
  | 'offline';

export interface StatusBadgeProps {
  /** Optional CSS class name. */
  className?: string;
  /** Size variant. Figma: Size. Default: X-Small. */
  size?: StatusBadgeSize;
  /** Status variant. Figma: Status. Default: Online. */
  status?: StatusBadgeStatus;
  /** Accessible name for the badge. Defaults to the `status` value; pass a translated string. */
  label?: string;
}

/**
 * Glyph container size (Icon scale) per StatusBadge size — Figma. The SVG is drawn at
 * `SVG_SIZE_MAP[size]`, like `Icon`, so the circle's visible diameter equals the container
 * size instead of being inset by the compass-icons clear-space padding.
 */
const BADGE_GLYPH_SIZE: Record<StatusBadgeSize, IconSize> = {
  'xx-small': '10',
  'x-small': '12',
  small: '16',
  medium: '20',
  large: '28',
  'x-large': '32',
};

/** Compass icon component per status variant. */
const GLYPH_COMPONENT: Record<StatusBadgeStatus, ElementType> = {
  online: CheckCircleIcon,
  away: ClockIcon,
  'do-not-disturb': MinusCircleIcon,
  offline: CircleOutlineIcon,
};

/**
 * A Status Badge tells you whether someone is reachable. It pairs with an avatar or username
 * so a glance is enough to know if a teammate is online, focused, away, or signed out.
 */
export default function StatusBadge({
  className = '',
  size = 'x-small',
  status = 'online',
  label,
}: StatusBadgeProps) {
  const sizeClass = styles[`status-badge--size-${toKebab(size)}`];
  const statusClass = styles[`status-badge--status-${toKebab(status)}`];
  const rootClass = [styles['status-badge'], sizeClass, statusClass, className]
    .filter(Boolean)
    .join(' ');

  const iconSizePx = SVG_SIZE_MAP[BADGE_GLYPH_SIZE[size]];
  const GlyphIcon = GLYPH_COMPONENT[status];

  return (
    <span className={rootClass} role="img" aria-label={label ?? status}>
      <span className={styles['status-badge__glyph']}>
        <GlyphIcon size={iconSizePx} />
      </span>
    </span>
  );
}
