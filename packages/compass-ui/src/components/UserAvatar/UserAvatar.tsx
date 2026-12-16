import { forwardRef, useEffect, useRef, useState } from 'react';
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
 * Twelve Proposal D theme-aware semantic fallback colours.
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

/** Semantic Proposal D fallback colour variants. */
export type UserAvatarSemanticFallbackColor =
  (typeof USER_AVATAR_FALLBACK_COLORS)[number];

/**
 * Legacy fallback colour names kept for backwards compatibility; each maps to
 * one of the eight semantic Proposal D tokens in CSS.
 * @deprecated Use `UserAvatarSemanticFallbackColor` or omit `fallbackColor` for automatic hashing.
 */
export type LegacyUserAvatarFallbackColor =
  | 'red'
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
  /**
   * Subtle 1px neutral outline around fallback avatars.
   * `'auto'` (default) shows the outline only when the fallback fill has
   * less than 3:1 contrast against its surface background; `true`/`false`
   * forces it on or off.
   */
  fallbackOutline?: 'auto' | boolean;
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

const MIN_SURFACE_CONTRAST = 3;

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
  const firstName = trimmed.split(/\s+/)[0]!;
  return firstName[0]!.toUpperCase() + (firstName[1]?.toLowerCase() ?? '');
}

type RgbTuple = [number, number, number];
type RgbaTuple = [number, number, number, number];

function parseRgba(cssColor: string): RgbaTuple | null {
  const match = cssColor.match(
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  if (!match) return null;
  let alpha = 1;
  if (match[4] !== undefined) {
    const rawAlpha = match[4];
    alpha = rawAlpha.endsWith('%')
      ? parseFloat(rawAlpha) / 100
      : parseFloat(rawAlpha);
    if (Number.isNaN(alpha) || alpha <= 0) return null;
    if (alpha > 1) alpha = 1;
  }
  return [Number(match[1]), Number(match[2]), Number(match[3]), alpha];
}

function compositeOver(fg: RgbaTuple, bg: RgbTuple): RgbTuple {
  const a = fg[3];
  if (a >= 1) return [fg[0], fg[1], fg[2]];
  const inv = 1 - a;
  return [
    fg[0] * a + bg[0] * inv,
    fg[1] * a + bg[1] * inv,
    fg[2] * a + bg[2] * inv,
  ];
}

function relativeLuminance([r, g, b]: RgbTuple): number {
  const lin = (channel: number) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(a: RgbTuple, b: RgbTuple): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function resolveSurfaceRgb(el: HTMLElement): RgbTuple | null {
  const layers: RgbaTuple[] = [];
  let base: RgbTuple | null = null;
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    const parsed = parseRgba(getComputedStyle(node).backgroundColor);
    if (parsed) {
      if (parsed[3] >= 1) {
        base = [parsed[0], parsed[1], parsed[2]];
        break;
      }
      layers.push(parsed);
    }
    node = node.parentElement;
  }
  if (!base) return null;
  let result = base;
  for (let i = layers.length - 1; i >= 0; i--) {
    result = compositeOver(layers[i]!, result);
  }
  return result;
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
      fallbackOutline = 'auto',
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
    const [autoOutlined, setAutoOutlined] = useState(false);
    const fallbackRef = useRef<HTMLSpanElement>(null);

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

    useEffect(() => {
      if (
        !isFallback ||
        fallbackOutline !== 'auto' ||
        typeof window === 'undefined' ||
        typeof window.getComputedStyle !== 'function'
      ) {
        return;
      }

      const el = fallbackRef.current;
      if (!el) return;

      const evaluate = () => {
        const fillRgba = parseRgba(getComputedStyle(el).backgroundColor);
        const surfaceRgb = resolveSurfaceRgb(el);
        if (!fillRgba || !surfaceRgb) {
          setAutoOutlined(false);
          return;
        }
        const fillRgb = compositeOver(fillRgba, surfaceRgb);
        setAutoOutlined(
          contrastRatio(fillRgb, surfaceRgb) < MIN_SURFACE_CONTRAST,
        );
      };

      evaluate();

      if (typeof MutationObserver === 'undefined') return;
      const observer = new MutationObserver(evaluate);
      const observeOpts: MutationObserverInit = {
        attributes: true,
        attributeFilter: ['data-theme', 'style', 'class'],
      };
      let ancestor: HTMLElement | null = el.parentElement;
      while (ancestor) {
        observer.observe(ancestor, observeOpts);
        ancestor = ancestor.parentElement;
      }
      return () => observer.disconnect();
    }, [isFallback, fallbackOutline, color]);

    const showOutline =
      isFallback &&
      (fallbackOutline === true ||
        (fallbackOutline === 'auto' && autoOutlined));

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
            ref={fallbackRef}
            className={[
              styles['user-avatar__fallback'],
              fallbackColorClass,
              showOutline ? styles['user-avatar__fallback--outlined'] : '',
            ]
              .filter(Boolean)
              .join(' ')}
            data-fallback-outlined={showOutline ? 'true' : undefined}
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
