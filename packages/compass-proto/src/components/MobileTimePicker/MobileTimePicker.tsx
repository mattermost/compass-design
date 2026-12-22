import { useEffect, useRef, useState } from 'react';
import styles from './MobileTimePicker.module.scss';

/** A start/end time pair in minutes from midnight. */
export interface MobileTimeRange {
  start: number;
  end: number;
}

export interface MobileTimePickerProps {
  range: MobileTimeRange;
  onChange: (next: MobileTimeRange) => void;
  /** 24-hour wheel (00–23, no AM/PM column). Default: false (12-hour). */
  clock24?: boolean;
  /** Minute step for the wheel options. Default: 30. */
  stepMinutes?: number;
  startLabel?: string;
  endLabel?: string;
  /** Validation message shown under the rows; also tints the end pill. */
  error?: string | null;
  idPrefix?: string;
  className?: string;
}

type WheelOption = { value: number; label: string };

const ITEM_HEIGHT = 36;
const HOURS_12: WheelOption[] = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(
  (h) => ({ value: h, label: String(h) }),
);
const HOURS_24: WheelOption[] = Array.from({ length: 24 }, (_, h) => ({
  value: h,
  label: String(h).padStart(2, '0'),
}));
const PERIODS: WheelOption[] = [
  { value: 0, label: 'AM' },
  { value: 1, label: 'PM' },
];

function minuteOptions(step: number): WheelOption[] {
  const options: WheelOption[] = [];
  for (let m = 0; m < 60; m += step) {
    options.push({ value: m, label: String(m).padStart(2, '0') });
  }
  return options;
}

function formatTime(total: number, clock24: boolean): string {
  const h24 = Math.floor(total / 60) % 24;
  const m = total % 60;
  const minutes = String(m).padStart(2, '0');
  if (clock24) return `${String(h24).padStart(2, '0')}:${minutes}`;
  const period = h24 >= 12 ? 'PM' : 'AM';
  return `${h24 % 12 || 12}:${minutes} ${period}`;
}

function splitMinutes(total: number, clock24: boolean) {
  const h24 = Math.floor(total / 60) % 24;
  const minute = total % 60;
  if (clock24) return { hour: h24, minute, period: 0 };
  const period = h24 >= 12 ? 1 : 0;
  const hour = h24 % 12 || 12;
  return { hour, minute, period };
}

function toMinutes(
  hour: number,
  minute: number,
  period: number,
  clock24: boolean,
): number {
  if (clock24) return hour * 60 + minute;
  const h24 = (hour % 12) + (period ? 12 : 0);
  return h24 * 60 + minute;
}

