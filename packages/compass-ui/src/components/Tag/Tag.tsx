import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import type { IconSize } from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import styles from './Tag.module.scss';

export type TagType =
  | 'default'
  | 'info'
  | 'info-dim'
  | 'danger'
  | 'danger-dim'
  | 'success'
  | 'warning';

export type TagSize = 'small' | 'x-small';
export type TagCasing = 'title-case' | 'all-caps';

export type TagProps = Omit<HTMLAttributes<HTMLSpanElement>, 'type'> & {
  /** Tag label. Accepts translated nodes (e.g. `<FormattedMessage/>`). */
  label: ReactNode;
  /** Semantic colour type. Default: Default. */
  type?: TagType;
  /** Size variant. Default: X-Small. */
  size?: TagSize;
  /** Compact density — 18px height on x-small (10px text, 10px icon slot) to align with compact Chip. Default: false. */
  compact?: boolean;
  /** Text casing. Default: Title Case. */
  casing?: TagCasing;
  /** Leading icon — pass `<Icon glyph={<SomeIcon />} />`; Tag provides the correct size via context (`"10"` for x-small, `"12"` for small). */
  leadingIcon?: ReactNode;
  /** Merged onto the root after variant classes (e.g. layout overrides in a parent row). */
  className?: string;
};

const TAG_ICON_SIZE: Record<TagSize, IconSize> = {
  'x-small': '10',
  small: '12',
};

const SIZE_CLASS: Record<TagSize, string> = {
  'x-small': styles['tag--size-x-small'],
  small: styles['tag--size-small'],
};

const TYPE_CLASS: Record<TagType, string> = {
  default: styles['tag--type-default'],
  info: styles['tag--type-info'],
  'info-dim': styles['tag--type-info-dim'],
  danger: styles['tag--type-danger'],
  'danger-dim': styles['tag--type-danger-dim'],
  success: styles['tag--type-success'],
  warning: styles['tag--type-warning'],
};

/**
 * Tags are compact pills that mark something — a role (_BOT_, _GUEST_), a tier
 * (_PROFESSIONAL_), a status (_NEW_, _BETA_), or a category. They're scannable signal: a way
 * to surface a small piece of metadata without spending a sentence on it.
 */
const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  {
    label,
    type = 'default',
    size = 'x-small',
    compact = false,
    casing = 'title-case',
    leadingIcon,
    className = '',
    ...rest
  },
  ref,
) {
  const classes = [
    styles.tag,
    TYPE_CLASS[type],
    SIZE_CLASS[size],
    compact && styles['tag--compact'],
    casing === 'all-caps' ? styles['tag--casing-all-caps'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span {...rest} ref={ref} className={classes}>
      {leadingIcon && (
        <span className={styles['tag__icon']} aria-hidden>
          <IconSlotContext.Provider value={{ size: TAG_ICON_SIZE[size] }}>
            {leadingIcon}
          </IconSlotContext.Provider>
        </span>
      )}
      <span className={styles['tag__label']}>{label}</span>
    </span>
  );
});

Tag.displayName = 'Tag';

export default Tag;
