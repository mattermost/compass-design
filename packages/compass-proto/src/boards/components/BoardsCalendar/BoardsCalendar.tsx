import { useMemo, useState, type KeyboardEvent } from 'react';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type {
  BoardsCalendarScale,
  BoardsCard,
  BoardsField,
  BoardsView,
} from '../../types';
import {
  boardsFieldById,
  boardsViewFields,
  sortBoardsCards,
} from '../../utils/cards';
import { cx } from '../../utils/cx';
import {
  addBoardsDays,
  addBoardsMonths,
  boardsBarStyle,
  boardsCardSpan,
  boardsMonthGrid,
  boardsMonthLabel,
  boardsWeekdayNames,
  boardsWeekGrid,
  boardsWeekLabel,
  layoutBoardsWeek,
  type BoardsBarStyle,
  type BoardsSpan,
} from '../../utils/dates';
import { BOARDS_LOCALE, parseBoardsDay } from '../../utils/format';
import { BoardsBanner } from '../BoardsBanner';
import { BoardsDateNav, BoardsScaleSwitch } from '../BoardsDateNav';
import { BoardsCardFields, type BoardsPeopleProps } from '../BoardsFieldValue';
import {
  BOARDS_CALENDAR_VISIBLE_LANES,
  boardsUndatedMessage,
} from '../../utils/views';
import styles from './BoardsCalendar.module.scss';

const SCALES: Array<{ value: BoardsCalendarScale; label: string }> = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
];

function weekRows(lanes: number): string {
  const bars =
    lanes > 0 ? ` repeat(${lanes}, var(--boards-calendar-lane))` : '';
  return `var(--boards-calendar-head)${bars} minmax(var(--boards-calendar-foot), 1fr)`;
}

