import {
  forwardRef,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import type {
  IconButtonPadding,
  IconButtonSize,
  IconButtonStyle,
} from '@/components/IconButton/IconButton';
import { mergeClassNames } from '@/utils/props';
import styles from './SplitIconButton.module.scss';
import {
  SplitButtonContext,
  type SplitIconButtonContextValue,
  type SplitIconButtonEmphasis,
} from './splitButtonContext';

export interface SplitIconButtonProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Optional visual emphasis (`'primary'` | `'secondary'` | `'tertiary'`).
   * When omitted, uses the default transparent-at-rest `IconButton` surface.
   */
  emphasis?: SplitIconButtonEmphasis;
  /** Size variant. Mirrors `IconButton`. Default: `'medium'`. */
  size?: IconButtonSize;
  /** `'default'` | `'inverted'` (for use on dark backgrounds). Default: `'default'`. */
  appearance?: IconButtonStyle;
  /** Padding variant. Mirrors `IconButton`. Default: `'default'`. */
  padding?: IconButtonPadding;
  /** When true, uses destructive (danger) styling. Default: `false`. */
  destructive?: boolean;
  /** Disables every segment in the split icon button. Default: `false`. */
  disabled?: boolean;
  /** Shows a loading spinner on the primary `IconButton`. Default: `false`. */
  loading?: boolean;
  /**
   * When true, disables the `SplitButtonTrigger` while the primary action is
   * loading (via group `loading` or child `loading`). Default: `false`.
   */
  disableTriggerWhileLoading?: boolean;
  /** Segments — typically an `<IconButton>` followed by a `<SplitButtonTrigger>`. */
  children: ReactNode;
}

/**
 * Pairs a primary `IconButton` action with an icon-only `SplitButtonTrigger`
 * for related secondary actions. Owns the group border radius and clipping
 * while propagating `IconButton` variant props via context.
 */
const SplitIconButton = forwardRef<HTMLDivElement, SplitIconButtonProps>(
  function SplitIconButton(
    {
      emphasis,
      size = 'medium',
      appearance = 'default',
      padding = 'default',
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

    const ctx = useMemo<SplitIconButtonContextValue>(
      () => ({
        kind: 'icon-button',
        emphasis,
        size,
        appearance,
        padding,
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
        padding,
        destructive,
        disabled,
        loading,
        isGroupDisabled,
      ],
    );

    const rootClass = mergeClassNames(
      styles['split-icon-button'],
      emphasis && styles['split-icon-button--has-emphasis'],
      emphasis && styles[`split-icon-button--emphasis-${emphasis}`],
      styles[`split-icon-button--size-${size}`],
      padding === 'compact' && styles['split-icon-button--padding-compact'],
      appearance === 'inverted' &&
        styles['split-icon-button--appearance-inverted'],
      destructive && styles['split-icon-button--destructive'],
      isGroupDisabled && styles['split-icon-button--disabled'],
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

SplitIconButton.displayName = 'SplitIconButton';

export default SplitIconButton;
