import type { ReactNode } from 'react';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import { useOxide } from '../../OxideProvider';
import type { OxidePresence } from '../../types';
import { cx } from '../../utils/cx';
import styles from './YouHub.module.scss';

const PRESENCE = {
  online: 'online',
  away: 'away',
  dnd: 'do-not-disturb',
  offline: 'offline',
} as const;

export interface YouIdentityProps {
  name: string;
  username: string;
  avatarSrc?: string;
  presence?: OxidePresence;
  email?: string;
  /** Custom status line ("🚨 On watch until 18:00"). */
  status?: ReactNode;
}

/**
 * You tab identity block: 64 avatar with presence, 14 gap, name, @username,
 * email. Android (YouScreen.kt) sits flat on the page; iOS (YouScreen.swift)
 * is a clear list row above the first card.
 */
export function YouIdentity({
  name,
  username,
  avatarSrc,
  presence,
  email,
  status,
}: YouIdentityProps) {
  const { platform } = useOxide();
  return (
    <div
      className={cx(
        styles['you-hub__identity'],
        styles[`you-hub__identity--${platform}`],
      )}
    >
      <UserAvatar
        size="64"
        src={avatarSrc}
        alt=""
        name={name}
        status={presence ? PRESENCE[presence] : undefined}
      />
      <div className={styles['you-hub__who']}>
        <span className={styles['you-hub__name']}>{name}</span>
        <span className={styles['you-hub__muted']}>@{username}</span>
        {status ? (
          <span className={styles['you-hub__status']}>{status}</span>
        ) : null}
        {email ? (
          <span className={styles['you-hub__email']}>{email}</span>
        ) : null}
      </div>
    </div>
  );
}

export interface YouSectionProps {
  children: ReactNode;
}

/**
 * A group of hub rows. Android (YouHubSection.kt): 8 above, a full-width
 * hairline, rows split by hairlines inset 52. iOS: an inset-grouped card
 * (white, 24 corners, 16 from the edges, 35 apart), rows split by
 * hairlines from the text to 20 short of the card's end.
 */
export function YouSection({ children }: YouSectionProps) {
  const { platform } = useOxide();
  return (
    <div
      className={cx(
        styles['you-hub__section'],
        styles[`you-hub__section--${platform}`],
      )}
    >
      {children}
    </div>
  );
}

export interface YouRowProps {
  glyph: ReactNode;
  label: ReactNode;
  /** Log out: icon and label in the error colour. */
  destructive?: boolean;
  onClick?: () => void;
}

/**
 * Hub row, in `onSurface` (never link blue); only Log out is red.
 * Android (YouTabLink.kt): 22 glyph, 16 gap, 16 Medium label, Material
 * chevron, padding 14 / 16. iOS (YouActionRow.swift): a list `Label` with a
 * 20 glyph and a 17 label, no chevron.
 */
export function YouRow({
  glyph,
  label,
  destructive = false,
  onClick,
}: YouRowProps) {
  const { platform } = useOxide();
  return (
    <button
      type="button"
      className={cx(
        styles['you-hub__row'],
        styles[`you-hub__row--${platform}`],
        destructive && styles['you-hub__row--destructive'],
      )}
      onClick={onClick}
    >
      <Icon className={styles['you-hub__glyph']} glyph={glyph} size="20" />
      <span className={styles['you-hub__label']}>{label}</span>
      {platform === 'android' ? (
        <Icon
          className={styles['you-hub__chevron']}
          glyph={<ChevronRightIcon />}
          size="20"
        />
      ) : null}
    </button>
  );
}

export interface YouFooterProps {
  children: ReactNode;
  /** Opens About. */
  onClick?: () => void;
}

/**
 * Android's version line under the hub ("Mattermost EXP 0.2.0 (3)"):
 * 20 above, centred, 12 semibold. iOS has none (the version lives in
 * Settings → About), so this renders nothing there.
 */
export function YouFooter({ children, onClick }: YouFooterProps) {
  const { platform } = useOxide();
  if (platform === 'ios') {
    return null;
  }
  return (
    <button
      type="button"
      className={styles['you-hub__footer']}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
