import type {
  ChangeEvent,
  FocusEvent,
  FocusEventHandler,
  InputHTMLAttributes,
  KeyboardEvent,
  KeyboardEventHandler,
  MouseEvent,
  ReactNode,
} from 'react';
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
import CloseCircleIcon from '@mattermost/compass-icons/components/close-circle';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import Chip from '@/components/Chip/Chip';
import ChipGroup from '@/components/Chip/ChipGroup';
import type { ChipSize } from '@/components/Chip/Chip';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import type { IconSize } from '@/components/Icon/Icon';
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
  PopoverMenuScroll,
} from '@/components/PopoverMenu/PopoverMenu';
import Spinner from '@/components/Spinner/Spinner';
import TeamAvatar from '@/components/TeamAvatar/TeamAvatar';
import UserAvatar from '@/components/UserAvatar/UserAvatar';
import { useAnchoredPopupPortal } from '@/hooks/useAnchoredPopupPortal';
import { useOutsideClose } from '@/hooks/useOutsideClose';
import { usePopoverTransition } from '@/hooks/usePopoverTransition';
import { mergeMenuItemProps } from '@/utils/menuItemProps';
import type { BuiltInButtonProps, DataAttributes } from '@/utils/props';
import { mergeClassNames } from '@/utils/props';
import { toKebab } from '@/utils/string';
import styles from './Combobox.module.scss';

export type ComboboxSize = 'small' | 'medium' | 'large';

// Combobox rows use `onClick`, so `onPointerUp` is left for callers.
type ComboboxMenuItemProps = MenuItemPassthroughProps<
  Exclude<MenuItemOwnedProps, 'onPointerUp'>
>;

export type ComboboxOption = {
  value: string;
  /** Kept as `string`: the default filter, create-row matching, and the single-select input text all read it. */
  label: string;
  disabled?: boolean;
  /** Leading content for the list row (icon or avatar node). */
  leadingVisual?: ReactNode;
  /** Avatar for chips / list when a photo is preferred over `leadingVisual`. */
  leadingAvatar?: { src: string; alt: string };
  /**
   * Team avatar for the list row — a non-interactive `TeamAvatar` (`variant="menu"`, 24px) with an
   * image or an initials fallback. The row's `label` names the team and `MenuItem` hides the
   * leading visual from assistive tech, so `alt` is optional. List rows only; chips don't render
   * it. With neither `src` nor `initials`, the fallback shows the first two letters of `label`.
   * `leadingVisual` and `leadingAvatar` take precedence.
   */
  leadingTeamAvatar?: { src?: string; initials?: string; alt?: string };
  /** Accepts translated nodes. */
  secondaryLabel?: ReactNode;
  /**
   * Extra `MenuItem` props for this row (e.g. `secondaryLabelPosition`, `tag`,
   * `trailingVisual`, `className`). Overrides the `menuItemProps` set on the
   * Combobox; the props Combobox owns (ARIA, selection, handlers) can't be set.
   */
  menuItemProps?: ComboboxMenuItemProps;
};

/**
 * Native input attributes `Combobox` sets or can't honor, so they're left out
 * of `ComboboxProps`. The ones it renders (`role`, `type`, `autoComplete`,
 * `aria-expanded`, …) also win at runtime over anything spread onto the input.
 */
export type ComboboxOwnedInputProps =
  // Value model: Combobox's own `value` / `defaultValue` / `onChange` / `multiple` / `size`.
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'multiple'
  | 'size'
  | 'type'
  | 'children'
  | 'dangerouslySetInnerHTML'
  // Combobox semantics.
  | 'role'
  | 'autoComplete'
  | 'spellCheck'
  | 'list'
  | 'aria-expanded'
  | 'aria-controls'
  | 'aria-activedescendant'
  | 'aria-autocomplete'
  | 'aria-busy'
  | 'aria-haspopup'
  | 'aria-invalid'
  | 'aria-required'
  // First-class props with Combobox meaning (re-declared below).
  | 'required'
  // No form participation or constraint validation yet.
  | 'name'
  | 'form'
  | 'formAction'
  | 'formEncType'
  | 'formMethod'
  | 'formNoValidate'
  | 'formTarget'
  | 'readOnly'
  | 'maxLength'
  | 'minLength'
  | 'pattern'
  | 'min'
  | 'max'
  | 'step'
  // Not meaningful for a text combobox.
  | 'accept'
  | 'alt'
  | 'capture'
  | 'checked'
  | 'defaultChecked'
  | 'height'
  | 'width'
  | 'src';

