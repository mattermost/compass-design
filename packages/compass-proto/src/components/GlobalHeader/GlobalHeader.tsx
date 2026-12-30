import ProductsIcon from '@mattermost/compass-icons/components/products';
import CreationOutlineIcon from '@mattermost/compass-icons/components/creation-outline';
import LightningBoltOutlineIcon from '@mattermost/compass-icons/components/lightning-bolt-outline';
import ArrowLeftIcon from '@mattermost/compass-icons/components/arrow-left';
import ArrowRightIcon from '@mattermost/compass-icons/components/arrow-right';
import MagnifyIcon from '@mattermost/compass-icons/components/magnify';
import HelpCircleOutlineIcon from '@mattermost/compass-icons/components/help-circle-outline';
import CogOutlineIcon from '@mattermost/compass-icons/components/cog-outline';
import AtIcon from '@mattermost/compass-icons/components/at';
import BookmarkOutlineIcon from '@mattermost/compass-icons/components/bookmark-outline';
import CheckboxMultipleMarkedOutlineIcon from '@mattermost/compass-icons/components/checkbox-multiple-marked-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import type { ButtonProps } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import type { UserAvatarProps } from '@mattermost/compass-ui/components/user-avatar';
import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  ComponentType,
  InputHTMLAttributes,
  MouseEvent,
  ReactNode,
  SyntheticEvent,
} from 'react';
import BookOpenVariantOutlineIcon from '../../icons/BookOpenVariantOutlineIcon';
import BullseyeArrowIcon from '../../icons/BullseyeArrowIcon';
import ClipboardTextOutlineIcon from '../../icons/ClipboardTextOutlineIcon';
import MessageProcessingOutlineIcon from '../../icons/MessageProcessingOutlineIcon';
import WithTooltip from '../WithTooltip/WithTooltip';
import styles from './GlobalHeader.module.scss';

export type GlobalHeaderProduct =
  | 'channels'
  | 'playbooks'
  | 'boards'
  | 'agents'
  | 'docs'
  | 'automation';

/**
 * Click handler for Global Header controls. Receives the click event so hosts can
 * use `event.currentTarget` as the anchor for a menu or popover they own.
 * Handlers that take no arguments remain valid.
 */
export type GlobalHeaderClickHandler = (event: MouseEvent<HTMLElement>) => void;

/**
 * Handler for the Search field. Fires on click and on Enter, so it receives a
 * `SyntheticEvent`; `event.currentTarget` is the search input.
 */
export type GlobalHeaderSearchHandler = (
  event: SyntheticEvent<HTMLElement>,
) => void;

export type GlobalHeaderUserStatus =
  | 'online'
  | 'away'
  | 'do-not-disturb'
  | 'offline';

/** A custom status. The emoji is a node so hosts can render it their own way. */
export interface GlobalHeaderCustomStatus {
  emoji: ReactNode;
  /** Shown in the tooltip. */
  text?: string;
}

export interface GlobalHeaderProps extends Omit<
  ComponentPropsWithoutRef<'header'>,
  'className' | 'children'
