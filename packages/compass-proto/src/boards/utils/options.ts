import type { CSSProperties } from 'react';
import type { BoardsOptionColor } from '../types';

/**
 * Background colours of the option colour tokens (the plugin's
 * `OPTION_COLORS`, from the webapp's board_property_colors). They do not
 * change with the theme.
 */
export const BOARDS_OPTION_COLORS: Record<BoardsOptionColor, string> = {
  default: '#f0f0f1',
  brown: '#f1d9bb',
  orange: '#f8cfb9',
  yellow: '#f4eead',
  green: '#c5e6bb',
  blue: '#aec9f5',
  purple: '#dfcaff',
  pink: '#f9d2e6',
  red: '#f3a4a0',
};

/** An option colour's background; unknown or missing colours are `default`. */
export function boardsOptionColor(
  color: BoardsOptionColor | undefined,
): string {
  return (color && BOARDS_OPTION_COLORS[color]) || BOARDS_OPTION_COLORS.default;
}

/** Relative luminance (WCAG) of a `#rrggbb` colour. */
function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

const DARK_CHIP_TEXT = '#1b1d22';
const LIGHT_CHIP_TEXT = '#ffffff';

/**
 * The text colour that reads best on an option colour, whatever the theme
 * (the plugin's `optionTextColor`): dark on every colour of the palette.
 */
export function boardsOptionTextColor(
  color: BoardsOptionColor | undefined,
): string {
  const background = luminance(boardsOptionColor(color));
  const onDark = (1 + 0.05) / (background + 0.05);
  const onLight = (background + 0.05) / (luminance(DARK_CHIP_TEXT) + 0.05);
  return onLight >= onDark ? DARK_CHIP_TEXT : LIGHT_CHIP_TEXT;
}

/** An option chip's colours (the plugin's `optionChipStyle`). */
export function boardsOptionChipStyle(
  color: BoardsOptionColor | undefined,
): CSSProperties {
  return {
    backgroundColor: boardsOptionColor(color),
    color: boardsOptionTextColor(color),
  };
}
