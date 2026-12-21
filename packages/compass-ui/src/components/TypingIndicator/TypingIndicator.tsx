import type { HTMLAttributes, ReactNode } from 'react';
import { mergeClassNames } from '@/utils/props';
import styles from './TypingIndicator.module.scss';

export type TypingIndicatorSize = 'small' | 'medium';
export type TypingIndicatorAppearance = 'default' | 'inverted';

export interface TypingIndicatorProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  /**
   * Visible text next to the dots, e.g. "Alice is typing". Pass translated
   * content; Compass does not compose the sentence. When omitted, only the dots
   * are drawn and `typingLabel` is announced instead.
   */
  label?: ReactNode;
  /**
   * Screen-reader text used when no `label` is passed. Default: "Typing".
   */
  typingLabel?: ReactNode;
  /**
   * `small` halves the dots, gaps and wave height for tight spaces. Default: `medium`.
   */
  size?: TypingIndicatorSize;
  /**
   * `'default'` | `'inverted'` (for use on sidebar / dark chrome surfaces). Default: `'default'`.
   */
  appearance?: TypingIndicatorAppearance;
  /**
   * When `true`, the parent already announces the state. Drops `role="status"` and the
   * `typingLabel` text; a passed `label` stays visible but is hidden from assistive tech.
   */
  'aria-hidden'?: boolean | 'true' | 'false';
}

/**
 * A Typing Indicator tells people in a conversation that someone is composing a message. It
 * is quiet, lightweight, and disappears as soon as the message sends or the person stops
 * typing.
 */
export default function TypingIndicator({
  label,
  typingLabel = 'Typing',
  size = 'medium',
  appearance = 'default',
  className,
  'aria-hidden': ariaHidden,
  ...rest
}: TypingIndicatorProps) {
  const isDecorative = ariaHidden === true || ariaHidden === 'true';

  return (
    <span
      {...rest}
      aria-hidden={ariaHidden}
      role={isDecorative ? undefined : 'status'}
      className={mergeClassNames(
        styles['typing-indicator'],
        styles[`typing-indicator--${size}`],
        appearance === 'inverted' && styles['typing-indicator--inverted'],
        className,
      )}
    >
      <span className={styles['typing-indicator__dots']} aria-hidden="true">
        <span className={styles['typing-indicator__dot']} />
        <span className={styles['typing-indicator__dot']} />
        <span className={styles['typing-indicator__dot']} />
      </span>
      {label != null ? (
        <span className={styles['typing-indicator__label']}>{label}</span>
      ) : (
        !isDecorative && (
          <span className={styles['typing-indicator__hint']}>
            {typingLabel}
          </span>
        )
      )}
    </span>
  );
}
