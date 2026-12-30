import { useMemo, useState, type ReactNode } from 'react';
import {
  OxideContext,
  featureGatesFor,
  visiblePosture,
  type OxideContextValue,
  type OxideNetworkMode,
  type OxideNetworkPosture,
  type OxidePlatform,
} from './oxideContext';
import styles from './OxideProvider.module.scss';

/** Whether a theme surface is light or dark. */
export type OxideAppearance = 'light' | 'dark';

export interface OxideProviderProps {
  /** Native shell to draw. Default `android` (Oxide is Android-first). */
  platform?: OxidePlatform;
  /** Network posture from the core. Default `good`. */
  posture?: OxideNetworkPosture;
  /**
   * Lets screens change the posture (the Network mode sheet). Omit to keep
   * the posture under the prototype's top-nav control only.
   */
  onPostureChange?: (posture: OxideNetworkPosture) => void;
  /**
   * Whether the theme's page canvas is light or dark (Onyx, Indigo). Default
   * `light`. Sets the device chrome and the dark-canvas colour math.
   */
  appearance?: OxideAppearance;
  /**
   * Whether the theme's sidebar header is light or dark. Default `dark`.
   * Oxide flips Home chrome (tab bar, glass) to its light scheme when it is
   * light, as in Quartz (`sidebarHeaderIsDark` in Theme.kt).
   */
  sidebarAppearance?: OxideAppearance;
  children?: ReactNode;
}

/**
 * Root of every Oxide prototype. Provides the platform and network posture
 * to all kit components and defines the Oxide brand tokens (`--oxide-*`).
 * Wrap the whole prototype (phone included) in it.
 */
export default function OxideProvider({
  platform = 'android',
  posture = 'good',
  onPostureChange,
  appearance = 'light',
  sidebarAppearance = 'dark',
  children,
}: OxideProviderProps) {
  const [mode, setMode] = useState<OxideNetworkMode>('auto');
  const lightSidebar = sidebarAppearance === 'light';
  const value = useMemo<OxideContextValue>(
    () => ({
      platform,
      posture,
      shownPosture: visiblePosture(posture, mode),
      gates: featureGatesFor(posture, mode),
      mode,
      setMode,
      setPosture: onPostureChange,
      lightSidebar,
    }),
    [platform, posture, mode, onPostureChange, lightSidebar],
  );

  return (
    <OxideContext.Provider value={value}>
      <div
        className={styles['oxide-provider']}
        data-oxide-platform={platform}
        data-oxide-sidebar={sidebarAppearance}
        data-oxide-canvas={appearance}
      >
        {children}
      </div>
    </OxideContext.Provider>
  );
}
