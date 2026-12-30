import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { click, render } from '@/test-utils/render';
import { BoardsBoardView } from './components/BoardsBoardView';
import { BoardsCalendar } from './components/BoardsCalendar';
import { BoardsCardModal } from './components/BoardsCardModal';
import { BoardsKanban } from './components/BoardsKanban';
import { BoardsTable } from './components/BoardsTable';
import { BoardsTimeline } from './components/BoardsTimeline';
import { BoardsToolbar } from './components/BoardsToolbar';
import {
  BOARDS_CARDS,
  BOARDS_FIELDS,
  BOARDS_ME,
  BOARDS_PEOPLE,
  BOARDS_PROJECT_TASKS,
  BOARDS_TODAY,
  BOARDS_VIEWS,
} from './fixtures/projectTasks';
import type { BoardsView } from './types';
import { calculateBoards } from './utils/calculations';
import {
  groupBoardsCards,
  searchBoardsCards,
  sortBoardsCards,
  splitBoardsColumns,
} from './utils/cards';
import {
  boardsMonthGrid,
  boardsTimelineBands,
  boardsTimelineRange,
  layoutBoardsWeek,
} from './utils/dates';
import { formatBoardsDate, formatBoardsDateTime } from './utils/format';
import { boardsOptionTextColor } from './utils/options';
import { boardsUndatedMessage } from './utils/views';

const view = (id: string) =>
  BOARDS_VIEWS.find((v) => v.id === id) as BoardsView;
const ids = (items: readonly { id: string }[]) => items.map((item) => item.id);
const field = (id: string) => BOARDS_FIELDS.find((f) => f.id === id)!;
const text = (el: Element | null) =>
  el?.textContent?.replace(/\s+/g, ' ').trim();

describe('card order and grouping', () => {
  it('puts the manual order first, then the rest newest first', () => {
    const ordered = ids(
      sortBoardsCards(BOARDS_CARDS, view('progress-tracker')),
    );
    expect(ordered.slice(0, 5)).toEqual([
      'project-budget-approval',
      'requirements-sign-off',
      'identify-dependencies',
      'conduct-market-analysis',
      'define-project-scope',
    ]);
    expect(ordered[5]).toBe('plan-the-launch');
    expect(ordered[9]).toBe('usability-test-the-prototype');
  });

  it('groups cards into the view columns, with the empty column last', () => {
    const groups = groupBoardsCards(
      sortBoardsCards(BOARDS_CARDS, view('progress-tracker')),
      view('progress-tracker'),
      BOARDS_FIELDS,
    );
    expect(groups.map((g) => [g.name, g.cards.length])).toEqual([
      ['Not Started', 5],
      ['In Progress', 3],
      ['Blocked', 1],
      ['Completed 🙌', 1],
      ['Archived', 0],
      ['No status', 0],
    ]);
    expect(groups[0].color).toBe('blue');
    expect(groups[5].isEmptyColumn).toBe(true);
  });

  it('splits hidden columns off, keeping the empty column grouped', () => {
    const { shown, hidden } = splitBoardsColumns(
      BOARDS_CARDS,
      {
        ...view('progress-tracker'),
        hiddenColumnIds: ['col-archived'],
        showEmptyColumn: false,
      },
      BOARDS_FIELDS,
    );
    expect(shown.map((g) => g.name)).toEqual([
      'Not Started',
      'In Progress',
      'Blocked',
      'Completed 🙌',
    ]);
    expect(hidden.map((g) => g.name)).toEqual(['Archived', 'No status']);
  });

  it('searches titles, ignoring case', () => {
    expect(ids(searchBoardsCards(BOARDS_CARDS, 'PROJECT'))).toEqual([
      'define-project-scope',
      'project-budget-approval',
    ]);
  });
});

describe('values and calculations', () => {
  it('sums Estimated Hours as the live table does', () => {
    expect(calculateBoards('sum', BOARDS_CARDS, field('estimated-hours'))).toBe(
      '164',
    );
    expect(
      calculateBoards('count_empty', BOARDS_CARDS, field('due-date')),
    ).toBe('5');
    expect(calculateBoards('earliest', BOARDS_CARDS, field('due-date'))).toBe(
      '11 Dec 2026',
    );
    expect(calculateBoards('date_range', BOARDS_CARDS, field('due-date'))).toBe(
      '34 days',
    );
  });

  it('formats dates in the measured en-GB locale', () => {
    expect(formatBoardsDate('2027-01-14')).toBe('14 Jan 2027');
    expect(formatBoardsDateTime('2026-12-30T23:01:28.812')).toBe(
      '30 Dec 2026, 23:01',
    );
  });

  it('puts dark text on every option colour', () => {
    expect(boardsOptionTextColor('red')).toBe('#1b1d22');
    expect(boardsOptionTextColor('default')).toBe('#1b1d22');
  });
});

