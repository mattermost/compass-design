import type { ReactNode } from 'react';
import {
  AttachmentCard,
  type AttachmentCardFileType,
} from '@mattermost/compass-ui/components/attachment-card';
import { EmptyState } from '@mattermost/compass-ui/components/empty-state';
import FileSearchEmptyIllustration from '@mattermost/compass-ui/illustrations/file-search-empty';
import styles from './RightSidebarFileResults.module.scss';

export type RightSidebarFileResultsKind = 'search' | 'channel';

export interface SearchResultFileData {
  id: string;
  fileName: string;
  /** Type, size, e.g. "PDF 2.4MB". */
  fileMeta?: ReactNode;
  fileType?: AttachmentCardFileType;
  thumbnailSrc?: string;
  /** Channel the file was shared in. */
  channelLabel?: ReactNode;
  /** When it was shared, e.g. "Sep 24 5:14 PM". */
  dateTimeStamp?: ReactNode;
}

export interface RightSidebarFileResultsProps {
  /** Where the list comes from. Only picks the default empty-state copy. Default: `search`. */
  kind?: RightSidebarFileResultsKind;
  files: SearchResultFileData[];
  /** Called when a file row is opened. */
  onOpen?: (file: SearchResultFileData) => void;
  /** Called when a file's download button is pressed. */
  onDownload?: (file: SearchResultFileData) => void;
  /** Called when a file's more button is pressed. */
  onMore?: (file: SearchResultFileData) => void;
  /** Replaces the count line ("3 files"). Receives the number of files. */
  countLabel?: (count: number) => ReactNode;
  /** Accessible name for the file list. Default: "File results". */
  listLabel?: string;
  /** Empty-state title. Defaults per `kind`. */
  emptyTitle?: ReactNode;
  /** Empty-state description. Defaults per `kind`. */
  emptyDescription?: ReactNode;
  className?: string;
}

const EMPTY_COPY: Record<
  RightSidebarFileResultsKind,
  { title: string; description: string }
> = {
  search: {
    title: 'No files found',
    description:
      'Check the spelling or try a different search. You can search by file name or type.',
  },
  channel: {
    title: 'No files in this channel yet',
    description: 'Files shared in the channel will show up here.',
  },
};

const defaultCount = (count: number) =>
  `${count} ${count === 1 ? 'file' : 'files'}`;

/**
 * RHS body for the Files tab: a count line, then one `AttachmentCard` per
 * file (with its channel and date), or an empty state. Pair with
 * `RightSidebar alignBody="stretch"` so the empty state centers.
 */
export default function RightSidebarFileResults({
  kind = 'search',
  files,
  onOpen,
  onDownload,
  onMore,
  countLabel = defaultCount,
  listLabel = 'File results',
  emptyTitle,
  emptyDescription,
  className = '',
}: RightSidebarFileResultsProps) {
  const rootClass = [styles['right-sidebar-file-results'], className]
    .filter(Boolean)
    .join(' ');

  if (files.length === 0) {
    const copy = EMPTY_COPY[kind];
    return (
      <div className={rootClass}>
        <EmptyState
          className={styles['right-sidebar-file-results__empty']}
          illustration={{ children: <FileSearchEmptyIllustration /> }}
          title={emptyTitle ?? copy.title}
          titleLevel={3}
          description={emptyDescription ?? copy.description}
        />
      </div>
    );
  }

  return (
    <div className={rootClass}>
      <p className={styles['right-sidebar-file-results__count']} role="status">
        {countLabel(files.length)}
      </p>
      <ul
        className={styles['right-sidebar-file-results__list']}
        aria-label={listLabel}
      >
        {files.map((file) => (
          <li
            key={file.id}
            className={styles['right-sidebar-file-results__item']}
          >
            <AttachmentCard
              fileName={file.fileName}
              fileMeta={file.fileMeta}
              fileType={file.fileType}
              thumbnailSrc={file.thumbnailSrc}
              channelTag={file.channelLabel}
              dateTimeStamp={file.dateTimeStamp}
              onOpen={() => onOpen?.(file)}
              onDownload={onDownload ? () => onDownload(file) : undefined}
              onMore={onMore ? () => onMore(file) : undefined}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
