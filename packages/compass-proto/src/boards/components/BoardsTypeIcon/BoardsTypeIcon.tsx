import AccountMultipleOutlineIcon from '@mattermost/compass-icons/components/account-multiple-outline';
import AccountOutlineIcon from '@mattermost/compass-icons/components/account-outline';
import CalendarMonthOutlineIcon from '@mattermost/compass-icons/components/calendar-month-outline';
import CalendarOutlineIcon from '@mattermost/compass-icons/components/calendar-outline';
import CheckboxMarkedCircleOutlineIcon from '@mattermost/compass-icons/components/checkbox-marked-circle-outline';
import CheckboxMultipleMarkedOutlineIcon from '@mattermost/compass-icons/components/checkbox-multiple-marked-outline';
import CircleOutlineIcon from '@mattermost/compass-icons/components/circle-outline';
import FormatListBulletedIcon from '@mattermost/compass-icons/components/format-list-bulleted';
import ImageAreaOutlineIcon from '@mattermost/compass-icons/components/image-area-outline';
import KanbanIcon from '@mattermost/compass-icons/components/kanban';
import LinkVariantIcon from '@mattermost/compass-icons/components/link-variant';
import PoundIcon from '@mattermost/compass-icons/components/pound';
import TableLargeIcon from '@mattermost/compass-icons/components/table-large';
import TextShortIcon from '@mattermost/compass-icons/components/text-short';
import TimelineTextOutlineIcon from '@mattermost/compass-icons/components/timeline-text-outline';
import type { BoardsFieldType, BoardsViewType } from '../../types';

export interface BoardsFieldTypeIconProps {
  /** The attribute's type. */
  type: BoardsFieldType;
  /** Glyph size in px: 16 in lists and headers (default), 18 in menus. */
  size?: number;
  className?: string;
}

/** An attribute type's icon, in table headers and the card's attributes (the plugin's `TypeIcon`). */
export function BoardsFieldTypeIcon({
  type,
  size = 16,
  className,
}: BoardsFieldTypeIconProps) {
  const props = { size, className };
  switch (type) {
    case 'text':
      return <TextShortIcon {...props} />;
    case 'link':
      return <LinkVariantIcon {...props} />;
    case 'select':
      return <FormatListBulletedIcon {...props} />;
    case 'multiselect':
      return <CheckboxMultipleMarkedOutlineIcon {...props} />;
    case 'date':
      return <CalendarOutlineIcon {...props} />;
    case 'user':
      return <AccountOutlineIcon {...props} />;
    case 'multiuser':
      return <AccountMultipleOutlineIcon {...props} />;
    case 'number':
      return <PoundIcon {...props} />;
    case 'checkbox':
      return <CheckboxMarkedCircleOutlineIcon {...props} />;
    default:
      return <CircleOutlineIcon {...props} />;
  }
}

export interface BoardsViewTypeIconProps {
  /** The view's layout. */
  type: BoardsViewType;
  /** Glyph size in px; default 16. */
  size?: number;
}

/** A view type's icon, on its tab and in Add view (the plugin's `ViewTypeIcon`). */
export function BoardsViewTypeIcon({
  type,
  size = 16,
}: BoardsViewTypeIconProps) {
  const props = { size };
  switch (type) {
    case 'table':
      return <TableLargeIcon {...props} />;
    case 'gallery':
      return <ImageAreaOutlineIcon {...props} />;
    case 'calendar':
      return <CalendarMonthOutlineIcon {...props} />;
    case 'timeline':
      return <TimelineTextOutlineIcon {...props} />;
    default:
      return <KanbanIcon {...props} />;
  }
}
