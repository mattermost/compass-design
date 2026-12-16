import { forwardRef, useState } from 'react';
import type { ImgHTMLAttributes } from 'react';
import StatusBadge from '@/components/StatusBadge/StatusBadge';
import type {
  StatusBadgeSize,
  StatusBadgeStatus,
} from '@/components/StatusBadge/StatusBadge';
import { toKebab } from '@/utils/string';
import styles from './UserAvatar.module.scss';

/** Figma User Avatar sizes. */
export type UserAvatarSize =
  | '12'
  | '16'
  | '20'
  | '24'
  | '28'
  | '32'
  | '36'
  | '40'
  | '48'
  | '50'
  | '56'
  | '64'
  | '72'
  | '80'
  | '96'
  | '120'
  | '128';

/**
 * Twelve theme-aware fallback palette colours.
 * Picked by the deterministic name hash when `fallbackColor` is omitted.
 */
export const USER_AVATAR_FALLBACK_COLORS = [
  'teal',
  'lagoon',
  'jade',
  'cornflower',
  'violet',
  'fuchsia',
  'berry',
  'pink',
  'caramel',
  'ochre',
  'bark',
  'neutral',
] as const;

/** Fallback palette colour variants. */
export type UserAvatarSemanticFallbackColor =
  (typeof USER_AVATAR_FALLBACK_COLORS)[number];

/**
 * Legacy fallback colour names kept for backwards compatibility; each maps to
 * one of the twelve fallback palette tokens in CSS.
 * @deprecated Use `UserAvatarSemanticFallbackColor` or omit `fallbackColor` for automatic hashing.
 */
export type LegacyUserAvatarFallbackColor =
  | 'red'
  | 'purple'
  | 'charcoal'
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'yellow'
  | 'green'
  | 'orange';

/** User Avatar Fallback colour variants. */
export type UserAvatarFallbackColor =
  | UserAvatarSemanticFallbackColor
  | LegacyUserAvatarFallbackColor;

export interface UserAvatarProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'alt' | 'width' | 'height'
> {
  /** Alt text for the avatar image. */
  alt: string;
  /** Optional CSS class name. */
  className?: string;
  /**
   * Image URL for the avatar. When omitted, or when the image fails to load,
   * the avatar renders as Fallback (initials on a deterministic colour
   * background). A failed image sets `data-image-failed="true"` on the root.
   */
  src?: string;
  /**
   * Display name used to derive initials and the fallback colour. Defaults
   * to `alt` when not provided.
   */
  name?: string;
  /** Force a specific fallback colour. Hashed from `name`/`alt` if omitted. */
  fallbackColor?: UserAvatarFallbackColor;
  /** Size variant. Figma: Size. Default: 48. */
  size?: UserAvatarSize;
  /**
   * Status badge shown on the avatar: `online`, `away`, `do-not-disturb` or `offline`.
   * Omit (or `false`) to hide it. `true` is kept for backwards compatibility and
   * means `online`. The badge size follows the avatar `size`. Never shown on avatars
   * smaller than 20px (sizes `12` and `16`), whatever the value.
   */
  status?: boolean | StatusBadgeStatus;
  /** Accessible name for the status badge. Defaults to the status value; pass a translated string. */
  statusLabel?: string;
}

/**
 * Map UserAvatar size to StatusBadge size (Figma scale). Avatars under 20px (`12`, `16`) have no
 * status badge. 20–28px use the smallest badge (`xx-small`), 32–40px use `x-small`, 48–72px use
 * `small`, 80–120px use `medium` and 128px uses `large`.
 */
const USER_AVATAR_TO_BADGE_SIZE: Record<
  UserAvatarSize,
  StatusBadgeSize | undefined
> = {
  '12': undefined,
  '16': undefined,
  '20': 'xx-small',
  '24': 'xx-small',
  '28': 'xx-small',
  '32': 'x-small',
  '36': 'x-small',
  '40': 'x-small',
  '48': 'small',
  '50': 'small',
  '56': 'small',
  '64': 'small',
  '72': 'small',
  '80': 'medium',
  '96': 'medium',
  '120': 'medium',
  '128': 'large',
};

function hashFallbackColor(s: string): UserAvatarSemanticFallbackColor {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return USER_AVATAR_FALLBACK_COLORS[
    Math.abs(h) % USER_AVATAR_FALLBACK_COLORS.length
  ]!;
}

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const first = Array.from(parts[0]!)[0] ?? '';
    const last = Array.from(parts[parts.length - 1]!)[0] ?? '';
    return (first + last).toUpperCase();
  }
  return Array.from(parts[0]!).slice(0, 2).join('').toUpperCase();
}

/**
 * User Avatars represent a person — usually their uploaded photo, with initials on a colour
 * background as a fallback. Their circular shape distinguishes them from rounded-square Team
 * Avatars at a glance. `ref` points at the root element, which is present for both the image and
 * the fallback, so it works as a tooltip or popover anchor.
 */
const UserAvatar = forwardRef<HTMLDivElement, UserAvatarProps>(
  function UserAvatar(
    {
      alt,
      className = '',
      src,
      name,
      fallbackColor,
      size = '48',
      status,
      statusLabel,
      onError,
      ...imgProps
    },
    ref,
  ) {
    // The src that failed to load; a new src is tried again.
    const [failedSrc, setFailedSrc] = useState<string>();

    const sizeClass = styles[`user-avatar--size-${toKebab(size)}`];
    const rootClass = [styles['user-avatar'], sizeClass, className]
      .filter(Boolean)
      .join(' ');

    const imageFailed = !!src && src === failedSrc;
    const isFallback = !src || imageFailed;
    const displayName = name ?? alt;
    const initials = isFallback ? getInitials(displayName) : '';
    const color = fallbackColor ?? hashFallbackColor(displayName);
    const fallbackColorClass = isFallback
      ? styles[`user-avatar__fallback--${toKebab(color)}`]
      : '';

    // No badge on avatars under 20px (they have no badge size).
    const badgeSize = USER_AVATAR_TO_BADGE_SIZE[size];
    const badgeStatus: StatusBadgeStatus | undefined = badgeSize
      ? status === true
        ? 'online'
        : status || undefined
      : undefined;

    return (
      <div
        ref={ref}
        className={rootClass}
        data-size={size}
        data-image-failed={imageFailed ? 'true' : undefined}
      >
        {isFallback ? (
          <span
            className={[styles['user-avatar__fallback'], fallbackColorClass]
              .filter(Boolean)
              .join(' ')}
            role="img"
            aria-label={alt}
          >
            {initials}
          </span>
        ) : (
          <img
            loading="lazy"
            {...imgProps}
            onError={(e) => {
              onError?.(e);
              setFailedSrc(src);
            }}
            alt={alt}
            className={styles['user-avatar__image']}
            src={src}
            width={Number(size)}
            height={Number(size)}
          />
        )}
        {badgeStatus && (
          <span className={styles['user-avatar__status']}>
            <StatusBadge
              status={badgeStatus}
              size={badgeSize}
              label={statusLabel}
              className={styles['user-avatar__badge']}
            />
          </span>
        )}
      </div>
    );
  },
);

export default UserAvatar;
