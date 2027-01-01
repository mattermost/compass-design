import type { ReactNode } from 'react';
import StarOutlineIcon from '@mattermost/compass-icons/components/star-outline';
import StarIcon from '@mattermost/compass-icons/components/star';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import BellOffOutlineIcon from '@mattermost/compass-icons/components/bell-off-outline';
import AccountOutlineIcon from '@mattermost/compass-icons/components/account-outline';
import PinOutlineIcon from '@mattermost/compass-icons/components/pin-outline';
import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import PhoneIcon from '@mattermost/compass-icons/components/phone';
import InformationOutlineIcon from '@mattermost/compass-icons/components/information-outline';
import DockWindowIcon from '@mattermost/compass-icons/components/dock-window';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import {
  SplitButton,
  SplitButtonTrigger,
} from '@mattermost/compass-ui/components/split-button';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import { WithTooltip } from '../WithTooltip';
import styles from './ChannelHeader.module.scss';

export type ChannelHeaderType =
  | 'channel'
  | 'bot'
  | 'dm'
  | 'gm'
  | 'threads'
  | 'drafts';

export interface ChannelHeaderProps {
  /** Channel type variant. Default: Channel. */
  type?: ChannelHeaderType;
  /** Channel or conversation name. */
  name?: string;
  /** Subtitle shown to the right of the stat icons (Bot) or next to the title (Threads, Drafts). */
  description?: string;
  /** Member count shown for Channel and GM types. */
  memberCount?: number;
  /** Number of pinned messages shown as a stat. */
  pinnedCount?: number;
  /** Whether the channel is favorited (filled star). */
  favorited?: boolean;
  /** Whether the channel is muted (bell-off icon shown). */
  muted?: boolean;
  /** Avatar image URL for DM and Bot types. */
  avatarSrc?: string;
  /** Show online status badge on the DM avatar. */
  avatarStatus?: boolean;
  /** Emoji and text in the description slot beside a DM name, e.g. outside working hours. */
  customStatus?: { emoji: string; text: string };
  /** Called when the favorite star is clicked. */
  onFavoriteClick?: () => void;
  /** Called when the channel name is clicked. */
  onNameClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Called when the Start a Call button is clicked. */
  onCallClick?: () => void;
  /** Replaces the default Start a Call button when provided. */
  callButton?: ReactNode;
  /** Called when the channel info button is clicked. */
  onInfoClick?: () => void;
  /** Whether the info button is in a toggled (active) state. */
  infoToggled?: boolean;
  /** Called when the members count button is clicked. */
  onMembersClick?: () => void;
  /** Whether the members button is in a toggled (active) state. */
  membersToggled?: boolean;
  /**
   * Shows the "Open in new window" button (`dock-window`) just left of the
   * info button, as core does when the channel can pop out. Omit to hide it.
   */
  onPopoutClick?: () => void;
  /**
   * When there is no description, show core's "Add a channel header"
   * placeholder (text and `pencil-outline`) in its place. Like core, it
   * appears while the header is hovered or has focus.
   */
  headerPlaceholder?: boolean;
  /** Called when the "Add a channel header" placeholder is clicked. */
  onAddHeaderClick?: () => void;
  className?: string;
}