function WheelColumn({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: WheelOption[];
  value: number;
  onChange: (next: number) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  // Sync scroll position when the value changes externally (e.g. switching Start/End).
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const target = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - target) > 2) {
      el.scrollTo({ top: target, behavior: 'auto' });
    }
  }, [selectedIndex]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleScroll = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const el = listRef.current;
      if (!el) return;
      const idx = Math.min(
        options.length - 1,
        Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT)),
      );
      const next = options[idx]?.value;
      if (next !== undefined && next !== value) onChange(next);
    }, 80);
  };

  const select = (idx: number, next: number) => {
    listRef.current?.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
    if (next !== value) onChange(next);
  };

  return (
    <div
      ref={listRef}
      className={styles['mobile-time-picker__wheel-column']}
      role="listbox"
      aria-label={label}
      onScroll={handleScroll}
    >
      <div className={styles['mobile-time-picker__wheel-spacer']} aria-hidden />
      {options.map((opt, idx) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="option"
            aria-selected={selected}
            className={[
              styles['mobile-time-picker__wheel-option'],
              selected && styles['mobile-time-picker__wheel-option--selected'],
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => select(idx, opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
      <div className={styles['mobile-time-picker__wheel-spacer']} aria-hidden />
    </div>
  );
}

function TimeWheel({
  minutes,
  clock24,
  stepMinutes,
  onChange,
}: {
  minutes: number;
  clock24: boolean;
  stepMinutes: number;
  onChange: (next: number) => void;
}) {
  const { hour, minute, period } = splitMinutes(minutes, clock24);
  // Keep an off-step minute selectable so the wheel matches the pill value.
  const stepOptions = minuteOptions(stepMinutes);
  const minuteOpts = stepOptions.some((o) => o.value === minute)
    ? stepOptions
    : [
        ...stepOptions,
        { value: minute, label: String(minute).padStart(2, '0') },
      ].sort((a, b) => a.value - b.value);
  return (
    <div className={styles['mobile-time-picker__wheel']}>
      <div
        className={styles['mobile-time-picker__wheel-highlight']}
        aria-hidden
      />
      <WheelColumn
        label="Hour"
        options={clock24 ? HOURS_24 : HOURS_12}
        value={hour}
        onChange={(h) => onChange(toMinutes(h, minute, period, clock24))}
      />
      <WheelColumn
        label="Minute"
        options={minuteOpts}
        value={minute}
        onChange={(m) => onChange(toMinutes(hour, m, period, clock24))}
      />
      {!clock24 && (
        <WheelColumn
          label="AM or PM"
          options={PERIODS}
          value={period}
          onChange={(p) => onChange(toMinutes(hour, minute, p, clock24))}
        />
      )}
    </div>
  );
}

/**
 * iOS-style start / end time picker: compact time-pill rows with an inline,
 * animated scroll-wheel picker. Host owns validation via `error`.
 */
export default function MobileTimePicker({
  range,
  onChange,
  clock24 = false,
  stepMinutes = 30,
  startLabel = 'Start time',
  endLabel = 'End time',
  error = null,
  idPrefix,
  className = '',
}: MobileTimePickerProps) {
  const [active, setActive] = useState<'start' | 'end' | null>(null);
  // A pending wheel scroll can fire after the other row changed the range;
  // emit from the latest range so that edit is not reverted.
  const rangeRef = useRef(range);
  rangeRef.current = range;
  const safeStep =
    Number.isFinite(stepMinutes) && stepMinutes > 0
      ? Math.round(stepMinutes)
      : 30;

  const toggle = (which: 'start' | 'end') =>
    setActive((cur) => (cur === which ? null : which));

  const renderRow = (which: 'start' | 'end', label: string, value: number) => {
    const open = active === which;
    return (
      <div className={styles['mobile-time-picker__row-wrap']}>
        <div className={styles['mobile-time-picker__row']}>
          <span className={styles['mobile-time-picker__label']}>{label}</span>
          <button
            id={idPrefix ? `${idPrefix}-${which}` : undefined}
            type="button"
            className={[
              styles['mobile-time-picker__pill'],
              open && styles['mobile-time-picker__pill--active'],
              error &&
                which === 'end' &&
                styles['mobile-time-picker__pill--invalid'],
            ]
              .filter(Boolean)
              .join(' ')}
            aria-expanded={open}
            aria-label={`${label}, ${formatTime(value, clock24)}`}
            onClick={() => toggle(which)}
          >
            {formatTime(value, clock24)}
          </button>
        </div>
        <div
          className={[
            styles['mobile-time-picker__collapse'],
            open && styles['mobile-time-picker__collapse--open'],
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden={!open}
          inert={!open ? true : undefined}
        >
          <div className={styles['mobile-time-picker__collapse-inner']}>
            <TimeWheel
              minutes={value}
              clock24={clock24}
              stepMinutes={safeStep}
              onChange={(next) =>
                onChange({ ...rangeRef.current, [which]: next })
              }
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={[styles['mobile-time-picker'], className]
        .filter(Boolean)
        .join(' ')}
    >
      {renderRow('start', startLabel, range.start)}
      {renderRow('end', endLabel, range.end)}
      {error && (
        <p className={styles['mobile-time-picker__error']} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
