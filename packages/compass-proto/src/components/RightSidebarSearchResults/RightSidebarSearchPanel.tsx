import { useId, useState, type ReactNode } from 'react';
import { RightSidebarHeader } from '@mattermost/compass-ui/components/right-sidebar-header';
import { Tabs } from '@mattermost/compass-ui/components/tabs';
import RightSidebar from '../RightSidebar/RightSidebar';
import RightSidebarFileResults, {
  type RightSidebarFileResultsProps,
} from './RightSidebarFileResults';
import RightSidebarSearchResults, {
  type RightSidebarSearchResultsProps,
} from './RightSidebarSearchResults';
import styles from './RightSidebarSearchPanel.module.scss';

export type RightSidebarSearchTab = 'messages' | 'files';

export interface RightSidebarSearchPanelProps {
  /** Header title. Default: "Search results". */
  title?: ReactNode;
  /** Secondary header title, e.g. the channel for Saved or Pinned. */
  secondaryTitle?: ReactNode;
  onExpand?: () => void;
  onClose?: () => void;
  /** Controlled tab. Omit to let the panel track it (see `defaultTab`). */
  tab?: RightSidebarSearchTab;
  /** Initial tab when uncontrolled. Default: `messages`. */
  defaultTab?: RightSidebarSearchTab;
  onTabChange?: (tab: RightSidebarSearchTab) => void;
  /** Props for the Messages tab body (`results` is required). */
  messages: Omit<RightSidebarSearchResultsProps, 'className'>;
  /** Props for the Files tab body (`files` is required). */
  files: Omit<RightSidebarFileResultsProps, 'className'>;
  /** Default: "Messages". */
  messagesTabLabel?: ReactNode;
  /** Default: "Files". */
  filesTabLabel?: ReactNode;
  className?: string;
}

/**
 * The right sidebar for search: `RightSidebarHeader`, a Messages / Files
 * `Tabs` row under it, and the matching results body. Composes `RightSidebar`
 * with `alignBody="stretch"` so each tab's empty state centers. Shows each
 * list's length as the tab's count.
 */
export default function RightSidebarSearchPanel({
  title = 'Search results',
  secondaryTitle,
  onExpand,
  onClose,
  tab: tabProp,
  defaultTab = 'messages',
  onTabChange,
  messages,
  files,
  messagesTabLabel = 'Messages',
  filesTabLabel = 'Files',
  className,
}: RightSidebarSearchPanelProps) {
  const uid = useId();
  const tabId = (key: RightSidebarSearchTab) => `${uid}-tab-${key}`;
  const panelId = (key: RightSidebarSearchTab) => `${uid}-panel-${key}`;
  const [inner, setInner] = useState<RightSidebarSearchTab>(defaultTab);
  const tab = tabProp ?? inner;
  const select = (key: string) => {
    const next = key as RightSidebarSearchTab;
    if (tabProp === undefined) setInner(next);
    onTabChange?.(next);
  };

  return (
    <RightSidebar
      className={className}
      alignBody="stretch"
      header={
        <>
          <RightSidebarHeader
            title={title}
            secondaryTitle={secondaryTitle}
            onExpand={onExpand}
            onClose={onClose}
          />
          <Tabs
            className={styles['right-sidebar-search-panel__tabs']}
            appearance="underlined"
            activeKey={tab}
            onChange={select}
            tabs={[
              {
                key: 'messages',
                label: messagesTabLabel,
                countBadge: messages.results.length,
                id: tabId('messages'),
                panelId: panelId('messages'),
              },
              {
                key: 'files',
                label: filesTabLabel,
                countBadge: files.files.length,
                id: tabId('files'),
                panelId: panelId('files'),
              },
            ]}
          />
        </>
      }
    >
      <div
        role="tabpanel"
        id={panelId(tab)}
        aria-labelledby={tabId(tab)}
        className={styles['right-sidebar-search-panel__panel']}
      >
        {tab === 'messages' ? (
          <RightSidebarSearchResults {...messages} />
        ) : (
          <RightSidebarFileResults {...files} />
        )}
      </div>
    </RightSidebar>
  );
}
