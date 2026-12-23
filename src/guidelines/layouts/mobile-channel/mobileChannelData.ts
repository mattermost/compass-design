import {
  getWorkspaceChannelPosts,
  getWorkspaceUser,
  workspaceChannels,
  workspaceCurrentUserId,
  workspaceTeams,
  type FixtureChannel,
  type FixturePost,
} from '@mattermost/compass-proto';

// The Mobile Channel layout shows one real channel of the sample workspace,
// from the signed-in user's point of view. Everything is picked by what it is
// (never by id or count) so a refresh of the data doesn't break the page.

export const me = workspaceCurrentUserId;

export const rootsOf = (channel: FixtureChannel) =>
  getWorkspaceChannelPosts(channel.id).filter((p) => !p.rootId);

const isPerson = (p: FixturePost) =>
  !p.kind && !p.webhook && !getWorkspaceUser(p.userId)?.isBot;

/**
 * The channel: in the first team, one the signed-in user is in, with the most
 * posts by people (a conversation reads best on a phone).
 */
export const mobileChannelLayoutChannel: FixtureChannel | undefined = (() => {
  const teamId = workspaceTeams[0]?.id;
  const candidates = workspaceChannels.filter(
    (c) =>
      c.teamId === teamId &&
      (c.type === 'public' || c.type === 'private') &&
      c.memberIds?.includes(me),
  );
  const score = (c: FixtureChannel) => rootsOf(c).filter(isPerson).length;
  return [...candidates].sort((a, b) => score(b) - score(a))[0];
})();