export default function ChannelHeader({
  type = 'channel',
  name = '',
  description,
  memberCount,
  pinnedCount,
  favorited = false,
  muted = false,
  avatarSrc,
  avatarStatus = false,
  customStatus,
  onFavoriteClick,
  onNameClick,
  onCallClick,
  callButton,
  onInfoClick,
  infoToggled = false,
  onMembersClick,
  membersToggled = false,
  onPopoutClick,
  headerPlaceholder = false,
  onAddHeaderClick,
  className = '',
}: ChannelHeaderProps) {
  const isSimple = type === 'threads' || type === 'drafts';
  const showCallButton = type === 'channel' || type === 'dm' || type === 'gm';
  const showMembers =
    (type === 'channel' || type === 'gm') && memberCount != null;
  const showFiles = type === 'channel' || type === 'dm' || type === 'gm';
  const showChevron = type === 'channel' || type === 'dm' || type === 'gm';
  const hasDmAvatar = (type === 'dm' || type === 'bot') && Boolean(avatarSrc);

  const rootClass = [
    styles['channel-header'],
    isSimple ? styles['channel-header--simple'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (isSimple) {
    return (
      <div className={rootClass}>
        <span className={styles['channel-header__title']}>{name}</span>
        {description && (
          <span className={styles['channel-header__description']}>
            {description}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={rootClass}>
      <div className={styles['channel-header__left']}>
        <div className={styles['channel-header__top-row']}>
          <IconButton
            size="x-small"
            aria-label={
              favorited ? 'Remove from favorites' : 'Add to favorites'
            }
            onClick={onFavoriteClick}
            icon={
              favorited ? (
                <span
                  style={{ color: 'var(--button-bg)', display: 'inline-flex' }}
                >
                  <StarIcon size={18} />
                </span>
              ) : (
                <StarOutlineIcon size={18} />
              )
            }
          />

          {hasDmAvatar && (
            <div className={styles['channel-header__identity']}>
              <UserAvatar
                src={avatarSrc!}
                alt={name}
                size="24"
                status={type === 'dm' ? avatarStatus : false}
              />
              {type === 'bot' ? (
                <div className={styles['channel-header__bot-name-group']}>
                  <button
                    className={styles['channel-header__name-area']}
                    type="button"
                    onClick={onNameClick}
                  >
                    <span className={styles['channel-header__name']}>
                      {name}
                    </span>
                  </button>
                  <span className={styles['channel-header__bot-tag']}>
                    <Tag label="BOT" casing="all-caps" />
                  </span>
                </div>
              ) : (
                <button
                  className={styles['channel-header__name-area']}
                  type="button"
                  onClick={onNameClick}
                >
                  <span className={styles['channel-header__name']}>{name}</span>
                  <span
                    className={styles['channel-header__chevron']}
                    aria-hidden
                  >
                    <ChevronDownIcon size={16} />
                  </span>
                </button>
              )}
            </div>
          )}

          {!hasDmAvatar && (
            <button
              className={styles['channel-header__name-area']}
              type="button"
              onClick={onNameClick}
            >
              <span className={styles['channel-header__name']}>{name}</span>
              {showChevron && (
                <span className={styles['channel-header__chevron']} aria-hidden>
                  <ChevronDownIcon size={16} />
                </span>
              )}
            </button>
          )}

          <div className={styles['channel-header__stat-icons']}>
            {muted && (
              <IconButton
                size="x-small"
                aria-label="Notifications muted"
                icon={<Icon size="12" glyph={<BellOffOutlineIcon />} />}
              />
            )}
            {showMembers && (
              <IconButton
                size="x-small"
                aria-label={`${memberCount} members`}
                count={memberCount}
                toggled={membersToggled}
                onClick={onMembersClick}
                icon={<Icon size="12" glyph={<AccountOutlineIcon />} />}
              />
            )}
            {pinnedCount != null && (
              <IconButton
                size="x-small"
                aria-label={`${pinnedCount} pinned messages`}
                count={pinnedCount}
                icon={<Icon size="12" glyph={<PinOutlineIcon />} />}
              />
            )}
            {showFiles && (
              <IconButton
                size="x-small"
                aria-label="Files"
                icon={<Icon size="12" glyph={<FileTextOutlineIcon />} />}
              />
            )}
          </div>
        </div>

        <div className={styles['channel-header__description']}>
          {customStatus ? (
            <span className={styles['channel-header__status']}>
              <span
                className={styles['channel-header__status-emoji']}
                aria-hidden
              >
                {customStatus.emoji}
              </span>
              <span className={styles['channel-header__status-text']}>
                {customStatus.text}
              </span>
            </span>
          ) : description ? (
            description
          ) : headerPlaceholder ? (
            // Core's `channel_header_text.tsx`: the text, then a pencil.
            <button
              type="button"
              className={styles['channel-header__placeholder']}
              onClick={onAddHeaderClick}
            >
              <span className={styles['channel-header__placeholder-text']}>
                Add a channel header
              </span>
              <Icon size="12" glyph={<PencilOutlineIcon />} />
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles['channel-header__right']}>
        {showCallButton &&
          (callButton ?? (
            <SplitButton
              aria-label="Start call actions"
              size="small"
              emphasis="quaternary"
              compact
            >
              <Button
                leadingIcon={<Icon glyph={<PhoneIcon />} />}
                onClick={onCallClick}
              >
                Start call
              </Button>
              <WithTooltip label="More call options">
                <SplitButtonTrigger aria-label="More call options" />
              </WithTooltip>
            </SplitButton>
          ))}
        {onPopoutClick && (
          <WithTooltip label="Open in new window">
            <IconButton
              size="small"
              icon={<Icon glyph={<DockWindowIcon />} />}
              onClick={onPopoutClick}
            />
          </WithTooltip>
        )}
        <IconButton
          size="small"
          aria-label="Channel info"
          icon={<Icon size="16" glyph={<InformationOutlineIcon />} />}
          onClick={onInfoClick}
          toggled={infoToggled}
        />
      </div>
    </div>
  );
}
