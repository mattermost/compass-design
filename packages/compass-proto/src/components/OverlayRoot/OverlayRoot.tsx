import type { ReactNode } from 'react';
import OverlayRootContext from './OverlayRootContext';

export interface OverlayRootProviderProps {
  /** The frame node: `position: relative`, `overflow: hidden`, sized to the visible app. */
  root: HTMLElement | null;
  children?: ReactNode;
}

/** Shells (`ChannelShell`, `DeviceFrame`) provide their frame so overlays stay inside it. */
export function OverlayRootProvider({
  root,
  children,
}: OverlayRootProviderProps) {
  return (
    <OverlayRootContext.Provider value={root}>
      {children}
    </OverlayRootContext.Provider>
  );
}
