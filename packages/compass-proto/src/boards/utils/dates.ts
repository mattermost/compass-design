/**
 * Calendar and timeline date math (the plugin's `utils/calendar.ts` and
 * `utils/timeline.ts`). A day is a `YYYY-MM-DD` key or a local-midnight
 * Date; every step uses local fields, never milliseconds.
 */
import type { BoardsCard, BoardsField, BoardsTimelineScale } from '../types';
import { boardsOption, boardsValueIds } from './cards';
import { BOARDS_LOCALE, boardsDayKey, parseBoardsDay } from './format';
import { boardsOptionChipStyle } from './options';

const DAYS_IN_WEEK = 7;

/** `Intl.DateTimeFormat#formatRange` (ES2021; missing from this package's TS lib). */
type RangeFormat = Intl.DateTimeFormat & {
  formatRange(start: Date, end: Date): string;
};

function formatDateRange(
  options: Intl.DateTimeFormatOptions,
  start: Date,
  end: Date,
): string {
  return (
    new Intl.DateTimeFormat(BOARDS_LOCALE, options) as RangeFormat
  ).formatRange(start, end);
}

export function addBoardsDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** The same day in another month, clamped to its last day (`addMonths`). */
export function addBoardsMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const last = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), last),
  );
}

function startOfWeek(date: Date, weekStartsOn: number): Date {
  return addBoardsDays(
    date,
    -((date.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK),
  );
}

function weekKeys(start: Date): string[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, i) =>
    boardsDayKey(addBoardsDays(start, i)),
  );
}

/** Whole weeks (Sunday first) covering the anchor's month (`monthGrid`). */
export function boardsMonthGrid(anchor: Date): string[][] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const days = new Date(
    anchor.getFullYear(),
    anchor.getMonth() + 1,
    0,
  ).getDate();
  const start = startOfWeek(first, 0);
  const weeks = Math.ceil((first.getDay() + days) / DAYS_IN_WEEK);
  return Array.from({ length: weeks }, (_, w) =>
    weekKeys(addBoardsDays(start, w * DAYS_IN_WEEK)),
  );
}

/** The week (Sunday first) holding the anchor (`weekGrid`). */
export function boardsWeekGrid(anchor: Date): string[][] {
  return [weekKeys(startOfWeek(anchor, 0))];
}

/** "December 2026" (`monthLabel`). */
export function boardsMonthLabel(anchor: Date): string {
  return anchor.toLocaleDateString(BOARDS_LOCALE, {
    month: 'long',
    year: 'numeric',
  });
}

/** The week's range, "27 December 2026 – 2 January 2027" (`weekLabel`). */
export function boardsWeekLabel(anchor: Date): string {
  const start = startOfWeek(anchor, 0);
  return formatDateRange(
    { day: 'numeric', month: 'long', year: 'numeric' },
    start,
    addBoardsDays(start, 6),
  );
}

/** Weekday names, Sunday first (`weekdayNames`). */
export function boardsWeekdayNames(
  width: 'short' | 'long' = 'short',
): string[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, i) =>
    new Date(2023, 0, 1 + i).toLocaleDateString(BOARDS_LOCALE, {
      weekday: width,
    }),
  );
}

/** A card's days, both ends included. */
export interface BoardsSpan {
  start: string;
  end: string;
}

/** The days a card covers from its start and end attributes (`cardSpan`). */
export function boardsCardSpan(
  card: BoardsCard,
  startFieldId: string | undefined,
  endFieldId?: string,
): BoardsSpan | null {
  const dayOf = (id?: string) => {
    const date = id ? parseBoardsDay(card.values[id]) : undefined;
    return date ? boardsDayKey(date) : undefined;
  };
  const start = dayOf(startFieldId);
  const end = dayOf(endFieldId);
  if (!start && !end) return null;
  const first = start ?? (end as string);
  const last = end ?? first;
  return first <= last
    ? { start: first, end: last }
    : { start: last, end: first };
}

/** The part of a span in one week row (`WeekSegment`). */
export interface BoardsWeekSegment {
  id: string;
  startCol: number;
  endCol: number;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/**
 * Lays spans out in a week as bars in lanes, the earliest first and the
 * longer first, each in the lowest free lane (`layoutWeek`).
 */
export function layoutBoardsWeek(
  week: string[],
  items: Array<BoardsSpan & { id: string }>,
): { segments: BoardsWeekSegment[]; lanes: number } {
  const first = week[0];
  const last = week[week.length - 1];
  const placed = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.end >= first && item.start <= last)
    .map(({ item, index }) => ({
      item,
      index,
      startCol: item.start < first ? 0 : week.indexOf(item.start),
      endCol: item.end > last ? week.length - 1 : week.indexOf(item.end),
    }))
    .sort(
      (a, b) =>
        a.startCol - b.startCol ||
        b.endCol - b.startCol - (a.endCol - a.startCol) ||
        a.index - b.index,
    );
  const taken: boolean[][] = [];
  const segments = placed.map(({ item, startCol, endCol }) => {
    let lane = 0;
    while (taken[lane]?.slice(startCol, endCol + 1).some(Boolean)) lane++;
    taken[lane] = taken[lane] ?? new Array(week.length).fill(false);
    for (let col = startCol; col <= endCol; col++) taken[lane][col] = true;
    return {
      id: item.id,
      startCol,
      endCol,
      lane,
      continuesBefore: item.start < first,
      continuesAfter: item.end > last,
    };
  });
  return { segments, lanes: taken.length };
}

