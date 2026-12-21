import type { IconButtonSize } from './IconButton';

/**
 * @deprecated No longer needed — IconButton sets the icon size via context.
 * Pass `<Icon glyph={<YourIcon />} />` without a size prop.
 */
export const ICON_BUTTON_ICON_SIZES: Record<
  IconButtonSize,
  '12' | '16' | '20' | '24'
> = {
  'x-small': '12',
  small: '16',
  medium: '20',
  large: '24',
};

export const ICON_BUTTON_CHEVRON_SIZES: Record<IconButtonSize, '12' | '16'> = {
  'x-small': '12',
  small: '16',
  medium: '16',
  large: '16',
};
