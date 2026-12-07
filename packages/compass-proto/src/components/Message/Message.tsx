import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import type { UserAvatarProps } from '@mattermost/compass-ui/components/user-avatar';
import { MessageHeader } from '@mattermost/compass-ui/components/message-header';
import WithTooltip from '../WithTooltip/WithTooltip';
import {
  MessageActions,
  type MessageActionsProps,
  type MessageActionsType,
} from '@mattermost/compass-ui/components/message-actions';
import { PinnedSavedIndicators } from '@mattermost/compass-ui/components/pinned-saved-indicators';
import type { PinnedSavedIndicatorsProps } from '@mattermost/compass-ui/components/pinned-saved-indicators';
import { Tag } from '@mattermost/compass-ui/components/tag';
import styles from './Message.module.scss';

export type MessagePriority = 'important' | 'urgent';

export interface MessageProps extends HTMLAttributes<HTMLDivElement> {
  avatarSrc?: string;
  avatarAlt: string;
  /**
   * Replaces the default 32px `UserAvatar`. Use it to make the avatar
   * interactive, e.g. wrap a `UserAvatar` in a `<button>` that opens a
   * profile popover. A falsy value (`false`, `null`) falls back to the default. When set, `avatarSrc` and `avatarAlt` are ignored.
   */
  avatar?: ReactNode;
  /**
   * Presence badge on the default avatar: `online`, `away`, `do-not-disturb` or `offline`
   * (same values as `UserAvatar`). No badge is shown unless this is set, and never for bots
   * (`isBot`), as in the Mattermost webapp. Not the emoji `customStatus`. Ignored when `avatar`
   * replaces the default avatar; set `status` on that `UserAvatar` instead.
   */
  status?: UserAvatarProps['status'];
  /** Accessible name for the status badge. Defaults to the status value; pass a translated string. */
  statusLabel?: string;
  /**
   * Display name in the byline. Pass a node (e.g. a `<button>`) to make the
   * username interactive or to render translated content.
   */
  username: ReactNode;
  timestamp: string;
  /**
   * Message priority. Shows a label in the header, right after the timestamp:
   * `urgent` in the danger color, `important` in the info color.
   */
  priority?: MessagePriority;
  /** Text of the priority label. Defaults: "Important" and "Urgent". Pass translated nodes. */
  priorityLabels?: Partial<Record<MessagePriority, ReactNode>>;
  /** Emoji in the byline. Tooltip shows the emoji large above the text. */
  customStatus?: { emoji: string; text: string };
  isBot?: boolean;
  botLabel?: string;
  /** Hover toolbar context. Default: Center Channel. */
  messageActionsType?: MessageActionsType;
  /** Extra props for the hover toolbar (e.g. `jumpButtonProps` with `type="search-results"`). `type` is set by `messageActionsType`. */
  messageActionsProps?: Omit<MessageActionsProps, 'type'>;
  /** When false, the hover Message Actions toolbar is omitted. Default: true. */
  showMessageActions?: boolean;
  /** When true, Pinned + Saved row appears at the top of the message container. */
  showPinnedSavedIndicators?: boolean;
  /** Passed to the Pinned/Saved row, e.g. `{ saved: false }` to show only "Pinned". */
  pinnedSavedIndicatorsProps?: PinnedSavedIndicatorsProps;
  /** Merged onto the root element (e.g. documentation modifiers). */
  className?: string;
  /**
   * Primary body content (e.g. message text). When using structured slots, this
   * is usually the markdown/text block only. For plain `<p>` copy, use the
   * `message__body-text` class from `Message.module.scss` so typography matches
   * the component and host shells (docs, patterns) cannot restyle bare tags.
   */
  children: ReactNode;
  /** Link Preview block — renders after `children`. */
  linkPreview?: ReactNode;
  /** Image Preview block(s) — renders after the link preview slot. */
  imagePreviews?: ReactNode;
  /** Trailing body content — e.g. attachments and reactions — renders last. */
  footer?: ReactNode;
  /**
   * Thread footer — renders a `<ThreadFooter>` when this is a root post with replies.
   * Pass `<ThreadFooter .../>` directly; Message renders it flush (no extra padding).
   */
  threadFooter?: ReactNode;
}

/**
 * Desktop message (avatar, byline, body slots, hover actions). Other attributes
 * (`data-*`, `aria-*`, `id`, event handlers such as `onClick`) and `ref` go to
 * the root element, so hosts can target or anchor to a message without DOM queries.
 */
const Message = forwardRef<HTMLDivElement, MessageProps>(function Message(
  {
    avatarSrc,
    avatarAlt,
    avatar,
    status,
    statusLabel,
    username,
    timestamp,
    customStatus,
    priority,
    priorityLabels,
    isBot = false,
    botLabel,
    messageActionsType = 'center-channel',
    messageActionsProps,
    showMessageActions = true,
    showPinnedSavedIndicators = false,
    pinnedSavedIndicatorsProps,
    className = '',
    children,
    linkPreview,
    imagePreviews,
    footer,
    threadFooter,
    ...rest
  },
  ref,
) {
  const rootClass = [styles.message, className].filter(Boolean).join(' ');

  return (
    <div {...rest} ref={ref} className={rootClass}>
      {showPinnedSavedIndicators && (
        <div className={styles['message__pinned']}>
          <PinnedSavedIndicators {...pinnedSavedIndicatorsProps} />
        </div>
      )}
      <div className={styles['message__layout']}>
        <div className={styles['message__avatar-col']}>
          {avatar || (
            <UserAvatar
              src={avatarSrc}
              alt={avatarAlt}
              size="32"
              status={isBot ? undefined : status}
              statusLabel={statusLabel}
            />
          )}
        </div>
        <div className={styles['message__content']}>
          <div className={styles['message__header-row']}>
            <div className={styles['message__header-block']}>
              <MessageHeader
                username={
                  customStatus ? (
                    <>
                      {username}
                      <WithTooltip
                        label={customStatus.text}
                        emoji={customStatus.emoji}
                        emojiSize="large"
                      >
                        <button
                          type="button"
                          className={styles['message__status-emoji']}
                        >
                          {customStatus.emoji}
                        </button>
                      </WithTooltip>
                    </>
                  ) : (
                    username
                  )
                }
                timestamp={
                  priority ? (
                    <>
                      {timestamp}
                      <Tag
                        className={styles['message__priority']}
                        label={
                          priorityLabels?.[priority] ??
                          (priority === 'urgent' ? 'Urgent' : 'Important')
                        }
                        type={priority === 'urgent' ? 'danger' : 'info'}
                        size="x-small"
                        casing="all-caps"
                      />
                    </>
                  ) : (
                    timestamp
                  )
                }
                isBot={isBot}
                botLabel={botLabel}
              />
            </div>
            {showMessageActions && (
              <div className={styles['message__actions-slot']}>
                <MessageActions
                  {...messageActionsProps}
                  type={messageActionsType}
                />
              </div>
            )}
          </div>
          <div className={styles['message__body']}>
            {children}
            {linkPreview != null && (
              <div className={styles['message__link-preview-slot']}>
                {linkPreview}
              </div>
            )}
            {imagePreviews != null && (
              <div className={styles['message__images-slot']}>
                {imagePreviews}
              </div>
            )}
            {footer != null && (
              <div className={styles['message__footer-slot']}>{footer}</div>
            )}
          </div>
          {threadFooter != null && (
            <div className={styles['message__thread-footer-slot']}>
              {threadFooter}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default Message;
