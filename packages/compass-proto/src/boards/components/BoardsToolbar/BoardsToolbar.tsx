import type { ReactNode } from 'react';
import CalendarOutlineIcon from '@mattermost/compass-icons/components/calendar-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import FilterVariantIcon from '@mattermost/compass-icons/components/filter-variant';
import LayersOutlineIcon from '@mattermost/compass-icons/components/layers-outline';
import PaletteOutlineIcon from '@mattermost/compass-icons/components/palette-outline';
import SortAscendingIcon from '@mattermost/compass-icons/components/sort-ascending';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import type { BoardsField, BoardsView } from '../../types';
import { boardsFieldById } from '../../utils/cards';
import { cx } from '../../utils/cx';
import {
  boardsSupportsCardFields,
  boardsSupportsGroupBy,
  boardsSupportsSort,
} from '../../utils/views';
import styles from './BoardsToolbar.module.scss';

/** The toolbar's triggers. */
export type BoardsToolbarControl =
  | 'display-by'
  | 'dates'
  | 'color-by'
  | 'group-by'
  | 'properties'
  | 'filter'
  | 'sort';

export interface BoardsToolbarProps {
  /** The view shown; decides which triggers appear and their badges. */
  view: BoardsView;
  /** The board's attributes, to name the group-by, date and colour attributes. */
  fields: BoardsField[];
  /** The search text. */
  searchText?: string;
  /** The search text changed (the plugin debounces by 250ms; the kit reports each key). */
  onSearchChange?: (text: string) => void;
  /** Filters in use: the Filter badge counts them. */
  filterCount?: number;
  /** Sorts in use: the Sort badge counts them, else "Manual" with a manual order. */
  sortCount?: number;
  /** A trigger was pressed; the plugin opens its menu here. */
  onControl?: (control: BoardsToolbarControl) => void;
  /** The trigger whose menu is open: it keeps the pressed look. */
  openControl?: BoardsToolbarControl;
  /** The view's settings can't change: the triggers are disabled. Search still works. */
  readOnly?: boolean;
}

function Badge({ children }: { children: ReactNode }) {
  return <span className={styles['boards-toolbar__badge']}>{children}</span>;
}

/**
 * The row under the view tabs (the plugin's `ViewToolbar`): the view's
 * settings on the left — the calendar's Display by or the timeline's Dates,
 * and Color by, then Group by, Properties, Filter and Sort as each layout has
 * them — and "Search cards" on the right.
 */
export function BoardsToolbar({
  view,
  fields,
  searchText = '',
  onSearchChange,
  filterCount = 0,
  sortCount = 0,
  onControl,
  openControl,
  readOnly = false,
}: BoardsToolbarProps) {
  const fieldName = (id?: string) => boardsFieldById(fields, id)?.name;
  const manual = sortCount === 0 && Boolean(view.cardOrder?.length);

  const trigger = (
    control: BoardsToolbarControl,
    text: string,
    glyph: ReactNode,
    {
      badge,
      active = false,
      label,
    }: { badge?: ReactNode; active?: boolean; label?: string } = {},
  ) => (
    <Button
      key={control}
      emphasis="dim"
      size="small"
      compact
      leadingIcon={<Icon glyph={glyph} />}
      className={cx(
        styles['boards-toolbar__button'],
        active && styles['boards-toolbar__button--active'],
      )}
      aria-haspopup="menu"
      aria-expanded={openControl === control}
      aria-label={label}
      disabled={readOnly}
      onClick={() => onControl?.(control)}
    >
      {text}
      {badge !== undefined && badge !== '' && <Badge>{badge}</Badge>}
    </Button>
  );

  const dateName = fieldName(view.dateFieldId);
  const colorName = fieldName(view.colorFieldId);
  const groupName = fieldName(view.groupByFieldId);
  const colorBy = trigger('color-by', 'Color by', <PaletteOutlineIcon />, {
    badge: colorName,
    label: colorName ? `Color by: ${colorName}` : undefined,
  });

  return (
    <div
      className={styles['boards-toolbar']}
      role="group"
      aria-label="View options"
    >
      <div className={styles['boards-toolbar__controls']}>
        {view.type === 'calendar' && (
          <>
            {trigger('display-by', 'Display by', <CalendarOutlineIcon />, {
              badge: dateName,
              label: dateName ? `Display by: ${dateName}` : undefined,
            })}
            {colorBy}
          </>
        )}
        {view.type === 'timeline' && (
          <>
            {trigger('dates', 'Dates', <CalendarOutlineIcon />)}
            {colorBy}
          </>
        )}
        {boardsSupportsGroupBy(view.type) &&
          trigger('group-by', 'Group by', <LayersOutlineIcon />, {
            badge: groupName,
            label: groupName ? `Group by: ${groupName}` : undefined,
          })}
        {boardsSupportsCardFields(view.type) &&
          trigger('properties', 'Properties', <EyeOutlineIcon />)}
        {trigger('filter', 'Filter', <FilterVariantIcon />, {
          badge: filterCount || undefined,
          active: filterCount > 0,
          label: filterCount ? `Filter, ${filterCount} active` : undefined,
        })}
        {boardsSupportsSort(view.type) &&
          trigger('sort', 'Sort', <SortAscendingIcon />, {
            badge: sortCount || (manual ? 'Manual' : undefined),
            active: sortCount > 0 || manual,
            label: sortCount ? `Sort, ${sortCount} active` : undefined,
          })}
      </div>
      <SearchInput
        size="small"
        className={styles['boards-toolbar__search']}
        placeholder="Search cards"
        aria-label="Search cards"
        value={searchText}
        onChange={(e) => onSearchChange?.(e.target.value)}
        onClear={() => onSearchChange?.('')}
      />
    </div>
  );
}