function dayLabel(key: string): string {
  return (parseBoardsDay(key) as Date).toLocaleDateString(BOARDS_LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export interface BoardsCalendarProps extends BoardsPeopleProps {
  /** A calendar view: its Display by (start) and end attributes, Color by and card fields. */
  view: BoardsView;
  /** The board's attributes. */
  fields: BoardsField[];
  /** The cards to place (already searched). */
  cards: BoardsCard[];
  /** The board's card count before search (the plugin's `totalCards`): "No cards yet" shows only when it is 0. Default: `cards.length`. */
  totalCards?: number;
  /** Today, `YYYY-MM-DD`: its number is filled, and the calendar opens on it. */
  today: string;
  /** The day whose month or week to show first; default `today`. */
  initialAnchor?: string;
  /** A card's bar was pressed. */
  onOpenCard?: (cardId: string) => void;
  /** A day's "+" was pressed. */
  onAddCard?: (day: string) => void;
  /** Month or Week was pressed; the calendar switches either way. */
  onScaleChange?: (scale: BoardsCalendarScale) => void;
  /** The board can't change: no "+" on days. */
  readOnly?: boolean;
}

interface Entry {
  card: BoardsCard;
  span: BoardsSpan;
  colors: BoardsBarStyle;
}

/**
 * A calendar (the plugin's `CalendarView`): the month (or week) heading with
 * Previous, Today and Next and the Month / Week switch, then a grid of days
 * with each card as a bar over the days it covers, in its Color by option's
 * colours, three lanes a week before "+N more". Cards without a date are
 * counted in a banner above.
 */
export function BoardsCalendar({
  view,
  fields,
  cards,
  totalCards,
  today,
  initialAnchor,
  onOpenCard,
  onAddCard,
  onScaleChange,
  readOnly = false,
  people,
  avatars,
}: BoardsCalendarProps) {
  const [scale, setScale] = useState<BoardsCalendarScale>(
    view.calendarScale ?? 'month',
  );
  const [anchor, setAnchor] = useState<Date>(
    () => parseBoardsDay(initialAnchor ?? today) ?? new Date(),
  );
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const startField = boardsFieldById(fields, view.dateFieldId);
  const colorField = boardsFieldById(fields, view.colorFieldId);
  const cardFields = boardsViewFields(view, fields);

  const entries = useMemo<Entry[]>(() => {
    const result: Entry[] = [];
    for (const card of sortBoardsCards(cards, view)) {
      const span = boardsCardSpan(card, view.dateFieldId, view.endDateFieldId);
      if (span)
        result.push({ card, span, colors: boardsBarStyle(card, colorField) });
    }
    return result;
  }, [cards, view, colorField]);
  const undated = cards.length - entries.length;

  const weeks =
    scale === 'month' ? boardsMonthGrid(anchor) : boardsWeekGrid(anchor);
  const heading =
    scale === 'month' ? boardsMonthLabel(anchor) : boardsWeekLabel(anchor);
  const shortNames = boardsWeekdayNames('short');
  const longNames = boardsWeekdayNames('long');
  const month = anchor.getMonth();
  const limit = BOARDS_CALENDAR_VISIBLE_LANES[scale];

  const step = (direction: -1 | 1) =>
    setAnchor((current) =>
      scale === 'month'
        ? addBoardsMonths(current, direction)
        : addBoardsDays(current, direction * 7),
    );
  const open = (cardId: string) => onOpenCard?.(cardId);
  const openOnKey = (e: KeyboardEvent, cardId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      open(cardId);
    }
  };
  const toggle = (key: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  return (
    <>
      {(totalCards ?? cards.length) === 0 && (
        <BoardsBanner>
          {readOnly
            ? 'No cards yet.'
            : 'No cards yet. Click a day to add the first one.'}
        </BoardsBanner>
      )}
      {undated > 0 && startField && (
        <BoardsBanner>
          {boardsUndatedMessage(undated, startField.name)}
        </BoardsBanner>
      )}
      <div className={styles['boards-calendar']}>
        <div className={styles['boards-calendar__header']}>
          <h3 className={styles['boards-calendar__heading']} aria-live="polite">
            {heading}
          </h3>
          <BoardsDateNav
            unit={scale}
            onStep={step}
            onToday={() => setAnchor(parseBoardsDay(today) ?? new Date())}
          />
          <BoardsScaleSwitch
            label="Calendar scale"
            options={SCALES}
            value={scale}
            disabled={readOnly}
            onChange={(next) => {
              setScale(next);
              onScaleChange?.(next);
            }}
          />
        </div>
        <div
          className={styles['boards-calendar__grid']}
          role="table"
          aria-label={heading}
        >
          <div
            className={cx(
              styles['boards-calendar__row'],
              styles['boards-calendar__row--head'],
            )}
            role="row"
          >
            {shortNames.map((name, i) => (
              <div
                key={longNames[i]}
                className={styles['boards-calendar__weekday']}
                role="columnheader"
                aria-label={longNames[i]}
              >
                {name}
              </div>
            ))}
          </div>
          {weeks.map((week) => {
            const { segments, lanes } = layoutBoardsWeek(
              week,
              entries.map(({ card, span }) => ({ id: card.id, ...span })),
            );
            const hiddenOn = new Array<number>(week.length).fill(0);
            for (const segment of segments)
              if (segment.lane >= limit)
                for (let col = segment.startCol; col <= segment.endCol; col++)
                  hiddenOn[col]++;
            // Expanded only while an expanded day still overflows: a search that
            // empties it collapses the week, so "+N more" comes back.
            const weekExpanded = week.some(
              (key, col) => expanded.has(key) && hiddenOn[col] > 0,
            );
            const shownLanes = weekExpanded ? lanes : Math.min(lanes, limit);
            return (
              <div
                key={week[0]}
                className={cx(
                  styles['boards-calendar__row'],
                  styles['boards-calendar__row--week'],
                  weekExpanded && styles['boards-calendar__row--expanded'],
                )}
                role="row"
                style={{ gridTemplateRows: weekRows(shownLanes) }}
              >
                {week.map((key, col) => {
                  const date = parseBoardsDay(key) as Date;
                  const outside =
                    scale === 'month' && date.getMonth() !== month;
                  const isExpanded = expanded.has(key);
                  const hidden = weekExpanded ? 0 : hiddenOn[col];
                  const label = dayLabel(key);
                  return (
                    <div
                      key={key}
                      role="cell"
                      className={cx(
                        styles['boards-calendar__day'],
                        outside && styles['boards-calendar__day--outside'],
                        key === today && styles['boards-calendar__day--today'],
                      )}
                    >
                      <div
                        className={styles['boards-calendar__day-bg']}
                        style={{ gridColumn: col + 1, gridRow: '1 / -1' }}
                      />
                      <div
                        className={styles['boards-calendar__day-head']}
                        style={{ gridColumn: col + 1, gridRow: 1 }}
                      >
                        <time
                          dateTime={key}
                          className={styles['boards-calendar__day-number']}
                          aria-current={key === today ? 'date' : undefined}
                          aria-label={label}
                        >
                          {date.getDate()}
                        </time>
                        {!readOnly && (
                          <span className={styles['boards-calendar__add']}>
                            <WithTooltip label="Add card">
                              <IconButton
                                size="x-small"
                                icon={<Icon glyph={<PlusIcon />} />}
                                aria-label={`Add card on ${label}`}
                                onClick={() => onAddCard?.(key)}
                              />
                            </WithTooltip>
                          </span>
                        )}
                      </div>
                      {segments
                        .filter(
                          (s) => s.startCol === col && s.lane < shownLanes,
                        )
                        .map((segment) => {
                          const entry = entries.find(
                            (e) => e.card.id === segment.id,
                          ) as Entry;
                          return (
                            <div
                              key={segment.id}
                              className={cx(
                                styles['boards-calendar__event'],
                                segment.continuesBefore &&
                                  styles[
                                    'boards-calendar__event--continues-before'
                                  ],
                                segment.continuesAfter &&
                                  styles[
                                    'boards-calendar__event--continues-after'
                                  ],
                              )}
                              style={{
                                gridColumn: `${segment.startCol + 1} / span ${segment.endCol - segment.startCol + 1}`,
                                gridRow: segment.lane + 2,
                                ...entry.colors,
                              }}
                              role="button"
                              tabIndex={0}
                              aria-roledescription="event"
                              onClick={() => open(entry.card.id)}
                              onKeyDown={(e) => openOnKey(e, entry.card.id)}
                            >
                              <span
                                className={
                                  styles['boards-calendar__event-title']
                                }
                              >
                                {entry.card.title || 'Untitled'}
                              </span>
                              <BoardsCardFields
                                card={entry.card}
                                fields={cardFields}
                                className={styles['boards-calendar__fields']}
                                compactAvatars
                                people={people}
                                avatars={avatars}
                              />
                            </div>
                          );
                        })}
                      <div
                        className={styles['boards-calendar__day-foot']}
                        style={{ gridColumn: col + 1, gridRow: shownLanes + 2 }}
                      >
                        {(hidden > 0 || (isExpanded && hiddenOn[col] > 0)) && (
                          <button
                            type="button"
                            className={styles['boards-calendar__more']}
                            aria-expanded={isExpanded}
                            aria-label={
                              isExpanded
                                ? `Show fewer cards on ${label}`
                                : `+${hidden} more on ${label}`
                            }
                            onClick={() => toggle(key)}
                          >
                            {isExpanded ? 'Show less' : `+${hidden} more`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
