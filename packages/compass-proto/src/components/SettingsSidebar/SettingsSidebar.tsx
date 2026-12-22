import { Fragment, type ReactNode } from 'react';
import { MenuGroupHeading } from '@mattermost/compass-ui/components/menu-group-heading';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { PopoverMenuDivider } from '@mattermost/compass-ui/components/popover-menu';
import { Tag } from '@mattermost/compass-ui/components/tag';
import styles from './SettingsSidebar.module.scss';

export interface SettingsNavItem {
  id: string;
  label: string;
  /** Leading visual, usually `<Icon glyph={...} size="16" />`. */
  icon?: ReactNode;
  /** Show a NEW tag trailing the label (e.g. until the section is first visited). */
  newBadge?: boolean;
}

export interface SettingsNavGroup {
  /** Optional group heading shown above the items (e.g. "PLUGIN PREFERENCES"). */
  heading?: string;
  items: SettingsNavItem[];
}

export interface SettingsSidebarProps {
  groups: SettingsNavGroup[];
  activeId?: string;
  onSelect?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/** Settings navigation sidebar: grouped `MenuItem` rows on a tinted rail. */
export default function SettingsSidebar({
  groups,
  activeId,
  onSelect,
  ariaLabel = 'Settings sections',
  className = '',
}: SettingsSidebarProps) {
  const renderItem = (item: SettingsNavItem) => (
    <MenuItem
      key={item.id}
      label={item.label}
      leadingVisual={item.icon}
      trailingElement={Boolean(item.newBadge)}
      trailingVisual={
        item.newBadge ? (
          <Tag label="New" type="success" casing="all-caps" size="x-small" />
        ) : undefined
      }
      active={item.id === activeId}
      className={[
        styles['settings-sidebar__item'],
        item.id === activeId && styles['settings-sidebar__item--active'],
      ]
        .filter(Boolean)
        .join(' ')}
      aria-current={item.id === activeId ? 'page' : undefined}
      onClick={() => onSelect?.(item.id)}
    />
  );

  return (
    <nav
      className={[styles['settings-sidebar'], className]
        .filter(Boolean)
        .join(' ')}
      aria-label={ariaLabel}
    >
      {groups.map((group, index) => (
        <Fragment key={index}>
          {index > 0 && <PopoverMenuDivider />}
          {group.heading && <MenuGroupHeading label={group.heading} />}
          <div className={styles['settings-sidebar__group']}>
            {group.items.map(renderItem)}
          </div>
        </Fragment>
      ))}
    </nav>
  );
}
