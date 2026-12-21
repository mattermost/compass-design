import {
  forwardRef,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import { BUTTON_ICON_SIZES } from '@/components/Button/buttonSizes';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import IconButton from '@/components/IconButton/IconButton';
import type { IconButtonSize } from '@/components/IconButton/IconButton';
import { mergeClassNames } from '@/utils/props';
import splitButtonStyles from './SplitButton.module.scss';
import splitIconButtonStyles from './SplitIconButton.module.scss';
import { useSplitButtonContext } from './splitButtonContext';

function blockAriaDisabledClick(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
  event.stopPropagation();
}

const ICON_BUTTON_CHEVRON_SIZES: Record<IconButtonSize, '12' | '16'> = {
  'x-small': '12',
  small: '16',
  medium: '16',
  large: '16',
};

export interface SplitButtonTriggerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'style'
> {
  /**
   * Whether the associated menu is currently open. Maps to `aria-expanded`
   * and keeps the trigger visually active while open. Default: `false`.
   */
  open?: boolean;
  /**
   * Custom icon to render instead of the default chevron. Pass
   * `<Icon glyph={<SomeIcon />} />`; SplitButtonTrigger provides the correct
   * size via context.
   */
  icon?: ReactNode;
  /**
   * Accessible name for the icon-only menu trigger. Overridable for i18n.
   * Default: `'More options'`.
   */
  'aria-label'?: string;
}

/**
 * Icon-only menu-trigger segment for `SplitButton` and `SplitIconButton`.
 * Renders a compact chevron button matching the paired control's surface and
 * icon size, with `aria-haspopup="menu"`, `aria-expanded`, and active state
 * while `open` is true.
 */
const SplitButtonTrigger = forwardRef<
  HTMLButtonElement,
  SplitButtonTriggerProps
>(function SplitButtonTrigger(
  {
    open = false,
    icon,
    disabled,
    type = 'button',
    'aria-label': ariaLabel = 'More options',
    'aria-haspopup': ariaHaspopup = 'menu',
    onClick,
    onKeyDown,
    className,
    ...rest
  },
  ref,
) {
  const splitCtx = useSplitButtonContext();
  const isDisabled = Boolean(disabled || splitCtx?.triggerDisabled);
  const isAriaDisabled =
    rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';
  const resolvedIcon = icon ?? <Icon glyph={<ChevronDownIcon />} />;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (
      !event.defaultPrevented &&
      event.key === 'ArrowDown' &&
      !open &&
      !isDisabled &&
      !isAriaDisabled
    ) {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  if (splitCtx?.kind === 'icon-button') {
    const iconButtonChevronSize = ICON_BUTTON_CHEVRON_SIZES[splitCtx.size];
    return (
      <IconButton
        {...rest}
        ref={ref}
        type={type}
        active={open}
        loading={false}
        disabled={isDisabled}
        aria-label={ariaLabel}
        aria-haspopup={ariaHaspopup}
        aria-expanded={open}
        onClick={isAriaDisabled ? blockAriaDisabledClick : onClick}
        onKeyDown={handleKeyDown}
        icon={
          <IconSlotContext.Provider value={{ size: iconButtonChevronSize }}>
            {resolvedIcon}
          </IconSlotContext.Provider>
        }
        className={mergeClassNames(
          splitIconButtonStyles['split-icon-button__trigger'],
          className,
        )}
      />
    );
  }

  const iconSize =
    BUTTON_ICON_SIZES[splitCtx?.kind === 'button' ? splitCtx.size : 'medium'];

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-haspopup={ariaHaspopup}
      aria-expanded={open}
      data-active={open ? 'true' : undefined}
      onClick={isAriaDisabled ? blockAriaDisabledClick : onClick}
      onKeyDown={handleKeyDown}
      className={mergeClassNames(
        splitButtonStyles['split-button__trigger'],
        open && splitButtonStyles['split-button__trigger--active'],
        className,
      )}
    >
      <span
        className={splitButtonStyles['split-button__trigger-icon']}
        aria-hidden
      >
        <IconSlotContext.Provider value={{ size: iconSize }}>
          {resolvedIcon}
        </IconSlotContext.Provider>
      </span>
    </button>
  );
});

SplitButtonTrigger.displayName = 'SplitButtonTrigger';

export default SplitButtonTrigger;
