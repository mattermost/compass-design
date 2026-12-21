import type { EmojiSize } from '@/components/Emoji/Emoji';
import type { EmojiButtonSize } from './EmojiButton';

/** Emoji size (px string) per EmojiButton size. Use when you need to override the emoji independently. */
export const EMOJI_BUTTON_EMOJI_SIZES: Record<EmojiButtonSize, EmojiSize> = {
  'x-small': '12',
  small: '20',
  medium: '24',
  large: '28',
};
