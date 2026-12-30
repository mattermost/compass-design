import { useState, type ReactNode } from 'react';
import { GlobalHeader } from '../GlobalHeader';
import { OverlayRootProvider } from '../OverlayRoot';
import type { GlobalHeaderProduct, GlobalHeaderProps } from '../GlobalHeader';
import shellStyles from '../ChannelShell/ChannelShell.module.scss';

export interface ProductShellProps {
  /** Product shown in the Global Header branding. Default: channels. */
  product?: GlobalHeaderProduct;
  /**
   * The Product Rail (`<ProductRail />`). It takes the leftmost column where
   * `ChannelShell` puts the Team Sidebar.
   */
  productRail: ReactNode;
  /** The product's left sidebar (e.g. `ChannelsSidebar` for Channels). Omit for products without one. */
  sidebar?: ReactNode;
  /** Main area of the product. Fills the inner panel. */
  children?: ReactNode;
  /** Optional right column (thread, info) beside `children`. */
  trailing?: ReactNode;
  userAvatarSrc?: string;
  userAvatarAlt?: string;
  /** Floating UI over the shell (e.g. call widget). */
  floating?: ReactNode;
  /**
   * Layered surface over the shell (e.g. call popout, a modal). The shell
   * root is the overlay root (`useOverlayRoot`), so modals that stage with
   * `useOverlayStage` stay inside the frame.
   */
  overlay?: ReactNode;
  /** Global Header click handlers and `*Active` flags, forwarded as-is. */
  globalHeaderProps?: Omit<
    GlobalHeaderProps,
    'product' | 'userAvatarSrc' | 'userAvatarAlt' | 'className'
  >;
  className?: string;
}

/**
 * Product layout: the desktop shell with the Product Rail in place of the Team
 * Sidebar. Product-agnostic — pass the rail, the product's own sidebar, and its
 * main content. The Global Header follows the web app: no product name (the
 * rail shows it), no Back / Forward, 44px tall. Override any of these through
 * `globalHeaderProps` (`showProductBranding`, `showNavigator`, `tall`), and
 * pass `siteName` there for the "Mattermost" product menu button.
 * Shares its frame styling with `ChannelShell`.
 */
export default function ProductShell({
  product = 'channels',
  productRail,
  sidebar,
  children,
  trailing,
  userAvatarSrc,
  userAvatarAlt = 'User',
  floating,
  overlay,
  globalHeaderProps,
  className = '',
}: ProductShellProps) {
  // The shell root is the visible frame (relative, clipped, rounded): overlays
  // rendered inside it, or reading `useOverlayRoot`, stage here.
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const rootClass = [shellStyles['channel-shell'], className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} ref={setFrame}>
      <OverlayRootProvider root={frame}>
        <div className={shellStyles['channel-shell__global-header']}>
          <GlobalHeader
            product={product}
            userAvatarSrc={userAvatarSrc}
            userAvatarAlt={userAvatarAlt}
            // The Product Rail already shows the active product, so the header drops its name.
            showProductBranding={false}
            // The web app's header has no Back / Forward and is 44px tall.
            showNavigator={false}
            tall
            {...globalHeaderProps}
          />
        </div>

        <div className={shellStyles['channel-shell__body']}>
          <div className={shellStyles['channel-shell__team-sidebar']}>
            {productRail}
          </div>

          <div className={shellStyles['channel-shell__outer-panel']}>
            {sidebar != null && (
              <div className={shellStyles['channel-shell__channels-sidebar']}>
                {sidebar}
              </div>
            )}
            <div className={shellStyles['channel-shell__inner-panel']}>
              <div className={shellStyles['channel-shell__center']}>
                {children}
              </div>
              {trailing}
            </div>
          </div>
        </div>

        {overlay}
        {floating != null && (
          <div className={shellStyles['channel-shell__floating']}>
            {floating}
          </div>
        )}
      </OverlayRootProvider>
    </div>
  );
}
