import { createContext, useContext } from 'react';
import type { IconSize } from './Icon';

/**
 * Maps container size → SVG render size. Icons bleed slightly past the container
 * to strip the built-in clear-space padding from compass-icons SVGs.
 * Pass SVG_SIZE_MAP[size] as the `size` prop on any compass-icons component
 * used as a glyph (e.g. <GlobeIcon size={SVG_SIZE_MAP['24']} />).
 */
export const SVG_SIZE_MAP: Record<IconSize, number> = {
  '10': 12,
  '12': 14,
  '16': 18,
  '20': 24,
  '24': 28,
  '28': 32,
  '32': 36,
  '40': 48,
  '52': 60,
  '64': 72,
  '104': 120,
};

/**
 * Context published by components that host an icon slot (Button, IconButton,
 * MenuItem, etc.). Icon reads this as a fallback when no `size` prop is passed,
 * so consumers can pass `<Icon glyph={<X />} />` without specifying a size.
 */
export const IconSlotContext = createContext<{ size: IconSize } | null>(null);
export const useIconSlotContext = () => useContext(IconSlotContext);
