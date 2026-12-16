import avatarDanielle from '@/assets/avatars/Danielle Okoro.png';
import avatarEmma from '@/assets/avatars/Emma Novak.png';
import avatarLeonard from '@/assets/avatars/Leonard Riley.png';
import avatarMarco from '@/assets/avatars/Marco Rinaldi.png';
import avatarSofia from '@/assets/avatars/Sofia Bauer.png';
import {
  UserAvatar,
  type UserAvatarSemanticFallbackColor,
  type UserAvatarSize,
} from '@mattermost/compass-ui/components/user-avatar';
import styles from '@/styles/library-demo/components.module.scss';

const AVATAR_SIZES: UserAvatarSize[] = [
  '12',
  '16',
  '20',
  '24',
  '28',
  '32',
  '36',
  '40',
  '48',
  '50',
  '56',
  '64',
  '72',
  '80',
  '96',
  '120',
  '128',
];

const FALLBACK_COLORS: {
  color: UserAvatarSemanticFallbackColor;
  name: string;
}[] = [
  { color: 'pink', name: 'Leila Haddad' },
  { color: 'berry', name: 'Leonard Riley' },
  { color: 'bark', name: 'Marco Rinaldi' },
  { color: 'caramel', name: 'Lukas Meyer' },
  { color: 'ochre', name: 'Emma Novak' },
  { color: 'jade', name: 'David Liang' },
  { color: 'teal', name: 'Aiko Tan' },
  { color: 'lagoon', name: 'Arjun Patel' },
  { color: 'cornflower', name: 'Sofia Bauer' },
  { color: 'violet', name: 'Ethan Brooks' },
  { color: 'fuchsia', name: 'Isabella Cruz' },
  { color: 'neutral', name: 'Darius Cole' },
];

const STATUS_SAMPLES = [
  { status: 'online', name: 'Danielle Okoro', src: avatarDanielle },
  { status: 'away', name: 'Marco Rinaldi', src: avatarMarco },
  { status: 'do-not-disturb', name: 'Emma Novak', src: avatarEmma },
  { status: 'offline', name: 'Sofia Bauer', src: avatarSofia },
] as const;

export default function UserAvatarLibrary() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-xl)' }}>
      <section>
        <p
          className={styles['components__subheading']}
          style={{ marginBottom: 'var(--spacing-m)' }}
        >
          Image avatar sizes
        </p>
        <div className={styles['components__row']}>
          {AVATAR_SIZES.map((size) => (
            <div key={size} className={styles['components__instance']}>
              <span className={styles['components__instance-label']}>
                {size === '48' ? '48 (default)' : size}
              </span>
              <UserAvatar alt="Leonard Riley" src={avatarLeonard} size={size} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <p
          className={styles['components__subheading']}
          style={{ marginBottom: 'var(--spacing-m)' }}
        >
          Image avatar with status badge
        </p>
        <div className={styles['components__row']}>
          {STATUS_SAMPLES.map(({ status, name, src }) => (
            <div key={status} className={styles['components__instance']}>
              <span className={styles['components__instance-label']}>
                {status}
              </span>
              <UserAvatar alt={name} src={src} size="48" status={status} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <p
          className={styles['components__subheading']}
          style={{ marginBottom: 'var(--spacing-m)' }}
        >
          Fallback avatar colors (12 theme-aware palette tokens)
        </p>
        <div className={styles['components__row']}>
          {FALLBACK_COLORS.map(({ color, name }) => (
            <div key={color} className={styles['components__instance']}>
              <span className={styles['components__instance-label']}>
                {color}
              </span>
              <UserAvatar
                alt={name}
                name={name}
                fallbackColor={color}
                size="48"
              />
            </div>
          ))}
        </div>
      </section>

      <section>
        <p
          className={styles['components__subheading']}
          style={{ marginBottom: 'var(--spacing-m)' }}
        >
          Fallback avatar sizes
        </p>
        <div className={styles['components__row']}>
          {AVATAR_SIZES.map((size) => (
            <div key={size} className={styles['components__instance']}>
              <span className={styles['components__instance-label']}>
                {size === '48' ? '48 (default)' : size}
              </span>
              <UserAvatar
                alt="Danielle Okoro"
                name="Danielle Okoro"
                size={size}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
