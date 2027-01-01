import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import DragVerticalIcon from '@mattermost/compass-icons/components/drag-vertical';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import type {
  BoardsCard,
  BoardsField,
  BoardsTimelineScale,
  BoardsView,
} from '../../types';
import { boardsFieldById, sortBoardsCards } from '../../utils/cards';
import { cx } from '../../utils/cx';
import {
  BOARDS_TIMELINE_NAME_WIDTH,
  BOARDS_TIMELINE_SCALES,
  boardsBarStyle,
  boardsCardSpan,
  boardsSpanGeometry,
  boardsTimelineBands,
  boardsTimelineRange,
  boardsTimelineWidth,
  boardsTimelineX,
  clipBoardsSpan,
} from '../../utils/dates';
import { formatBoardsDate } from '../../utils/format';
import { BoardsBanner } from '../BoardsBanner';
import { BoardsDateNav, BoardsScaleSwitch } from '../BoardsDateNav';
import styles from './BoardsTimeline.module.scss';

/** The narrowest a bar is drawn, so a one-day bar stays visible (`MIN_BAR_WIDTH`). */
export const BOARDS_TIMELINE_MIN_BAR_WIDTH = 8;

const SCALES: Array<{ value: BoardsTimelineScale; label: string }> = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

export interface BoardsTimelineProps {
  /** A timeline view: its Dates (start and end attributes), Color by and scale. */
  view: BoardsView;
  /** The board's attributes. */
  fields: BoardsField[];
  /** The cards to show (already searched); the view orders them. */
  cards: BoardsCard[];
  /** The board's card count before search (the plugin's `totalCards`): "No cards yet" shows only when it is 0. Default: `cards.length`. */
  totalCards?: number;
  /** Today, `YYYY-MM-DD`: the chart opens centred on it. */
  today: string;
  /** A card's name or bar was pressed. */
  onOpenCard?: (cardId: string) => void;
  /** "+ Add timeline item" was pressed. */
  onAddItem?: () => void;
  /** Week, Month or Quarter was pressed; the timeline switches either way. */
  onScaleChange?: (scale: BoardsTimelineScale) => void;
  /** The board can't change: no add row or drag handles. */
  readOnly?: boolean;
}

/**
 * A timeline (the plugin's `TimelineView`): Previous, Today, Next and the
 * scale switch, then a grid with a sticky 228px "Name" column and a two-band
 * date header, a row per card with a bar from its start to its end in its
 * Color by option's colours, solid lines at the ends of the lower bands and
 * dashed ones at their middles, and "+ Add timeline item" at the foot.
 */
