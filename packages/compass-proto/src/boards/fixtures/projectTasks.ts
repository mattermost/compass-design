import type {
  BoardsBoard,
  BoardsCard,
  BoardsField,
  BoardsPerson,
  BoardsView,
} from '../types';

/**
 * The signed-in person, who created every card and is the assignee of the
 * dated ones. On the live test board that is the server's admin; here it is
 * a shared fixture user (`src/fixtures/users.ts`), so `createAvatarRegistry`
 * gives them a photo. Pass your own person to swap them.
 */
export const BOARDS_ME: BoardsPerson = {
  id: 'aiko-tan',
  username: 'aiko.tan',
  name: 'Aiko Tan',
};

/** People the board's user attributes name. */
export const BOARDS_PEOPLE: BoardsPerson[] = [BOARDS_ME];

/** The test board's attributes, in board order (as the live "Project Tasks" board). */
export const BOARDS_FIELDS: BoardsField[] = [
  {
    id: 'status',
    name: 'Status',
    type: 'select',
    options: [
      { id: 'not-started', name: 'Not Started', color: 'blue' },
      { id: 'in-progress', name: 'In Progress', color: 'yellow' },
      { id: 'blocked', name: 'Blocked', color: 'red' },
      { id: 'completed', name: 'Completed 🙌', color: 'green' },
      { id: 'archived', name: 'Archived', color: 'brown' },
    ],
  },
  {
    id: 'priority',
    name: 'Priority',
    type: 'select',
    options: [
      { id: 'high', name: '1. High 🔥', color: 'red' },
      { id: 'medium', name: '2. Medium', color: 'yellow' },
      { id: 'low', name: '3. Low', color: 'default' },
    ],
  },
  { id: 'assignee', name: 'Assignee', type: 'user' },
  { id: 'estimated-hours', name: 'Estimated Hours', type: 'number' },
  { id: 'due-date', name: 'Due Date', type: 'date' },
];

/** The task template's description, on the cards the board was made with. */
const TEMPLATE_DESCRIPTION = [
  '## Description',
  '*[Brief description of this task]*',
  '',
  '---',
  '',
  '## Checklist',
  '',
  '- [ ] [Subtask 1]',
  '- [ ] [Subtask 2]',
  '- [ ] [Subtask 3]',
  '- [ ] ...',
].join('\n');

const SAMPLE_DESCRIPTION = 'Sample card for the Boards prototype.';

function card(
  id: string,
  title: string,
  status: string,
  priority: string,
  hours: number,
  createdAt: string,
  dated?: { due: string },
): BoardsCard {
  return {
    id,
    title,
    description: dated ? SAMPLE_DESCRIPTION : TEMPLATE_DESCRIPTION,
    values: {
      status,
      priority,
      'estimated-hours': hours,
      ...(dated && { assignee: BOARDS_ME.id, 'due-date': dated.due }),
    },
    createdBy: BOARDS_ME.id,
    createdAt,
  };
}

/**
 * The ten cards of the live test board, newest first (the server's order).
 * The five newer ones carry an assignee and a due date; the five made with
 * the board have the task template's description and neither.
 */
