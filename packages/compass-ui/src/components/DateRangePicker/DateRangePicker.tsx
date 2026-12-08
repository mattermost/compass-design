import type {
  FocusEvent as ReactFocusEvent,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactNode,
} from 'react';
import { useState, useCallback, useEffect, useId, useRef } from 'react';
import Button from '@/components/Button/Button';
import IconButton from '@/components/IconButton/IconButton';
import { ICON_BUTTON_ICON_SIZES } from '@/components/IconButton/iconButtonSizes';
import Icon from '@/components/Icon/Icon';
import FieldClearButton from '@/components/field/FieldClearButton';
import type { BuiltInButtonProps } from '@/utils/props';
import CalendarOutlineIcon from '@mattermost/compass-icons/components/calendar-outline';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import { useAnchoredPopupPortal } from '@/hooks/useAnchoredPopupPortal';
import { useOutsideClose } from '@/hooks/useOutsideClose';
import { usePopoverTransition } from '@/hooks/usePopoverTransition';
import styles from './DateRangePicker.module.scss';

export type DateRangePickerMode = 'date' | 'range';

export interface DateRangePickerProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'size'
> {
  /** Optional CSS class name applied to the root element. */
  className?: string;
  /**
   * Floating label, like `TextInput`, `Select` and `Combobox`. It sits inside the field and
   * moves to the top edge when the field is open or has a value. It also names the trigger
   * for assistive technology (via `aria-labelledby`). Accepts translated nodes.
   */
  label?: ReactNode;
  /** Selection mode: single date or range. Default: 'date'. */
  mode?: DateRangePickerMode;
  /** Controlled selected date (single mode). ISO string yyyy-mm-dd. */
  value?: string;
  /** Controlled start date (range mode). ISO string. */
  startDate?: string;
  /** Controlled end date (range mode). ISO string. */
  endDate?: string;
  /** Called when a date is selected (single mode). */
  onChange?: (date: string) => void;
  /** Called when range changes (range mode). */
  onRangeChange?: (start: string, end: string) => void;
  /** Portal mount node for the calendar; defaults to `document.body`. */
  portalContainer?: HTMLElement | null;
  /** Stacking order for the portaled calendar. */
  zIndex?: number;
  /** Trigger text when no date is selected. Default: "mm/dd/yyyy". */
  placeholder?: string;
  /** Formats an ISO `yyyy-mm-dd` date for the trigger. Default: `mm/dd/yyyy`. */
  formatDate?: (iso: string) => string;
  /** Twelve month names, January first. Default: English. */
  monthNames?: string[];
  /**
   * Twelve short month names for the calendar header, January first. Default: the
   * first three letters of the English names, or `monthNames` unchanged when you pass
   * your own (so a translation is never cut mid-word). The full `monthNames` still
   * label the day grid for assistive technology.
   */
  shortMonthNames?: string[];
  /** Seven short weekday names, Sunday first. Default: "Su" … "Sa". */
  weekdayNames?: string[];
  /** Accessible name for the calendar dialog. Default: "Date picker". */
  dialogLabel?: string;
  /** Today button text. Default: "Today". */
  todayLabel?: ReactNode;
  /** Accessible name for the previous-month button. Default: "Previous month". */
  previousMonthLabel?: string;
  /** Accessible name for the next-month button. Default: "Next month". */
  nextMonthLabel?: string;
  /**
   * Shows a clear button once a date (or range) is set. Clearing calls `onChange('')` in
   * single mode and `onRangeChange('', '')` in range mode. Default: `false`.
   */
  clearable?: boolean;
  /** Accessible name for the clear button. Default: "Clear". */
  clearLabel?: string;
  /** Extra props for the built-in clear button (`data-testid`, `className`, …). */
  clearButtonProps?: BuiltInButtonProps;
}

/** Approximate calendar panel height for the initial flip decision. */
const CALENDAR_PREFERRED_HEIGHT = 360;

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDateDisplay(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function isSameDay(a: string, b: string): boolean {
  return a === b;
}

function isBetween(date: string, start: string, end: string): boolean {
  if (!start || !end) return false;
  const [s, e] = start < end ? [start, end] : [end, start];
  return date > s && date < e;
}

/** Year and zero-based month of an ISO `yyyy-mm-dd` date, or `null` if it isn't one. */
function monthFromIso(iso: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})-\d{2}/.exec(iso);
  if (!match) return null;
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return null;
  return { year: Number(match[1]), month };
}

function dayFromIso(iso: string, year: number, month: number): number | null {
  if (!iso) return null;
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (y === year && m === month + 1) return d;
  return null;
}

