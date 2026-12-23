import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent,
  PointerEvent,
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
import CheckIcon from '@mattermost/compass-icons/components/check';
import Icon from '@/components/Icon/Icon';
import type { FieldMessageTone } from '@/components/FieldMessage/FieldMessage';
import TextInput from '@/components/TextInput/TextInput';
import { useAnchoredPopupPortal } from '@/hooks/useAnchoredPopupPortal';
import { useOutsideClose } from '@/hooks/useOutsideClose';
import { usePopoverTransition } from '@/hooks/usePopoverTransition';
import { mergeClassNames } from '@/utils/props';
import type { BuiltInButtonProps } from '@/utils/props';
import { toKebab } from '@/utils/string';
import { hexToHsv, hsvToHex, normalizeHex } from './colorUtils';
import type { Hsv } from './colorUtils';
import {
  COLOR_PICKER_DEFAULT_COLORS,
  COLOR_PICKER_DEFAULT_MODES,
} from './palette';
import type { ColorPickerMode, ColorPickerOption } from './palette';
import styles from './ColorPicker.module.scss';

export type { ColorPickerMode, ColorPickerOption } from './palette';
export {
  COLOR_PICKER_DEFAULT_COLORS,
  COLOR_PICKER_DEFAULT_MODES,
} from './palette';

/**
 * `field`: a hex field with a swatch that opens a picker. `swatch-picker`: just
 * the preset swatches, always visible, as a radio group (no field, no popover;
 * `modes`, `size`, `label` and `message` don't apply).
 */
export type ColorPickerVariant = 'field' | 'swatch-picker';

export type ColorPickerSize = 'small' | 'medium' | 'large';

const PANEL_PREFERRED_HEIGHT = 320;
const KEY_STEP = 0.01;

export interface ColorPickerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Which pickers the popover offers, in a fixed order (area, sliders, swatches). Default: area and swatches. */
  modes?: ColorPickerMode[];
  /** `field` (default) or `swatch-picker`: only the preset swatches, inline, with no field or popover. */
  variant?: ColorPickerVariant;
  /** Preset swatch size: 20, 24 or 32px. Independent of the field `size`. Default: `medium`. */
  swatchSize?: ColorPickerSize;
  /** Accessible name of the saturation slider. Default: "Saturation". */
  saturationLabel?: string;
  /** Accessible name of the brightness slider. Default: "Brightness". */
  brightnessLabel?: string;
  /** Preset swatches shown under the color area. Pass `[]` to hide them. Default: {@link COLOR_PICKER_DEFAULT_COLORS}. */
  colors?: ColorPickerOption[];
  /** Selected hex color (controlled), `#RRGGBB`. */
  value?: string;
  /** Initial hex color when uncontrolled. */
  defaultValue?: string;
  /** Called with the normalized hex color (`#RRGGBB`). */
  onChange?: (value: string) => void;
  /** Field size, matching Text Input. Default: `medium`. */
  size?: ColorPickerSize;
  /** Disables the swatch button and the hex field. */
  disabled?: boolean;
  /** Floating label of the hex field. Accepts translated nodes. */
  label?: ReactNode;
  /** Message under the field. Shows error tone for an invalid hex unless overridden. */
  message?: ReactNode;
  /** Visual tone for `message`. Default: error. */
  messageTone?: FieldMessageTone;
  /** Builds the area's screen-reader value text from saturation and brightness (0–100). */
  formatAreaValueLabel?: (saturation: number, brightness: number) => string;
  /** Message shown when typed text is not a valid hex color. */
  invalidHexMessage?: ReactNode;
  /** Name of the hex field for form submission. */
  name?: string;
  /** Accessible name of the swatch button that opens the picker. Default: "Choose color". */
  triggerLabel?: string;
  /** Accessible name of the popover dialog. Default: "Color picker". */
  dialogLabel?: string;
  /** Accessible name of the saturation and brightness area. Default: "Saturation and brightness". */
  areaLabel?: string;
  /** Accessible name of the hue slider. Default: "Hue". */
  hueLabel?: string;
  /** Accessible name of the preset swatch group. Default: "Preset colors". */
  presetsLabel?: string;
  /** Extra attributes for the swatch button that opens the picker (e.g. `data-testid`). Its `aria-label`, `aria-expanded` and open behavior win; `onClick` runs first. */
  triggerButtonProps?: BuiltInButtonProps;
  /** Portal mount node for the popover. Default: `document.body`. */
  portalContainer?: HTMLElement | null;
  /** z-index of the popover. */
  zIndex?: number | string;
  className?: string;
}

