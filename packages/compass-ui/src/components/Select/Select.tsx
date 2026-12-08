import type { KeyboardEvent, ReactNode } from 'react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import {
  hasFieldMessage,
  isFieldInvalid,
  mergeFieldDescribedBy,
} from '@/components/field/fieldDescribedBy';
import FieldMessage from '@/components/FieldMessage/FieldMessage';
import type { FieldMessageTone } from '@/components/FieldMessage/FieldMessage';
import MenuItem from '@/components/MenuItem/MenuItem';
import type {
  MenuItemOwnedProps,
  MenuItemPassthroughProps,
} from '@/components/MenuItem/MenuItem';
import PopoverMenu, {
  PopoverMenuDivider,
  PopoverMenuScroll,
} from '@/components/PopoverMenu/PopoverMenu';
import { useAnchoredPopupPortal } from '@/hooks/useAnchoredPopupPortal';
import { useOutsideClose } from '@/hooks/useOutsideClose';
import { usePopoverTransition } from '@/hooks/usePopoverTransition';
import { mergeMenuItemProps } from '@/utils/menuItemProps';
import { toKebab } from '@/utils/string';
import styles from './Select.module.scss';

export type SelectSize = 'small' | 'medium' | 'large';

// Select rows use `onPointerUp`, so `onClick` is left for callers.
type SelectMenuItemProps = MenuItemPassthroughProps<
  Exclude<MenuItemOwnedProps, 'onClick'>
>;

export type SelectOption = {
  value: string;
  /** Kept as `string` like `ComboboxOption.label` (which drives filtering), so option lists can be shared. */
  label: string;
  disabled?: boolean;
  leadingVisual?: ReactNode;
  /** Accepts translated nodes. */
  secondaryLabel?: ReactNode;
  /** When true, renders a menu divider after this option. */
  dividerAfter?: boolean;
  /**
   * Extra `MenuItem` props for this row (e.g. `secondaryLabelPosition`, `tag`,
   * `trailingVisual`, `className`). Overrides the `menuItemProps` set on the
   * Select; the props Select owns (ARIA, selection, handlers) can't be set.
   */
  menuItemProps?: SelectMenuItemProps;
};

export interface SelectProps {
  options: SelectOption[];
  /**
   * `MenuItem` props applied to every option row, e.g.
   * `menuItemProps={{ secondaryLabelPosition: 'inline' }}`. A row's own
   * `menuItemProps` wins.
   */
  menuItemProps?: SelectMenuItemProps;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Shown on the trigger when no value is selected. Empty-value options are not listed in the menu. */
  placeholder?: string;
  label?: ReactNode;
  /** Leading icon — pass `<Icon glyph={<SomeIcon />} />`; Select provides the correct size via context. */
  leadingIcon?: ReactNode;
  size?: SelectSize;
  /** When true, shows invalid/error styling. */
  invalid?: boolean;
  /**
   * Field message under the field. Accepts translated nodes (e.g. `<FormattedMessage/>`).
   * Defaults to error tone (invalid chrome) when set without `messageTone`. It is linked to
   * the trigger with `aria-describedby`.
   */
  message?: ReactNode;
  /** Visual tone for `message`. Default: `error` when `message` is set. */
  messageTone?: FieldMessageTone;
  /** Marks the field required for assistive tech (`aria-required="true"`). */
  required?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
  'aria-label'?: string;
  /** Extra description ids for the trigger; the field message id is appended. */
  'aria-describedby'?: string;
  /**
   * Accessible name for the options list when `label` isn't a string and no
   * `aria-label` is set. Default: "Options".
   */
  listboxLabel?: string;
  /** Portal mount node for the menu; defaults to `document.body`. */
  portalContainer?: HTMLElement | null;
  /** Stacking order for the portaled menu. */
  zIndex?: number;
}

const POPUP_MAX_HEIGHT = 280;