> {
  /** Optional CSS class name. */
  className?: string;
  /** Product context. Controls branding + right-side controls. Default: Channels. */
  product?: GlobalHeaderProduct;
  /** When true and product is Channels, shows the Channels product icon + label. */
  showChannelsBranding?: boolean;
  /**
   * When false, hides the product icon + name for every product (use when a Product Rail already
   * shows the active product). Default: true.
   */
  showProductBranding?: boolean;
  /**
   * When false, hides the Back / Forward navigator. The web app has none (only
   * the desktop app does). Default: true.
   */
  showNavigator?: boolean;
  /**
   * The site name (the webapp's `SiteName`, e.g. "Mattermost"). When set, the
   * product switcher becomes the web app's "Open product menu" button: the
   * products glyph, then the name as a wordmark. Omit for the icon-only button.
   */
  siteName?: string;
  /**
   * The web app's global header metrics instead of the Figma ones: 44px tall
   * (not 40), Help 8px after the search field, an 18px search glyph, 8px
   * between the session controls, and a 40×32 account button 4px from the
   * edge. `ProductShell` sets it; `ChannelShell` doesn't. Default: false.
   */
  tall?: boolean;
  /** When true, shows the Upgrade button in the right controls. */
  showUpgradeButton?: boolean;
  /** URL for the signed-in user avatar. Omit for initials fallback. */
  userAvatarSrc?: string;
  /** Alt text for the signed-in user avatar. */
  userAvatarAlt?: string;
  /** Status badge on the avatar. Default: online. */
  status?: GlobalHeaderUserStatus;
  /** Custom status; its emoji renders before the avatar inside the account control. Hover shows a tooltip; the account menu carries the status for assistive tech. */
  customStatus?: GlobalHeaderCustomStatus;
  /** When set, Recent mentions (@) calls this on click. Channels product only. */
  onRecentMentionsClick?: GlobalHeaderClickHandler;
  /** When true, Recent mentions shows as toggled/selected. */
  recentMentionsActive?: boolean;
  /** When set, the Product switcher button calls this on click. */
  onProductSwitcherClick?: GlobalHeaderClickHandler;
  /** When true, the Product switcher shows as toggled/selected (e.g. while its menu is open). Also sets `aria-expanded` when a click handler is provided. */
  productSwitcherActive?: boolean;
  /** When set, Back calls this on click. */
  onBackClick?: GlobalHeaderClickHandler;
  /** When set, Forward calls this on click. */
  onForwardClick?: GlobalHeaderClickHandler;
  /** When set, Help calls this on click (center cluster on Channels, right cluster otherwise). */
  onHelpClick?: GlobalHeaderClickHandler;
  /** When true, Help shows as toggled/selected. Also sets `aria-expanded` when a click handler is provided. */
  helpActive?: boolean;
  /** When set, the Search field calls this on click and on Enter. Channels product only. */
  onSearchClick?: GlobalHeaderSearchHandler;
  /** When set, Saved messages calls this on click. Channels product only. */
  onSavedMessagesClick?: GlobalHeaderClickHandler;
  /** When true, Saved messages shows as toggled/selected. */
  savedMessagesActive?: boolean;
  /** When set, Settings (cog) calls this on click. */
  onSettingsClick?: GlobalHeaderClickHandler;
  /** When true, Settings shows as toggled/selected. */
  settingsActive?: boolean;
  /** When set, the Account menu button calls this on click. */
  onAccountClick?: GlobalHeaderClickHandler;
  /** When true, the Account menu button shows as active (selected styling). Sets `aria-expanded` whenever `onAccountClick` is passed. */
  accountActive?: boolean;
  /** Extra props for the signed-in user avatar. `src`, `alt`, `size`, and `status` come from the header. */
  userAvatarProps?: Omit<UserAvatarProps, 'src' | 'alt' | 'size' | 'status'>;
  /** Extra props for the search input. Its type, class, and handlers are owned by the header. */
  searchInputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'className' | 'onClick' | 'onKeyDown'
  >;
  /** Extra props for the Upgrade button. Its emphasis, size, and label are owned by the header. */
  upgradeButtonProps?: Omit<ButtonProps, 'emphasis' | 'size' | 'children'>;
  /** Extra props for the Account menu button. Its class, label, and click handler are owned by the header. */
  accountButtonProps?: Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    | 'type'
    | 'className'
    | 'aria-label'
    | 'aria-expanded'
    | 'onClick'
    | 'children'
  >;
}

const PRODUCT_ICON: Record<
  GlobalHeaderProduct,
  ComponentType<{ size?: number }>
> = {
  channels: MessageProcessingOutlineIcon,
  playbooks: ClipboardTextOutlineIcon,
  boards: BullseyeArrowIcon,
  agents: CreationOutlineIcon,
  docs: BookOpenVariantOutlineIcon,
  automation: LightningBoltOutlineIcon,
};

const PRODUCT_LABEL: Record<GlobalHeaderProduct, string> = {
  channels: 'Channels',
  playbooks: 'Playbooks',
  boards: 'Boards',
  agents: 'Agents',
  docs: 'Docs',
  automation: 'Automation',
};

