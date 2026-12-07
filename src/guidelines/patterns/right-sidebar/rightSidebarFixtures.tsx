import {
  workspaceChannels,
  workspaceCurrentUserId,
  workspacePosts,
  workspaceUsers,
  getWorkspaceChannel,
  getWorkspaceUser,
  type FixtureChannel,
  type FixturePost,
  type RightSidebarChannelMemberGroup,
  type SearchResultFileData,
  type SearchResultMessageData,
} from '@mattermost/compass-proto';
import { avatars } from '@/fixtures/avatarRegistry';
import { teamSidebarTeams } from '@/fixtures/teamSidebarTeams';
import { fixtureChannelInfoProps } from '@/guidelines/_components/fixtureChannelInfoProps';
import {
  plainPreview,
  threadMessages,
  threadsIn,
} from '@/guidelines/_components/fixtureThread';

const me = workspaceCurrentUserId;

const myChannels = workspaceChannels.filter((c) => c.memberIds?.includes(me));
const myTeamChannels = myChannels.filter(
  (c) => c.type === 'public' || c.type === 'private',
);

/** A channel with a purpose, a header and a few members: it fills the Channel Info panel. */
export const sampleChannel: FixtureChannel =
  myTeamChannels.find(
    (c) => c.purpose && c.header && (c.memberIds?.length ?? 0) >= 4,
  ) ??
  myTeamChannels[0] ??
  workspaceChannels[0]!;

export const sampleChannelName = sampleChannel.name;
export const sampleChannelInfoProps = fixtureChannelInfoProps(sampleChannel);

const isPerson = (p: FixturePost) =>
  !p.kind && !p.webhook && !!getWorkspaceUser(p.userId);

/** A thread started by a person, with a few replies (any thread when none). */
const threads = threadsIn(new Set(myChannels.map((c) => c.id)));
const sampleThread =
  threads.find((t) => isPerson(t.root) && t.replies.length >= 2) ?? threads[0];

export const sampleThreadMessages = sampleThread
  ? threadMessages(sampleThread)
  : [];
export const sampleThreadChannelName =
  getWorkspaceChannel(sampleThread?.root.channelId ?? '')?.name ??
  sampleChannelName;

/** The channel's members, online ones first. */
export const sampleMemberGroups: RightSidebarChannelMemberGroup[] = (() => {
  const people = (sampleChannel.memberIds ?? [])
    .map((id) => getWorkspaceUser(id))
    .filter((u) => !!u && !u.isBot)
    .map((u) => ({
      id: u!.id,
      name: u!.displayName,
      secondaryLabel: `@${u!.username}`,
      avatarSrc: avatars[u!.id],
      status: u!.presence === 'online',
    }));
  const online = people.filter((m) => m.status);
  const rest = people.filter((m) => !m.status);
  return [
    { id: 'online', title: 'Online', members: online },
    { id: 'offline', title: 'Away and offline', members: rest },
  ].filter((g) => g.members.length);
})();

/** The toolbar total counts the people listed (bots are not). */
export const sampleMemberCount = sampleMemberGroups.reduce(
  (n, g) => n + g.members.length,
  0,
);

const teamNameOf = (channel?: FixtureChannel) =>
  teamSidebarTeams.find((t) => t.id === channel?.teamId)?.name;

const toResult = (post: FixturePost): SearchResultMessageData => {
  const author = getWorkspaceUser(post.userId);
  const channel = getWorkspaceChannel(post.channelId);
  return {
    id: post.id,
    avatarSrc: avatars[post.userId],
    avatarAlt: author?.displayName ?? '',
    username: author?.displayName ?? post.userId,
    timestamp: post.timestamp,
    channelLabel: channel?.name ?? '',
    teamLabel: teamNameOf(channel),
    body: plainPreview(post.text, 160),
    pinned: post.pinned,
  };
};

const resultPosts = workspacePosts
  .filter((p) => isPerson(p) && p.text.length > 40 && p.text.length < 220)
  .filter((p) => myChannels.some((c) => c.id === p.channelId));

/** A few human posts to list as results, and a word from the first to highlight. */
const baseResults = resultPosts.slice(0, 3).map(toResult);

/**
 * The first is a root post with replies, the second only pinned, the third a
 * saved reply to someone's thread: together they cover the row variants.
 */
export const sampleResults: SearchResultMessageData[] = baseResults.map(
  (result, i) => {
    if (i === 0)
      return {
        ...result,
        pinned: false,
        thread: { replyCount: 3, lastReplyTime: '2 hours ago' },
      };
    if (i === 1) return { ...result, pinned: true, saved: false };
    return {
      ...result,
      pinned: false,
      saved: true,
      thread: { rootAuthor: baseResults[0]?.username },
    };
  },
);
export const sampleTerm =
  resultPosts[0]?.text.match(/[A-Za-z]{6,}/)?.[0]?.toLowerCase() ?? '';

/** A few files to list on the Files tab, shared in the channels of the sample results. */
export const sampleFiles: SearchResultFileData[] = [
  ['roadmap-q4.pdf', 'pdf', 'PDF 2.4MB'],
  ['launch-checklist.xlsx', 'excel', 'XLSX 86KB'],
  ['design-review-notes.docx', 'word', 'DOCX 41KB'],
  ['onboarding-walkthrough.mp4', 'video', 'MP4 18MB'],
].map(([fileName, fileType, fileMeta], i) => ({
  id: `file-${i}`,
  fileName,
  fileType: fileType as SearchResultFileData['fileType'],
  fileMeta,
  channelLabel: baseResults[i % Math.max(baseResults.length, 1)]?.channelLabel,
  dateTimeStamp: [
    'Today 9:48 AM',
    'Yesterday 4:10 PM',
    'Dec 1 11:02 AM',
    'Nov 28 2:30 PM',
  ][i],
}));

/** Users with a name and an avatar, for the header variants. */
export const sampleUser =
  getWorkspaceUser(me) ?? workspaceUsers.find((u) => !u.isBot)!;
