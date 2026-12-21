import type { ReactNode } from 'react';
import ArrowBackIosIcon from '@mattermost/compass-icons/components/arrow-back-ios';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import PhoneIcon from '@mattermost/compass-icons/components/phone';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { MentionBadge } from '@mattermost/compass-ui/components/mention-badge';
import styles from './MobileNavigationBar.module.scss';

export type MobileNavigationBarVariant = 'channel' | 'dm' | 'gm' | 'bot';

export interface MobileNavigationBarProps {
  /** Conversation type. Default: Channel. */
  variant?: MobileNavigationBarVariant;
  /** Channel, DM, GM, or bot display name. */
  name: string;
  /** Channel / GM member count — drives "N members" subtitle when no custom status. */
  memberCount?: number;
  /** When set, shows a mention badge next to the back button. */
  mentionCount?: number;
  /** DM only — when both set, replaces "View info" with emoji + text (no chevron). */
  customStatusEmoji?: string;
  customStatusText?: string;
  onBackClick?: () => void;
  onTitleClick?: () => void;
  /** Handler for the default Call button in the right action area. */
  onCallClick?: () => void;
  onMoreClick?: () => void;
  /**
   * Replace the default Call + ••• buttons with fully custom actions.
   * Pass <IconButton> elements using style="inverted" and size="medium".
   * When omitted the default Call and More-options buttons are shown.
   */
  trailingActions?: ReactNode;
  className?: string;
}

function formatMembersLabel(count: number): string {
  return `${count} member${count === 1 ? '' : 's'}`;
}

/**
 * Mobile iOS navigation bar for conversation screens (Channel, DM, GM, Bot).
 * Owns the status-bar spacer and sidebar-colored chrome under system status UI.
 *
 * @see Figma Patterns — Mobile — Top Nav Bar — Channel
 */
export default function MobileNavigationBar({
  variant = 'channel',
  name,
  memberCount,
  mentionCount,
  customStatusEmoji,
  customStatusText,
  onBackClick,
  onTitleClick,
  onCallClick,
  onMoreClick,
  trailingActions,
  className = '',
}: MobileNavigationBarProps) {
  const showCustomStatus =
    variant === 'dm' && Boolean(customStatusEmoji) && Boolean(customStatusText);

  let subtitle: ReactNode = null;
  let showChevron = false;

  if (showCustomStatus) {
    subtitle = (
      <>
        <span
          className={styles['mobile-navigation-bar__status-emoji']}
          aria-hidden
        >
          {customStatusEmoji}
        </span>
        <span className={styles['mobile-navigation-bar__subtitle-text']}>
          {customStatusText}
        </span>
      </>
    );
  } else if (
    (variant === 'channel' || variant === 'gm') &&
    memberCount != null
  ) {
    subtitle = (
      <span className={styles['mobile-navigation-bar__subtitle-text']}>
        {formatMembersLabel(memberCount)}
      </span>
    );
    showChevron = true;
  } else {
    subtitle = (
      <span className={styles['mobile-navigation-bar__subtitle-text']}>
        View info
      </span>
    );
    showChevron = true;
  }

  const rootClass = [
    styles['mobile-navigation-bar'],
    showCustomStatus ? styles['mobile-navigation-bar--custom-status'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const titleBlock = (
    <>
      <span className={styles['mobile-navigation-bar__title']}>{name}</span>
      <span className={styles['mobile-navigation-bar__subtitle']}>
        {subtitle}
        {showChevron && (
          <Icon
            size="12"
            className={styles['mobile-navigation-bar__chevron']}
            glyph={<ChevronRightIcon />}
          />
        )}
      </span>
    </>
  );

  return (
    <header className={rootClass}>
      <div className={styles['mobile-navigation-bar__bar']}>
        <div className={styles['mobile-navigation-bar__left']}>
          <IconButton
            aria-label="Back"
            size="medium"
            style="inverted"
            onClick={onBackClick}
            icon={<Icon glyph={<ArrowBackIosIcon />} />}
          />
          {mentionCount != null && mentionCount > 0 && (
            <MentionBadge
              count={mentionCount}
              location="sidebar"
              size="large"
            />
          )}
        </div>

        {onTitleClick ? (
          <button
            type="button"
            className={styles['mobile-navigation-bar__titles']}
            onClick={onTitleClick}
          >
            {titleBlock}
          </button>
        ) : (
          <div className={styles['mobile-navigation-bar__titles']}>
            {titleBlock}
          </div>
        )}

        <div className={styles['mobile-navigation-bar__right']}>
          {trailingActions ?? (
            <>
              <IconButton
                aria-label="Start call"
                size="medium"
                style="inverted"
                onClick={onCallClick}
                icon={<Icon glyph={<PhoneIcon />} />}
              />
              <IconButton
                aria-label="More options"
                size="medium"
                style="inverted"
                onClick={onMoreClick}
                icon={<Icon glyph={<DotsHorizontalIcon />} />}
              />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