describe('calendar and timeline math', () => {
  it('covers December 2026 with five Sunday-first weeks', () => {
    const weeks = boardsMonthGrid(new Date(2026, 11, 30));
    expect(weeks).toHaveLength(5);
    expect(weeks[0][0]).toBe('2026-11-29');
    expect(weeks[4][6]).toBe('2027-01-02');
  });

  it('lays spans out in the lowest free lane', () => {
    const week = boardsMonthGrid(new Date(2026, 11, 1))[1];
    const { segments, lanes } = layoutBoardsWeek(week, [
      { id: 'a', start: '2026-12-06', end: '2026-12-08' },
      { id: 'b', start: '2026-12-07', end: '2026-12-07' },
      { id: 'c', start: '2026-12-09', end: '2026-12-20' },
    ]);
    expect(lanes).toBe(2);
    expect(segments.find((s) => s.id === 'b')?.lane).toBe(1);
    expect(segments.find((s) => s.id === 'c')).toMatchObject({
      lane: 0,
      startCol: 3,
      endCol: 6,
      continuesAfter: true,
    });
  });

  it('opens the quarter timeline on Q3 2026 – Q2 2027, as the live board does', () => {
    const range = boardsTimelineRange(
      [
        { start: '2026-12-11', end: '2026-12-11' },
        { start: '2027-01-14', end: '2027-01-14' },
      ],
      BOARDS_TODAY,
      'quarter',
    );
    expect(range).toEqual({ start: '2026-07-01', end: '2027-06-30' });
    const { top, bottom } = boardsTimelineBands(range, 'quarter');
    expect(top.map((b) => b.label)).toEqual([
      'Q3 2026',
      'Q4 2026',
      'Q1 2027',
      'Q2 2027',
    ]);
    expect(bottom[2].label).toBe('SEPT');
  });
});

describe('toolbar', () => {
  it('shows the triggers each layout has, with their badges', () => {
    const { container } = render(
      <BoardsToolbar view={view('progress-tracker')} fields={BOARDS_FIELDS} />,
    );
    const labels = Array.from(container.querySelectorAll('button')).map(text);
    expect(labels).toEqual([
      'Group byStatus',
      'Properties',
      'Filter',
      'SortManual',
    ]);
    expect(container.querySelector('input')?.getAttribute('placeholder')).toBe(
      'Search cards',
    );
  });

  it('leads the timeline with Dates and Color by, without Properties', () => {
    const { container } = render(
      <BoardsToolbar view={view('timeline')} fields={BOARDS_FIELDS} />,
    );
    const labels = Array.from(container.querySelectorAll('button')).map(text);
    expect(labels).toEqual(['Dates', 'Color byStatus', 'Filter', 'Sort']);
  });
});