function SelectOptionRow({
  option,
  menuItemProps,
  listboxId,
  selected,
  active,
  onSelect,
  onHover,
  dividerAfter = false,
}: {
  option: SelectOption;
  menuItemProps?: SelectMenuItemProps;
  listboxId: string;
  selected: boolean;
  active: boolean;
  onSelect: (option: SelectOption) => void;
  onHover: () => void;
  dividerAfter?: boolean;
}) {
  return (
    <>
      <li className={styles.select__option} role="presentation">
        <MenuItem
          {...mergeMenuItemProps(menuItemProps, option.menuItemProps)}
          id={`${listboxId}-option-${option.value}`}
          role="option"
          label={option.label}
          secondaryLabel={option.secondaryLabel}
          leadingElement={option.leadingVisual != null}
          leadingVisual={option.leadingVisual}
          trailingElement={selected}
          active={active}
          disabled={option.disabled}
          aria-selected={selected}
          onMouseDown={(ev) => ev.preventDefault()}
          onMouseEnter={onHover}
          onPointerUp={() => {
            if (!option.disabled) onSelect(option);
          }}
        />
      </li>
      {dividerAfter ? (
        <li role="presentation">
          <PopoverMenuDivider aria-hidden="true" />
        </li>
      ) : null}
    </>
  );
}

/**
 * { value: 'town-square', label: 'Town Square' }, { value: 'off-topic', label: 'Off-Topic'
 * }, { value: 'design', label: 'Design' }, ];
 */
