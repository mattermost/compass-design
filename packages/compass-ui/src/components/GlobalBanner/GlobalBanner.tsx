import type { ReactNode } from 'react';
import Button from '@/components/Button/Button';
import IconButton from '@/components/IconButton/IconButton';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import CloseIcon from '@mattermost/compass-icons/components/close';
import type { BuiltInButtonProps } from '@/utils/props';
import { mergeClassNames } from '@/utils/props';
import styles from './GlobalBanner.module.scss';

export type GlobalBannerType =
  | 'general'
  | 'warning'
  | 'danger'
  | 'info'
  | 'success';

export interface GlobalBannerProps {
  /** Optional CSS class name. */
  className?: string;
  /** The message text. Accepts translated nodes (e.g. `<FormattedMessage/>`). */
  message: ReactNode;
  /** Optional type for color-coding. Default: General. */
  type?: GlobalBannerType;
  /** Optional leading icon — pass `<Icon glyph={<SomeIcon />} />`; GlobalBanner provides the correct size via context. */
  leadingIcon?: ReactNode;
  /** Label for the optional action button. Accepts translated nodes. */
  actionLabel?: ReactNode;
  /** Callback when the action button is clicked. */
  onAction?: () => void;
  /** Called when dismiss button is clicked. When omitted, dismiss button is hidden. */
  onDismiss?: () => void;
  /** Accessible name for the dismiss button. Default: "Dismiss". */
  dismissLabel?: string;
  /** Extra attributes for the dismiss button (e.g. `data-testid`). */
  dismissButtonProps?: BuiltInButtonProps;
}

/**
 * Global Banners sit at the very top of the application and broadcast something every user
 * in the workspace needs to know — a maintenance window, an expiring licence, a connectivity
 * problem, an available update. They span the full width of the app and stay visible until
 * they're dismissed or the condition resolves.
 */
export default function GlobalBanner({
  className = '',
  message,
  type = 'general',
  leadingIcon,
  actionLabel,
  onAction,
  onDismiss,
  dismissLabel = 'Dismiss',
  dismissButtonProps,
}: GlobalBannerProps) {
  const typeClass =
    type !== 'general'
      ? styles[`global-banner--type-${type.toLowerCase()}`]
      : '';

  const rootClass = [styles['global-banner'], typeClass, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} role="banner">
      <div className={styles['global-banner__content']}>
        {leadingIcon != null && (
          <span className={styles['global-banner__icon']} aria-hidden>
            <IconSlotContext.Provider value={{ size: '16' }}>
              {leadingIcon}
            </IconSlotContext.Provider>
          </span>
        )}
        <span className={styles['global-banner__message']}>{message}</span>
        {actionLabel != null && (
          <Button
            className={styles['global-banner__action']}
            appearance="default"
            emphasis="tertiary"
            size="x-small"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        )}
      </div>
      {onDismiss != null && (
        <IconButton
          {...dismissButtonProps}
          className={mergeClassNames(
            styles['global-banner__dismiss'],
            dismissButtonProps?.className,
          )}
          aria-label={dismissLabel}
          size="small"
          icon={<Icon glyph={<CloseIcon />} size="16" />}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