function InvertedIconButton({
  ariaLabel,
  glyph,
  onClick,
  toggled,
  expanded,
}: {
  ariaLabel: string;
  glyph: React.ReactNode;
  onClick?: GlobalHeaderClickHandler;
  toggled?: boolean;
  /** Menu triggers: exposes open/closed via `aria-expanded`. */
  expanded?: boolean;
}) {
  return (
    <WithTooltip label={ariaLabel}>
      <IconButton
        aria-label={ariaLabel}
        size="small"
        padding="compact"
        style="inverted"
        icon={<Icon size="16" glyph={glyph} />}
        onClick={onClick}
        toggled={toggled}
        aria-expanded={expanded}
      />
    </WithTooltip>
  );
}

function ProductBrand({ product }: { product: GlobalHeaderProduct }) {
  const ProductIcon = PRODUCT_ICON[product];
  return (
    <div className={styles['global-header__product']}>
      <span className={styles['global-header__product-icon']} aria-hidden>
        <Icon size="20" glyph={<ProductIcon />} />
      </span>
      <span className={styles['global-header__product-name']}>
        {PRODUCT_LABEL[product]}
      </span>
    </div>
  );
}

function Navigator({
  onBackClick,
  onForwardClick,
}: {
  onBackClick?: GlobalHeaderClickHandler;
  onForwardClick?: GlobalHeaderClickHandler;
}) {
  return (
    <div className={styles['global-header__navigator']}>
      <InvertedIconButton
        ariaLabel="Back"
        glyph={<ArrowLeftIcon />}
        onClick={onBackClick}
      />
      <InvertedIconButton
        ariaLabel="Forward"
        glyph={<ArrowRightIcon />}
        onClick={onForwardClick}
      />
    </div>
  );
}

/**
 * Global Header pattern — top bar spanning the full viewport that contains
 * the product switcher, product branding, navigator, and session-level
 * controls (search, mentions, saved, settings, account).
 *
 * Layout uses a three-column CSS grid for Channels (left | centered search + help | session)
 * so session controls stay anchored to the trailing edge. Playbooks/Boards omit the center
 * column and use two tracks (left product block | session).
 *
 * Matches Figma Global Header v1.2.1 (node 613:4135).
 */
