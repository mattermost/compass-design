import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './BoardsBanner.module.scss';

export interface BoardsBannerProps {
  /** `warning` for a read-only board; `default` for notices over a view. */
  tone?: 'default' | 'warning';
  /** The plugin's `.boards-banner--filtered`: the text and its Clear buttons in a row, announced as a status. */
  filtered?: boolean;
  children: ReactNode;
}

/**
 * A strip of text over a view (the plugin's `.boards-banner`): "No cards
 * yet…", the calendar's cards without a date, or a read-only warning.
 */
export function BoardsBanner({
  tone = 'default',
  filtered = false,
  children,
}: BoardsBannerProps) {
  return (
    <div
      className={cx(
        styles['boards-banner'],
        tone === 'warning' && styles['boards-banner--warning'],
        filtered && styles['boards-banner--filtered'],
      )}
      role={tone === 'warning' ? 'alert' : filtered ? 'status' : undefined}
    >
      {children}
    </div>
  );
}