export function BoardsTimeline({
  view,
  fields,
  cards,
  totalCards,
  today,
  onOpenCard,
  onAddItem,
  onScaleChange,
  readOnly = false,
}: BoardsTimelineProps) {
  const [scale, setScale] = useState<BoardsTimelineScale>(
    view.timelineScale ?? 'quarter',
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const startField = boardsFieldById(fields, view.dateFieldId);
  const colorField = boardsFieldById(fields, view.colorFieldId);
  const rows = useMemo(
    () =>
      sortBoardsCards(cards, view).map((card) => ({
        card,
        span: startField
          ? boardsCardSpan(card, view.dateFieldId, view.endDateFieldId)
          : null,
        colors: boardsBarStyle(card, colorField),
      })),
    [cards, view, startField, colorField],
  );
  const range = useMemo(
    () =>
      boardsTimelineRange(
        rows.flatMap((row) => (row.span ? [row.span] : [])),
        today,
        scale,
      ),
    [rows, today, scale],
  );
  const width = boardsTimelineWidth(range, scale);
  const bands = boardsTimelineBands(range, scale);
  const lines = {
    solid: bands.bottom.map((band) => band.left + band.width),
    dashed: bands.bottom.map((band) => band.left + band.width / 2),
  };

  const scrollToToday = () => {
    const element = scrollRef.current;
    if (!element) return;
    const visible = element.clientWidth - BOARDS_TIMELINE_NAME_WIDTH;
    element.scrollLeft =
      boardsTimelineX(range, today, scale) +
      BOARDS_TIMELINE_SCALES[scale].pxPerDay / 2 -
      visible / 2;
  };
  // Each scale opens centred on today, as the plugin's chart does.
  useLayoutEffect(scrollToToday, [scale]); // eslint-disable-line react-hooks/exhaustive-deps

  const step = (direction: -1 | 1) => {
    const element = scrollRef.current;
    if (!element) return;
    const edge = element.scrollLeft;
    const target =
      direction > 0
        ? bands.top.find((band) => band.left > edge + 1)
        : bands.top.filter((band) => band.left < edge - 1).pop();
    if (target) element.scrollLeft = target.left;
  };
  const openOnKey = (e: KeyboardEvent, cardId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenCard?.(cardId);
    }
  };

  return (
    <>
      {(totalCards ?? cards.length) === 0 && (
        <BoardsBanner>
          {readOnly
            ? 'No cards yet.'
            : 'No cards yet. Use + Add timeline item to add the first one.'}
        </BoardsBanner>
      )}
      <div className={styles['boards-timeline']}>
        <div className={styles['boards-timeline__controls']}>
          <BoardsDateNav unit={scale} onStep={step} onToday={scrollToToday} />
          <BoardsScaleSwitch
            label="Timeline scale"
            options={SCALES}
            value={scale}
            disabled={readOnly}
            onChange={(next) => {
              setScale(next);
              onScaleChange?.(next);
            }}
          />
        </div>
        <div ref={scrollRef} className={styles['boards-timeline__scroll']}>
          <div
            role="grid"
            aria-label={view.title}
            className={styles['boards-timeline__grid']}
            style={{
              gridTemplateColumns: `${BOARDS_TIMELINE_NAME_WIDTH}px ${width}px`,
              gridTemplateRows: `repeat(${rows.length + (readOnly ? 1 : 2)}, auto) minmax(0, 1fr)`,
            }}
          >
            <div role="row" className={styles['boards-timeline__row']}>
              <div
                role="columnheader"
                className={cx(
                  styles['boards-timeline__head'],
                  styles['boards-timeline__head--name'],
                )}
              >
                Name
              </div>
              <div
                role="columnheader"
                aria-label="Timeline"
                className={styles['boards-timeline__head']}
              >
                <div
                  className={cx(
                    styles['boards-timeline__bands'],
                    styles['boards-timeline__bands--top'],
                  )}
                >
                  {bands.top.map((band) => (
                    <div
                      key={band.start}
                      className={styles['boards-timeline__band']}
                      style={{ left: band.left, width: band.width }}
                    >
                      {band.label}
                    </div>
                  ))}
                </div>
                <div className={styles['boards-timeline__bands']}>
                  {bands.bottom.map((band) => (
                    <div
                      key={band.start}
                      className={cx(
                        styles['boards-timeline__band'],
                        styles['boards-timeline__band--sub'],
                      )}
                      style={{ left: band.left, width: band.width }}
                    >
                      {band.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {rows.map(({ card, span, colors }) => {
              const drawn = span ? clipBoardsSpan(range, span) : null;
              const geometry = drawn
                ? boardsSpanGeometry(range, drawn, scale)
                : null;
              const neutral =
                colors.backgroundColor === 'var(--center-channel-bg)';
              const title = card.title || 'Untitled';
              return (
                <div
                  key={card.id}
                  role="row"
                  className={styles['boards-timeline__row']}
                  aria-label={title}
                >
                  <div
                    role="rowheader"
                    className={styles['boards-timeline__name']}
                  >
                    {!readOnly && (
                      <span
                        className={styles['boards-timeline__grip']}
                        role="button"
                        aria-roledescription="draggable"
                        aria-label={`Move card ${title}`}
                      >
                        <DragVerticalIcon size={16} />
                      </span>
                    )}
                    <button
                      type="button"
                      className={styles['boards-timeline__name-button']}
                      onClick={() => onOpenCard?.(card.id)}
                    >
                      {title}
                    </button>
                  </div>
                  <div
                    role="gridcell"
                    className={styles['boards-timeline__track']}
                  >
                    {span && geometry && (
                      <div
                        role="button"
                        tabIndex={0}
                        className={cx(
                          styles['boards-timeline__bar'],
                          neutral && styles['boards-timeline__bar--neutral'],
                        )}
                        style={{
                          left: geometry.left,
                          width: Math.max(
                            geometry.width,
                            BOARDS_TIMELINE_MIN_BAR_WIDTH,
                          ),
                          ...colors,
                        }}
                        aria-label={
                          span.start === span.end
                            ? `${title}, ${formatBoardsDate(span.start)}`
                            : `${title}, ${formatBoardsDate(span.start)} to ${formatBoardsDate(span.end)}`
                        }
                        onClick={() => onOpenCard?.(card.id)}
                        onKeyDown={(e) => openOnKey(e, card.id)}
                      >
                        <span
                          className={styles['boards-timeline__bar-title']}
                          aria-hidden
                        >
                          {title}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {!readOnly && (
              <div
                role="row"
                className={cx(
                  styles['boards-timeline__row'],
                  styles['boards-timeline__row--add'],
                )}
              >
                <div
                  role="gridcell"
                  className={cx(
                    styles['boards-timeline__name'],
                    styles['boards-timeline__name--add'],
                  )}
                >
                  <button
                    type="button"
                    className={styles['boards-timeline__add-button']}
                    onClick={onAddItem}
                  >
                    <PlusIcon size={12} />
                    Add timeline item
                  </button>
                </div>
                <div />
              </div>
            )}
            <div className={styles['boards-timeline__row']} aria-hidden>
              <div
                className={cx(
                  styles['boards-timeline__name'],
                  styles['boards-timeline__name--fill'],
                )}
              />
              <div />
            </div>
            <div
              className={styles['boards-timeline__lines']}
              aria-hidden
              style={{ width }}
            >
              {lines.dashed.map((x) => (
                <span
                  key={`d${x}`}
                  className={cx(
                    styles['boards-timeline__line'],
                    styles['boards-timeline__line--dashed'],
                  )}
                  style={{ left: x }}
                />
              ))}
              {lines.solid.map((x) => (
                <span
                  key={`s${x}`}
                  className={styles['boards-timeline__line']}
                  style={{ left: x - 1 }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