export default function GlobalHeader({
  className = '',
  product = 'channels',
  showChannelsBranding = true,
  showProductBranding = true,
  showNavigator = true,
  siteName,
  tall = false,
  showUpgradeButton = false,
  userAvatarSrc,
  userAvatarAlt = 'User',
  status = 'online',
  customStatus,
  onRecentMentionsClick,
  recentMentionsActive = false,
  onProductSwitcherClick,
  productSwitcherActive = false,
  onBackClick,
  onForwardClick,
  onHelpClick,
  helpActive = false,
  onSearchClick,
  onSavedMessagesClick,
  savedMessagesActive = false,
  onSettingsClick,
  settingsActive = false,
  onAccountClick,
  accountActive = false,
  userAvatarProps,
  searchInputProps,
  upgradeButtonProps,
  accountButtonProps,
  ...rest
}: GlobalHeaderProps) {
  const isChannels = product === 'channels';
  const showBrand =
    showProductBranding && (isChannels ? showChannelsBranding : true);

  const rootClass = [
    styles['global-header'],
    isChannels
      ? styles['global-header--channels']
      : styles['global-header--product-only'],
    tall && styles['global-header--tall'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header {...rest} className={rootClass}>
      <div
        className={[
          styles['global-header__left'],
          siteName ? styles['global-header__left--site-name'] : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {siteName ? (
          // The web app's product menu button (`switch_product_menu.tsx`).
          <button
            type="button"
            className={[
              styles['global-header__switcher'],
              productSwitcherActive
                ? styles['global-header__switcher--active']
                : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label="Open product menu"
            aria-expanded={
              onProductSwitcherClick ? productSwitcherActive : undefined
            }
            onClick={onProductSwitcherClick}
          >
            <Icon size="20" glyph={<ProductsIcon />} />
            <span className={styles['global-header__site-name']}>
              {siteName}
            </span>
          </button>
        ) : (
          <InvertedIconButton
            ariaLabel="Product switcher"
            glyph={<ProductsIcon />}
            onClick={onProductSwitcherClick}
            toggled={productSwitcherActive}
            expanded={
              onProductSwitcherClick ? productSwitcherActive : undefined
            }
          />
        )}
        {showBrand && <ProductBrand product={product} />}
        {showNavigator && (
          <Navigator
            onBackClick={onBackClick}
            onForwardClick={onForwardClick}
          />
        )}
      </div>

      {isChannels && (
        <div className={styles['global-header__center']}>
          <div className={styles['global-header__search']}>
            <span className={styles['global-header__search-icon']} aria-hidden>
              {/* The web app's 18px magnifier when `tall`; Icon has no 18 size. */}
              {tall ? (
                <MagnifyIcon size={18} />
              ) : (
                <Icon size="12" glyph={<MagnifyIcon />} />
              )}
            </span>
            <input
              type="search"
              placeholder="Search"
              aria-label="Search"
              {...searchInputProps}
              className={styles['global-header__search-input']}
              onClick={onSearchClick}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  onSearchClick?.(event);
                }
              }}
            />
          </div>
          <InvertedIconButton
            ariaLabel="Help"
            glyph={<HelpCircleOutlineIcon />}
            onClick={onHelpClick}
            toggled={helpActive}
            expanded={onHelpClick ? helpActive : undefined}
          />
        </div>
      )}

      <div className={styles['global-header__right']}>
        {showUpgradeButton && (
          <Button {...upgradeButtonProps} emphasis="primary" size="x-small">
            Upgrade
          </Button>
        )}
        {product === 'playbooks' && (
          <InvertedIconButton
            ariaLabel="Tasks"
            glyph={<CheckboxMultipleMarkedOutlineIcon />}
          />
        )}
        {isChannels && (
          <>
            <InvertedIconButton
              ariaLabel="Recent mentions"
              glyph={<AtIcon />}
              onClick={onRecentMentionsClick}
              toggled={recentMentionsActive}
            />
            <InvertedIconButton
              ariaLabel="Saved messages"
              glyph={<BookmarkOutlineIcon />}
              onClick={onSavedMessagesClick}
              toggled={savedMessagesActive}
            />
          </>
        )}
        {!isChannels && (
          <InvertedIconButton
            ariaLabel="Help"
            glyph={<HelpCircleOutlineIcon />}
            onClick={onHelpClick}
            toggled={helpActive}
            expanded={onHelpClick ? helpActive : undefined}
          />
        )}
        <InvertedIconButton
          ariaLabel="Settings"
          glyph={<CogOutlineIcon />}
          onClick={onSettingsClick}
          toggled={settingsActive}
        />
        <button
          type="button"
          {...accountButtonProps}
          className={[
            styles['global-header__account'],
            customStatus ? styles['global-header__account--custom-status'] : '',
            accountActive ? styles['global-header__account--active'] : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label="Account menu"
          aria-expanded={
            onAccountClick ? accountActive : accountActive || undefined
          }
          onClick={onAccountClick}
        >
          {customStatus && (
            <WithTooltip
              label={customStatus.text ?? 'Custom status'}
              emoji={
                typeof customStatus.emoji === 'string'
                  ? customStatus.emoji
                  : undefined
              }
              emojiSize={
                typeof customStatus.emoji === 'string' ? 'large' : undefined
              }
            >
              {/* Decorative: status details live in the account menu. Empty
                  aria-label keeps WithTooltip from copying the tooltip text. */}
              <span
                className={styles['global-header__custom-status']}
                aria-hidden
                aria-label=""
              >
                {customStatus.emoji}
              </span>
            </WithTooltip>
          )}
          <span className={styles['global-header__avatar']}>
            <UserAvatar
              {...userAvatarProps}
              src={userAvatarSrc}
              alt={userAvatarAlt}
              size="24"
              status={status}
            />
          </span>
        </button>
      </div>
    </header>
  );
}
