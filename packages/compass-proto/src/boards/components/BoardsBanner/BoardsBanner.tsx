import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './BoardsBanner.module.scss';

export interface BoardsBannerProps {
  /** `warning` for a read-only board; `default` for notices over a view. */
  tone?: 'default' | 'warning';
  children: ReactNode;
}

/**
 * A strip of text over a view (the plugin's `.boards-banner`): "No cards
 * yet…", the calendar's cards without a date, or a read-only warning.
 */
export function BoardsBanner({
  tone = 'default',
  children,
}: BoardsBannerProps) {
  return (
    <div
      className={cx(
        styles['boards-banner'],
        tone === 'warning' && styles['boards-banner--warning'],
      )}
      role={tone === 'warning' ? 'alert' : undefined}
    >
      {children}
    </div>
  );
}
