import type { BoardsCalendarScale, BoardsViewType } from '../types';

/** View types in Add view order, named like the server's default titles (`VIEW_TYPES`). */
export const BOARDS_VIEW_TYPES: Array<{ type: BoardsViewType; label: string }> =
  [
    { type: 'kanban', label: 'Board' },
    { type: 'table', label: 'Table' },
    { type: 'gallery', label: 'Gallery' },
    { type: 'calendar', label: 'Calendar' },
    { type: 'timeline', label: 'Timeline' },
  ];

/** Group by suits the layouts made of columns (`supportsGroupBy`). */
export function boardsSupportsGroupBy(type: BoardsViewType): boolean {
  return type === 'kanban' || type === 'table';
}

/** A calendar places cards by date, so it has no order to set (`supportsSort`). */
export function boardsSupportsSort(type: BoardsViewType): boolean {
  return type !== 'calendar';
}

/** A timeline row has no room for other fields (`supportsCardFields`). */
export function boardsSupportsCardFields(type: BoardsViewType): boolean {
  return type !== 'timeline';
}

/** Lanes of bars a calendar week shows before "+N more" (`VISIBLE_LANES`). */
export const BOARDS_CALENDAR_VISIBLE_LANES: Record<
  BoardsCalendarScale,
  number
> = {
  month: 3,
  week: 10,
};

/** The banner over a calendar with cards it can't place (`describeUndated`). */
export function boardsUndatedMessage(count: number, fieldName: string): string {
  const [subject, verb] =
    count === 1 ? ['card has', "isn't"] : ['cards have', "aren't"];
  return `${count} ${subject} no ${fieldName} value and ${verb} shown on the calendar. Another view, filtered to cards where ${fieldName} is empty, lists ${count === 1 ? 'it' : 'them'}.`;
}
