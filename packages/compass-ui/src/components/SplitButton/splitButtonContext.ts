import { createContext, useContext } from 'react';
import type {
  ButtonAppearance,
  ButtonEmphasis,
  ButtonSize,
} from '@/components/Button/Button';
import type {
  IconButtonPadding,
  IconButtonSize,
  IconButtonStyle,
} from '@/components/IconButton/IconButton';

/** Visual emphasis for `SplitButton` — mirrors `ButtonEmphasis` without `'link'`. */
export type SplitButtonEmphasis = Exclude<ButtonEmphasis, 'link'>;

export interface SplitButtonContextValue {
  kind: 'button';
  emphasis: SplitButtonEmphasis;
  size: ButtonSize;
  appearance: ButtonAppearance;
  compact: boolean;
  destructive: boolean;
  disabled: boolean;
}

export interface SplitIconButtonContextValue {
  kind: 'icon-button';
  size: IconButtonSize;
  appearance: IconButtonStyle;
  padding: IconButtonPadding;
  rounded: boolean;
  destructive: boolean;
  disabled: boolean;
}

export type SplitContextValue =
  | SplitButtonContextValue
  | SplitIconButtonContextValue;

export const SplitButtonContext = createContext<SplitContextValue | null>(null);

export function useSplitButtonContext(): SplitContextValue | null {
  return useContext(SplitButtonContext);
}
