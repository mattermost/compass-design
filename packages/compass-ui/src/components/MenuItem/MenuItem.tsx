import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import EmoticonHappyOutlineIcon from '@mattermost/compass-icons/components/emoticon-happy-outline';
import CheckIcon from '@mattermost/compass-icons/components/check';
import Icon from '@/components/Icon/Icon';
import { IconSlotContext } from '@/components/Icon/iconSlot';
import Tag from '@/components/Tag/Tag';
import MentionBadge from '@/components/MentionBadge/MentionBadge';
import type { DataAttributes } from '@/utils/props';
import styles from './MenuItem.module.scss';

export interface MenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Primary label. Accepts translated nodes (e.g. `<FormattedMessage/>`). */
  label: ReactNode;
  /** Optional secondary label. */
  secondaryLabel?: ReactNode;
  /** Where the secondary label appears. Default: 'below'. */
  secondaryLabelPosition?: 'inline' | 'below';
  /**
   * Custom content for the leading slot. When omitted, shows placeholder icon.
   * When passing an icon, use `<Icon glyph={<SomeIcon />} />` — MenuItem provides
   * the correct size via context. A 24px avatar (User Avatar or Team Avatar)
   * fills the same slot as that icon, so the label stays on the same line.
   */
  leadingVisual?: ReactNode;
  /** Show the leading visual slot. Default: true. */
  leadingElement?: boolean;
  /** Custom content for the trailing slot. When omitted with trailingElement=true, shows check icon. When passing an icon, use `<Icon glyph={<SomeIcon />} />` — MenuItem provides the correct size via context. */
  trailingVisual?: ReactNode;
  /** Show the trailing visual slot. Default: false. */
  trailingElement?: boolean;
  /** Emoji character for custom status, shown inline after the label. */
  customStatusEmoji?: string;
  /** Show "NEW" label tag. */
  tag?: boolean;
  /** Text of the `tag`. Default: "NEW". */
  tagLabel?: ReactNode;
  /** Inline mention count badge. */
  mentionCount?: number;
  /** Destructive (danger) styling. */
  destructive?: boolean;
  /** Highlight row (e.g. submenu parent while child menu is open). */
  active?: boolean;
}

/**
 * Props a host menu (`Combobox`, `Select`) can set itself on a row: ARIA and
 * selection state, keyboard / pointer handling, and the values it reads from the
 * option object (`label`, `secondaryLabel`, `leadingVisual`, `disabled`). They
 * can't be overridden through `menuItemProps`. This is the full set; each host
 * sets only some of the handlers (`Combobox` uses `onClick`, `Select` uses
 * `onPointerUp`) and passes the other one through. `autoFocus` is excluded too:
 * the host keeps focus on its input / trigger, and a row that grabs focus on
 * mount would take it away.
 */
export type MenuItemOwnedProps =
  | 'id'
  | 'role'
  | 'aria-selected'
  | 'autoFocus'
  | 'label'
  | 'secondaryLabel'
  | 'leadingVisual'
  | 'leadingElement'
  | 'trailingElement'
  | 'disabled'
  | 'active'
  | 'children'
  | 'onClick'
  | 'onMouseDown'
  | 'onMouseEnter'
  | 'onPointerUp';

/**
 * Every `MenuItem` prop a host menu doesn't own (`secondaryLabelPosition`,
 * `trailingVisual`, `tag`, `mentionCount`, `destructive`, `className`, …), so
 * props added to `MenuItem` reach `Combobox` / `Select` rows automatically.
 * `Owned` is the set the host sets itself (default: all of `MenuItemOwnedProps`);
 * a host narrows it so the handlers it doesn't supply can still be passed.
 */
export type MenuItemPassthroughProps<
  Owned extends keyof MenuItemProps = MenuItemOwnedProps,
> = Partial<Omit<MenuItemProps, Owned>> & DataAttributes;

/**
 * Menu Items are the rows inside a Menu — the smallest selectable unit in any dropdown,
 * kebab, or context menu. One label, optional supporting visuals, and a clear hit target.
 *
 * For an option that can't be picked but should still explain why, pass
 * `aria-disabled` (not `disabled`) with the reason in `secondaryLabel`: the row stays
 * focusable, the label dims and the reason stays readable. The host ignores its activation.
 */
const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  {
    label,
    secondaryLabel,
    secondaryLabelPosition = 'below',
    leadingVisual,
    leadingElement = true,
    trailingVisual,
    trailingElement = false,
    customStatusEmoji,
    tag = false,
    tagLabel = 'NEW',
    mentionCount,
    destructive = false,
    active = false,
    className = '',
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  const rootClass = [
    styles['menu-item'],
    destructive ? styles['menu-item--destructive'] : '',
    active ? styles['menu-item--active'] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      className={rootClass}
      type={type}
      disabled={disabled}
      {...rest}
    >
      <div className={styles['menu-item__content']}>
        {leadingElement && (
          <div className={styles['menu-item__left']}>
            <span className={styles['menu-item__leading-visual']} aria-hidden>
              <IconSlotContext.Provider value={{ size: '16' }}>
                {leadingVisual ?? (
                  <Icon glyph={<EmoticonHappyOutlineIcon />} size="16" />
                )}
              </IconSlotContext.Provider>
            </span>
          </div>
        )}
        <div className={styles['menu-item__middle']}>
          <div className={styles['menu-item__top-row']}>
            <span className={styles['menu-item__label']}>{label}</span>
            {secondaryLabel && secondaryLabelPosition === 'inline' && (
              <span className={styles['menu-item__secondary-label-inline']}>
                {secondaryLabel}
              </span>
            )}
            {customStatusEmoji && (
              <span className={styles['menu-item__custom-status']} aria-hidden>
                {customStatusEmoji}
              </span>
            )}
            {tag && <Tag label={tagLabel} />}
            {mentionCount != null && mentionCount > 0 && (
              <MentionBadge
                count={mentionCount}
                location="menu-item"
                size="small"
              />
            )}
          </div>
          {secondaryLabel && secondaryLabelPosition === 'below' && (
            <div className={styles['menu-item__bottom-row']}>
              <span className={styles['menu-item__secondary-label-below']}>
                {secondaryLabel}
              </span>
            </div>
          )}
        </div>
        {trailingElement && (
          <div className={styles['menu-item__right']}>
            <span
              className={[
                styles['menu-item__trailing-visual'],
                !trailingVisual
                  ? styles['menu-item__trailing-visual--check']
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <IconSlotContext.Provider value={{ size: '16' }}>
                {trailingVisual ?? <Icon glyph={<CheckIcon />} size="16" />}
              </IconSlotContext.Provider>
            </span>
          </div>
        )}
      </div>
    </button>
  );
});

MenuItem.displayName = 'MenuItem';

export default MenuItem;