/** Background and text of a card on the calendar or timeline (`barStyle`). */
export interface BoardsBarStyle {
  backgroundColor: string;
  color: string;
}

/**
 * A card's colours: its option's chip colours in the Color by attribute, or
 * a tile in the theme's colours.
 */
export function boardsBarStyle(
  card: BoardsCard,
  colorField: BoardsField | undefined,
): BoardsBarStyle {
  const option = colorField
    ? boardsOption(colorField, boardsValueIds(card.values[colorField.id])[0])
    : undefined;
  if (!option)
    return {
      backgroundColor: 'var(--center-channel-bg)',
      color: 'var(--center-channel-color)',
    };
  return boardsOptionChipStyle(option.color) as BoardsBarStyle;
}

// Timeline

type Unit = 'day' | 'week' | 'month' | 'quarter';

/** Timeline weeks start on Monday. */
const TIMELINE_WEEK_START = 1;

/** Width of a month in the quarter scale. */
const MONTH_WIDTH_PX = 84.8;
const AVERAGE_MONTH_DAYS = 30.4;
const RANGE_LIMIT_UNITS: Record<BoardsTimelineScale, number> = {
  week: 52,
  month: 36,
  quarter: 16,
};

/** The width of the timeline's Name column (`NAME_COLUMN_WIDTH`). */
export const BOARDS_TIMELINE_NAME_WIDTH = 228;

function lastDayOf(start: Date, unit: Unit): Date {
  return addBoardsDays(nextUnitStart(start, unit), -1);
}

interface ScaleSpec {
  pxPerDay: number;
  topUnit: Unit;
  bottomUnit: Unit;
  topLabel: (start: Date) => string;
  bottomLabel: (start: Date) => string;
}

/** The scales (`SCALES`). */
export const BOARDS_TIMELINE_SCALES: Record<BoardsTimelineScale, ScaleSpec> = {
  week: {
    pxPerDay: 48,
    topUnit: 'week',
    bottomUnit: 'day',
    topLabel: (start) =>
      formatDateRange(
        { month: 'short', day: 'numeric', year: 'numeric' },
        start,
        lastDayOf(start, 'week'),
      ),
    bottomLabel: (start) =>
      `${start.toLocaleDateString(BOARDS_LOCALE, { weekday: 'short' })} ${start.getDate()}`,
  },
  month: {
    pxPerDay: 12,
    topUnit: 'month',
    bottomUnit: 'week',
    topLabel: (start) => boardsMonthLabel(start),
    bottomLabel: (start) => String(start.getDate()),
  },
  quarter: {
    pxPerDay: MONTH_WIDTH_PX / AVERAGE_MONTH_DAYS,
    topUnit: 'quarter',
    bottomUnit: 'month',
    topLabel: (start) =>
      `Q${Math.floor(start.getMonth() / 3) + 1} ${start.getFullYear()}`,
    bottomLabel: (start) =>
      start.toLocaleDateString(BOARDS_LOCALE, { month: 'short' }),
  },
};

function unitStart(date: Date, unit: Unit): Date {
  if (unit === 'day') return date;
  if (unit === 'week') return startOfWeek(date, TIMELINE_WEEK_START);
  const month =
    unit === 'month'
      ? date.getMonth()
      : date.getMonth() - (date.getMonth() % 3);
  return new Date(date.getFullYear(), month, 1);
}

function nextUnitStart(start: Date, unit: Unit): Date {
  if (unit === 'day') return addBoardsDays(start, 1);
  if (unit === 'week') return addBoardsDays(start, 7);
  return new Date(
    start.getFullYear(),
    start.getMonth() + (unit === 'month' ? 1 : 3),
    1,
  );
}

function shiftUnitStart(start: Date, unit: Unit, count: number): Date {
  if (unit === 'day' || unit === 'week')
    return addBoardsDays(start, count * (unit === 'day' ? 1 : 7));
  return new Date(
    start.getFullYear(),
    start.getMonth() + count * (unit === 'month' ? 1 : 3),
    1,
  );
}

