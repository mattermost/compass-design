import type { ReactNode } from 'react';
import ReplyOutlineIcon from '@mattermost/compass-icons/components/reply-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { ThreadFooter } from '@mattermost/compass-ui/components/thread-footer';
import type { UserAvatarGroupItem } from '@mattermost/compass-ui/components/user-avatar-group';
import { Message, messageStyles } from '@/components/Message';
import SearchHighlight from './SearchHighlight';
import styles from './SearchResultMessage.module.scss';

/** Where a result sits in a thread. */
export interface SearchResultThreadData {
  /** Set when the result is a reply: whose thread it was posted in. Shows "Commented on {name}'s thread". */
  rootAuthor?: ReactNode;
  /** Set when the result is a root post with replies: shows the Thread Footer with this count. */
  replyCount?: number;
  /** Participants shown in the Thread Footer. */
  avatars?: UserAvatarGroupItem[];
  /** Time of the latest reply, shown in the Thread Footer. */
  lastReplyTime?: ReactNode;
}

export interface SearchResultMessageData {
  id: string;
  avatarSrc?: string;
  avatarAlt: string;
  username: string;
  timestamp: string;
  /** Channel (or DM) the message was posted in. */
  channelLabel: ReactNode;
  /** Team shown muted after the channel. Omit for DMs or single-team servers. */
  teamLabel?: ReactNode;
  /** Message text. A string has the search terms highlighted; a node renders as given. */
  body: ReactNode;
  /** Thread context: a "Commented on…" line for a reply, or the reply count for a root post. */
  thread?: SearchResultThreadData;
  /** Shows the Pinned row above the message; with `saved` too, both show. */
  pinned?: boolean;
  /** Shows the Saved row above the message. */
  saved?: boolean;
}

export interface SearchResultMessageProps {
  result: SearchResultMessageData;
  /** Terms to highlight in a string `body`. */
  terms?: readonly string[];
  /** Called when the Jump button in the message toolbar is pressed. */
  onJump?: (result: SearchResultMessageData) => void;
  /** Called when Save in the message toolbar is pressed. Omit to leave the button inert. */
  onSave?: (result: SearchResultMessageData) => void;
  /** Called when Reply in the message toolbar is pressed. */
  onReply?: (result: SearchResultMessageData) => void;
  /**
   * Called when More in the message toolbar is pressed, with the button so the
   * host can portal a menu against it (see "Popovers always portal").
   */
  onMore?: (
    result: SearchResultMessageData,
    trigger: HTMLButtonElement,
  ) => void;
  /** Text for a reply's context line. Receives the root author. Default: "Commented on {name}'s thread". */
  formatCommentedLabel?: (rootAuthor: ReactNode) => ReactNode;
  /** Visible Jump text. Default: "Jump". */
  jumpLabel?: string;
  /** Accessible name for the Jump button. Default: "Jump to message". */
  jumpAriaLabel?: string;
  className?: string;
}

const defaultCommentedLabel = (rootAuthor: ReactNode) => (
  <>Commented on {rootAuthor}&rsquo;s thread</>
);

/**
 * One RHS search result: channel context line, then the
 * message with search terms highlighted. Shared by search, mentions, saved,
 * pinned. Jump lives in the message's hover toolbar (`search-results` Message
 * Actions), which also shows on keyboard focus.
 */
export default function SearchResultMessage({
  result,
  terms = [],
  onJump,
  onSave,
  onReply,
  onMore,
  formatCommentedLabel = defaultCommentedLabel,
  jumpLabel = 'Jump',
  jumpAriaLabel = 'Jump to message',
  className = '',
}: SearchResultMessageProps) {
  const { body, thread } = result;
  const replyCount = thread?.replyCount ?? 0;
  const rootClass = [styles['search-result'], className]
    .filter(Boolean)
    .join(' ');
  return (
    <li className={rootClass}>
      <div className={styles['search-result__context']}>
        <span className={styles['search-result__channel']}>
          {result.channelLabel}
        </span>
        {result.teamLabel != null && (
          <span className={styles['search-result__team']}>
            {result.teamLabel}
          </span>
        )}
      </div>
      {thread?.rootAuthor != null && (
        <div className={styles['search-result__thread-context']}>
          <Icon size="12" glyph={<ReplyOutlineIcon />} aria-hidden />
          <span>{formatCommentedLabel(thread.rootAuthor)}</span>
        </div>
      )}
      <Message
        avatarSrc={result.avatarSrc}
        avatarAlt={result.avatarAlt}
        username={result.username}
        timestamp={result.timestamp}
        messageActionsType="search-results"
        messageActionsProps={{
          jumpAriaLabel: jumpAriaLabel,
          jumpLabel,
          jumpButtonProps: { onClick: () => onJump?.(result) },
          moreButtonProps: {
            onClick: (e) => onMore?.(result, e.currentTarget),
          },
          saveButtonProps: { onClick: () => onSave?.(result) },
          replyButtonProps: { onClick: () => onReply?.(result) },
        }}
        threadFooter={
          replyCount > 0 ? (
            <ThreadFooter
              replyCount={replyCount}
              avatars={thread?.avatars}
              lastReplyTime={thread?.lastReplyTime}
              onReply={() => onReply?.(result)}
            />
          ) : undefined
        }
        showPinnedSavedIndicators={Boolean(result.pinned || result.saved)}
        pinnedSavedIndicatorsProps={{
          pinned: Boolean(result.pinned),
          saved: Boolean(result.saved),
        }}
      >
        {typeof body === 'string' ? (
          <p className={messageStyles['message__body-text']}>
            <SearchHighlight text={body} terms={terms} />
          </p>
        ) : (
          body
        )}
      </Message>
    </li>
  );
}