describe('views', () => {
  it('renders the kanban columns with counts and opens a card', () => {
    const onOpenCard = vi.fn();
    const { container } = render(
      <BoardsKanban
        view={view('progress-tracker')}
        fields={BOARDS_FIELDS}
        cards={BOARDS_CARDS}
        people={BOARDS_PEOPLE}
        onOpenCard={onOpenCard}
      />,
    );
    const columns = container.querySelectorAll('section[aria-label]');
    expect(
      Array.from(columns).map((c) => c.getAttribute('aria-label')),
    ).toEqual([
      'Not Started',
      'In Progress',
      'Blocked',
      'Completed 🙌',
      'Archived',
      'No status',
    ]);
    const firstCard = columns[0].querySelector(
      '[aria-roledescription="card"]',
    )!;
    expect(firstCard.textContent).toContain('Project budget approval');
    expect(firstCard.textContent).toContain('1. High 🔥');
    expect(firstCard.textContent).toContain('16');
    click(firstCard);
    expect(onOpenCard).toHaveBeenCalledWith('project-budget-approval');
  });

  it('renders the table with headers, the total row and folded groups', () => {
    const { container, rerender } = render(
      <BoardsTable
        view={view('task-overview')}
        fields={BOARDS_FIELDS}
        cards={BOARDS_CARDS}
        people={BOARDS_PEOPLE}
      />,
    );
    const headers = Array.from(container.querySelectorAll('thead th')).map(
      text,
    );
    expect(headers).toEqual([
      'Title',
      'Status',
      'Priority',
      'Due Date',
      'Assignee',
      'Estimated Hours',
      '',
    ]);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(text(container.querySelector('tfoot tr:last-child'))).toContain(
      'Sum164',
    );

    const onToggleGroup = vi.fn();
    rerender(
      <BoardsTable
        view={{
          ...view('task-overview'),
          groupByFieldId: 'status',
          columns: view('progress-tracker').columns,
        }}
        fields={BOARDS_FIELDS}
        cards={BOARDS_CARDS}
        collapsedGroupKeys={['col-not-started']}
        onToggleGroup={onToggleGroup}
      />,
    );
    const toggle = container.querySelector(
      '[aria-label="Expand group Not Started"]',
    )!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    click(toggle);
    expect(onToggleGroup).toHaveBeenCalledWith('col-not-started', false);
    expect(container.textContent).toContain('All cards');
  });

  it('counts undated cards over the calendar and places dated ones', () => {
    const { container } = render(
      <BoardsCalendar
        view={view('task-calendar')}
        fields={BOARDS_FIELDS}
        cards={BOARDS_CARDS}
        today={BOARDS_TODAY}
      />,
    );
    expect(container.textContent).toContain(
      boardsUndatedMessage(5, 'Due Date'),
    );
    expect(container.querySelector('h3')?.textContent).toBe('December 2026');
    const events = Array.from(
      container.querySelectorAll('[aria-roledescription="event"]'),
    ).map(text);
    expect(events).toEqual([
      '🎨 Finalize visual design',
      '🧪 Usability test the prototype',
      '🚧 Fix blocking API issue',
    ]);
    expect(
      container
        .querySelector('[aria-current="date"]')
        ?.getAttribute('dateTime'),
    ).toBe('2026-12-30');
  });

  it('draws a timeline bar per dated card, coloured by Status', () => {
    const { container } = render(
      <BoardsTimeline
        view={view('timeline')}
        fields={BOARDS_FIELDS}
        cards={BOARDS_CARDS}
        today={BOARDS_TODAY}
      />,
    );
    const bars = container.querySelectorAll<HTMLElement>(
      '[role="gridcell"] [role="button"]',
    );
    expect(bars).toHaveLength(5);
    expect(bars[0].getAttribute('aria-label')).toBe(
      '🚀 Plan the launch, 14 Jan 2027',
    );
    expect(bars[0].style.backgroundColor).not.toBe('');
    expect(container.textContent).toContain('Add timeline item');
  });
});

describe('card modal and board', () => {
  it('shows the card with its attributes and closes on Escape', () => {
    const onClose = vi.fn();
    const card = BOARDS_CARDS[0];
    render(
      <BoardsCardModal
        open
        card={card}
        boardName="Project Tasks"
        fields={BOARDS_FIELDS}
        people={BOARDS_PEOPLE}
        me={BOARDS_ME}
        now={new Date(2026, 11, 30, 23, 10)}
        onClose={onClose}
      />,
    );
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.querySelector('h2')?.textContent).toBe('🚀 Plan the launch');
    const aside = text(dialog.querySelector('aside'));
    expect(aside).toContain('Not Started');
    expect(aside).toContain('2. Medium');
    expect(aside).toContain('14 Jan 2027');
    expect(aside).toContain('@aiko.tan');
    expect(aside).toContain('30 Dec 2026, 23:01');
    expect(dialog.textContent).toContain(
      'Sample card for the Boards prototype.',
    );
    expect(dialog.textContent).toContain('9 minutes ago');
    act(() => {
      dialog.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('switches views and opens cards from the board', () => {
    const onViewChange = vi.fn();
    const { container } = render(
      <BoardsBoardView
        board={BOARDS_PROJECT_TASKS}
        today={BOARDS_TODAY}
        people={BOARDS_PEOPLE}
        onViewChange={onViewChange}
      />,
    );
    const tab = container.querySelector('[data-view-id="task-overview"]')!;
    click(tab);
    expect(onViewChange).toHaveBeenCalledWith('task-overview');
    expect(
      container.querySelector('table[aria-label="Task Overview"]'),
    ).not.toBeNull();
    click(
      container.querySelector('[aria-label="Open card 🚀 Plan the launch"]')!,
    );
    expect(document.querySelector('[role="dialog"] h2')?.textContent).toBe(
      '🚀 Plan the launch',
    );
  });
});
