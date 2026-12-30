import type { ReactNode } from 'react';
import ArrowLeftIcon from '@mattermost/compass-icons/components/arrow-left';
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import { useOxide } from '../../OxideProvider';
import { cx } from '../../utils/cx';
import { ConnectionDot } from '../ConnectionDot';
import { OxideIconButton } from '../OxideIconButton';
import styles from './OxideTopBar.module.scss';

export interface OxideTopBarProps {
  title: ReactNode;
  /**
   * iOS title when it differs from Android's (the You tab is "You" on
   * Android, "Profile" on iOS: `.oxideCenterTabHeader("Profile")`).
   */
  iosTitle?: ReactNode;
  /** Shows the platform back button (`arrow-left` / `chevron-left`). */
  onBack?: () => void;
  /** Trailing header buttons (`OxideIconButton`, `OxideOverflowMenu`). */
  actions?: ReactNode;
  /** Opens the network status sheet from the connection dot. */
  onConnectionClick?: () => void;
  /** Content under the title row, inside the denim (search field). */
  children?: ReactNode;
  className?: string;
}

/**
 * Denim top bar for Activity, Saved, You and pushed screens, with the
 * connection dot, trailing actions and a hairline shadow underneath.
 * Android (`OxideCenterTopAppBar`, a Material `TopAppBar`): 64 tall, title
 * left at 16 (52 after a back button), titleLarge 20 semibold. iOS
 * (`CenterTabHeader`): 52 tall, title centred, title3 20.
 */
export default function OxideTopBar({
  title,
  iosTitle,
  onBack,
  actions,
  onConnectionClick,
  children,
  className,
}: OxideTopBarProps) {
  const { platform } = useOxide();
  return (
    <header
      className={cx(
        styles['oxide-top-bar'],
        styles[`oxide-top-bar--${platform}`],
        onBack && styles['oxide-top-bar--has-back'],
        className,
      )}
    >
      <div className={styles['oxide-top-bar__row']}>
        <div className={styles['oxide-top-bar__side']}>
          {onBack ? (
            <OxideIconButton
              glyph={
                platform === 'ios' ? <ChevronLeftIcon /> : <ArrowLeftIcon />
              }
              label="Back"
              back
              onClick={onBack}
            />
          ) : null}
        </div>
        <h1 className={styles['oxide-top-bar__title']}>
          <span className={styles['oxide-top-bar__title-text']}>
            {platform === 'ios' && iosTitle !== undefined ? iosTitle : title}
          </span>
          <ConnectionDot onClick={onConnectionClick} />
        </h1>
        <div
          className={cx(
            styles['oxide-top-bar__side'],
            styles['oxide-top-bar__side--end'],
          )}
        >
          {actions}
        </div>
      </div>
      {children}
    </header>
  );
}
