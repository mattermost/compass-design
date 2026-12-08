import type { ChannelBookmark } from '@mattermost/compass-proto';
import { workspaceBookmarks } from '@/fixtures/workspaceBookmarks';

/**
 * Bookmarks added on purpose to what the sample data has (one per channel), so
 * the bar has enough to overflow and shows a file bookmark and a bookmark
 * without an emoji.
 */
export const EXTRA_BOOKMARKS: ChannelBookmark[] = [
  {
    id: 'extra-handbook',
    emoji: '📎',
    label: 'Response handbook',
    labelText: 'Response handbook',
    type: 'file',
    href: 'https://example.com/handbook.pdf',
  },
  {
    id: 'extra-standup',
    emoji: '🗓️',
    label: 'Weekly standup notes',
    labelText: 'Weekly standup notes',
    href: 'https://example.com/standup',
  },
  {
    id: 'extra-oncall',
    label: 'On-call rotation',
    labelText: 'On-call rotation',
    href: 'https://example.com/oncall',
  },
  {
    id: 'extra-status',
    emoji: '🟢',
    label: 'Status page',
    labelText: 'Status page',
    href: 'https://example.com/status',
  },
];

/** The sample workspace's bookmarks, then the extras above. */
export const SAMPLE_BOOKMARKS: ChannelBookmark[] = [
  ...workspaceBookmarks,
  ...EXTRA_BOOKMARKS,
];

/** The bookmark that is a file, for the file icon. */
export const SAMPLE_FILE_BOOKMARK = EXTRA_BOOKMARKS[0]!;
