import type { IconSize } from '@/components/Icon/Icon';
import type { ButtonSize } from './Button';

/** Icon size injected via `IconSlotContext` for each `ButtonSize`. */
export const BUTTON_ICON_SIZES: Record<ButtonSize, IconSize> = {
  'x-small': '12',
  small: '12',
  medium: '16',
  large: '20',
};