/**
 * Extra native input attributes (`data-*`, `aria-describedby`,
 * `aria-errormessage`, `aria-labelledby`, `autoFocus`, `tabIndex`, `style`,
 * `onFocus`, …) go on the `<input role="combobox">`, the element the ref
 * targets. `className` goes on the root. Attributes in
 * `ComboboxOwnedInputProps` can't be set.
 */
export interface ComboboxProps
  extends
    Omit<InputHTMLAttributes<HTMLInputElement>, ComboboxOwnedInputProps>,
    DataAttributes {
  options: ComboboxOption[];
  /**
   * `MenuItem` props applied to every option row, e.g.
   * `menuItemProps={{ secondaryLabelPosition: 'inline' }}`. A row's own
   * `menuItemProps` wins. Not applied to the create row.
   */
  menuItemProps?: ComboboxMenuItemProps;
  /** When true, selected values render as removable chips. Default: false. */
  multiple?: boolean;
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  onChange?: (value: string | string[] | null) => void;
  inputValue?: string;
  defaultInputValue?: string;
  onInputChange?: (value: string) => void;
  label?: ReactNode;
  placeholder?: string;
  leadingIcon?: ReactNode;
  size?: ComboboxSize;
  /** When true, shows invalid/error styling. */
  invalid?: boolean;
  /**
   * Field message under the field. Accepts translated nodes (e.g. `<FormattedMessage/>`).
   * Defaults to error tone (invalid chrome) when set without `messageTone`. It is linked to
   * the input with `aria-describedby`.
   */
  message?: ReactNode;
  /** Visual tone for `message`. Default: `error` when `message` is set. */
  messageTone?: FieldMessageTone;
  disabled?: boolean;
  /**
   * Marks the field required for assistive tech (`aria-required="true"`).
   * No native `required`, so the browser doesn't validate; the host does.
   * Safe in `multiple` mode, where the input is empty once chips are picked.
   * Default: false.
   */
  required?: boolean;
  /**
   * Client-side filter. `true` (default) matches labels case-insensitively.
   * `false` shows all options (caller filters via `inputValue` / `onInputChange`).
   */
  filter?: boolean | ((option: ComboboxOption, query: string) => boolean);
  /** Shown when there are no rows to pick from. Default: "No results". */
  emptyMessage?: ReactNode;
  /**
   * When true, the menu shows a loading row (with Spinner) in place of the
   * empty message. Set while async results are in flight.
   */
  loading?: boolean;
  /** Loading row text. Default: "Loading…". */
  loadingMessage?: ReactNode;
  /**
   * Option objects for the current value(s), used for chips and the
   * single-select label when a value is missing from `options` (e.g. an async
   * search that no longer returns it, or values preselected on load). Values
   * found in `options` resolve from there first.
   */
  selectedOptions?: ComboboxOption[];
  /**
   * When true, typed text that matches no option offers a create row. Created
   * values not found in `options` or `selectedOptions` display their raw value
   * as the label.
   */
  creatable?: boolean;
  /**
   * Called with the trimmed input when the create row is chosen. When set, the
   * host owns adding the value (`onChange` is not called). When omitted, the
   * input is committed as the value through `onChange`.
   */
  onCreateOption?: (inputValue: string) => void;
  /** Create row label. Default: `Create "{inputValue}"`. */
  formatCreateLabel?: (inputValue: string) => ReactNode;
  /**
   * Single mode: when a value is set, shows a clear button inside the control
   * that calls `onChange(null)`. Ignored with `multiple` (chips have their own
   * remove control). Default: false.
   */
  clearable?: boolean;
  /**
   * Opens the menu when the input receives focus, including keyboard Tab focus,
   * `autoFocus` and focus handed back by the clear button. Off by default:
   * focus alone doesn't open the menu, which then opens on pointer press,
   * typing, or ↓ / ↑. Turn it on only for hosts that need the old
   * focus-to-open behavior.
   */
  openOnFocus?: boolean;
  /**
   * When false, Enter on the input with the menu closed is prevented and stops
   * propagating, so it can't submit a surrounding form or reach host key
   * listeners. Default: true (Enter with the menu closed behaves like Enter in a
   * text input). Enter with the menu open is always handled by Combobox.
   */
  submitOnEnter?: boolean;
  /** Accessible name for the clear button. Default: "Clear". */
  clearLabel?: string;
  /** Extra attributes for the clear button (e.g. `data-testid`). */
  clearButtonProps?: BuiltInButtonProps;
  /**
   * Accessible name for the chip group in `multiple` mode. Default:
   * `{label} selections` when `label` is a string, otherwise "Selected".
   */
  selectionsLabel?: string;
  /**
   * Accessible name for the options list when `label` isn't a string and no
   * `aria-label` is set. Default: "Options".
   */
  listboxLabel?: string;
  className?: string;
  id?: string;
  'aria-label'?: string;
  /**
   * Runs after Combobox's own focus handling. Focus alone doesn't open the
   * menu. Also runs when the clear button hands focus back to the input.
   */
  onFocus?: FocusEventHandler<HTMLInputElement>;
  /**
   * Runs after Combobox's own blur handling, on every input blur — including
   * when focus moves to the clear button or a chip's remove button. Not called
   * when those buttons blur.
   */
  onBlur?: FocusEventHandler<HTMLInputElement>;
  /**
   * Runs after Combobox's own key handling. `event.defaultPrevented` is true
   * when Combobox handled the key (arrows, Home / End while open, Enter while
   * the menu is open (picking the highlighted row, if any), Enter with the menu
   * closed when `submitOnEnter` is false, Escape while open, Backspace removing
   * a chip); those Enter and Escape presses also stop propagating. Calling
   * `preventDefault()` here doesn't stop Combobox's handling. Any `onChange`
   * the key caused has already been called, but host state read here is
   * still from before that change.
   */
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  /** Portal mount node for the menu; defaults to `document.body`. */
  portalContainer?: HTMLElement | null;
  /** Stacking order for the portaled menu. */
  zIndex?: number;
}

