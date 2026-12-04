import type { ReactNode } from 'react';
import { Message, messageStyles } from '@/components/Message';
import SearchHighlight from './SearchHighlight';
import styles from './SearchResultMessage.module.scss';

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
  /** Visible Jump text. Default: "Jump". */
  jumpLabel?: string;
  /** Accessible name for the Jump button. Default: "Jump to message". */
  jumpAriaLabel?: string;
  className?: string;
}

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
  jumpLabel = 'Jump',
  jumpAriaLabel = 'Jump to message',
  className = '',
}: SearchResultMessageProps) {
  const { body } = result;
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
        }}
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
