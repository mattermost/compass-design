import { useState } from 'react';
import {
  ChannelListHeader,
  ChannelRow,
  FindChannelsRow,
  OXIDE_CATEGORIES,
  OXIDE_SERVERS,
  OXIDE_TEAMS,
  OxidePhone,
  OxideProvider,
  OxideScreen,
  OxideTabScaffold,
  ShortcutTiles,
  SidebarCategory,
  oxideChannel,
  oxideUser,
  registerOxideMedia,
  type OxideChannel,
  type OxideHomeTab,
  type OxidePlatform,
} from '@mattermost/compass-proto';
import styles from './oxide-home.specimen.module.scss';

registerOxideMedia({
  avatars: import.meta.glob('@/assets/avatars/*.png', {
    eager: true,
    import: 'default',
  }) as Record<string, string>,
});

const team = OXIDE_TEAMS[0];

function HomeScreen() {
  const renderRow = (channel: OxideChannel) => {
    const user = channel.userId ? oxideUser(channel.userId) : undefined;
    return (
      <ChannelRow
        key={channel.id}
        name={channel.name}
        kind={channel.kind}
        avatarSrc={user?.avatar}
        presence={user?.presence}
        memberCount={channel.memberIds?.length}
        unread={channel.unread}
        mentions={channel.mentions}
        muted={channel.muted}
        callActive={channel.callActive}
        prefetch={channel.prefetch}
        failedSend={channel.failedSend}
      />
    );
  };

  return (
    <OxideScreen
      surface="sidebar"
      header={
        <ChannelListHeader title={team.name} subtitle={OXIDE_SERVERS[0].name} />
      }
      subheader={<FindChannelsRow />}
    >
      <ShortcutTiles
        shortcuts={[
          { id: 'threads', mentions: 1, unread: true },
          { id: 'drafts', count: 1 },
          { id: 'agents' },
          { id: 'playbooks' },
        ]}
      />
      {OXIDE_CATEGORIES.map((category) => {
        const channels = category.channelIds.map(oxideChannel);
        return (
          <SidebarCategory
            key={category.id}
            title={category.name}
            count={channels.length}
          >
            {channels.map(renderRow)}
          </SidebarCategory>
        );
      })}
    </OxideScreen>
  );
}

function OxideHome({ platform }: { platform: OxidePlatform }) {
  const [tab, setTab] = useState<OxideHomeTab>('home');
  return (
    <OxideProvider platform={platform}>
      <OxidePhone statusBarStyle="light">
        <OxideTabScaffold tab={tab} onTabChange={setTab} activityBadge={4}>
          <HomeScreen />
        </OxideTabScaffold>
      </OxidePhone>
    </OxideProvider>
  );
}

/** The Oxide Home tab as Android (Compose) and iOS (SwiftUI) draw it. */
export default function OxideHomeLibrary() {
  return (
    <div className={styles['oxide-home-layout']}>
      <figure className={styles['oxide-home-layout__phone']}>
        <OxideHome platform="android" />
        <figcaption className={styles['oxide-home-layout__label']}>
          Android
        </figcaption>
      </figure>
      <figure className={styles['oxide-home-layout__phone']}>
        <OxideHome platform="ios" />
        <figcaption className={styles['oxide-home-layout__label']}>
          iOS
        </figcaption>
      </figure>
    </div>
  );
}
