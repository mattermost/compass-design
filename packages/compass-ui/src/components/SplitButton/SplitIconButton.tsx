import { useMemo, type HTMLAttributes, type ReactNode } from 'react';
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
  /** When true, uses pill border radius on the group container. Default: `false`. */
  rounded?: boolean;
  /** When true, uses destructive (danger) styling. Default: `false`. */
  destructive?: boolean;
  /** Disables every segment in the split icon button. Default: `false`. */
  disabled?: boolean;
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
  rounded = false,
  destructive = false,
  disabled = false,
  className,
  children,
  ...rest
}: SplitIconButtonProps) {
  const ctx = useMemo<SplitIconButtonContextValue>(
    () => ({
      kind: 'icon-button',
      size,
      appearance,
      padding,
      rounded,
      destructive,
      disabled,
    }),
    [size, appearance, padding, rounded, destructive, disabled],
  );

  const rootClass = mergeClassNames(
    styles['split-icon-button'],
    appearance === 'inverted' &&
      styles['split-icon-button--appearance-inverted'],
    rounded && styles['split-icon-button--rounded'],
    destructive && styles['split-icon-button--destructive'],
    disabled && styles['split-icon-button--disabled'],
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
