import { createContext, useContext } from 'react';

export type ThemeId = 'denim' | 'sapphire' | 'quartz' | 'indigo' | 'onyx';

export const THEME_IDS: ThemeId[] = [
  'denim',
  'sapphire',
  'quartz',
  'indigo',
  'onyx',
];

export interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