const POPUP_MAX_HEIGHT = 280;

const CHIP_SIZE_BY_COMBOBOX: Record<ComboboxSize, ChipSize> = {
  small: 'small',
  medium: 'medium',
  large: 'large',
};

const CLEAR_ICON_SIZE: Record<ComboboxSize, IconSize> = {
  small: '12',
  medium: '16',
  large: '16',
};

function defaultSelectionsLabel(label: ReactNode): string {
  return typeof label === 'string' ? `${label} selections` : 'Selected';
}

type ComboboxRow =
  | { kind: 'option'; option: ComboboxOption }
  | { kind: 'create'; inputValue: string };

function defaultFormatCreateLabel(inputValue: string): ReactNode {
  return `Create "${inputValue}"`;
}

function isRowDisabled(row: ComboboxRow): boolean {
  return row.kind === 'option' && row.option.disabled === true;
}

function defaultFilter(option: ComboboxOption, query: string): boolean {
  if (!query) return true;
  return option.label.toLowerCase().includes(query.toLowerCase());
}

function toSingleValue(
  value: string | string[] | null | undefined,
): string | null {
  if (value == null) return null;
  if (Array.isArray(value)) return value[0] ?? null;
  return value === '' ? null : value;
}

function toMultiValue(value: string | string[] | null | undefined): string[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value;
  return value === '' ? [] : [value];
}

function optionLeadingVisual(option: ComboboxOption): ReactNode | undefined {
  if (option.leadingVisual != null) return option.leadingVisual;
  if (option.leadingAvatar != null) {
    return (
      <UserAvatar
        src={option.leadingAvatar.src}
        alt={option.leadingAvatar.alt}
        size="24"
      />
    );
  }
  if (option.leadingTeamAvatar != null) {
    return (
      <TeamAvatar
        src={option.leadingTeamAvatar.src}
        initials={
          option.leadingTeamAvatar.initials ??
          (option.leadingTeamAvatar.src
            ? undefined
            : Array.from(option.label).slice(0, 2).join(''))
        }
        alt={option.leadingTeamAvatar.alt}
        size="24"
        variant="menu"
      />
    );
  }
  return undefined;
}

