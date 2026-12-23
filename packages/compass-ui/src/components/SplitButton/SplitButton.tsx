import {
  forwardRef,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import type { ButtonAppearance, ButtonSize } from '@/components/Button/Button';
import { mergeClassNames } from '@/utils/props';
import { toKebab } from '@/utils/string';
import styles from './SplitButton.module.scss';
import {
  SplitButtonContext,
  type SplitButtonContextValue,
  type SplitButtonEmphasis,
} from './splitButtonContext';

export interface SplitButtonProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual emphasis. Mirrors `Button` (excluding `'link'`). Default: `'primary'`. */
  emphasis?: SplitButtonEmphasis;
  /** Size variant. Default: `'medium'`. */
  size?: ButtonSize;
  /** `'default'` | `'inverted'` (for use on dark backgrounds). Default: `'default'`. */
  appearance?: ButtonAppearance;
  /** Denser padding for compact toolbars. Default: `false`. */
  compact?: boolean;
  /** When true, uses destructive (danger) styling. Default: `false`. */
  destructive?: boolean;
  /** Disables every segment in the split button. Default: `false`. */
  disabled?: boolean;
  /** Shows a loading spinner on the primary `Button`. Default: `false`. */
  loading?: boolean;
  /**
   * When true, disables the `SplitButtonTrigger` while the primary action is
   * loading (via group `loading` or child `loading`). Default: `false`.
   */
  disableTriggerWhileLoading?: boolean;
  /** Segments — typically a `<Button>` followed by a `<SplitButtonTrigger>`. */
  children: ReactNode;
}

/**
 * Groups a primary `Button` action with an icon-only `SplitButtonTrigger` for related
 * secondary actions. Owns the group border radius and clipping, and passes `Button`
 * variant props to its segments via context.
 */
const SplitButton = forwardRef<HTMLDivElement, SplitButtonProps>(
  function SplitButton(
    {
      emphasis = 'primary',
      size = 'medium',
      appearance = 'default',
      compact = false,
      destructive = false,
      disabled = false,
      loading = false,
      disableTriggerWhileLoading = false,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const [childLoading, setChildLoading] = useState(false);
    const isGroupDisabled = Boolean(
      disabled || (disableTriggerWhileLoading && (loading || childLoading)),
    );

    const ctx = useMemo<SplitButtonContextValue>(
      () => ({
        kind: 'button',
        emphasis,
        size,
        appearance,
        compact,
        destructive,
        disabled,
        loading,
        triggerDisabled: isGroupDisabled,
        onLoadingChange: setChildLoading,
      }),
      [
        emphasis,
        size,
        appearance,
        compact,
        destructive,
        disabled,
        loading,
        isGroupDisabled,
      ],
    );

    const rootClass = mergeClassNames(
      styles['split-button'],
      styles[`split-button--emphasis-${toKebab(emphasis)}`],
      styles[`split-button--size-${toKebab(size)}`],
      appearance === 'inverted' && styles['split-button--appearance-inverted'],
      compact && styles['split-button--compact'],
      destructive && styles['split-button--destructive'],
      isGroupDisabled && styles['split-button--disabled'],
      className,
    );

    return (
      <SplitButtonContext.Provider value={ctx}>
        <div {...rest} ref={ref} role="group" className={rootClass}>
          {children}
        </div>
      </SplitButtonContext.Provider>
    );
  },
);

SplitButton.displayName = 'SplitButton';

export default SplitButton;
