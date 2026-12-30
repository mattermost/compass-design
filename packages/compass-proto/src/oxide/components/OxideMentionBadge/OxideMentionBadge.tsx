import { MentionBadge } from '@mattermost/compass-ui/components/mention-badge';
import { cx } from '../../utils/cx';
import styles from './OxideMentionBadge.module.scss';

export interface OxideMentionBadgeProps {
  count: number;
  /**
   * Compact jewel (22 tall, 11 bold) for channel rows, tiles, the Activity
   * tab and the team header. Off: the 24-tall jewel (12 bold) in the team
   * switcher sheet.
   */
  compact?: boolean;
  /** Urgent mention: error fill, white text. */
  urgent?: boolean;
  className?: string;
}

/**
 * Oxide mention jewel (MentionBadge.swift / MentionBadge.kt): a capsule in
 * the theme's mention colours, bold count, "99+" past 99. Compass
 * `MentionBadge` sized to Oxide's metrics; Compass's own sizes are smaller.
 */
export default function OxideMentionBadge({
  count,
  compact = true,
  urgent = false,
  className,
}: OxideMentionBadgeProps) {
  return (
    <MentionBadge
      count={count}
      className={cx(
        styles['oxide-mention-badge'],
        !compact && styles['oxide-mention-badge--regular'],
        urgent && styles['oxide-mention-badge--urgent'],
        className,
      )}
    />
  );
}