/**
 * { value: 'town-square', label: 'Town Square' }, { value: 'off-topic', label: 'Off-Topic'
 * }, { value: 'design', label: 'Design' }, { value: 'engineering', label: 'Engineering' }, {
 * value: 'releases', label: 'Releases' }, ];
 */
const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options,
    menuItemProps,
    multiple = false,
    value: valueProp,
    defaultValue,
    onChange,
    inputValue: inputValueProp,
    defaultInputValue = '',
    onInputChange,
    label,
    placeholder,
    leadingIcon,
    size = 'medium',
    invalid = false,
    message,
    messageTone,
    disabled = false,
    filter = true,
    emptyMessage = 'No results',
    loading = false,
    loadingMessage = 'Loading…',
    selectedOptions,
    creatable = false,
    onCreateOption,
    formatCreateLabel = defaultFormatCreateLabel,
    clearable = false,
    openOnFocus = false,
    submitOnEnter = true,
    clearLabel = 'Clear',
    clearButtonProps,
    selectionsLabel,
    listboxLabel = 'Options',
    className = '',
    id: idProp,
    'aria-label': ariaLabel,
    'aria-describedby': describedBy,
    required = false,
    onFocus,
    onBlur,
    onKeyDown,
    portalContainer = null,
    zIndex,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const listboxId = `${id}-listbox`;

  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const isValueControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<
    string | string[] | null
  >(() => {
    if (defaultValue !== undefined) return defaultValue;
    return multiple ? [] : null;
  });

  const rawValue = isValueControlled ? valueProp! : uncontrolledValue;
  const singleValue = multiple ? null : toSingleValue(rawValue);
  const multiValue = useMemo(
    () => (multiple ? toMultiValue(rawValue) : []),
    [multiple, rawValue],
  );

  const isInputControlled = inputValueProp !== undefined;
  const [uncontrolledInput, setUncontrolledInput] = useState(defaultInputValue);
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // Hover moves the highlight without scrolling; only keyboard changes scroll the row into view.
  const activatedByPointer = useRef(false);
  const selectAllFrame = useRef<number | null>(null);
  const hoverRow = useCallback(
    (index: number) => {
      if (index === activeIndex) return;
      activatedByPointer.current = true;
      setActiveIndex(index);
    },
    [activeIndex],
  );
  const [queryOverride, setQueryOverride] = useState<string | null>(null);

  const resolveOption = useCallback(
    (optionValue: string): ComboboxOption | undefined =>
      options.find((o) => o.value === optionValue) ??
      selectedOptions?.find((o) => o.value === optionValue) ??
      (creatable ? { value: optionValue, label: optionValue } : undefined),
    [options, selectedOptions, creatable],
  );

  const selectedOption = useMemo(
    () => (singleValue == null ? undefined : resolveOption(singleValue)),
    [resolveOption, singleValue],
  );

  // Single-select: show the selected label until the user starts typing a filter.
  // `queryOverride !== null` means the field is in filter-edit mode.
  const displayInput = (() => {
    if (isInputControlled) return inputValueProp!;
    if (multiple) return uncontrolledInput;
    if (queryOverride !== null) return queryOverride;
    return selectedOption?.label ?? uncontrolledInput;
  })();

  const filterQuery = (() => {
    if (isInputControlled) return inputValueProp!;
    if (multiple) return uncontrolledInput;
    if (queryOverride !== null) return queryOverride;
    return '';
  })();

  const setInputDisplay = useCallback(
    (next: string) => {
      if (!isInputControlled) {
        setUncontrolledInput(next);
        if (!multiple) setQueryOverride(next);
      }
      onInputChange?.(next);
    },
    [isInputControlled, multiple, onInputChange],
  );

  const commitValue = useCallback(
    (next: string | string[] | null) => {
      if (!isValueControlled) setUncontrolledValue(next);
      onChange?.(next);
    },
    [isValueControlled, onChange],
  );

  const filteredOptions = useMemo(() => {
    if (filter === false) return options;
    const fn = typeof filter === 'function' ? filter : defaultFilter;
    return options.filter((o) => fn(o, filterQuery));
  }, [options, filter, filterQuery]);

  const createInput = creatable ? filterQuery.trim() : '';
  const showCreateRow = useMemo(() => {
    if (createInput === '') return false;
    const needle = createInput.toLowerCase();
    const matches = (text: string) => text.toLowerCase() === needle;
    const knownOptions = [...options, ...(selectedOptions ?? [])];
    if (knownOptions.some((o) => matches(o.label) || matches(o.value))) {
      return false;
    }
    const current = multiple
      ? multiValue
      : singleValue != null
        ? [singleValue]
        : [];
    return !current.some(matches);
  }, [
    createInput,
    options,
    selectedOptions,
    multiple,
    multiValue,
    singleValue,
  ]);

  const rows = useMemo<ComboboxRow[]>(
    () => [
      ...filteredOptions.map((option) => ({ kind: 'option' as const, option })),
      ...(showCreateRow
        ? [{ kind: 'create' as const, inputValue: createInput }]
        : []),
    ],
    [filteredOptions, showCreateRow, createInput],
  );

  const rowId = useCallback(
    (row: ComboboxRow) =>
      row.kind === 'option'
        ? `${listboxId}-option-${row.option.value}`
        : `${listboxId}-create`,
    [listboxId],
  );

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
    if (!multiple && !isInputControlled) {
      setQueryOverride(null);
      setUncontrolledInput('');
    }
  }, [multiple, isInputControlled]);

  const open = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
  }, [disabled]);

  useOutsideClose(rootRef, isOpen, close, portalRef);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex((prev) => {
      if (rows.length === 0) return -1;
      if (prev >= 0 && prev < rows.length) return prev;
      const selectedIdx = rows.findIndex(
        (row) =>
          row.kind === 'option' &&
          (multiple
            ? multiValue.includes(row.option.value)
            : row.option.value === singleValue),
      );
      return selectedIdx >= 0 ? selectedIdx : 0;
    });
  }, [isOpen, rows, multiple, multiValue, singleValue]);

  const isSelected = useCallback(
    (optionValue: string) =>
      multiple ? multiValue.includes(optionValue) : singleValue === optionValue,
    [multiple, multiValue, singleValue],
  );

  const selectOption = useCallback(
    (option: ComboboxOption) => {
      if (option.disabled) return;

      if (multiple) {
        const next = multiValue.includes(option.value)
          ? multiValue.filter((v) => v !== option.value)
          : [...multiValue, option.value];
        commitValue(next);
        setInputDisplay('');
        close();
        inputRef.current?.focus();
        return;
      }

      commitValue(option.value);
      if (!isInputControlled) {
        setUncontrolledInput('');
        setQueryOverride(null);
      } else {
        onInputChange?.(option.label);
      }
      close();
    },
    [
      multiple,
      multiValue,
      commitValue,
      setInputDisplay,
      isInputControlled,
      onInputChange,
      close,
    ],
  );

  const createValue = useCallback(
    (inputValue: string) => {
      if (onCreateOption) {
        onCreateOption(inputValue);
      } else if (multiple) {
        commitValue([...multiValue, inputValue]);
      } else {
        commitValue(inputValue);
      }

      if (multiple) {
        setInputDisplay('');
        close();
        inputRef.current?.focus();
        return;
      }
      if (!isInputControlled) {
        setUncontrolledInput('');
        setQueryOverride(null);
      } else {
        onInputChange?.(inputValue);
      }
      close();
    },
    [
      onCreateOption,
      multiple,
      multiValue,
      commitValue,
      setInputDisplay,
      isInputControlled,
      onInputChange,
      close,
    ],
  );

  const selectRow = useCallback(
    (row: ComboboxRow) => {
      if (row.kind === 'create') createValue(row.inputValue);
      else selectOption(row.option);
    },
    [createValue, selectOption],
  );

  const clearValue = useCallback(() => {
    commitValue(null);
    if (!isInputControlled) {
      setUncontrolledInput('');
      setQueryOverride(null);
    } else {
      onInputChange?.('');
    }
    inputRef.current?.focus();
  }, [commitValue, isInputControlled, onInputChange]);

  const removeValue = useCallback(
    (optionValue: string) => {
      if (!multiple) return;
      commitValue(multiValue.filter((v) => v !== optionValue));
    },
    [multiple, multiValue, commitValue],
  );

  const moveActive = useCallback(
    (delta: number) => {
      activatedByPointer.current = false;
      const enabled = rows
        .map((row, i) => ({ row, i }))
        .filter(({ row }) => !isRowDisabled(row));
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
    [rows],
  );

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    if (activatedByPointer.current) {
      activatedByPointer.current = false;
      return;
    }
    const row = rows[activeIndex];
    if (!row) return;
    document.getElementById(rowId(row))?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen, activeIndex, rows, rowId]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    cancelSelectAll();
    const next = e.target.value;
    setInputDisplay(next);
    if (!isOpen) open();
    setActiveIndex(0);
  };

  const cancelSelectAll = () => {
    if (selectAllFrame.current === null) return;
    cancelAnimationFrame(selectAllFrame.current);
    selectAllFrame.current = null;
  };

  useEffect(() => cancelSelectAll, []);

  const handleFocus = () => {
    setIsFocused(true);
    if (openOnFocus) open();
    // Select-all so the next keystroke replaces the selected label (filter mode).
    // Cancelled if the user types, navigates or leaves before the frame runs.
    if (!multiple && !isInputControlled && selectedOption) {
      cancelSelectAll();
      selectAllFrame.current = requestAnimationFrame(() => {
        selectAllFrame.current = null;
        inputRef.current?.select();
      });
    }
  };

  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    // Delay so option mousedown can run first
    const related = e.relatedTarget as Node | null;
    if (related && rootRef.current?.contains(related)) return;
    cancelSelectAll();
    setIsFocused(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    cancelSelectAll();

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) open();
        else moveActive(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) {
          // APG: opening with ArrowUp puts the highlight on the last option.
          for (let i = rows.length - 1; i >= 0; i--) {
            if (!isRowDisabled(rows[i])) {
              setActiveIndex(i);
              break;
            }
          }
          open();
        } else moveActive(-1);
        break;
      case 'Home':
        if (isOpen && rows.length > 0) {
          e.preventDefault();
          setActiveIndex(
            Math.max(
              0,
              rows.findIndex((row) => !isRowDisabled(row)),
            ),
          );
        }
        break;
      case 'End':
        if (isOpen && rows.length > 0) {
          e.preventDefault();
          for (let i = rows.length - 1; i >= 0; i--) {
            if (!isRowDisabled(rows[i])) {
              setActiveIndex(i);
              break;
            }
          }
        }
        break;
      case 'Enter':
        // keyCode 229 covers older Safari, which doesn't set isComposing
        if (e.nativeEvent.isComposing || e.keyCode === 229) break;
        if (isOpen || !submitOnEnter) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (isOpen && activeIndex >= 0 && rows[activeIndex]) {
          selectRow(rows[activeIndex]);
        }
        break;
      case 'Escape':
        if (isOpen) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
        break;
      case 'Backspace':
        if (multiple && displayInput === '' && multiValue.length > 0) {
          e.preventDefault();
          removeValue(multiValue[multiValue.length - 1]);
        }
        break;
      case 'Tab':
        close();
        break;
      default:
        break;
    }
  };

  const handleInputFocus = (e: FocusEvent<HTMLInputElement>) => {
    handleFocus();
    onFocus?.(e);
  };

  const handleInputBlur = (e: FocusEvent<HTMLInputElement>) => {
    handleBlur(e);
    onBlur?.(e);
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    handleKeyDown(e);
    onKeyDown?.(e);
  };

  const handleWrapperMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Don't steal focus from chips, their remove buttons, or the clear button
    if ((e.target as HTMLElement).closest('[data-chip], [data-combobox-clear]'))
      return;
    if (e.target !== inputRef.current) {
      e.preventDefault();
      inputRef.current?.focus();
    }
    if (!isOpen) open();
  };

  const handlePopupMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    // Text fields in a custom empty or loading message still need to take focus
    if (
      (e.target as HTMLElement).closest(
        'input, textarea, select, [contenteditable="true"]',
      )
    )
      return;
    e.preventDefault();
  };

  const hasSelection = multiple
    ? multiValue.length > 0
    : singleValue != null && singleValue !== '';
  const hasInputText = displayInput.length > 0;
  const showClearButton = clearable && !multiple && hasSelection && !disabled;
  const labelFloated = isFocused || isOpen || hasSelection || hasInputText;

  const activeRow = activeIndex >= 0 ? rows[activeIndex] : undefined;
  const activeDescendant = activeRow != null ? rowId(activeRow) : undefined;

  // Without `selectedOptions`, values in `options` keep their list order (the
  // original behavior); with it, chips follow value order so they don't jump
  // around as async results change.
  const chipOptions = useMemo<ComboboxOption[]>(() => {
    if (!multiple) return [];
    if (selectedOptions == null) {
      const fromOptions = options.filter((o) => multiValue.includes(o.value));
      if (!creatable) return fromOptions;
      const listed = new Set(fromOptions.map((o) => o.value));
      return [
        ...fromOptions,
        ...multiValue
          .filter((v) => !listed.has(v))
          .map((v) => ({ value: v, label: v })),
      ];
    }
    return multiValue
      .map(resolveOption)
      .filter((o): o is ComboboxOption => o != null);
  }, [
    multiple,
    selectedOptions,
    options,
    multiValue,
    creatable,
    resolveOption,
  ]);

  const sizeClass = styles[`combobox--size-${toKebab(size)}`];
  const hasChips = multiple && chipOptions.length > 0;
  const showInvalid = isFieldInvalid(invalid, message, messageTone);
  const showMessage = hasFieldMessage(message);
  const messageId = showMessage ? `${id}-message` : undefined;
  const rootClass = [
    styles.combobox,
    sizeClass,
    showInvalid ? styles['combobox--invalid'] : '',
    label != null && labelFloated ? styles['combobox--label-floated'] : '',
    leadingIcon != null ? styles['combobox--has-leading-icon'] : '',
    hasChips ? styles['combobox--has-chips'] : '',
    isOpen ? styles['combobox--open'] : '',
    disabled ? styles['combobox--disabled'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} ref={rootRef}>
      <div className={styles.combobox__wrapper} ref={anchorRef}>
        {label != null && (
          <label className={styles.combobox__label} htmlFor={id}>
            {label}
          </label>
        )}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- pointer convenience; the input owns keyboard interaction */}
        <div
          className={styles.combobox__inner}
          onMouseDown={handleWrapperMouseDown}
        >
          {leadingIcon != null && (
            <span className={styles['combobox__leading-icon']} aria-hidden>
              <IconSlotContext.Provider value={{ size: '16' }}>
                {leadingIcon}
              </IconSlotContext.Provider>
            </span>
          )}
          <div className={styles.combobox__value}>
            {multiple && chipOptions.length > 0 && (
              <ChipGroup
                aria-label={selectionsLabel ?? defaultSelectionsLabel(label)}
                disabled={disabled}
              >
                {chipOptions.map((option) => (
                  <Chip
                    key={option.value}
                    size={CHIP_SIZE_BY_COMBOBOX[size]}
                    leadingAvatar={option.leadingAvatar}
                    leadingIcon={
                      option.leadingAvatar == null
                        ? option.leadingVisual
                        : undefined
                    }
                    onRemove={
                      disabled
                        ? undefined
                        : (ev) => {
                            ev.stopPropagation();
                            removeValue(option.value);
                          }
                    }
                  >
                    {option.label}
                  </Chip>
                ))}
              </ChipGroup>
            )}
            <input
              {...rest}
              ref={setInputRef}
              id={id}
              className={styles.combobox__control}
              type="text"
              role="combobox"
              autoComplete="off"
              spellCheck={false}
              disabled={disabled}
              placeholder={
                multiple && chipOptions.length > 0 ? undefined : placeholder
              }
              value={displayInput}
              aria-label={ariaLabel}
              aria-describedby={mergeFieldDescribedBy(
                describedBy,
                messageId,
                undefined,
              )}
              aria-required={required ? true : undefined}
              aria-invalid={showInvalid ? true : undefined}
              aria-expanded={isOpen}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={activeDescendant}
              aria-busy={loading || undefined}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              onKeyDown={handleInputKeyDown}
            />
          </div>
          {showClearButton && (
            <button
              {...clearButtonProps}
              type="button"
              className={mergeClassNames(
                styles.combobox__clear,
                clearButtonProps?.className,
              )}
              aria-label={clearLabel}
              data-combobox-clear=""
              onClick={clearValue}
              onKeyDown={(e) => {
                // preventDefault() cancels the native click, so clear here.
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  clearValue();
                }
                clearButtonProps?.onKeyDown?.(e);
              }}
              onBlur={(e) => {
                clearButtonProps?.onBlur?.(e);
                handleBlur(e);
              }}
            >
              <Icon size={CLEAR_ICON_SIZE[size]} glyph={<CloseCircleIcon />} />
            </button>
          )}
          <span className={styles['combobox__trailing-icon']} aria-hidden>
            <Icon size="12" glyph={<ChevronDownIcon />} />
          </span>
        </div>
      </div>

      {showMessage && (
        <FieldMessage
          id={messageId}
          className={styles['combobox__message']}
          message={message}
          tone={messageTone ?? 'error'}
        />
      )}

      {popupMounted &&
        renderPortal(
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keeps focus on the input for presses anywhere in the menu
          <div
            ref={portalRef}
            className={[
              styles.combobox__popup,
              placement === 'above' ? styles['combobox__popup--above'] : '',
              popupVisible ? styles['combobox__popup--visible'] : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={popupStyle}
            onMouseDown={handlePopupMouseDown}
          >
            <PopoverMenu className={styles.combobox__menu}>
              <PopoverMenuScroll maxHeight={maxHeight}>
                {rows.length > 0 && (
                  <ul
                    id={listboxId}
                    className={styles.combobox__list}
                    role="listbox"
                    aria-multiselectable={multiple || undefined}
                    aria-label={
                      typeof label === 'string'
                        ? label
                        : (ariaLabel ?? listboxLabel)
                    }
                  >
                    {rows.map((row, index) => {
                      const active = index === activeIndex;
                      if (row.kind === 'create') {
                        return (
                          <li
                            key={rowId(row)}
                            className={styles.combobox__option}
                            role="presentation"
                          >
                            <MenuItem
                              id={rowId(row)}
                              role="option"
                              label={formatCreateLabel(row.inputValue)}
                              leadingVisual={<Icon glyph={<PlusIcon />} />}
                              active={active}
                              aria-selected={false}
                              onMouseEnter={() => hoverRow(index)}
                              onClick={() => createValue(row.inputValue)}
                            />
                          </li>
                        );
                      }
                      const { option } = row;
                      const selected = isSelected(option.value);
                      const leading = optionLeadingVisual(option);
                      return (
                        <li
                          key={option.value}
                          className={styles.combobox__option}
                          role="presentation"
                        >
                          <MenuItem
                            {...mergeMenuItemProps(
                              menuItemProps,
                              option.menuItemProps,
                            )}
                            id={rowId(row)}
                            role="option"
                            label={option.label}
                            secondaryLabel={option.secondaryLabel}
                            leadingElement={leading != null}
                            leadingVisual={leading}
                            trailingElement={selected}
                            active={active}
                            disabled={option.disabled}
                            aria-selected={selected}
                            onMouseEnter={() => hoverRow(index)}
                            onClick={() => selectOption(option)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                )}
                {loading ? (
                  <div className={styles.combobox__loading} role="status">
                    <Spinner size="16" aria-hidden />
                    <span>{loadingMessage}</span>
                  </div>
                ) : (
                  rows.length === 0 && (
                    <p className={styles.combobox__empty}>{emptyMessage}</p>
                  )
                )}
              </PopoverMenuScroll>
            </PopoverMenu>
          </div>,
        )}
    </div>
  );
});

export default Combobox;
