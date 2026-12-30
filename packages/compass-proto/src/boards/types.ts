/** Shared Boards domain types: a board's attributes, views and cards. */

/**
 * Colour of a select option: the core property option colour tokens the
 * plugin's colour picker offers (`OPTION_COLORS` in `utils/kanban.ts`).
 */
export type BoardsOptionColor =
  | 'default'
  | 'brown'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'red';

/** An option of a select or multiselect attribute. */
export interface BoardsFieldOption {
  /** Stable id; card values refer to it. */
  id: string;
  /** Option name as shown on its chip, e.g. "1. High 🔥". */
  name: string;
  /** Chip colour. */
  color: BoardsOptionColor;
}

/** An attribute's type (the plugin's `attributeKind`). */
export type BoardsFieldType =
  | 'text'
  | 'link'
  | 'select'
  | 'multiselect'
  | 'user'
  | 'multiuser'
  | 'number'
  | 'date'
  | 'checkbox';

/** A card attribute (a core property field in the plugin). */
export interface BoardsField {
  /** Stable id; card values, views and column widths refer to it. */
  id: string;
  /** Display name, e.g. "Estimated Hours". */
  name: string;
  type: BoardsFieldType;
  /** Options of a select or multiselect, in order. */
  options?: BoardsFieldOption[];
}

/**
 * A card's value for one attribute: an option id (select), option ids
 * (multiselect), a person id (user), person ids (multiuser), a number, a
 * `YYYY-MM-DD` day (date), a boolean (checkbox) or text (text, link).
 */
export type BoardsCardValue = string | string[] | number | boolean | null;

/** A comment on a card (a reply in the card post's thread). */
export interface BoardsComment {
  id: string;
  /** Author (`BoardsPerson.id`). */
  personId: string;
  /** Time as shown in the post header, e.g. "2:15 PM". */
  time: string;
  /** Plain text. */
  message: string;
}

/** A card: a post in the board's channel with attribute values. */
export interface BoardsCard {
  /** Stable id; views order cards by it and callbacks report it. */
  id: string;
  /** Title, with its leading emoji, e.g. "🚀 Plan the launch". */
  title: string;
  /** The post's message: the card's description, in Markdown. */
  description?: string;
  /** Values by attribute id. A missing or `null` value is empty. */
  values: Record<string, BoardsCardValue>;
  /** Who created the card (`BoardsPerson.id`); "Created by" and History. */
  createdBy: string;
  /**
   * When the card was created, as a local ISO date-time
   * (`2026-12-30T23:01:28.812`, no zone, so every timezone shows the same
   * time). Cards without a manual order are listed newest first.
   */
  createdAt: string;
  /** Replies in the card's thread; the Comments tab lists them. */
  comments?: BoardsComment[];
}

/** A person a user attribute can name. */
export interface BoardsPerson {
  /** Stable id; also the avatar registry key. */
  id: string;
  /** Username, shown as `@username`. */
  username: string;
  /** Display name. */
  name?: string;
  /** Photo URL. Omit to use the `avatars` registry, else initials. */
  avatarSrc?: string;
}

/** The layouts a view can have (the plugin's `ViewType`). */
export type BoardsViewType =
  | 'kanban'
  | 'table'
  | 'gallery'
  | 'calendar'
  | 'timeline';

/** A column of a grouped view: a name over options of the group-by attribute. */
export interface BoardsColumn {
  id: string;
  name: string;
  /** Options shown in this column; the first gives the column its dot colour. */
  optionIds: string[];
}

/** Table calculations (the plugin's `CalculationId`). */
export type BoardsCalculation =
  | 'none'
  | 'count'
  | 'count_empty'
  | 'count_not_empty'
  | 'percent_empty'
  | 'percent_not_empty'
  | 'count_value'
  | 'count_unique_value'
  | 'earliest'
  | 'latest'
  | 'date_range'
  | 'sum'
  | 'average'
  | 'median'
  | 'min'
  | 'max'
  | 'range'
  | 'count_checked'
  | 'count_unchecked'
  | 'percent_checked'
  | 'percent_unchecked';

/** Calendar scales. */
export type BoardsCalendarScale = 'month' | 'week';

/** Timeline scales. */
export type BoardsTimelineScale = 'week' | 'month' | 'quarter';

/** A saved view of a board (the plugin's `View` and its `props`). */
export interface BoardsView {
  id: string;
  type: BoardsViewType;
  /** Tab title. */
  title: string;
  /** Attributes shown on cards, as table columns, in order (`card_fields`). */
  cardFieldIds: string[];
  /**
   * Manual order (`card_order`): these cards first, in this order, then the
   * rest newest first. Omit for newest first.
   */
  cardOrder?: string[];
  /** Kanban and table: the select (or user) attribute the view groups by. */
  groupByFieldId?: string;
  /** Kanban and table: the columns of the grouping, in order. */
  columns?: BoardsColumn[];
  /** Show the column of cards without a group-by value ("No status"). */
  showEmptyColumn?: boolean;
  /** Its name; default "No status". */
  emptyColumnName?: string;
  /** Columns left out of the board; listed under "Hidden columns". */
  hiddenColumnIds?: string[];
  /** Table: column widths by attribute id, `title` for the title column. */
  columnWidths?: Record<string, number>;
  /** Table: the calculation per column (`title` for the title column). */
  calculations?: Record<string, BoardsCalculation>;
  /** Calendar ("Display by") and timeline ("Dates"): the start date attribute. */
  dateFieldId?: string;
  /** Calendar and timeline: the end date attribute, for spans. */
  endDateFieldId?: string;
  /** Calendar and timeline: the select attribute that colours cards ("Color by"). */
  colorFieldId?: string;
  /** Gallery: show the card titles (default true). */
  showTitle?: boolean;
  /** Calendar scale; default month. */
  calendarScale?: BoardsCalendarScale;
  /** Timeline scale; default quarter. */
  timelineScale?: BoardsTimelineScale;
}

/** A board: a channel turned into a board, with its attributes, views and cards. */
export interface BoardsBoard {
  /** Channel id. */
  id: string;
  /** Channel display name, e.g. "Project Tasks". */
  name: string;
  /** Attributes in the board's order (the card modal lists them so). */
  fields: BoardsField[];
  /** Views in tab order. */
  views: BoardsView[];
  cards: BoardsCard[];
}
