import type { HTMLAttributes, ReactNode } from 'react';
import PinOutlineIcon from '@mattermost/compass-icons/components/pin-outline';
import BookmarkOutlineIcon from '@mattermost/compass-icons/components/bookmark-outline';
import Icon from '@/components/Icon/Icon';
import styles from './PinnedSavedIndicators.module.scss';

export interface PinnedSavedIndicatorsProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional CSS class on the root. */
  className?: string;
  /**
   * Accessible name for the row. Default: "Pinned and Saved" when both show,
   * otherwise the visible label of the one that does (string labels) — "Pinned" or "Saved".
   */
  'aria-label'?: string;
  /** Show the Pinned icon and label. Default: true. */
  pinned?: boolean;
  /** Show the Saved icon and label. Default: true. With both `pinned` and `saved` false, nothing renders. */
  saved?: boolean;
  /** Default: "Pinned". */
  pinnedLabel?: ReactNode;
  /** Default: "Saved". */
  savedLabel?: ReactNode;
}

/**
 * Pinned + Saved row shown above a message when applicable (Patterns — Message).
 */
export default function PinnedSavedIndicators({
  className = '',
  'aria-label': ariaLabelProp,
  pinned = true,
  saved = true,
  pinnedLabel = 'Pinned',
  savedLabel = 'Saved',
  ...rest
}: PinnedSavedIndicatorsProps) {
  if (!pinned && !saved) return null;

  const rootClass = [styles['pinned-saved-indicators'], className]
    .filter(Boolean)
    .join(' ');

  const single = pinned ? pinnedLabel : savedLabel;
  const ariaLabel =
    ariaLabelProp ??
    (pinned && saved
      ? 'Pinned and Saved'
      : typeof single === 'string'
        ? single
        : pinned
          ? 'Pinned'
          : 'Saved');

  return (
    <div {...rest} className={rootClass} aria-label={ariaLabel}>
      <div className={styles['pinned-saved-indicators__icons']}>
        {pinned && <Icon size="12" glyph={<PinOutlineIcon />} aria-hidden />}
        {saved && (
          <Icon size="12" glyph={<BookmarkOutlineIcon />} aria-hidden />
        )}
      </div>
      <div className={styles['pinned-saved-indicators__labels']}>
        {pinned && (
          <span className={styles['pinned-saved-indicators__label']}>
            {pinnedLabel}
          </span>
        )}
        {pinned && saved && (
          <span className={styles['pinned-saved-indicators__sep']} aria-hidden>
            •
          </span>
        )}
        {saved && (
          <span className={styles['pinned-saved-indicators__label']}>
            {savedLabel}
          </span>
        )}
      </div>
    </div>
  );
}
