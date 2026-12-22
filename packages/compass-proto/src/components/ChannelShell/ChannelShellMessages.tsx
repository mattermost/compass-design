import type { ReactNode } from 'react';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import styles from './ChannelShell.module.scss';

export interface ChannelShellMessagesProps {
  /** Message rows, separators, and date dividers. */
  children: ReactNode;
}

/**
 * Scrollable message list for a channel column. Messages sit at the bottom and
 * clear a docked `ChannelShellComposer` through `--composer-height`.
 */
export default function ChannelShellMessages({
  children,
}: ChannelShellMessagesProps) {
  return (
    <Scrollbar className={styles['channel-shell__messages']}>
      <div className={styles['channel-shell__messages-list']}>{children}</div>
    </Scrollbar>
  );
}
