import { useState, type ReactNode } from 'react';
import { OverlayRootProvider } from '../OverlayRoot';
import { ChannelsSidebar } from '../ChannelsSidebar';
import type { ChannelsSidebarModel } from '../ChannelsSidebar';
import { GlobalHeader } from '../GlobalHeader';
import type {
  GlobalHeaderCustomStatus,
  GlobalHeaderProduct,
  GlobalHeaderProps,
  GlobalHeaderUserStatus,
} from '../GlobalHeader';
import { TeamSidebar, type TeamSidebarItem } from '../TeamSidebar';
import styles from './ChannelShell.module.scss';

const DEFAULT_TEAMS: TeamSidebarItem[] = [
  { id: 'contributors', name: 'Contributors', initials: 'Co' },
  { id: 'design', name: 'Design', initials: 'De', unread: true },
  { id: 'acme', name: 'Acme', initials: 'Ac', mentions: 3 },
];

export interface ChannelShellProps {
  /**
   * When set, replaces the default main region (center column + optional `trailing`)
   * inside the inner panel — use for split views such as Threads inbox + thread.
   */
  innerContent?: ReactNode;
  /** Channel header row (e.g. `ChannelHeader`). Ignored when `innerContent` is set. */
  channelHeader?: ReactNode;
  /** Main column: messages region, composer, etc. Ignored when `innerContent` is set. */
  children?: ReactNode;
  /** Optional right column (e.g. thread or channel info). Ignored when `innerContent` is set. */
  trailing?: ReactNode;
  product?: GlobalHeaderProduct;
  userAvatarSrc?: string;
  userAvatarAlt?: string;
  /** Signed-in user's status badge on the header avatar. */
  status?: GlobalHeaderUserStatus;
  /** Custom status shown in the header account control. */
  customStatus?: GlobalHeaderCustomStatus;
  /** Rendered over the Global Header, e.g. an account menu anchored to its trigger. */
  accountMenu?: ReactNode;
  teams?: TeamSidebarItem[];
  activeTeamId?: string;
  /** Called with the team id when a team is chosen in the Team Sidebar. */
  onSelectTeam?: (id: string) => void;
  teamName?: string;
  showFilter?: boolean;
  /** When set, passed to `ChannelsSidebar` as `model`. */
  channelsSidebarModel?: ChannelsSidebarModel;
  /** Highlighted channel or DM in the sidebar. Passed to `ChannelsSidebar`. */
  activeChannelName?: string;
  /**
   * Full channels column. When set, `channelsSidebarModel` and default avatar props are ignored.
   */
  channelsSidebar?: ReactNode;
  /** In-channel floating UI (e.g. call widget). */
  floating?: ReactNode;
  /** Layered surface over the shell (e.g. call popout). */
  overlay?: ReactNode;
  /** When set, Global Header Recent mentions (@) calls this on click. */
  onRecentMentionsClick?: GlobalHeaderProps['onRecentMentionsClick'];
  /** When true, Recent mentions shows as toggled/selected. */
  recentMentionsActive?: boolean;
  /**
   * Remaining Global Header click handlers and `*Active` flags, forwarded as-is.
   * See `GlobalHeaderProps`.
   */
  globalHeaderProps?: Pick<
    GlobalHeaderProps,
    | 'onProductSwitcherClick'
    | 'productSwitcherActive'
    | 'onBackClick'
    | 'onForwardClick'
    | 'onHelpClick'
    | 'helpActive'
    | 'onSearchClick'
    | 'onSavedMessagesClick'
    | 'savedMessagesActive'
    | 'onSettingsClick'
    | 'settingsActive'
    | 'onAccountClick'
    | 'accountActive'
  >;
  className?: string;
}

export default function ChannelShell({
  innerContent,
  channelHeader,
  children,
  trailing,
  product = 'channels',
  userAvatarSrc,
  userAvatarAlt = 'User',
  status,
  customStatus,
  accountMenu,
  teams = DEFAULT_TEAMS,
  activeTeamId = 'contributors',
  onSelectTeam,
  teamName = 'Contributors',
  showFilter = true,
  channelsSidebarModel,
  activeChannelName,
  channelsSidebar,
  floating,
  overlay,
  onRecentMentionsClick,
  recentMentionsActive,
  globalHeaderProps,
  className = '',
}: ChannelShellProps) {
  // The shell root is the visible frame (relative, clipped, rounded): overlays
  // rendered inside it, or reading `useOverlayRoot`, stage here.
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const rootClass = [styles['channel-shell'], className]
    .filter(Boolean)
    .join(' ');
  const useInnerOnly = innerContent != null;

  const sidebarContent =
    channelsSidebar ??
    (channelsSidebarModel != null ? (
      <ChannelsSidebar
        teamName={teamName}
        showFilter={showFilter}
        model={channelsSidebarModel}
        activeChannelName={activeChannelName}
      />
    ) : (
      <ChannelsSidebar
        teamName={teamName}
        showFilter={showFilter}
        model={{ topGroupItems: [], groups: [] }}
        activeChannelName={activeChannelName}
      />
    ));

  return (
    <div className={rootClass} ref={setFrame}>
      <OverlayRootProvider root={frame}>
        <div className={styles['channel-shell__global-header']}>
          <GlobalHeader
            product={product}
            userAvatarSrc={userAvatarSrc}
            userAvatarAlt={userAvatarAlt}
            status={status}
            customStatus={customStatus}
            onRecentMentionsClick={onRecentMentionsClick}
            recentMentionsActive={recentMentionsActive}
            {...globalHeaderProps}
          />
          {accountMenu}
        </div>

        <div className={styles['channel-shell__body']}>
          <div className={styles['channel-shell__team-sidebar']}>
            <TeamSidebar
              activeTeamId={activeTeamId}
              teams={teams}
              onSelectTeam={onSelectTeam}
            />
          </div>

          <div className={styles['channel-shell__outer-panel']}>
            <div className={styles['channel-shell__channels-sidebar']}>
              {sidebarContent}
            </div>

            {useInnerOnly ? (
              <div className={styles['channel-shell__inner-panel']}>
                {innerContent}
              </div>
            ) : (
              <div className={styles['channel-shell__inner-panel']}>
                <div className={styles['channel-shell__center']}>
                  {channelHeader}
                  {children}
                </div>
                {trailing}
              </div>
            )}
          </div>
        </div>

        {overlay}
        {floating != null && (
          <div className={styles['channel-shell__floating']}>{floating}</div>
        )}
      </OverlayRootProvider>
    </div>
  );
}
