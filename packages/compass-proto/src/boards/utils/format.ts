/**
 * How the plugin formats values. It formats with the browser's locale; the
 * live board was measured in an en-GB browser ("14 Jan 2027", "SEPT",
 * "30 Dec 2026, 23:01"), so the kit formats in en-GB.
 */
export const BOARDS_LOCALE = 'en-GB';

const DAY_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A `YYYY-MM-DD` key as a local-midnight Date, or undefined. */
export function parseBoardsDay(key: unknown): Date | undefined {
  if (typeof key !== 'string') return undefined;
  const match = DAY_KEY.exec(key);
  if (!match) return undefined;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** A Date's local day as a `YYYY-MM-DD` key. */
export function boardsDayKey(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A date value as shown on chips and in cells: "14 Jan 2027" (`formatDateValue`). */
export function formatBoardsDate(value: unknown): string {
  const date = parseBoardsDay(value);
  if (!date) return typeof value === 'string' ? value : '';
  return date.toLocaleDateString(BOARDS_LOCALE, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const numberFormat = new Intl.NumberFormat(BOARDS_LOCALE, {
  maximumFractionDigits: 20,
});

/** A number value as shown, never rounded (`formatNumberValue`); '' for none. */
export function formatBoardsNumber(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? numberFormat.format(value)
    : '';
}

/** A card's creation time as "Created at" shows it: "30 Dec 2026, 23:01" (`absoluteTime`). */
export function formatBoardsDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(BOARDS_LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * A gallery excerpt from a description: lines joined, spaces collapsed, cut at
 * `max` with an ellipsis (`markdownExcerpt`). The Markdown source stays as it
 * is ("## Description …"), as the live plugin's gallery tiles show it.
 */
export function boardsExcerpt(text: string, max = 200): string {
  const plain = text.split('\n').join(' ').replace(/\s+/g, ' ').trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max).replace(/\s+$/, '')}…`;
}

/** "5 minutes ago", as core's relative timestamps read (the plugin's `relativeTime`). */
export function boardsRelativeTime(
  iso: string,
  now: Date = new Date(),
): string {
  const then = new Date(iso);
  const seconds = Math.round((then.getTime() - now.getTime()) / 1000);
  const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const steps: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['second', 60],
    ['minute', 60],
    ['hour', 24],
    ['day', 30],
    ['month', 12],
    ['year', Infinity],
  ];
  let value = seconds;
  for (const [unit, size] of steps) {
    if (Math.abs(value) < size) {
      if (unit === 'second' && Math.abs(value) < 45) return 'just now';
      return format.format(Math.round(value), unit);
    }
    value /= size;
  }
  return formatBoardsDateTime(iso);
}
