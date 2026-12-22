import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { mergeClassNames } from '@/utils/props';
import styles from './ShortcutTag.module.scss';

export type ShortcutTagSize = 'small' | 'medium' | 'large';
export type ShortcutTagLocation = 'default' | 'tooltips' | 'inverted';

export type ShortcutTagProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** Key label (e.g. `⌘`, `Shift`, `K`). Accepts translated nodes (e.g. `<FormattedMessage/>`). */
  label: ReactNode;
  size?: ShortcutTagSize;
  /**
   * Surface/emphasis variant. Default: `'default'`.
   * - `'default'` for menus, inline content, and light surfaces
   * - `'tooltips'` for dark tooltip overlays
   * - `'inverted'` for solid high-contrast keycaps (`--center-channel-color` fill with `--center-channel-bg` text)
   */
  location?: ShortcutTagLocation;
  className?: string;
};

const SIZE_CLASS: Record<ShortcutTagSize, string> = {
  small: styles['shortcut-tag__key--size-small'],
  medium: styles['shortcut-tag__key--size-medium'],
  large: styles['shortcut-tag__key--size-large'],
};

const LOCATION_CLASS: Record<ShortcutTagLocation, string> = {
  default: styles['shortcut-tag__key--location-default'],
  tooltips: styles['shortcut-tag__key--location-tooltips'],
  inverted: styles['shortcut-tag__key--location-inverted'],
};

/**
 * Shortcut tags are small keycaps that show a keyboard shortcut next to the action it
 * triggers. They appear in menus, tooltips, popovers, and inline help copy, so people can
 * learn a shortcut where they already look for the action.
 *
 * @see Figma Shortcut Tag (Source: xkm54Q9IQcyo3c0pGeNIMH)
 */
const ShortcutTag = forwardRef<HTMLElement, ShortcutTagProps>(
  function ShortcutTag(
    { label, size = 'small', location = 'default', className, ...rest },
    ref,
  ) {
    const rootClass = mergeClassNames(
      styles['shortcut-tag__key'],
      SIZE_CLASS[size],
      LOCATION_CLASS[location],
      className,
    );

    return (
      <kbd {...rest} ref={ref} className={rootClass}>
        {label}
      </kbd>
    );
  },
);

export default ShortcutTag;

export type ShortcutTagGroupProps = Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> & {
  /** Individual key labels (e.g. `['Ctrl', 'K']`). Accepts translated nodes. */
  labels: ReactNode[];
  size?: ShortcutTagSize;
  location?: ShortcutTagLocation;
  className?: string;
};

/** Inline row of shortcut tags for prose and notice copy. */
export const ShortcutTagGroup = forwardRef<
  HTMLSpanElement,
  ShortcutTagGroupProps
>(function ShortcutTagGroup(
  { labels, size = 'small', location = 'default', className, ...rest },
  ref,
) {
  const groupClass = mergeClassNames(styles['shortcut-tag-group'], className);

  return (
    <span {...rest} ref={ref} className={groupClass}>
      {labels.map((label, index) => (
        <ShortcutTag
          key={
            typeof label === 'string' || typeof label === 'number'
              ? `${label}-${index}`
              : index
          }
          label={label}
          size={size}
          location={location}
        />
      ))}
    </span>
  );
});
