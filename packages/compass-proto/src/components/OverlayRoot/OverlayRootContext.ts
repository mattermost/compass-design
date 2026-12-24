import { createContext } from 'react';

/**
 * `undefined`: no shell above, so overlays use their own defaults.
 * `null`: a shell is mounting and its frame node does not exist yet.
 * `HTMLElement`: the visible frame overlays should stage in and clip to.
 */
const OverlayRootContext = createContext<HTMLElement | null | undefined>(
  undefined,
);

export default OverlayRootContext;
