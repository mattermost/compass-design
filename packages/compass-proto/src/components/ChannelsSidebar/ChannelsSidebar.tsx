import { useMemo, type ReactNode } from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import PlusBoxIcon from '@mattermost/compass-icons/components/plus-box';
import MagnifyIcon from '@mattermost/compass-icons/components/magnify';
import FilterVariantIcon from '@mattermost/compass-icons/components/filter-variant';
import { ChannelSidebarItem } from '@mattermost/compass-ui/components/channel-sidebar-item';
import { MoreUnreadsBanner } from '@mattermost/compass-ui/components/more-unreads-banner';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import WithTooltip from '../WithTooltip/WithTooltip';
import {
  applyChannelNameOverrides,
  type ChannelsSidebarItemModel,
  type ChannelsSidebarModel,
} from './channelsSidebarModel';
import styles from './ChannelsSidebar.module.scss';

/**
 * Desktop row props: with `customStatusText`, the emoji gets a hover tooltip
 * (large emoji above the text) and the row announces the status to screen
 * readers through `customStatusLabel`. The tooltip is pointer-only on purpose:
 * the row is the single tab stop.
 */
function toDesktopItem(row: ChannelsSidebarItemModel) {
  const {
    customStatusEmoji,
    customStatusText,
    leadingEmoji,
    customLeadingVisual,
    // Rendered after the row by `ChannelsSidebarRow`, not by the item.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- rendered by ChannelsSidebarRow
    children: _children,
    ...base
  } = row;
  // A custom node, else an emoji, replaces the built-in glyph.
  const rest =
    customLeadingVisual != null
      ? { ...base, leadingVisual: customLeadingVisual }
      : leadingEmoji
        ? {
            ...base,
            leadingVisual: (
              <span className={styles['channels-sidebar__leading-emoji']}>
                {leadingEmoji}
              </span>
            ),
          }
        : base;
  if (!customStatusEmoji || !customStatusText) {
    return { ...rest, customStatusEmoji };
  }
  return {
    ...rest,
    customStatusLabel: `${customStatusEmoji} ${customStatusText}`,
    customStatusEmoji: (
      <WithTooltip
        label={customStatusText}
        emoji={customStatusEmoji}
        emojiSize="large"
        placement="right"
      >
        <span>{customStatusEmoji}</span>
      </WithTooltip>
    ),
  };
}

function applyChannelSidebarInteractivity(
  model: ChannelsSidebarModel,
  activeChannelName: string | undefined,
  onItemClick?: (name: string) => void,
): ChannelsSidebarModel {
  const mapRow = (row: ChannelsSidebarItemModel) => ({
    ...row,
    active:
      activeChannelName === undefined
        ? row.active
        : row.name === activeChannelName,
    onClick: onItemClick ? () => onItemClick(row.name) : row.onClick,
  });
  return {
    topGroupItems: model.topGroupItems.map(mapRow),
    groups: model.groups.map((g) => ({
      ...g,
      items: g.items.map(mapRow),
    })),
  };
}

/** One model row on desktop, followed by its `children` (if any). */
function ChannelsSidebarRow({ row }: { row: ChannelsSidebarItemModel }) {
  return (
    <>
      <ChannelSidebarItem {...toDesktopItem(row)} />
      {row.children}
    </>
  );
}

export interface ChannelsSidebarAddButtonProps {
  /** Row label, e.g. "Add Channels" or "Add Spaces". */
  label: string;
  /** Leading glyph. Default: `plus-box`. */
  icon?: ReactNode;
  onClick?: () => void;
  className?: string;
}

/**
 * The "+ Add Channels" row at the foot of a sidebar group (core's
 * `AddChannelsCtaButton`): a 32px row with a `plus-box` glyph in the channel
 * icon column and a bold label. Pass it as a group's `footer`.
 */
