import { Icon } from '@mattermost/compass-ui/components/icon';
import { useOxide } from '../../OxideProvider';
import { cx } from '../../utils/cx';
import { OXIDE_HOME_TABS, type OxideHomeTab } from './homeTabs';
import styles from './OxideTabBar.module.scss';
import { OxideMentionBadge } from '../OxideMentionBadge';

export interface OxideTabBarProps {
  active: OxideHomeTab;
  onChange: (tab: OxideHomeTab) => void;
  /** Unread mentions on the Activity tab. */
  activityBadge?: number;
  /**
   * A channel or thread is pushed on the tab's stack. iOS keeps the bar over
   * it (ChannelScreen.swift) in the light scheme, even on the Home tab.
   */
  pushed?: boolean;
  className?: string;
}

/**
 * Home tab bar. Android: docked Material navigation bar with the selected
 * pill, hairline on top, gesture inset inside. iOS: the system floating glass
 * capsule holding all five tabs. Search is `TabRole.search` in HomeScreen.swift,
 * but iOS 27 draws it inside the capsule, not as a separate circle. Both take
 * the dark scheme over Home and the light scheme elsewhere.
 *
 * Usually placed for you by `OxideTabScaffold`.
 */
export default function OxideTabBar({
  active,
  onChange,
  activityBadge = 0,
  pushed = false,
  className,
}: OxideTabBarProps) {
  const { platform } = useOxide();
  // HomeScreen.swift lists Search last; HomeTab.kt lists it second.
  const tabs =
    platform === 'ios'
      ? [
          ...OXIDE_HOME_TABS.filter((tab) => tab.id !== 'search'),
          ...OXIDE_HOME_TABS.filter((tab) => tab.id === 'search'),
        ]
      : OXIDE_HOME_TABS;

  const renderTab = (tab: (typeof OXIDE_HOME_TABS)[number]) => {
    const selected = tab.id === active;
    const badge = tab.id === 'activity' ? activityBadge : 0;
    return (
      <button
        key={tab.id}
        type="button"
        role="tab"
        aria-selected={selected}
        aria-label={badge > 0 ? `${tab.label}, ${badge} unread` : tab.label}
        className={cx(
          styles['oxide-tab-bar__tab'],
          selected && styles['oxide-tab-bar__tab--selected'],
        )}
        onClick={() => onChange(tab.id)}
      >
        <span className={styles['oxide-tab-bar__glyph']}>
          <span className={styles['oxide-tab-bar__icon']}>
            {/* tabUIImage 24pt (iOS), CompassIcon 22dp (Android). */}
            <Icon glyph={tab.glyph} size="20" />
          </span>
          {badge > 0 ? (
            <OxideMentionBadge
              className={styles['oxide-tab-bar__badge']}
              count={badge}
            />
          ) : null}
        </span>
        <span className={styles['oxide-tab-bar__label']}>{tab.label}</span>
      </button>
    );
  };

  return (
    <nav
      className={cx(
        styles['oxide-tab-bar'],
        styles[`oxide-tab-bar--${platform}`],
        active === 'home' && !pushed && styles['oxide-tab-bar--home'],
        className,
      )}
      aria-label="Home tabs"
    >
      <div className={styles['oxide-tab-bar__tabs']} role="tablist">
        {tabs.map(renderTab)}
      </div>
    </nav>
  );
}
