import type {
  BoardsCard,
  BoardsField,
  BoardsFieldOption,
  BoardsOptionColor,
  BoardsView,
} from '../types';

/** Key of the trailing column of cards without a group-by value (`EMPTY_COLUMN_KEY`). */
export const BOARDS_EMPTY_COLUMN_KEY = '__boards_empty_column__';

/** Default name of that column (`EMPTY_COLUMN_NAME`). */
export const BOARDS_EMPTY_COLUMN_NAME = 'No status';

/** A column or table group of a grouped view, with its cards (`KanbanColumnModel`). */
export interface BoardsGroup {
  /** The column id, or `BOARDS_EMPTY_COLUMN_KEY`. */
  key: string;
  name: string;
  /** Colour of the column's first option, for its dot. */
  color?: BoardsOptionColor;
  cards: BoardsCard[];
  /** The column of cards without a value: no dot. */
  isEmptyColumn: boolean;
}

/** Whether a value is empty (`isEmptyValue`): missing, null, '' or []. */
export function isBoardsValueEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

/** Whether a field shows nothing for a value: empty, or an unchecked checkbox. */
export function isBoardsFieldValueEmpty(
  field: BoardsField,
  value: unknown,
): boolean {
  if (field.type === 'checkbox') return value !== true;
  return isBoardsValueEmpty(value);
}

/** The ids a select, multiselect, user or multiuser value refers to (`valueIds`). */
export function boardsValueIds(value: unknown): string[] {
  if (typeof value === 'string') return value ? [value] : [];
  if (Array.isArray(value))
    return value.filter((v): v is string => typeof v === 'string' && v !== '');
  return [];
}

/** An option of a field by id. */
export function boardsOption(
  field: BoardsField | undefined,
  optionId: string | undefined,
): BoardsFieldOption | undefined {
  return field?.options?.find((o) => o.id === optionId);
}

/** A field by id. */
export function boardsFieldById(
  fields: readonly BoardsField[],
  id: string | undefined,
): BoardsField | undefined {
  return id ? fields.find((f) => f.id === id) : undefined;
}

/** The view's card fields, in its order, skipping ids the board lacks. */
export function boardsViewFields(
  view: BoardsView,
  fields: readonly BoardsField[],
): BoardsField[] {
  return view.cardFieldIds
    .map((id) => boardsFieldById(fields, id))
    .filter((f): f is BoardsField => Boolean(f));
}

/** Newest first, as the server returns cards (`compareCards`). */
export function compareBoardsCards(a: BoardsCard, b: BoardsCard): number {
  return b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id);
}

/**
 * The cards in the view's order: its manual order first (`card_order`),
 * then the others newest first.
 */
export function sortBoardsCards(
  cards: readonly BoardsCard[],
  view: BoardsView,
): BoardsCard[] {
  const order = new Map((view.cardOrder ?? []).map((id, i) => [id, i]));
  return [...cards].sort((a, b) => {
    const ia = order.get(a.id);
    const ib = order.get(b.id);
    if (ia !== undefined || ib !== undefined)
      return (ia ?? Infinity) - (ib ?? Infinity);
    return compareBoardsCards(a, b);
  });
}

/** Cards whose title contains the search text, ignoring case (the toolbar's search). */
export function searchBoardsCards(
  cards: readonly BoardsCard[],
  text: string,
): BoardsCard[] {
  const term = text.trim().toLowerCase();
  if (!term) return [...cards];
  return cards.filter((card) => card.title.toLowerCase().includes(term));
}

/**
 * The view's columns with their cards, in view order, then the empty column
 * when the view shows it (`groupCardsIntoColumns`). Cards keep the order
 * given; cards without a matching value go to the empty column, or nowhere.
 */
export function groupBoardsCards(
  cards: readonly BoardsCard[],
  view: BoardsView,
  fields: readonly BoardsField[],
): BoardsGroup[] {
  const groupBy = boardsFieldById(fields, view.groupByFieldId);
  const groups: BoardsGroup[] = (view.columns ?? []).map((column) => ({
    key: column.id,
    name: column.name,
    color: boardsOption(groupBy, column.optionIds[0])?.color,
    cards: [],
    isEmptyColumn: false,
  }));
  const empty: BoardsGroup = {
    key: BOARDS_EMPTY_COLUMN_KEY,
    name: view.emptyColumnName || BOARDS_EMPTY_COLUMN_NAME,
    cards: [],
    isEmptyColumn: true,
  };
  for (const card of cards) {
    const ids = boardsValueIds(card.values[view.groupByFieldId ?? '']);
    const index = (view.columns ?? []).findIndex((c) =>
      c.optionIds.some((id) => ids.includes(id)),
    );
    if (index >= 0) groups[index].cards.push(card);
    else if (view.showEmptyColumn) empty.cards.push(card);
  }
  return view.showEmptyColumn ? [...groups, empty] : groups;
}

/** Whether the view leaves a column out (`isColumnHidden`). */
export function isBoardsColumnHidden(view: BoardsView, key: string): boolean {
  if (key === BOARDS_EMPTY_COLUMN_KEY) return !view.showEmptyColumn;
  return (view.hiddenColumnIds ?? []).includes(key);
}

/**
 * A kanban's columns split into the shown ones and those it leaves out, in
 * board order (`splitHiddenColumns`). The empty column is always grouped, so
 * a hidden "No status" still counts its cards.
 */
export function splitBoardsColumns(
  cards: readonly BoardsCard[],
  view: BoardsView,
  fields: readonly BoardsField[],
): { shown: BoardsGroup[]; hidden: BoardsGroup[] } {
  const all = groupBoardsCards(
    cards,
    { ...view, showEmptyColumn: true },
    fields,
  );
  const shown: BoardsGroup[] = [];
  const hidden: BoardsGroup[] = [];
  for (const group of all)
    (isBoardsColumnHidden(view, group.key) ? hidden : shown).push(group);
  return { shown, hidden };
}
