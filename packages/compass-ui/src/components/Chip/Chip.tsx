import {
  useContext,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import CloseCircleIcon from '@mattermost/compass-icons/components/close-circle';
import Icon from '@/components/Icon/Icon';
import type { IconSize } from '@/components/Icon/Icon';
import UserAvatar from '@/components/UserAvatar/UserAvatar';
import type { UserAvatarSize } from '@/components/UserAvatar/UserAvatar';
import { toKebab } from '@/utils/string';
import { activateChip, ChipGroupContext } from './chipGroupContext';
import styles from './Chip.module.scss';

export type ChipSize = 'small' | 'medium' | 'large';

/**
 * `default` is the neutral fill. `accent` uses the theme's accent (link)
 * colour, to set a chip apart from the plain values beside it, for example an
 * attribute reference among literal values in a rule.
 */
export type ChipTone = 'default' | 'accent';

/**
 * Removable chips derive their accessible name from string children as
 * `{label}. Press Delete to remove.`; pass `aria-label` to localize it.
 */
export interface ChipProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** Chip label. */
  children: ReactNode;
  /** Visual size. Default: Medium. */
  size?: ChipSize;
  /** Reduces vertical and horizontal padding. */
  compact?: boolean;
  /** Leading icon from @mattermost/compass-icons. */
  leadingIcon?: ReactNode;
  /** Leading avatar. Overrides leading-icon when both are provided. */
  leadingAvatar?: { src: string; alt: string };
  /**
   * When provided, shows the remove (×) control and calls this on click. The event type is
   * kept as `MouseEvent<HTMLButtonElement>` for compatibility, but `currentTarget` is the
   * presentational remove `span`, not a button: don't read button-only members from it.
   */
  onRemove?: (e: MouseEvent<HTMLButtonElement>) => void;
  /** Shows an error border. */
  error?: boolean;
  /** Adds a colored background overlay. */
  colored?: boolean;
  /** Colour of the chip. Default: `default` (neutral). */
  tone?: ChipTone;
  className?: string;
}

const ICON_SIZE_MAP: Record<ChipSize, IconSize> = {
  small: '10',
  medium: '12',
  large: '16',
};

const AVATAR_SIZE_MAP: Record<ChipSize, UserAvatarSize> = {
  small: '12',
  medium: '16',
  large: '20',
};

function labelTextFromChildren(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children).trim();
  }
  if (Array.isArray(children)) {
    return children.map(labelTextFromChildren).filter(Boolean).join(' ');
  }
  return '';
}

function focusTargetAfterRemove(chipEl: HTMLElement): HTMLElement | null {
  const scan = (
    start: Element | null,
    direction: 'next' | 'previous',
  ): HTMLElement | null => {
    let el: Element | null = start;
    while (el) {
      if (el instanceof HTMLElement && el.dataset.chip != null) {
        return el;
      }
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        return el;
      }
      el =
        direction === 'next'
          ? el.nextElementSibling
          : el.previousElementSibling;
    }
    return null;
  };

  const parent = chipEl.parentElement;
  const afterGroup = parent?.nextElementSibling;
  const groupSiblingInput =
    afterGroup instanceof HTMLInputElement ||
    afterGroup instanceof HTMLTextAreaElement
      ? afterGroup
      : null;

  return (
    scan(chipEl.nextElementSibling, 'next') ??
    scan(chipEl.previousElementSibling, 'previous') ??
    groupSiblingInput ??
    parent?.querySelector('input, textarea') ??
    parent?.parentElement?.querySelector('input, textarea') ??
    null
  );
}

/**
 * Chips are compact, self-contained tokens that represent a selection — a person added to an
 * invite, a filter applied to a search, a chosen value in a tokenizing input. Each Chip
 * stands on its own and is removable or selectable, depending on context.
 */
export default function Chip({
  children,
  size = 'medium',
  compact = false,
  leadingIcon,
  leadingAvatar,
  onRemove,
  error = false,
  colored = false,
  tone = 'default',
  className = '',
  ...rest
}: ChipProps) {
  const grouped = useContext(ChipGroupContext);
  const iconSize = ICON_SIZE_MAP[size];
  const avatarSize = AVATAR_SIZE_MAP[size];
  const labelText = labelTextFromChildren(children);
  const groupedAriaLabel =
    rest['aria-label'] ??
    (onRemove != null && labelText !== ''
      ? `${labelText}. Press Delete to remove.`
      : labelText !== ''
        ? labelText
        : undefined);
  const removable = onRemove != null;

  const handleRemove = (e: MouseEvent<HTMLButtonElement>) => {
    // The remove control is a span, so a surrounding disabled <fieldset> no longer
    // disables it the way it did the old <button>. Keep that behaviour.
    if (e.currentTarget.closest('fieldset:disabled') != null) return;
    const chipEl = e.currentTarget.closest('[data-chip]');
    const nextFocus =
      chipEl instanceof HTMLElement ? focusTargetAfterRemove(chipEl) : null;
    const removeButton = e.currentTarget;
    onRemove?.(e);
    window.setTimeout(() => {
      if (removeButton.isConnected || nextFocus == null) return;
      if (!nextFocus.isConnected) return;
      if (nextFocus.dataset.chip != null) {
        activateChip(nextFocus);
      } else {
        nextFocus.focus({ focusVisible: true } as FocusOptions);
      }
    }, 0);
  };

  const rootClass = [
    styles.chip,
    styles[`chip--size-${toKebab(size)}`],
    compact && styles['chip--compact'],
    error && styles['chip--error'],
    colored && styles['chip--colored'],
    tone !== 'default' && styles[`chip--tone-${toKebab(tone)}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    rest.onKeyDown?.(e);
    if (grouped || !removable || e.defaultPrevented) return;
    if (
      e.key === 'Delete' ||
      e.key === 'Backspace' ||
      e.key === 'Enter' ||
      e.key === ' '
    ) {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget
        .querySelector<HTMLButtonElement>('[data-chip-remove]')
        ?.click();
    }
  };

  return (
    <div
      className={rootClass}
      {...rest}
      role={removable ? 'button' : rest.role}
      tabIndex={removable ? (grouped ? -1 : 0) : rest.tabIndex}
      aria-label={removable ? groupedAriaLabel : rest['aria-label']}
      data-chip=""
      onKeyDown={handleKeyDown}
    >
      {leadingAvatar != null ? (
        <span className={styles['chip__avatar-slot']}>
          <UserAvatar
            src={leadingAvatar.src}
            alt={leadingAvatar.alt}
            size={avatarSize}
          />
        </span>
      ) : leadingIcon != null ? (
        <span className={styles['chip__icon-slot']} aria-hidden>
          <Icon glyph={leadingIcon} size={iconSize} />
        </span>
      ) : null}
      <span className={styles['chip__label']}>{children}</span>
      {onRemove != null ? (
        // A presentational span, not a <button>: the chip itself is the single
        // interactive control (role="button", Delete/Backspace/Enter removes), and
        // a focusable descendant inside it is a nested-interactive a11y violation.
        <span
          className={styles['chip__remove']}
          data-chip-remove=""
          aria-hidden
          onMouseDown={(e) => {
            e.preventDefault();
          }}
          onClick={
            handleRemove as unknown as MouseEventHandler<HTMLSpanElement>
          }
        >
          <CloseCircleIcon size={Number(iconSize)} aria-hidden />
        </span>
      ) : null}
    </div>
  );
}