const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    options,
    menuItemProps,
    value: valueProp,
    defaultValue = '',
    onChange,
    placeholder,
    label,
    leadingIcon,
    size = 'medium',
    invalid = false,
    message,
    messageTone,
    required = false,
    disabled = false,
    id: idProp,
    name,
    className = '',
    'aria-label': ariaLabel,
    'aria-describedby': describedBy,
    listboxLabel = 'Options',
    portalContainer = null,
    zIndex,
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const listboxId = `${id}-listbox`;

  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const setButtonRef = useCallback(
    (node: HTMLButtonElement | null) => {
      buttonRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const isControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const value = isControlled ? valueProp! : uncontrolledValue;

  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // Hover moves the highlight without scrolling; only keyboard changes scroll the row into view.
  const activatedByPointer = useRef(false);
  const hoverRow = useCallback(
    (index: number) => {
      if (index === activeIndex) return;
      activatedByPointer.current = true;
      setActiveIndex(index);
    },
    [activeIndex],
  );

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value],
  );

  const listOptions = useMemo(
    () => options.filter((o) => o.value !== ''),
    [options],
  );

  const hasValue = value !== '';

  const { mounted: popupMounted, visible: popupVisible } =
    usePopoverTransition(isOpen);

  const {
    placement,
    maxHeight,
    style: popupStyle,
    portalRef,
    renderPortal,
  } = useAnchoredPopupPortal(anchorRef, popupMounted, {
    preferredHeight: POPUP_MAX_HEIGHT,
    maxHeightCap: POPUP_MAX_HEIGHT,
    portalContainer,
    zIndex,
  });

  const close = useCallback(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, []);

  const open = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
  }, [disabled]);

  useOutsideClose(rootRef, isOpen, close, portalRef);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex((prev) => {
      if (listOptions.length === 0) return -1;
      if (prev >= 0 && prev < listOptions.length) return prev;
      const selectedIdx = listOptions.findIndex((o) => o.value === value);
      if (selectedIdx >= 0) return selectedIdx;
      const firstEnabled = listOptions.findIndex((o) => !o.disabled);
      return firstEnabled >= 0 ? firstEnabled : 0;
    });
  }, [isOpen, listOptions, value]);

  const commitValue = useCallback(
    (next: string) => {
      if (!isControlled) setUncontrolledValue(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const selectOption = useCallback(
    (option: SelectOption) => {
      if (option.disabled) return;
      commitValue(option.value);
      close();
      buttonRef.current?.focus();
    },
    [commitValue, close],
  );

  const moveActive = useCallback(
    (delta: number) => {
      activatedByPointer.current = false;
      const enabled = listOptions
        .map((o, i) => ({ o, i }))
        .filter(({ o }) => !o.disabled);
      if (enabled.length === 0) {
        setActiveIndex(-1);
        return;
      }
      setActiveIndex((prev) => {
        const currentPos = enabled.findIndex(({ i }) => i === prev);
        const nextPos =
          currentPos < 0
            ? delta > 0
              ? 0
              : enabled.length - 1
            : (currentPos + delta + enabled.length) % enabled.length;
        return enabled[nextPos].i;
      });
    },
    [listOptions],
  );

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    if (activatedByPointer.current) {
      activatedByPointer.current = false;
      return;
    }
    const option = listOptions[activeIndex];
    if (!option) return;
    const el = document.getElementById(`${listboxId}-option-${option.value}`);
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen, activeIndex, listOptions, listboxId]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) open();
        else moveActive(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) open();
        else moveActive(-1);
        break;
      case 'Home':
        if (isOpen && listOptions.length > 0) {
          e.preventDefault();
          const idx = listOptions.findIndex((o) => !o.disabled);
          setActiveIndex(idx >= 0 ? idx : 0);
        }
        break;
      case 'End':
        if (isOpen && listOptions.length > 0) {
          e.preventDefault();
          for (let i = listOptions.length - 1; i >= 0; i--) {
            if (!listOptions[i]?.disabled) {
              setActiveIndex(i);
              break;
            }
          }
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen && activeIndex >= 0 && listOptions[activeIndex]) {
          selectOption(listOptions[activeIndex]);
        } else if (!isOpen) {
          open();
        }
        break;
      case 'Escape':
        if (isOpen) {
          e.preventDefault();
          close();
        }
        break;
      case 'Tab':
        close();
        break;
      default:
        break;
    }
  };

  const labelFloated = isFocused || isOpen || hasValue;
  const displayLabel = selectedOption?.label ?? placeholder ?? '';
  const showPlaceholderStyle = !hasValue && displayLabel !== '';

  const activeOption = activeIndex >= 0 ? listOptions[activeIndex] : undefined;
  const activeDescendant =
    isOpen && activeOption != null
      ? `${listboxId}-option-${activeOption.value}`
      : undefined;

  const showInvalid = isFieldInvalid(invalid, message, messageTone);
  const showMessage = hasFieldMessage(message);
  const messageId = showMessage ? `${id}-message` : undefined;

  const sizeClass = styles[`select--size-${toKebab(size)}`];
  const rootClass = [
    styles.select,
    sizeClass,
    showInvalid ? styles['select--invalid'] : '',
    label != null && labelFloated ? styles['select--label-floated'] : '',
    leadingIcon != null ? styles['select--has-leading-icon'] : '',
    isOpen ? styles['select--open'] : '',
    disabled ? styles['select--disabled'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const controlClass = [
    styles.select__control,
    showPlaceholderStyle ? styles['select__control--placeholder'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} ref={rootRef}>
      <div className={styles.select__wrapper} ref={anchorRef}>
        {label != null && (
          <label className={styles.select__label} htmlFor={id}>
            {label}
          </label>
        )}
        <button
          ref={setButtonRef}
          id={id}
          type="button"
          role="combobox"
          className={controlClass}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendant}
          aria-invalid={showInvalid ? true : undefined}
          aria-required={required ? true : undefined}
          aria-describedby={mergeFieldDescribedBy(
            describedBy,
            messageId,
            undefined,
          )}
          aria-label={ariaLabel}
          onClick={() => (isOpen ? close() : open())}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
        >
          {leadingIcon != null && (
            <span className={styles['select__leading-icon']} aria-hidden>
              <IconSlotContext.Provider value={{ size: '16' }}>
                {leadingIcon}
              </IconSlotContext.Provider>
            </span>
          )}
          <span className={styles.select__value}>{displayLabel}</span>
          <span className={styles['select__trailing-icon']} aria-hidden>
            <Icon size="12" glyph={<ChevronDownIcon />} />
          </span>
        </button>
      </div>

      {showMessage && (
        <FieldMessage
          id={messageId}
          className={styles['select__message']}
          message={message}
          tone={messageTone ?? 'error'}
        />
      )}

      {name != null && !disabled && (
        <input type="hidden" name={name} value={value} />
      )}

      {popupMounted &&
        renderPortal(
          <div
            ref={portalRef}
            className={[
              styles.select__popup,
              placement === 'above' ? styles['select__popup--above'] : '',
              popupVisible ? styles['select__popup--visible'] : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={popupStyle}
          >
            <PopoverMenu className={styles.select__menu}>
              <PopoverMenuScroll maxHeight={maxHeight}>
                <ul
                  id={listboxId}
                  className={styles.select__list}
                  role="listbox"
                  aria-label={
                    typeof label === 'string'
                      ? label
                      : (ariaLabel ?? listboxLabel)
                  }
                >
                  {listOptions.map((option, index) => (
                    <SelectOptionRow
                      key={option.value}
                      option={option}
                      menuItemProps={menuItemProps}
                      listboxId={listboxId}
                      selected={option.value === value}
                      active={index === activeIndex}
                      onSelect={selectOption}
                      onHover={() => hoverRow(index)}
                      dividerAfter={option.dividerAfter}
                    />
                  ))}
                </ul>
              </PopoverMenuScroll>
            </PopoverMenu>
          </div>,
        )}
    </div>
  );
});

export default Select;
