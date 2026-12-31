/**
 * Boards kit — building blocks for prototypes of Boards, the Mattermost
 * boards plugin: a channel becomes a board, its posts are cards with
 * attribute values, and views lay them out as a kanban, table, calendar,
 * gallery or timeline. See `src/boards/README.md`.
 */

// Model
export * from './types';
export * from './utils/attributes';
export * from './utils/cards';
export * from './utils/calculations';
export * from './utils/dates';
export * from './utils/format';
export * from './utils/options';
export * from './utils/people';
export * from './utils/views';
export * from './utils/useBoardsAttributes';

// Board chrome
export * from './components/BoardsBoardView';
export * from './components/BoardsViewTabs';
export * from './components/BoardsBarActions';
export * from './components/BoardsToolbar';
export * from './components/BoardsBanner';

// Views
export * from './components/BoardsKanban';
export * from './components/BoardsTable';
export * from './components/BoardsCalendar';
export * from './components/BoardsGallery';
export * from './components/BoardsTimeline';
export * from './components/BoardsDateNav';

// Card
export * from './components/BoardsCardModal';
export * from './components/BoardsCardSidebar';
export * from './components/BoardsCardParts';
export * from './components/BoardsAddAttribute';

// Pieces shared by views
export * from './components/BoardsFieldValue';
export * from './components/BoardsTypeIcon';
export * from './components/BoardsQuickAdd';

// Demo data
export * from './fixtures/projectTasks';