function toDate(key: string): Date {
  return parseBoardsDay(key) ?? new Date(NaN);
}

/** Whole days from one key to another. */
export function boardsDaysBetween(from: string, to: string): number {
  const a = toDate(from);
  const b = toDate(to);
  return Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
      86400000,
  );
}

/**
 * The days the timeline shows: today and every span, widened by a whole top
 * unit on each side and capped around today (`timelineRange`).
 */
export function boardsTimelineRange(
  spans: BoardsSpan[],
  today: string,
  scale: BoardsTimelineScale,
): BoardsSpan {
  const unit = BOARDS_TIMELINE_SCALES[scale].topUnit;
  const todayUnit = unitStart(toDate(today), unit);
  const earliest = boardsDayKey(
    shiftUnitStart(todayUnit, unit, -RANGE_LIMIT_UNITS[scale]),
  );
  const latest = boardsDayKey(
    lastDayOf(shiftUnitStart(todayUnit, unit, RANGE_LIMIT_UNITS[scale]), unit),
  );
  let first = today;
  let last = today;
  for (const span of spans) {
    if (span.start < first) first = span.start;
    if (span.end > last) last = span.end;
  }
  if (first < earliest) first = earliest;
  if (last > latest) last = latest;
  const before = unitStart(
    addBoardsDays(unitStart(toDate(first), unit), -1),
    unit,
  );
  const after = lastDayOf(
    nextUnitStart(unitStart(toDate(last), unit), unit),
    unit,
  );
  return { start: boardsDayKey(before), end: boardsDayKey(after) };
}

/** The track's width in px (`rangeWidth`). */
export function boardsTimelineWidth(
  range: BoardsSpan,
  scale: BoardsTimelineScale,
): number {
  return (
    (boardsDaysBetween(range.start, range.end) + 1) *
    BOARDS_TIMELINE_SCALES[scale].pxPerDay
  );
}

/** A day's x on the track (`dayToX`). */
export function boardsTimelineX(
  range: BoardsSpan,
  day: string,
  scale: BoardsTimelineScale,
): number {
  return (
    boardsDaysBetween(range.start, day) * BOARDS_TIMELINE_SCALES[scale].pxPerDay
  );
}

/** A span clipped to the range, or null outside it (`clipSpan`). */
export function clipBoardsSpan(
  range: BoardsSpan,
  span: BoardsSpan,
): BoardsSpan | null {
  const start = span.start < range.start ? range.start : span.start;
  const end = span.end > range.end ? range.end : span.end;
  return start > end ? null : { start, end };
}

/** A bar's left and width (`spanGeometry`). */
export function boardsSpanGeometry(
  range: BoardsSpan,
  span: BoardsSpan,
  scale: BoardsTimelineScale,
): { left: number; width: number } {
  return {
    left: boardsTimelineX(range, span.start, scale),
    width:
      Math.max(1, boardsDaysBetween(span.start, span.end) + 1) *
      BOARDS_TIMELINE_SCALES[scale].pxPerDay,
  };
}

/** A labelled stretch of the timeline header (`HeaderBand`). */
export interface BoardsTimelineBand {
  start: string;
  label: string;
  left: number;
  width: number;
}

function bands(
  range: BoardsSpan,
  scale: BoardsTimelineScale,
  unit: Unit,
  label: (start: Date) => string,
): BoardsTimelineBand[] {
  const { pxPerDay } = BOARDS_TIMELINE_SCALES[scale];
  const result: BoardsTimelineBand[] = [];
  let cursor = unitStart(toDate(range.start), unit);
  while (boardsDayKey(cursor) <= range.end) {
    const next = nextUnitStart(cursor, unit);
    const first = boardsDayKey(cursor);
    const last = boardsDayKey(addBoardsDays(next, -1));
    const start = first < range.start ? range.start : first;
    const end = last > range.end ? range.end : last;
    result.push({
      start,
      label: label(cursor),
      left: boardsTimelineX(range, start, scale),
      width: (boardsDaysBetween(start, end) + 1) * pxPerDay,
    });
    cursor = next;
  }
  return result;
}

/** The header's two rows: periods, and what they divide into, upper-cased (`headerBands`). */
export function boardsTimelineBands(
  range: BoardsSpan,
  scale: BoardsTimelineScale,
): { top: BoardsTimelineBand[]; bottom: BoardsTimelineBand[] } {
  const spec = BOARDS_TIMELINE_SCALES[scale];
  return {
    top: bands(range, scale, spec.topUnit, spec.topLabel),
    bottom: bands(range, scale, spec.bottomUnit, (start) =>
      spec.bottomLabel(start).toLocaleUpperCase(BOARDS_LOCALE),
    ),
  };
}