export const BOARDS_CARDS: BoardsCard[] = [
  card(
    'plan-the-launch',
    '🚀 Plan the launch',
    'not-started',
    'medium',
    10,
    '2026-12-30T23:01:28.812',
    { due: '2027-01-14' },
  ),
  card(
    'write-release-notes',
    '📝 Write release notes',
    'not-started',
    'low',
    4,
    '2026-12-30T23:01:28.755',
    { due: '2027-01-08' },
  ),
  card(
    'fix-blocking-api-issue',
    '🚧 Fix blocking API issue',
    'blocked',
    'high',
    6,
    '2026-12-30T23:01:28.695',
    { due: '2026-12-22' },
  ),
  card(
    'finalize-visual-design',
    '🎨 Finalize visual design',
    'completed',
    'medium',
    20,
    '2026-12-30T23:01:28.625',
    { due: '2026-12-11' },
  ),
  card(
    'usability-test-the-prototype',
    '🧪 Usability test the prototype',
    'in-progress',
    'high',
    12,
    '2026-12-30T23:01:28.531',
    { due: '2026-12-18' },
  ),
  card(
    'define-project-scope',
    '🔬 Define project scope',
    'in-progress',
    'medium',
    32,
    '2026-12-30T23:00:48.757',
  ),
  card(
    'identify-dependencies',
    '🔗 Identify dependencies',
    'not-started',
    'low',
    16,
    '2026-12-30T23:00:48.721',
  ),
  card(
    'conduct-market-analysis',
    '📈 Conduct market analysis',
    'in-progress',
    'medium',
    40,
    '2026-12-30T23:00:48.683',
  ),
  card(
    'project-budget-approval',
    '💵 Project budget approval',
    'not-started',
    'high',
    16,
    '2026-12-30T23:00:48.639',
  ),
  card(
    'requirements-sign-off',
    '🖋️ Requirements sign-off',
    'not-started',
    'high',
    8,
    '2026-12-30T23:00:48.586',
  ),
];

/** The live board's six views, in tab order, with their saved settings. */
export const BOARDS_VIEWS: BoardsView[] = [
  {
    id: 'progress-tracker',
    type: 'kanban',
    title: 'Progress Tracker',
    cardFieldIds: ['priority', 'estimated-hours'],
    cardOrder: [
      'project-budget-approval',
      'requirements-sign-off',
      'identify-dependencies',
      'conduct-market-analysis',
      'define-project-scope',
    ],
    groupByFieldId: 'status',
    columns: [
      {
        id: 'col-not-started',
        name: 'Not Started',
        optionIds: ['not-started'],
      },
      {
        id: 'col-in-progress',
        name: 'In Progress',
        optionIds: ['in-progress'],
      },
      { id: 'col-blocked', name: 'Blocked', optionIds: ['blocked'] },
      { id: 'col-completed', name: 'Completed 🙌', optionIds: ['completed'] },
      { id: 'col-archived', name: 'Archived', optionIds: ['archived'] },
    ],
    showEmptyColumn: true,
  },
  {
    id: 'project-priorities',
    type: 'kanban',
    title: 'Project Priorities',
    cardFieldIds: ['status', 'estimated-hours'],
    groupByFieldId: 'priority',
    columns: [
      { id: 'col-high', name: '1. High 🔥', optionIds: ['high'] },
      { id: 'col-medium', name: '2. Medium', optionIds: ['medium'] },
      { id: 'col-low', name: '3. Low', optionIds: ['low'] },
    ],
    showEmptyColumn: true,
  },
  {
    id: 'task-calendar',
    type: 'calendar',
    title: 'Task Calendar',
    cardFieldIds: [],
    dateFieldId: 'due-date',
  },
  {
    id: 'task-overview',
    type: 'table',
    title: 'Task Overview',
    cardFieldIds: [
      'status',
      'priority',
      'due-date',
      'assignee',
      'estimated-hours',
    ],
    cardOrder: [
      'define-project-scope',
      'conduct-market-analysis',
      'identify-dependencies',
      'project-budget-approval',
      'requirements-sign-off',
    ],
    columnWidths: {
      status: 141,
      priority: 110,
      'estimated-hours': 139,
      title: 280,
    },
    calculations: { 'estimated-hours': 'sum' },
  },
  {
    id: 'gallery',
    type: 'gallery',
    title: 'Gallery',
    cardFieldIds: ['status', 'priority'],
    showTitle: true,
  },
  {
    id: 'timeline',
    type: 'timeline',
    title: 'Timeline',
    cardFieldIds: [],
    dateFieldId: 'due-date',
    colorFieldId: 'status',
  },
];

/** The live test board, "Project Tasks". */
export const BOARDS_PROJECT_TASKS: BoardsBoard = {
  id: 'project-tasks',
  name: 'Project Tasks',
  fields: BOARDS_FIELDS,
  views: BOARDS_VIEWS,
  cards: BOARDS_CARDS,
};

/** The day the live board was measured on: the calendar's today. */
export const BOARDS_TODAY = '2026-12-30';
