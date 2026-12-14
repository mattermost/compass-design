import { useMemo, useState, type HTMLAttributes, type ReactNode } from 'react';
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
} from './splitButtonContext';

export interface SplitIconButtonProps extends HTMLAttributes<HTMLDivElement> {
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
  /** Shows a loading spinner on the primary `IconButton` and disables the trigger. Default: `false`. */
  loading?: boolean;
  /** Segments — typically an `<IconButton>` followed by a `<SplitButtonTrigger>`. */
  children: ReactNode;
}

/**
 * Pairs a primary `IconButton` action with an icon-only `SplitButtonTrigger`
 * for related secondary actions. Owns the group border radius and clipping
 * while propagating `IconButton` variant props via context.
 */
export default function SplitIconButton({
  size = 'medium',
  appearance = 'default',
  padding = 'default',
  destructive = false,
  disabled = false,
  loading = false,
  className,
  children,
  ...rest
}: SplitIconButtonProps) {
  const [childLoading, setChildLoading] = useState(false);
  const isGroupDisabled = Boolean(disabled || loading || childLoading);

  const ctx = useMemo<SplitIconButtonContextValue>(
    () => ({
      kind: 'icon-button',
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
      <div {...rest} role="group" className={rootClass}>
        {children}
      </div>
    </SplitButtonContext.Provider>
  );
}
