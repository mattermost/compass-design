import type { ReactNode } from 'react';
import { useOxide } from '../../OxideProvider';
import { cx } from '../../utils/cx';
import { OxideTabBar, type OxideHomeTab } from '../OxideTabBar';
import styles from './OxideTabScaffold.module.scss';

export interface OxideTabScaffoldProps {
  tab: OxideHomeTab;
  onTabChange: (tab: OxideHomeTab) => void;
  /** Unread mentions on the Activity tab. */
  activityBadge?: number;
  /**
   * The child is a channel or thread pushed on the tab's stack. iOS keeps the
   * floating bar over it and lifts `ComposeBar` above the bar; the bar hides
   * while the composer has focus (the keyboard covers it). Android shows the
   * conversation full screen with no bar.
   */
  pushed?: boolean;
  /** The current tab's screen, usually an `OxideScreen`. */
  children: ReactNode;
}

/**
 * Signed-in shell: the current tab's screen above the Home tab bar. On
 * Android the bar is docked under the screen; on iOS it floats over it and
 * `OxideScreen` pads its list so the last row clears the bar.
 */
export default function OxideTabScaffold({
  tab,
  onTabChange,
  activityBadge,
  pushed = false,
  children,
}: OxideTabScaffoldProps) {
  const { platform } = useOxide();
  if (pushed && platform === 'android') return <>{children}</>;
  return (
    <div
      className={cx(
        styles['oxide-tab-scaffold'],
        styles[`oxide-tab-scaffold--${platform}`],
        pushed && styles['oxide-tab-scaffold--pushed'],
      )}
    >
      <div className={styles['oxide-tab-scaffold__content']}>{children}</div>
      <div className={styles['oxide-tab-scaffold__bar']}>
        <OxideTabBar
          active={tab}
          onChange={onTabChange}
          activityBadge={activityBadge}
          pushed={pushed}
        />
      </div>
    </div>
  );
}