function sameColor(a: string | undefined, b: string): boolean {
  if (a == null) return false;
  const na = normalizeHex(a);
  return na != null && na === normalizeHex(b);
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A ColorPicker is a hex field with a swatch that opens a popover: a saturation and
 * brightness area, a hue slider and preset swatches. Use it where a person labels or
 * themes something: a channel label color, a board option color, an accent.
 */
const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  function ColorPicker(
    {
      modes = COLOR_PICKER_DEFAULT_MODES,
      variant = 'field',
      swatchSize = 'medium',
      saturationLabel = 'Saturation',
      brightnessLabel = 'Brightness',
      colors = COLOR_PICKER_DEFAULT_COLORS,
      value,
      defaultValue,
      onChange,
      size = 'medium',
      disabled = false,
      label,
      message,
      messageTone,
      formatAreaValueLabel = (sat, bri) =>
        `Saturation ${sat}%, brightness ${bri}%`,
      invalidHexMessage = 'Enter a valid hex color, like #1C58D9',
      name,
      triggerLabel = 'Choose color',
      dialogLabel = 'Color picker',
      areaLabel = 'Saturation and brightness',
      hueLabel = 'Hue',
      presetsLabel = 'Preset colors',
      triggerButtonProps,
      portalContainer,
      zIndex,
      className,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [inner, setInner] = useState(defaultValue);
    const current = isControlled ? value : inner;
    const normalized = current != null ? normalizeHex(current) : null;

    const [isOpen, setIsOpen] = useState(false);
    const [draft, setDraft] = useState<string | null>(null);
    const [hexError, setHexError] = useState(false);

    // HSV is the source of truth while dragging so hue survives gray/black and
    // rounding to hex doesn't make the thumb jump.
    const [hsv, setHsv] = useState<Hsv>(
      () => (normalized ? hexToHsv(normalized) : null) ?? { h: 0, s: 0, v: 0 },
    );
    useEffect(() => {
      if (!normalized) return;
      setHsv((prev) =>
        hsvToHex(prev) === normalized ? prev : (hexToHsv(normalized) ?? prev),
      );
      // A value that arrives from outside (parent update, preset) replaces
      // in-progress text; text that already means this color is kept.
      setDraft((d) => (d != null && normalizeHex(d) !== normalized ? null : d));
      setHexError(false);
    }, [normalized]);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const areaRef = useRef<HTMLDivElement | null>(null);
    const panelId = useId();
    const generatedName = useId();

    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const { mounted, visible } = usePopoverTransition(isOpen);
    const {
      placement,
      style: panelStyle,
      portalRef,
      renderPortal,
    } = useAnchoredPopupPortal(rootRef, mounted, {
      preferredHeight: PANEL_PREFERRED_HEIGHT,
      portalContainer,
      zIndex,
      matchWidth: false,
    });

    const close = useCallback((restoreFocus = true) => {
      setIsOpen(false);
      if (restoreFocus) triggerRef.current?.focus();
    }, []);

    useOutsideClose(rootRef, isOpen, () => close(false), portalRef);

    // A popover left open must not keep editing a field that just became disabled.
    useEffect(() => {
      if (disabled) setIsOpen(false);
    }, [disabled]);

    // Escape inside the popover or on the field is handled here, in React, so it
    // runs before a host Modal's dialog-root handler (events bubble through the
    // portal) and keeps the Modal open.
    const onEscape = (e: KeyboardEvent<HTMLElement>) => {
      if (isOpen && e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        e.stopPropagation();
        close(true);
      }
    };

    useEffect(() => {
      if (!isOpen) return;
      const onKey = (e: globalThis.KeyboardEvent) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          close(true);
        }
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, close]);

    useEffect(() => {
      if (!isOpen || !mounted) return;
      const first = portalRef.current?.querySelector<HTMLElement>(
        '[tabindex="0"], input, button:not(:disabled)',
      );
      first?.focus();
      // eslint-disable-next-line react-hooks/exhaustive-deps -- focus once on open
    }, [isOpen]);

    const commit = (next: string) => {
      if (!isControlled) setInner(next);
      onChange?.(next);
    };

    const applyHsv = (next: Hsv) => {
      setHsv(next);
      setDraft(null);
      setHexError(false);
      commit(hsvToHex(next));
    };

    const pointFromEvent = (e: PointerEvent<HTMLDivElement>) => {
      const rect = areaRef.current!.getBoundingClientRect();
      return {
        s: clamp01((e.clientX - rect.left) / (rect.width || 1)),
        v: clamp01(1 - (e.clientY - rect.top) / (rect.height || 1)),
      };
    };

    const onAreaPointer = (e: PointerEvent<HTMLDivElement>) => {
      applyHsv({ ...hsv, ...pointFromEvent(e) });
    };

    const onAreaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      const step = (e.shiftKey ? 10 : 1) * KEY_STEP;
      const next = { ...hsv };
      switch (e.key) {
        case 'ArrowLeft':
          next.s = clamp01(hsv.s - step);
          break;
        case 'ArrowRight':
          next.s = clamp01(hsv.s + step);
          break;
        case 'ArrowDown':
          next.v = clamp01(hsv.v - step);
          break;
        case 'ArrowUp':
          next.v = clamp01(hsv.v + step);
          break;
        default:
          return;
      }
      e.preventDefault();
      applyHsv(next);
    };

    const hex = normalized ?? hsvToHex(hsv);
    const hexText = draft ?? normalized ?? current ?? '';
    const presets = useMemo(() => colors, [colors]);
    const showArea = modes.includes('area');
    const showSliders = modes.includes('sliders');
    const showSwatches = modes.includes('swatches') && presets.length > 0;
    const showHue = showArea || showSliders;
    const hasPanelContent = showHue || showSwatches;
    const sliderStyle = (kind: 'sat' | 'bri'): CSSProperties =>
      ({
        '--color-picker-from':
          kind === 'sat'
            ? hsvToHex({ ...hsv, s: 0 })
            : hsvToHex({ ...hsv, v: 0 }),
        '--color-picker-to':
          kind === 'sat'
            ? hsvToHex({ ...hsv, s: 1 })
            : hsvToHex({ ...hsv, v: 1 }),
      }) as CSSProperties;
    const iconSize = size === 'small' ? 12 : size === 'large' ? 20 : 16;

    const swatchStyle = {
      '--color-picker-swatch': normalized ?? 'transparent',
      '--color-picker-swatch-size': `${iconSize}px`,
    } as CSSProperties;

    if (variant === 'swatch-picker') {
      return (
        <div
          {...rest}
          ref={setRoot}
          role="radiogroup"
          aria-label={ariaLabel}
          aria-disabled={disabled || undefined}
          className={mergeClassNames(
            styles['color-picker'],
            styles['color-picker__swatches'],
            styles[`color-picker--swatch-${toKebab(swatchSize)}`],
            className,
          )}
        >
          {presets.map((option) => {
            const checked = sameColor(current, option.value);
            const swatch = normalizeHex(option.value) ?? option.value;
            return (
              <label
                key={option.value}
                className={styles['color-picker__radio']}
                style={{ '--color-picker-swatch': swatch } as CSSProperties}
                title={option.label}
              >
                <input
                  type="radio"
                  className={styles['color-picker__radio-input']}
                  name={name ?? generatedName}
                  value={option.value}
                  checked={checked}
                  disabled={disabled || option.disabled}
                  aria-label={option.label}
                  onChange={() =>
                    commit(normalizeHex(option.value) ?? option.value)
                  }
                />
                <span
                  className={styles['color-picker__radio-chip']}
                  aria-hidden
                >
                  {checked && (
                    <Icon
                      glyph={<CheckIcon />}
                      size="16"
                      className={styles['color-picker__check']}
                    />
                  )}
                </span>
              </label>
            );
          })}
        </div>
      );
    }

    return (
      <div
        {...rest}
        ref={setRoot}
        role="group"
        aria-label={ariaLabel}
        className={mergeClassNames(
          styles['color-picker'],
          styles[`color-picker--size-${toKebab(size)}`],
          className,
        )}
      >
        <TextInput
          label={label}
          aria-label={label == null ? ariaLabel : undefined}
          size={size}
          name={name}
          value={hexText}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          invalid={hexError}
          message={hexError ? invalidHexMessage : message}
          messageTone={hexError ? 'error' : messageTone}
          leadingIcon={
            <button
              type="button"
              {...triggerButtonProps}
              ref={triggerRef}
              className={mergeClassNames(
                styles['color-picker__trigger'],
                normalized == null && styles['color-picker__trigger--empty'],
                triggerButtonProps?.className,
              )}
              style={swatchStyle}
              disabled={disabled}
              aria-label={triggerLabel}
              aria-haspopup={hasPanelContent ? 'dialog' : undefined}
              aria-expanded={isOpen}
              aria-controls={mounted ? panelId : undefined}
              onKeyDown={(e) => {
                triggerButtonProps?.onKeyDown?.(e);
                onEscape(e);
              }}
              onClick={(e) => {
                triggerButtonProps?.onClick?.(e);
                if (hasPanelContent) setIsOpen((o) => !o);
              }}
            />
          }
          onChange={(e) => {
            const text = e.target.value;
            setDraft(text);
            setHexError(false);
            // 6 digits commit as typed; 3-digit shorthand waits for blur so
            // it doesn't expand under a user still typing a 6-digit color.
            if (/^#?[0-9a-f]{6}$/i.test(text.trim())) {
              const next = normalizeHex(text)!;
              const parsed = hexToHsv(next);
              if (parsed) setHsv(parsed);
              commit(next);
            }
          }}
          onBlur={() => {
            if (draft == null) return;
            const next = normalizeHex(draft);
            if (draft.trim() === '') {
              setDraft(null);
            } else if (next) {
              if (!sameColor(current, next)) {
                const parsed = hexToHsv(next);
                if (parsed) setHsv(parsed);
                commit(next);
              }
              setDraft(null);
            } else {
              setHexError(true);
            }
          }}
          onKeyDown={(e) => {
            onEscape(e);
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
        />
        {mounted &&
          renderPortal(
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- WAI-ARIA dialog pattern: Escape closes the popover
            <div
              ref={portalRef}
              id={panelId}
              role="dialog"
              aria-label={dialogLabel}
              className={mergeClassNames(
                styles['color-picker__panel'],
                styles[`color-picker__panel--swatch-${toKebab(swatchSize)}`],
                placement === 'above' && styles['color-picker__panel--above'],
                visible && styles['color-picker__panel--visible'],
              )}
              style={panelStyle}
              onKeyDown={onEscape}
            >
              {showArea && (
                <div
                  ref={areaRef}
                  role="slider"
                  tabIndex={0}
                  aria-label={areaLabel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(hsv.s * 100)}
                  aria-valuetext={formatAreaValueLabel(
                    Math.round(hsv.s * 100),
                    Math.round(hsv.v * 100),
                  )}
                  className={styles['color-picker__area']}
                  style={
                    {
                      '--color-picker-hue': `hsl(${hsv.h} 100% 50%)`,
                    } as CSSProperties
                  }
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    e.currentTarget.focus();
                    onAreaPointer(e);
                  }}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                      onAreaPointer(e);
                    }
                  }}
                  onKeyDown={onAreaKeyDown}
                >
                  <span
                    className={styles['color-picker__thumb']}
                    style={
                      {
                        left: `${hsv.s * 100}%`,
                        top: `${(1 - hsv.v) * 100}%`,
                        '--color-picker-swatch': hex,
                      } as CSSProperties
                    }
                  />
                </div>
              )}
              {showHue && (
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={Math.round(hsv.h)}
                  aria-label={hueLabel}
                  className={styles['color-picker__hue']}
                  onChange={(e) =>
                    applyHsv({ ...hsv, h: Number(e.target.value) })
                  }
                />
              )}
              {showSliders && !showArea && (
                <>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(hsv.s * 100)}
                    aria-label={saturationLabel}
                    className={mergeClassNames(
                      styles['color-picker__slider'],
                      styles['color-picker__slider--fade'],
                    )}
                    style={sliderStyle('sat')}
                    onChange={(e) =>
                      applyHsv({ ...hsv, s: Number(e.target.value) / 100 })
                    }
                  />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(hsv.v * 100)}
                    aria-label={brightnessLabel}
                    className={mergeClassNames(
                      styles['color-picker__slider'],
                      styles['color-picker__slider--fade'],
                    )}
                    style={sliderStyle('bri')}
                    onChange={(e) =>
                      applyHsv({ ...hsv, v: Number(e.target.value) / 100 })
                    }
                  />
                </>
              )}
              {showSwatches && (
                <div
                  role="group"
                  aria-label={presetsLabel}
                  className={styles['color-picker__presets']}
                >
                  {presets.map((option) => {
                    const checked = sameColor(current, option.value);
                    const swatch = normalizeHex(option.value) ?? option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        title={option.label}
                        aria-label={option.label}
                        aria-pressed={checked}
                        disabled={option.disabled}
                        className={styles['color-picker__preset']}
                        style={
                          { '--color-picker-swatch': swatch } as CSSProperties
                        }
                        onClick={() => {
                          const parsed = hexToHsv(swatch);
                          if (parsed) applyHsv(parsed);
                        }}
                      >
                        {checked && (
                          <Icon
                            glyph={<CheckIcon />}
                            size="16"
                            className={styles['color-picker__check']}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>,
          )}
      </div>
    );
  },
);

ColorPicker.displayName = 'ColorPicker';

export default ColorPicker;
