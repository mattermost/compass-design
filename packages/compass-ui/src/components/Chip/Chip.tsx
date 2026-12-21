import {
  forwardRef,
  useContext,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import CloseCircleIcon from '@mattermost/compass-icons/components/close-circle';
import Icon from '@/components/Icon/Icon';
import type { IconSize } from '@/components/Icon/Icon';
import UserAvatar from '@/components/UserAvatar/UserAvatar';
import type { UserAvatarSize } from '@/components/UserAvatar/UserAvatar';
import { toKebab } from '@/utils/string';
import {
  activateChip,
  ChipGroupContext,
  isChipDisabled,
} from './chipGroupContext';
import styles from './Chip.module.scss';

export type ChipSize = 'small' | 'medium' | 'large';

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
  className?: string;
  /**
   * Root element. `'div'` (default) is the inert or removable token.
   * `'button'` makes the whole chip a native `<button type="button">`: tab stop,
   * Enter/Space activation, pointer cursor and focus ring. Use it for a chip
   * that is an action (run something, open a menu). With `onRemove` it stays a
   * single control (`div role="button"`, as for removable chips): click / Enter /
   * Space run `onClick`, Delete / Backspace or the × remove it.
   */
  as?: 'div' | 'button';
  /** Disables a pressable chip (native `disabled`, or `aria-disabled` when also removable). Applies only when `as="button"`. */
  disabled?: boolean;
  /** Forwarded to the root element (the `<button>` when `as="button"`). */
  ref?: Ref<HTMLElement>;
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
      if (
        el instanceof HTMLElement &&
        el.dataset.chip != null &&
        !isChipDisabled(el)
      ) {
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
const Chip = forwardRef<HTMLElement, Omit<ChipProps, 'ref'>>(function Chip(
  {
    children,
    size = 'medium',
    compact = false,
    leadingIcon,
    leadingAvatar,
    onRemove,
    error = false,
    colored = false,
    className = '',
    as = 'div',
    disabled = false,
    ...rest
  },
  ref,
) {
  const pressable = as === 'button';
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
  // A pressable chip with a × can't be a native <button> (nested buttons), so it
  // is a div role="button" like removable chips: the body is the action, the × is
  // mouse-only, and Delete / Backspace remove.
  const nativeButton = pressable && !removable;
  const inertDisabled = pressable && disabled;

  const handleRemove = (e: MouseEvent<HTMLButtonElement>) => {
    // The remove control is a span, so a surrounding disabled <fieldset> no longer
    // disables it the way it did the old <button>. Keep that behaviour.
    if (e.currentTarget.closest('fieldset:disabled') != null) return;
    // A disabled pressable chip blocks its × too (a span has no native `disabled`).
    if (inertDisabled) return;
    const chipEl = e.currentTarget.closest('[data-chip]');
    const nextFocus =
      chipEl instanceof HTMLElement ? focusTargetAfterRemove(chipEl) : null;
    const group = chipEl?.parentElement;
    const removeButton = e.currentTarget;
    if (pressable) e.stopPropagation();
    onRemove?.(e);
    window.setTimeout(() => {
      if (removeButton.isConnected || nextFocus == null) return;
      if (!nextFocus.isConnected) return;
      // onRemove may have disabled the target: never hand it focus or the tab
      // stop. Fall back to another enabled chip in the same group.
      let target: HTMLElement = nextFocus;
      if (isChipDisabled(target)) {
        const alt = Array.from(
          group?.querySelectorAll<HTMLElement>('[data-chip]') ?? [],
        ).find((c) => !isChipDisabled(c));
        if (alt == null) return;
        target = alt;
      }
      if (target.dataset.chip != null) {
        activateChip(target);
      } else {
        target.focus({ focusVisible: true } as FocusOptions);
      }
    }, 0);
  };

  const content = (
    <>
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
      {removable ? (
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
    </>
  );

  const rootClass = [
    styles.chip,
    styles[`chip--size-${toKebab(size)}`],
    compact && styles['chip--compact'],
    error && styles['chip--error'],
    colored && styles['chip--colored'],
    pressable && styles['chip--pressable'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    rest.onKeyDown?.(e);
    if (pressable && removable && !e.defaultPrevented) {
      if (disabled) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.click();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget
          .querySelector<HTMLButtonElement>('[data-chip-remove]')
          ?.click();
        return;
      }
    }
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

  if (nativeButton) {
    return (
      <button
        type="button"
        {...(rest as HTMLAttributes<HTMLButtonElement>)}
        ref={ref as Ref<HTMLButtonElement>}
        className={rootClass}
        disabled={disabled}
        tabIndex={grouped ? (rest.tabIndex ?? -1) : rest.tabIndex}
        data-chip=""
      >
        {content}
      </button>
    );
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      className={rootClass}
      {...rest}
      role={removable ? 'button' : rest.role}
      tabIndex={removable ? (grouped || inertDisabled ? -1 : 0) : rest.tabIndex}
      aria-disabled={inertDisabled || rest['aria-disabled']}
      onClick={inertDisabled ? undefined : rest.onClick}
      aria-label={removable ? groupedAriaLabel : rest['aria-label']}
      data-chip=""
      onKeyDown={handleKeyDown}
    >
      {content}
    </div>
  );
});

export default Chip;
