import type { HTMLAttributes, ReactNode } from 'react';
import Button from '@/components/Button/Button';
import IconButton from '@/components/IconButton/IconButton';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import InformationOutlineIcon from '@mattermost/compass-icons/components/information-outline';
import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import AlertCircleOutlineIcon from '@mattermost/compass-icons/components/alert-circle-outline';
import CheckCircleOutlineIcon from '@mattermost/compass-icons/components/check-circle-outline';
import CloseIcon from '@mattermost/compass-icons/components/close';
import type { BuiltInButtonProps } from '@/utils/props';
import { mergeClassNames } from '@/utils/props';
import styles from './SectionNotice.module.scss';

export type SectionNoticeType =
  | 'info'
  | 'warning'
  | 'danger'
  | 'success'
  | 'hint';

export interface SectionNoticeProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  /** Optional CSS class name. */
  className?: string;
  /** Type controls color-coding. Default: Info. */
  type?: SectionNoticeType;
  /** Optional leading icon. When omitted a default type icon is shown. Pass `<Icon glyph={<SomeIcon />} />` — SectionNotice provides the correct size via context. */
  icon?: ReactNode;
  /** Title / headline. Accepts translated nodes (e.g. `<FormattedMessage/>`). */
  title: ReactNode;
  /** Optional body description. */
  description?: ReactNode;
  /** Primary action button label. */
  primaryButtonLabel?: ReactNode;
  /** Primary action callback. */
  onPrimaryAction?: () => void;
  /** Disables the primary action button. */
  primaryActionDisabled?: boolean;
  /** Shows a spinner in the primary action button and disables it. */
  primaryActionLoading?: boolean;
  /** Secondary action button label. */
  secondaryButtonLabel?: ReactNode;
  /** Secondary action callback. */
  onSecondaryAction?: () => void;
  /** Disables the secondary action button. */
  secondaryActionDisabled?: boolean;
  /** Shows a spinner in the secondary action button and disables it. */
  secondaryActionLoading?: boolean;
  /** Called when dismiss (×) button is clicked. When omitted, dismiss button is hidden. */
  onDismiss?: () => void;
  /** Accessible name for the dismiss button. Default: "Dismiss". */
  dismissLabel?: string;
  /** Extra attributes for the dismiss button (e.g. `data-testid`). */
  dismissButtonProps?: BuiltInButtonProps;
}

const DEFAULT_ICONS: Record<SectionNoticeType, ReactNode> = {
  info: <Icon size="20" glyph={<InformationOutlineIcon />} />,
  warning: <Icon size="20" glyph={<AlertCircleOutlineIcon />} />,
  danger: <Icon size="20" glyph={<AlertOutlineIcon />} />,
  success: <Icon size="20" glyph={<CheckCircleOutlineIcon />} />,
  hint: <Icon size="20" glyph={<InformationOutlineIcon />} />,
};

/**
 * A Section Notice is an in-context alert that lives inside a settings page, admin panel, or
 * other content region. Use it to flag important information, report a state change, or
 * surface a problem the user needs to act on — without yanking them out of the flow.
 */
export default function SectionNotice({
  className = '',
  type = 'info',
  icon,
  title,
  description,
  primaryButtonLabel,
  onPrimaryAction,
  secondaryButtonLabel,
  onSecondaryAction,
  primaryActionDisabled,
  primaryActionLoading,
  secondaryActionDisabled,
  secondaryActionLoading,
  onDismiss,
  dismissLabel = 'Dismiss',
  dismissButtonProps,
  ...rest
}: SectionNoticeProps) {
  const typeClass = styles[`section-notice--type-${type.toLowerCase()}`];

  const rootClass = [styles['section-notice'], typeClass, className]
    .filter(Boolean)
    .join(' ');

  const resolvedIcon = icon !== undefined ? icon : DEFAULT_ICONS[type];

  const hasActions = primaryButtonLabel != null || secondaryButtonLabel != null;

  return (
    <div {...rest} className={rootClass}>
      <div className={styles['section-notice__content']}>
        {resolvedIcon != null && (
          <span className={styles['section-notice__icon']} aria-hidden>
            <IconSlotContext.Provider value={{ size: '20' }}>
              {resolvedIcon}
            </IconSlotContext.Provider>
          </span>
        )}
        <div className={styles['section-notice__body']}>
          <h4 className={styles['section-notice__title']}>{title}</h4>
          {description != null && (
            <div className={styles['section-notice__description']}>
              {description}
            </div>
          )}
          {hasActions && (
            <div className={styles['section-notice__actions']}>
              {primaryButtonLabel != null && (
                <Button
                  emphasis="primary"
                  size="small"
                  disabled={primaryActionDisabled}
                  loading={primaryActionLoading}
                  onClick={onPrimaryAction}
                >
                  {primaryButtonLabel}
                </Button>
              )}
              {secondaryButtonLabel != null && (
                <Button
                  emphasis="tertiary"
                  size="small"
                  disabled={secondaryActionDisabled}
                  loading={secondaryActionLoading}
                  onClick={onSecondaryAction}
                >
                  {secondaryButtonLabel}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      {onDismiss != null && (
        <IconButton
          {...dismissButtonProps}
          className={mergeClassNames(
            styles['section-notice__dismiss'],
            dismissButtonProps?.className,
          )}
          aria-label={dismissLabel}
          size="small"
          icon={<Icon size="16" glyph={<CloseIcon />} />}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
