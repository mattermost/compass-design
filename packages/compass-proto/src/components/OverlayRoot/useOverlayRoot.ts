import { useContext, type CSSProperties } from 'react';
import OverlayRootContext from './OverlayRootContext';

/** The nearest shell frame, `null` while it mounts, or `undefined` outside a shell. */
export function useOverlayRoot(): HTMLElement | null | undefined {
  return useContext(OverlayRootContext);
}

export interface OverlayStage {
  container?: HTMLElement | null;
  lockScroll?: boolean;
  style?: CSSProperties;
}

/**
 * `ModalOverlay` props that stage a scrim in the shell frame: portal into it,
 * leave page scroll alone, and position `absolute` so it fills the frame
 * instead of the viewport. An explicit `container` wins and the host keeps
 * control of the rest. Outside a shell this returns `{}` (body portal, as today).
 */
export function useOverlayStage(container?: HTMLElement | null): OverlayStage {
  const root = useOverlayRoot();
  if (container !== undefined) return { container };
  if (root === undefined) return {};
  return {
    container: root,
    lockScroll: false,
    style: { position: 'absolute' },
  };
}
