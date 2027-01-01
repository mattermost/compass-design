import type { BoardsCalculation, BoardsCard, BoardsField } from '../types';
import { boardsValueIds, isBoardsValueEmpty } from './cards';
import {
  boardsDayKey,
  formatBoardsDate,
  formatBoardsNumber,
  parseBoardsDay,
} from './format';

/** The title column's id in `columnWidths` and `calculations` (`TITLE_FIELD_ID`). */
export const BOARDS_TITLE_COLUMN = 'title';

/** A table column: an attribute, or the title. */
export type BoardsCalculationColumn = BoardsField | typeof BOARDS_TITLE_COLUMN;

/** What a chosen calculation's trigger says (the plugin's `NAMES`). */
const NAMES: Record<BoardsCalculation, string> = {
  none: 'Calculate',
  count: 'Count',
  count_empty: 'Empty',
  count_not_empty: 'Not empty',
  percent_empty: 'Empty',
  percent_not_empty: 'Not empty',
  count_value: 'Values',
  count_unique_value: 'Unique',
  earliest: 'Earliest',
  latest: 'Latest',
  date_range: 'Range',
  sum: 'Sum',
  average: 'Average',
  median: 'Median',
  min: 'Min',
  max: 'Max',
  range: 'Range',
  count_checked: 'Checked',
  count_unchecked: 'Unchecked',
  percent_checked: 'Checked',
  percent_unchecked: 'Unchecked',
};

const GENERAL: BoardsCalculation[] = [
  'count',
  'count_empty',
  'count_not_empty',
  'percent_empty',
  'percent_not_empty',
  'count_value',
  'count_unique_value',
];
const DATE: BoardsCalculation[] = ['earliest', 'latest', 'date_range'];
const NUMBER: BoardsCalculation[] = [
  'sum',
  'average',
  'median',
  'min',
  'max',
  'range',
];
const CHECKBOX: BoardsCalculation[] = [
  'count_checked',
  'count_unchecked',
  'percent_checked',
  'percent_unchecked',
];

const NO_VALUE = '—';
const MS_PER_DAY = 86400000;

/** The trigger's name for a calculation, "Calculate" for none (`calculationName`). */
export function boardsCalculationName(id: BoardsCalculation): string {
  return NAMES[id];
}

/** The calculations a column offers (`calculationsForColumn`). */
export function boardsCalculationsFor(
  column: BoardsCalculationColumn,
): BoardsCalculation[] {
  const type = column === BOARDS_TITLE_COLUMN ? 'text' : column.type;
  if (type === 'date') return ['none', ...GENERAL, ...DATE];
  if (type === 'number') return ['none', ...GENERAL, ...NUMBER];
  if (type === 'checkbox') return ['none', 'count', ...CHECKBOX];
  return ['none', ...GENERAL];
}

function valuesOf(card: BoardsCard, column: BoardsCalculationColumn): string[] {
  if (column === BOARDS_TITLE_COLUMN) return card.title ? [card.title] : [];
  const value = card.values[column.id];
  if (Array.isArray(value)) return boardsValueIds(value);
  if (isBoardsValueEmpty(value)) return [];
  if (column.type === 'date') {
    const date = parseBoardsDay(value);
    if (date) return [boardsDayKey(date)];
  }
  const text = String(value).trim();
  return text ? [text] : [];
}

function percent(part: number, total: number): string {
  return `${total ? Math.round((part / total) * 100) : 0}%`;
}

function clean(n: number): number {
  return Number(n.toPrecision(15));
}

/**
 * The value a calculation shows over cards (`calculate`): '' for none, a dash
 * when nothing can be calculated.
 */
export function calculateBoards(
  id: BoardsCalculation,
  cards: readonly BoardsCard[],
  column: BoardsCalculationColumn,
): string {
  if (id === 'none' || !boardsCalculationsFor(column).includes(id)) return '';
  if (id === 'count') return String(cards.length);
  const field = column as BoardsField;
  if (DATE.includes(id)) {
    const dates = cards
      .map((card) => ({
        date: parseBoardsDay(card.values[field.id]),
        value: card.values[field.id],
      }))
      .filter((d): d is { date: Date; value: string } => Boolean(d.date));
    if (!dates.length) return NO_VALUE;
    const first = dates.reduce((a, b) => (b.date < a.date ? b : a));
    const last = dates.reduce((a, b) => (b.date > a.date ? b : a));
    if (id === 'date_range') {
      const days = Math.round(
        (last.date.getTime() - first.date.getTime()) / MS_PER_DAY,
      );
      return days === 1 ? '1 day' : `${days} days`;
    }
    return formatBoardsDate((id === 'earliest' ? first : last).value);
  }
  if (NUMBER.includes(id)) {
    const numbers = cards
      .map((card) => card.values[field.id])
      .filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
    if (id === 'sum')
      return formatBoardsNumber(clean(numbers.reduce((s, n) => s + n, 0)));
    if (!numbers.length) return NO_VALUE;
    const sorted = [...numbers].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    const result = {
      average: numbers.reduce((s, n) => s + n, 0) / numbers.length,
      median:
        sorted.length % 2
          ? sorted[middle]
          : (sorted[middle - 1] + sorted[middle]) / 2,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      range: sorted[sorted.length - 1] - sorted[0],
    }[id as 'average' | 'median' | 'min' | 'max' | 'range'];
    return formatBoardsNumber(clean(result));
  }
  if (CHECKBOX.includes(id)) {
    const checked = cards.filter(
      (card) => card.values[field.id] === true,
    ).length;
    if (id === 'count_checked') return String(checked);
    if (id === 'count_unchecked') return String(cards.length - checked);
    if (id === 'percent_checked') return percent(checked, cards.length);
    return percent(cards.length - checked, cards.length);
  }
  const perCard = cards.map((card) => valuesOf(card, column));
  const empty = perCard.filter((values) => !values.length).length;
  switch (id) {
    case 'count_empty':
      return String(empty);
    case 'count_not_empty':
      return String(cards.length - empty);
    case 'percent_empty':
      return percent(empty, cards.length);
    case 'percent_not_empty':
      return percent(cards.length - empty, cards.length);
    case 'count_value':
      return String(perCard.reduce((sum, values) => sum + values.length, 0));
    default:
      return String(new Set(perCard.flat()).size);
  }
}