export function ChannelsSidebarAddButton({
  label,
  icon,
  onClick,
  className,
}: ChannelsSidebarAddButtonProps) {
  return (
    <button
      type="button"
      className={[styles['channels-sidebar__add-button'], className]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
    >
      <span className={styles['channels-sidebar__add-button-icon']} aria-hidden>
        {icon ?? <Icon size="16" glyph={<PlusBoxIcon />} />}
      </span>
      <span className={styles['channels-sidebar__add-button-label']}>
        {label}
      </span>
    </button>
  );
}

export interface ChannelsSidebarHeaderProps {
  teamName: string;
}

/** Team row + Add control; same markup as the top of `ChannelsSidebar`. */
export function ChannelsSidebarHeader({
  teamName,
}: ChannelsSidebarHeaderProps) {
  return (
    <div className={styles['channels-sidebar__header']}>
      <div className={styles['channels-sidebar__team-dropdown']}>
        <span className={styles['channels-sidebar__team-name']}>
          {teamName}
        </span>
        <span className={styles['channels-sidebar__team-chevron']}>
          <ChevronDownIcon size={16} />
        </span>
      </div>
      <WithTooltip label="Add channels">
        <IconButton
          size="small"
          style="inverted"
          padding="compact"
          rounded
          icon={<Icon size="16" glyph={<PlusIcon />} />}
          className={styles['channels-sidebar__sidebar-icon-button']}
        />
      </WithTooltip>
    </div>
  );
}

export interface ChannelsSidebarNavigatorProps {
  showFilter?: boolean;
  /** Text in the find row. Default "Find channels"; Boards shows "Find board". */
  filterPlaceholder?: ReactNode;
}

/** Find channels row + optional unread filter control; same markup as `ChannelsSidebar`. */
export function ChannelsSidebarNavigator({
  showFilter = false,
  filterPlaceholder = 'Find channels',
}: ChannelsSidebarNavigatorProps) {
  return (
    <div className={styles['channels-sidebar__navigator']}>
      {showFilter && (
        <WithTooltip label="Filter channels">
          <IconButton
            size="small"
            style="inverted"
            padding="compact"
            icon={<Icon size="16" glyph={<FilterVariantIcon />} />}
            className={styles['channels-sidebar__sidebar-icon-button']}
          />
        </WithTooltip>
      )}
      <div className={styles['channels-sidebar__find-channels']}>
        <span className={styles['channels-sidebar__find-channels-icon']}>
          <MagnifyIcon size={16} />
        </span>
        <span className={styles['channels-sidebar__find-channels-label']}>
          {filterPlaceholder}
        </span>
      </div>
    </div>
  );
}

export interface ChannelsSidebarCategoryProps {
  label: string;
  showChevron?: boolean;
  showPlusButton?: boolean;
  /** When set, shown instead of the expand chevron (e.g. System Console categories). */
  leadingIcon?: ReactNode;
  /** Pin category row to the top of the scroll container while scrolling (e.g. first console section). */
  sticky?: boolean;
  /** Full-opacity label + leading icon (System Console categories). Default: toned like channel sidebar. */
  opaqueCategory?: boolean;
}

export function ChannelsSidebarCategory({
  label,
  showChevron = true,
  showPlusButton = false,
  leadingIcon,
  sticky = false,
  opaqueCategory = false,
}: ChannelsSidebarCategoryProps) {
  const hasLeadingIcon = Boolean(leadingIcon);
  const showChevronRow = showChevron && !hasLeadingIcon;

  const categoryClass = [
    styles['channels-sidebar__category'],
    hasLeadingIcon
      ? styles['channels-sidebar__category--with-leading-icon']
      : '',
    opaqueCategory ? styles['channels-sidebar__category--opaque'] : '',
    !showChevronRow && !hasLeadingIcon
      ? styles['channels-sidebar__category--no-chevron']
      : '',
    showPlusButton ? styles['channels-sidebar__category--has-action'] : '',
    sticky ? styles['channels-sidebar__category--sticky'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={categoryClass}>
      <div className={styles['channels-sidebar__category-left']}>
        {hasLeadingIcon && (
          <span className={styles['channels-sidebar__category-leading-icon']}>
            {leadingIcon}
          </span>
        )}
        {showChevronRow && (
          <span className={styles['channels-sidebar__category-chevron']}>
            <ChevronDownIcon size={12} />
          </span>
        )}
        <span className={styles['channels-sidebar__category-label']}>
          {label}
        </span>
      </div>
      {showPlusButton && (
        <WithTooltip label={`New ${label.toLowerCase()}`}>
          <IconButton
            size="x-small"
            style="inverted"
            icon={<Icon size="12" glyph={<PlusIcon />} />}
          />
        </WithTooltip>
      )}
    </div>
  );
}

export interface ChannelsSidebarProps {
  teamName?: string;
  showUnreadsCategory?: boolean;
  showFilter?: boolean;
  /** Text in the find row. Default "Find channels"; Boards shows "Find board". */
  filterPlaceholder?: ReactNode;
  showDialPad?: boolean;
  moreUnreadsAbove?: boolean;
  moreUnreadsBelow?: boolean;
  /**
   * Rename built-in channel/DM items without editing the model.
   * Keys are the default names; values are the display names to use instead.
   * Applies to `name` and `avatarAlt` on each item (same as the legacy hardcoded list).
   * @deprecated Build the model with `buildDefaultChannelsSidebarModel({ channelNames })` instead. Still works.
   */
  channelNameOverrides?: Record<string, string>;
  /**
   * Match against **resolved** item names (after `channelNameOverrides`).
   * Omit to keep each row’s fixture `active` value; pass `''` to clear selection.
   */
  activeChannelName?: string;
  /** Receives the row's visible `name` (after overrides). */
  onItemClick?: (name: string) => void;
  avatarAikoTan?: string;
  avatarArjunPatel?: string;
  avatarDanielleOkoro?: string;
  avatarDariusCole?: string;
  avatarDavidLiang?: string;
  avatarEmmaNovak?: string;
  avatarEthanBrooks?: string;
  /** When set, overrides the default channel tree (for per-prototype sidebars). */
  model?: ChannelsSidebarModel;
}

export default function ChannelsSidebar({
  teamName = 'Contributors',
  showFilter = false,
  filterPlaceholder,
  moreUnreadsAbove = false,
  moreUnreadsBelow = false,
  channelNameOverrides,
  activeChannelName,
  onItemClick,
  model: modelProp,
}: ChannelsSidebarProps) {
  const model = useMemo(() => {
    const baseModel = modelProp ?? { topGroupItems: [], groups: [] };
    const withOverrides = applyChannelNameOverrides(
      baseModel,
      channelNameOverrides,
    );
    return applyChannelSidebarInteractivity(
      withOverrides,
      activeChannelName,
      onItemClick,
    );
  }, [modelProp, channelNameOverrides, activeChannelName, onItemClick]);

  return (
    <div className={styles['channels-sidebar']}>
      <ChannelsSidebarHeader teamName={teamName} />
      <ChannelsSidebarNavigator
        showFilter={showFilter}
        filterPlaceholder={filterPlaceholder}
      />

      <div className={styles['channels-sidebar__top-group']}>
        {model.topGroupItems.map((row, i) => (
          <ChannelsSidebarRow key={`top-${i}-${row.name}`} row={row} />
        ))}
      </div>

      <div className={styles['channels-sidebar__scroll-view']}>
        <Scrollbar color="--sidebar-text-rgb">
          <div className={styles['channels-sidebar__channel-groups']}>
            {model.groups.map((group) => (
              <div
                key={group.key}
                className={styles['channels-sidebar__channel-group']}
              >
                <ChannelsSidebarCategory
                  label={group.category.label}
                  showChevron={group.category.showChevron}
                  showPlusButton={group.category.showPlusButton}
                />
                {group.items.map((row, index) => (
                  <ChannelsSidebarRow
                    key={`${group.key}-${index}-${row.name}`}
                    row={row}
                  />
                ))}
                {group.footer}
              </div>
            ))}
          </div>
        </Scrollbar>

        {moreUnreadsAbove && (
          <MoreUnreadsBanner
            direction="up"
            className={`${styles['channels-sidebar__more-unreads']} ${styles['channels-sidebar__more-unreads--above']}`}
          />
        )}
        {moreUnreadsBelow && (
          <MoreUnreadsBanner
            direction="down"
            className={`${styles['channels-sidebar__more-unreads']} ${styles['channels-sidebar__more-unreads--below']}`}
          />
        )}
      </div>
    </div>
  );
}

export type { ChannelsSidebarModel } from './channelsSidebarModel';