/**
 * The Date and Range Picker lets people pick a single date or a start/end range from a
 * calendar. The trigger is a compact field; the calendar is a popover anchored 4px below it.
 */
export default function DateRangePicker({
  className = '',
  mode = 'date',
  value,
  startDate,
  endDate,
  onChange,
  onRangeChange,
  disabled,
  required,
  onFocus,
  onBlur,
  label,
  id: idProp,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  portalContainer = null,
  zIndex,
  placeholder = 'mm/dd/yyyy',
  formatDate = formatDateDisplay,
  monthNames = MONTHS,
  shortMonthNames = monthNames === MONTHS
    ? MONTHS.map((month) => month.slice(0, 3))
    : monthNames,
  weekdayNames = WEEKDAYS,
  dialogLabel = 'Date picker',
  todayLabel = 'Today',
  previousMonthLabel = 'Previous month',
  nextMonthLabel = 'Next month',
  clearable = false,
  clearLabel = 'Clear',
  clearButtonProps,
}: DateRangePickerProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const popoverId = `${id}-popover`;
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  // `label` is a ReactNode, so `false` / `true` / '' (from `cond && 'Label'`) render nothing.
  const hasLabel = label != null && typeof label !== 'boolean' && label !== '';
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const todayIso = toIso(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  // Calendar display state. Starts on the month of the selected date (or range start)
  // so a controlled field with a value never flashes today's month.
  const initialMonth = monthFromIso(
    mode === 'date' ? (value ?? '') : (startDate ?? ''),
  );
  const [displayYear, setDisplayYear] = useState(
    initialMonth?.year ?? today.getFullYear(),
  );
  const [displayMonth, setDisplayMonth] = useState(
    initialMonth?.month ?? today.getMonth(),
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  /** Roving tabindex day-of-month within the visible grid. */
  const [focusedDay, setFocusedDay] = useState(1);

  // Internal selection state (uncontrolled fallback)
  const [internalDate, setInternalDate] = useState('');
  const [internalStart, setInternalStart] = useState('');
  const [internalEnd, setInternalEnd] = useState('');

  const selectedDate = value ?? internalDate;
  const selectedStart = startDate ?? internalStart;
  const selectedEnd = endDate ?? internalEnd;

  const hasValue =
    mode === 'date' ? Boolean(selectedDate) : Boolean(selectedStart);

  const { mounted: popoverMounted, visible: popoverVisible } =
    usePopoverTransition(isOpen);

  const {
    placement,
    style: popoverStyle,
    portalRef,
    renderPortal,
  } = useAnchoredPopupPortal(triggerRef, popoverMounted, {
    preferredHeight: CALENDAR_PREFERRED_HEIGHT,
    portalContainer,
    zIndex,
    matchWidth: false,
  });

  const close = useCallback((restoreFocus = true) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useOutsideClose(rootRef, isOpen, () => close(true), portalRef);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  // Close when focus leaves the field and the portaled calendar.
  useEffect(() => {
    if (!isOpen) return;

    function handleFocusIn(e: FocusEvent) {
      const target = e.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (portalRef.current?.contains(target)) return;
      close(false);
    }

    document.addEventListener('focusin', handleFocusIn);
    return () => document.removeEventListener('focusin', handleFocusIn);
  }, [isOpen, close, portalRef]);

  const daysInMonth = getDaysInMonth(displayYear, displayMonth);

  const initialFocusDay = useCallback(() => {
    if (mode === 'date') {
      const fromValue = dayFromIso(selectedDate, displayYear, displayMonth);
      if (fromValue) return fromValue;
    } else {
      const fromEnd = dayFromIso(selectedEnd, displayYear, displayMonth);
      if (fromEnd) return fromEnd;
      const fromStart = dayFromIso(selectedStart, displayYear, displayMonth);
      if (fromStart) return fromStart;
    }
    const fromToday = dayFromIso(todayIso, displayYear, displayMonth);
    if (fromToday) return fromToday;
    return 1;
  }, [
    mode,
    selectedDate,
    selectedStart,
    selectedEnd,
    displayYear,
    displayMonth,
    todayIso,
  ]);

  // On open: after the enter transition enables pointer-events, move focus
  // into the day grid (selected day, today, or the 1st).
  useEffect(() => {
    if (!isOpen || !popoverVisible) return;
    const day = initialFocusDay();
    setFocusedDay(day);
    const frame = requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-day="${day}"]`)
        ?.focus();
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open/visible transition only
  }, [isOpen, popoverVisible]);

  const focusDayButton = useCallback((day: number) => {
    setFocusedDay(day);
    requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-day="${day}"]`)
        ?.focus();
    });
  }, []);

  /** Opens the calendar on the month of the selected date, or of the range start. */
  const openCalendar = useCallback(() => {
    const target = monthFromIso(mode === 'date' ? selectedDate : selectedStart);
    // No selection (e.g. just cleared): open on today's month, not the last one browsed.
    const now = new Date();
    setDisplayYear(target?.year ?? now.getFullYear());
    setDisplayMonth(target?.month ?? now.getMonth());
    setIsOpen(true);
  }, [mode, selectedDate, selectedStart]);

  const handleToggle = useCallback(() => {
    if (disabled) return;
    if (isOpen) {
      setIsOpen(false);
    } else {
      openCalendar();
    }
  }, [disabled, isOpen, openCalendar]);

  const handleClear = useCallback(() => {
    if (mode === 'date') {
      if (onChange) {
        onChange('');
      } else {
        setInternalDate('');
      }
    } else {
      if (onRangeChange) {
        onRangeChange('', '');
      } else {
        setInternalStart('');
        setInternalEnd('');
      }
      // Controlled range: the half-picked start lives in internal state too.
      setInternalStart('');
      setInternalEnd('');
    }
    // Clear can be pressed while the calendar is open; don't leave it on the old month.
    setIsOpen(false);
    triggerRef.current?.focus();
  }, [mode, onChange, onRangeChange]);

  const handlePrevMonth = useCallback(() => {
    setDisplayMonth((m) => {
      if (m === 0) {
        setDisplayYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setDisplayMonth((m) => {
      if (m === 11) {
        setDisplayYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  }, []);

  const goToAdjacentMonth = useCallback(
    (direction: -1 | 1, preferDay: number) => {
      const nextMonth =
        direction === -1
          ? displayMonth === 0
            ? 11
            : displayMonth - 1
          : displayMonth === 11
            ? 0
            : displayMonth + 1;
      const nextYear =
        direction === -1
          ? displayMonth === 0
            ? displayYear - 1
            : displayYear
          : displayMonth === 11
            ? displayYear + 1
            : displayYear;
      const maxDay = getDaysInMonth(nextYear, nextMonth);
      setDisplayYear(nextYear);
      setDisplayMonth(nextMonth);
      focusDayButton(Math.min(preferDay, maxDay));
    },
    [displayMonth, displayYear, focusDayButton],
  );

  const handleToday = useCallback(() => {
    const now = new Date();
    setDisplayYear(now.getFullYear());
    setDisplayMonth(now.getMonth());
    focusDayButton(now.getDate());
  }, [focusDayButton]);

  const handleDayClick = useCallback(
    (iso: string, day: number) => {
      if (mode === 'date') {
        if (onChange) {
          onChange(iso);
        } else {
          setInternalDate(iso);
        }
        close(true);
      } else {
        // range mode: first click = start, second = end
        if (!selectedStart || (selectedStart && selectedEnd)) {
          setInternalStart(iso);
          setInternalEnd('');
          setFocusedDay(day);
        } else {
          const [s, e] =
            iso >= selectedStart ? [selectedStart, iso] : [iso, selectedStart];
          if (onRangeChange) {
            onRangeChange(s, e);
          } else {
            setInternalStart(s);
            setInternalEnd(e);
          }
          close(true);
        }
      }
    },
    [mode, selectedStart, selectedEnd, onChange, onRangeChange, close],
  );

  const moveFocusedDay = useCallback(
    (delta: number) => {
      const next = focusedDay + delta;
      if (next >= 1 && next <= daysInMonth) {
        focusDayButton(next);
        return;
      }
      if (next < 1) {
        goToAdjacentMonth(
          -1,
          getDaysInMonth(
            displayMonth === 0 ? displayYear - 1 : displayYear,
            displayMonth === 0 ? 11 : displayMonth - 1,
          ) + next,
        );
      } else {
        goToAdjacentMonth(1, next - daysInMonth);
      }
    },
    [
      focusedDay,
      daysInMonth,
      displayMonth,
      displayYear,
      focusDayButton,
      goToAdjacentMonth,
    ],
  );

  const handleDayKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, day: number) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          moveFocusedDay(-1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveFocusedDay(1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          moveFocusedDay(-7);
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveFocusedDay(7);
          break;
        case 'Home':
          e.preventDefault();
          focusDayButton(1);
          break;
        case 'End':
          e.preventDefault();
          focusDayButton(daysInMonth);
          break;
        case 'PageUp':
          e.preventDefault();
          goToAdjacentMonth(-1, day);
          break;
        case 'PageDown':
          e.preventDefault();
          goToAdjacentMonth(1, day);
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          setFocusedDay(day);
          handleDayClick(toIso(displayYear, displayMonth, day), day);
          break;
        default:
          break;
      }
    },
    [
      moveFocusedDay,
      focusDayButton,
      daysInMonth,
      goToAdjacentMonth,
      handleDayClick,
      displayYear,
      displayMonth,
    ],
  );

  const handleTriggerKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          handleToggle();
          break;
        case 'ArrowDown':
          if (!isOpen) {
            e.preventDefault();
            openCalendar();
          }
          break;
        case 'Escape':
          if (isOpen) {
            e.preventDefault();
            close(true);
          }
          break;
        default:
          break;
      }
    },
    [disabled, handleToggle, isOpen, close, openCalendar],
  );

  // Keep focusedDay in range when the month changes (nav buttons / PageUp).
  useEffect(() => {
    if (!isOpen) return;
    setFocusedDay((d) => Math.min(Math.max(1, d), daysInMonth));
  }, [isOpen, daysInMonth, displayMonth, displayYear]);

  // Build calendar grid
  const firstDay = getFirstDayOfWeek(displayYear, displayMonth);

  // Build weeks (rows of 7 cells; null = empty)
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const displayValue =
    mode === 'date'
      ? selectedDate
        ? formatDate(selectedDate)
        : ''
      : selectedStart
        ? `${formatDate(selectedStart)}${selectedEnd ? ` – ${formatDate(selectedEnd)}` : ''}`
        : '';

  const showClear = clearable && hasValue && !disabled;

  const rootClass = [
    styles['date-range-picker'],
    isOpen ? styles['date-range-picker--open'] : '',
    disabled ? styles['date-range-picker--disabled'] : '',
    hasLabel ? styles['date-range-picker--has-label'] : '',
    showClear ? styles['date-range-picker--has-clear'] : '',
    hasLabel && (isOpen || isFocused || hasValue)
      ? styles['date-range-picker--label-floated']
      : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={rootRef} className={rootClass}>
      {hasLabel && (
        <span id={labelId} className={styles['date-range-picker__label']}>
          {label}
        </span>
      )}

      {/* Trigger input */}
      <div
        ref={triggerRef}
        className={styles['date-range-picker__trigger']}
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={popoverMounted ? popoverId : undefined}
        aria-disabled={disabled || undefined}
        aria-required={required || undefined}
        aria-label={
          ariaLabel ??
          (ariaLabelledby == null && !hasLabel && !displayValue && !placeholder
            ? dialogLabel
            : undefined)
        }
        aria-labelledby={
          ariaLabelledby ??
          (ariaLabel == null
            ? hasLabel
              ? labelId
              : displayValue || placeholder
                ? valueId
                : undefined
            : undefined)
        }
        aria-describedby={ariaDescribedby}
        tabIndex={disabled ? -1 : 0}
        id={id}
        data-has-value={hasValue ? '' : undefined}
        onClick={handleToggle}
        onKeyDown={handleTriggerKeyDown}
        onFocus={(event) => {
          setIsFocused(true);
          // The trigger is a div; consumers typed the callbacks for the input props.
          onFocus?.(event as unknown as ReactFocusEvent<HTMLInputElement>);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event as unknown as ReactFocusEvent<HTMLInputElement>);
        }}
      >
        <span
          className={styles['date-range-picker__calendar-icon']}
          aria-hidden
        >
          <Icon size="16" glyph={<CalendarOutlineIcon />} />
        </span>
        <span id={valueId} className={styles['date-range-picker__value']}>
          {displayValue || placeholder}
        </span>
        <span className={styles['date-range-picker__chevron']} aria-hidden>
          <Icon size="12" glyph={<ChevronDownIcon />} />
        </span>
      </div>

      {showClear && (
        <FieldClearButton
          size="medium"
          clearLabel={clearLabel}
          clearButtonProps={clearButtonProps}
          onClick={handleClear}
          className={styles['date-range-picker__clear']}
        />
      )}

      {/* Calendar popover */}
      {popoverMounted &&
        renderPortal(
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- WAI-ARIA dialog pattern: Escape closes the calendar
          <div
            ref={portalRef}
            id={popoverId}
            className={[
              styles['date-range-picker__popover'],
              placement === 'above'
                ? styles['date-range-picker__popover--above']
                : '',
              popoverVisible
                ? styles['date-range-picker__popover--visible']
                : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={popoverStyle}
            role="dialog"
            aria-modal="false"
            aria-label={dialogLabel}
            onKeyDown={(e) => {
              // Consume Escape here (React bubbling) so a parent Modal sees it
              // as handled; the document listener only runs after the Modal.
              if (e.key === 'Escape' && !e.defaultPrevented) {
                e.preventDefault();
                close(true);
              }
            }}
          >
            {/* Header */}
            <div className={styles['date-range-picker__header']}>
              <span
                className={styles['date-range-picker__month-label']}
                aria-live="polite"
              >
                {shortMonthNames[displayMonth]} {displayYear}
              </span>
              <div className={styles['date-range-picker__header-actions']}>
                <Button
                  emphasis="quaternary"
                  size="small"
                  compact
                  leadingIcon={
                    <Icon size="16" glyph={<CalendarOutlineIcon />} />
                  }
                  onClick={handleToday}
                >
                  {todayLabel}
                </Button>
                <div className={styles['date-range-picker__nav-buttons']}>
                  <IconButton
                    size="medium"
                    padding="compact"
                    icon={
                      <Icon
                        size={ICON_BUTTON_ICON_SIZES['medium']}
                        glyph={<ChevronLeftIcon />}
                      />
                    }
                    onClick={handlePrevMonth}
                    aria-label={previousMonthLabel}
                  />
                  <IconButton
                    size="medium"
                    padding="compact"
                    icon={
                      <Icon
                        size={ICON_BUTTON_ICON_SIZES['medium']}
                        glyph={<ChevronRightIcon />}
                      />
                    }
                    onClick={handleNextMonth}
                    aria-label={nextMonthLabel}
                  />
                </div>
              </div>
            </div>

            {/* Weekday headers */}
            <div className={styles['date-range-picker__weekdays']} aria-hidden>
              {weekdayNames.map((d, i) => (
                <span key={i} className={styles['date-range-picker__weekday']}>
                  {d}
                </span>
              ))}
            </div>

            {/* Date grid */}
            <div
              ref={gridRef}
              className={styles['date-range-picker__grid']}
              role="grid"
              aria-label={`${monthNames[displayMonth]} ${displayYear}`}
            >
              {weeks.map((week, wi) => (
                <div
                  key={wi}
                  className={styles['date-range-picker__week']}
                  role="row"
                >
                  {week.map((day, di) => {
                    if (day == null) {
                      return (
                        <span
                          key={di}
                          className={styles['date-range-picker__day-empty']}
                          role="gridcell"
                        />
                      );
                    }
                    const iso = toIso(displayYear, displayMonth, day);
                    const isToday = iso === todayIso;
                    const isRangeStart =
                      mode === 'range' && isSameDay(iso, selectedStart);
                    const isRangeEnd =
                      mode === 'range' &&
                      Boolean(selectedEnd) &&
                      isSameDay(iso, selectedEnd);
                    const isSelected =
                      mode === 'date'
                        ? isSameDay(iso, selectedDate)
                        : isRangeStart || isRangeEnd;
                    const isInRange =
                      mode === 'range' &&
                      isBetween(iso, selectedStart, selectedEnd);
                    const hasRangeSpan =
                      mode === 'range' &&
                      Boolean(selectedStart) &&
                      Boolean(selectedEnd) &&
                      selectedStart !== selectedEnd;

                    const cellClass = [
                      styles['date-range-picker__day-cell'],
                      isInRange
                        ? styles['date-range-picker__day-cell--in-range']
                        : '',
                      hasRangeSpan && isRangeStart
                        ? styles['date-range-picker__day-cell--range-start']
                        : '',
                      hasRangeSpan && isRangeEnd
                        ? styles['date-range-picker__day-cell--range-end']
                        : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    const dayClass = [
                      styles['date-range-picker__day'],
                      isSelected
                        ? styles['date-range-picker__day--selected']
                        : '',
                      isToday && !isSelected
                        ? styles['date-range-picker__day--today']
                        : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <div key={di} className={cellClass} role="gridcell">
                        <button
                          type="button"
                          className={dayClass}
                          data-day={day}
                          tabIndex={focusedDay === day ? 0 : -1}
                          onClick={() => handleDayClick(iso, day)}
                          onFocus={() => setFocusedDay(day)}
                          onKeyDown={(e) => handleDayKeyDown(e, day)}
                          aria-label={iso}
                          aria-pressed={isSelected}
                          aria-current={isToday ? 'date' : undefined}
                        >
                          {day}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>,
        )}
    </div>
  );
}
