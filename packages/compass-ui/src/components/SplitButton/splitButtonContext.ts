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

/** Visual emphasis for `SplitIconButton` (omitting `emphasis` uses the default transparent `IconButton` surface). */
export type SplitIconButtonEmphasis = 'primary' | 'secondary' | 'tertiary';

export interface SplitButtonContextValue {
  kind: 'button';
  emphasis: SplitButtonEmphasis;
  size: ButtonSize;
  appearance: ButtonAppearance;
  compact: boolean;
  destructive: boolean;
  disabled: boolean;
  loading: boolean;
  triggerDisabled: boolean;
  onLoadingChange: (loading: boolean) => void;
}

export interface SplitIconButtonContextValue {
  kind: 'icon-button';
  emphasis?: SplitIconButtonEmphasis;
  size: IconButtonSize;
  appearance: IconButtonStyle;
  padding: IconButtonPadding;
  destructive: boolean;
  disabled: boolean;
  loading: boolean;
  triggerDisabled: boolean;
  onLoadingChange: (loading: boolean) => void;
}

export type SplitContextValue =
  | SplitButtonContextValue
  | SplitIconButtonContextValue;

export const SplitButtonContext = createContext<SplitContextValue | null>(null);

export function useSplitButtonContext(): SplitContextValue | null {
  return useContext(SplitButtonContext);
}
