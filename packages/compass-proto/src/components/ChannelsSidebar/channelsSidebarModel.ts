import type { ReactNode } from 'react';
import type {
  ChannelSidebarItemLeadingVisual,
  ChannelSidebarItemProps,
} from '@mattermost/compass-ui/components/channel-sidebar-item';

/**
 * Proto sidebar row data. `name` stays `string` (not ChannelSidebarItem's
 * ReactNode) — it is used as identity for keys, active matching, overrides,
 * and click callbacks. `leadingVisual` is the built-in token only (not a custom
 * node) so the same model can feed desktop and mobile row components.
 */
export type ChannelsSidebarItemModel = Omit<
  Pick<
    ChannelSidebarItemProps,
    | 'name'
    | 'leadingVisual'
    | 'active'
    | 'status'
    | 'callActive'
    | 'mentionCount'
    | 'memberCount'
    | 'avatarSrc'
    | 'avatarAlt'
    | 'showAvatarStatus'
    | 'customStatusEmoji'
    | 'onClick'
    | 'actions'
    | 'actionsReveal'
    | 'hideMenu'
  >,
  'name' | 'customStatusEmoji' | 'leadingVisual'
> & {
  name: string;
  leadingVisual?: ChannelSidebarItemLeadingVisual;
  /**
   * An emoji shown in place of the built-in `leadingVisual` glyph (a channel
   * whose name starts with one). Shown on desktop and mobile.
   */
  leadingEmoji?: string;
  /** Plain custom status emoji after the name. Shown on desktop and mobile. */
  customStatusEmoji?: string;
  /**
   * Custom status text. The desktop sidebar adds a tooltip (large emoji above
   * this text) to the emoji; mobile shows the emoji alone, with no tooltip.
   */
  customStatusText?: string;
  /**
   * Desktop only: a custom leading node (e.g. `<Icon glyph={<BookOutlineIcon />} />`)
   * in place of the built-in glyph or `leadingEmoji`. Mobile ignores it and
   * keeps `leadingVisual` / `leadingEmoji`.
   */
  customLeadingVisual?: ReactNode;
  /**
   * Desktop only: content rendered right after the row, inside its group
   * (core's `registerSidebarChannelChildrenComponent` slot, e.g. a Conflux
   * page tree under a space's channel row).
   */
  children?: ReactNode;
};

export interface ChannelsSidebarCategoryModel {
  label: string;
  showChevron?: boolean;
  showPlusButton?: boolean;
}

export interface ChannelsSidebarGroupModel {
  key: string;
  category: ChannelsSidebarCategoryModel;
  items: ChannelsSidebarItemModel[];
  /**
   * Desktop only: content after the group's last row (e.g. an
   * `ChannelsSidebarAddButton` such as "Add Spaces").
   */
  footer?: ReactNode;
}

export interface ChannelsSidebarModel {
  topGroupItems: ChannelsSidebarItemModel[];
  groups: ChannelsSidebarGroupModel[];
}

/**
 * Applies per-page display renames (keys = default names from the model) to
 * `name` and `avatarAlt` on each row, matching pre-model `channelNameOverrides` behavior.
 */
export function applyChannelNameOverrides(
  model: ChannelsSidebarModel,
  channelNameOverrides?: Record<string, string>,
): ChannelsSidebarModel {
  if (!channelNameOverrides || Object.keys(channelNameOverrides).length === 0) {
    return model;
  }

  const resolve = (s: string) => channelNameOverrides[s] ?? s;

  const mapRow = (row: ChannelsSidebarItemModel): ChannelsSidebarItemModel => ({
    ...row,
    name: resolve(row.name),
    avatarAlt: row.avatarAlt != null ? resolve(row.avatarAlt) : row.avatarAlt,
  });

  return {
    topGroupItems: model.topGroupItems.map(mapRow),
    groups: model.groups.map((g) => ({
      ...g,
      items: g.items.map(mapRow),
    })),
  };
}
