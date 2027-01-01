# Boards kit

Building blocks for prototypes of **Boards**, the Mattermost boards plugin
(`com.mattermost.boardsv2`). A channel becomes a **board**; its posts are
**cards** with **attribute** values (core property fields), and **views** lay
the cards out as a kanban, table, calendar, gallery or timeline. Opening a card
shows it in a **modal** over the board (the plugin's default card view).

The kit is part of `@mattermost/compass-proto` (prototyping only, never
published). It mirrors the plugin (`mattermost/mattermost-plugin-boards-v2`,
`webapp/src/components/board_view/`, `components/card_modal/` and
`webapp/src/styles/boards.scss`), measured against a live board, and is built
on Compass tokens, icons and components wherever they fit. Views are
**static with light interaction**: switch views, open a card, fold table
groups, move the calendar and timeline, search titles. Nothing edits the
board's cards; "+ Add attribute" adds and names attributes in prototype state
only (`useBoardsAttributes`), never in the plugin.

Components take plain props and callbacks; no store, no platform code.

## Start a prototype

```tsx
import ProductBoardsIcon from '@mattermost/compass-icons/components/product-boards';
import {
  BOARDS_ME,
  BOARDS_PEOPLE,
  BOARDS_PROJECT_TASKS,
  BOARDS_TODAY,
  BoardsBoardView,
} from '@mattermost/compass-proto';

export default function BoardsIdea() {
  // Inside a ProductShell with Boards active on the ProductRail.
  return (
    <BoardsBoardView
      board={BOARDS_PROJECT_TASKS}
      today={BOARDS_TODAY}
      people={BOARDS_PEOPLE}
      me={BOARDS_ME}
    />
  );
}
```

`BoardsBoardView` keeps the open view, open card, search, folded groups,
full screen and added attributes itself; pass `activeViewId` / `onViewChange`
or `openCardId` / `onOpenCardChange` to control them, and
`canFullScreen={false}` to leave full screen out. Every view also renders on
its own.

### The card in the right-hand sidebar

"Open in sidebar" in the card modal calls `onOpenCardInSidebar(cardId)`; show
the card in `BoardsCardSidebar` in `ProductShell`'s `trailing` slot. Its Card
actions → "Open in modal" calls `onOpenInModal`. Keep added attributes in
`useBoardsAttributes` so the modal and the sidebar show the same ones:

```tsx
const { board, addAttribute, renameAttribute } =
  useBoardsAttributes(BOARDS_PROJECT_TASKS);
const [sidebarCardId, setSidebarCardId] = useState<string | null>(null);
const [openCardId, setOpenCardId] = useState<string | null>(null);
const sidebarCard = board.cards.find((c) => c.id === sidebarCardId);

<ProductShell
  trailing={
    sidebarCard && (
      <BoardsCardSidebar
        card={sidebarCard}
        boardName={board.name}
        fields={board.fields}
        onClose={() => setSidebarCardId(null)}
        onOpenInModal={() => {
          setSidebarCardId(null);
          setOpenCardId(sidebarCard.id);
        }}
        onAddAttribute={addAttribute}
        onRenameAttribute={renameAttribute}
      />
    )
  }
>
  <BoardsBoardView
    board={board}
    openCardId={openCardId}
    onOpenCardChange={setOpenCardId}
    onOpenCardInSidebar={setSidebarCardId}
    onAddAttribute={addAttribute}
    onRenameAttribute={renameAttribute}
    canFullScreen={false}
  />
</ProductShell>;
```

Import everything from the package root, `@mattermost/compass-proto`.

## The model (`types.ts`)

| Type              | What it is                                                                                                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BoardsBoard`     | `id`, `name` (the channel's), `fields`, `views`, `cards`.                                                                                                                                                                                                                                        |
| `BoardsField`     | An attribute: `id`, `name`, `type` (`text`, `link`, `select`, `multiselect`, `user`, `multiuser`, `number`, `date`, `checkbox`), `options` for selects.                                                                                                                                          |
| `BoardsCard`      | `id`, `title` (with its emoji), `description` (the post's message), `values` by field id, `createdBy`, `createdAt` (local ISO, no zone), `comments`.                                                                                                                                             |
| `BoardsCardValue` | An option id or ids, a person id or ids, a number, a `YYYY-MM-DD` day, a boolean or text. Missing or `null` is empty.                                                                                                                                                                            |
| `BoardsView`      | `type`, `title`, `cardFieldIds` (shown fields / table columns), `cardOrder` (manual order), `groupByFieldId` + `columns`, `showEmptyColumn`, `hiddenColumnIds`, `columnWidths`, `calculations`, `dateFieldId` / `endDateFieldId`, `colorFieldId`, `showTitle`, `calendarScale`, `timelineScale`. |
| `BoardsPerson`    | `id`, `username` (shown as `@username`), `name`, `avatarSrc` (or pass an `avatars` registry).                                                                                                                                                                                                    |

Helpers: `utils/cards.ts` (`sortBoardsCards`: manual order first, then newest
first; `groupBoardsCards`, `splitBoardsColumns`, `searchBoardsCards`),
`utils/calculations.ts` (`calculateBoards`, the table's Sum, Count, Earliest…),
`utils/dates.ts` (month and week grids, `layoutBoardsWeek` lanes, timeline
range, bands and geometry), `utils/format.ts` (en-GB, as measured: "14 Jan
2027", "30 Dec 2026, 23:01"), `utils/options.ts` (option colours and their
text colour), `utils/attributes.ts` (`BOARDS_ATTRIBUTE_TYPES`,
`createBoardsField`, `uniqueBoardsFieldName`: "Text", then "Text 2") and
`useBoardsAttributes` (attributes added in the prototype, in React state).

## Components

All components have typed props with JSDoc; hover them in the editor.

**Board chrome**

- `BoardsBoardView`: the whole board: view tabs, toolbar, the view, and the card modal.
- `BoardsViewTabs`: a tab per view (type icon and title; the selected tab underlined, its "…" on hover), "+" Add view, and the board's controls (`actions`).
- `BoardsBarActions`: "Manage attributes" and full screen (`canFullScreen`).
- `BoardsToolbar`: Display by / Dates and Color by (calendar, timeline), Group by (kanban, table), Properties (not timeline), Filter, Sort (not calendar), with their badges; "Search cards".
- `BoardsBanner`: a notice over a view ("No cards yet…", undated calendar cards, read-only).

**Views**

- `BoardsKanban`: 272px columns with dot, name and count, cards with their fields, "+ New", hidden columns and "Add column".
- `BoardsTable`: sticky header with type icons, sticky titles with an open button, values, groups with chevron, dot, name, count and "+ New", a calculation row per group and the sticky total row.
- `BoardsCalendar`: month or week grid with heading, Previous / Today / Next and Month / Week; bars over the days a card covers, three lanes a week before "+N more".
- `BoardsGallery`: 176px tiles with title, excerpt, fields and a "…" menu; the dashed "+ New" tile.
- `BoardsTimeline`: Previous / Today / Next and Week / Month / Quarter; the sticky Name column, two-band header, bars coloured by Color by, grid lines, "+ Add timeline item". Opens centred on today.
- `BoardsDateNav`, `BoardsScaleSwitch`: the calendar's and timeline's range controls.

**Card**

- `BoardsCardModal`: the board link, Card actions, Open in sidebar and Close; title, description (with Attach), reactions, Comments (replies and the reply box) and History tabs; the attributes panel (Manage, each value, Created by, Created at, "+ Add attribute"). Escape, Close and the backdrop close it; it stages in the shell frame like `UserSettingsModal`.
- `BoardsCardSidebar`: the card in the right-hand sidebar, on `RightSidebar`: "Card", the board's name, Follow, Expand and Close; Card actions (Open in modal, Copy link, Duplicate, Open thread, Delete card); title, attributes, description, Comments / History; the reply box pinned at the bottom.
- `BoardsAddAttribute`: "+ Add attribute": a type list with search, then the new attribute's name. Portaled into the shell frame; opens upward when there's no room below.
- `BoardsCardTitle`, `BoardsCardAttributes`, `BoardsCardDescription`, `BoardsCardActivity`, `BoardsCardComposer`: the card's parts, shared by the modal and the sidebar.

**Shared pieces**

- `BoardsFieldValue`, `BoardsCardFields`, `BoardsValueChip`, `BoardsAvatar`, `BoardsPersonLabel`: values as chips and avatars.
- `BoardsFieldTypeIcon`, `BoardsViewTypeIcon`: the plugin's type icons.
- `BoardsQuickAdd`: "+ New".

## Fixtures

`fixtures/projectTasks.ts`: `BOARDS_PROJECT_TASKS`, the live test board
"Project Tasks": `BOARDS_FIELDS` (Status, Priority, Assignee, Estimated Hours,
Due Date), `BOARDS_CARDS` (ten cards, readable ids), `BOARDS_VIEWS` (Progress
Tracker, Project Priorities, Task Calendar, Task Overview, Gallery, Timeline,
with their saved settings), `BOARDS_PEOPLE`, `BOARDS_ME` and `BOARDS_TODAY`
(2026-12-30, the day the board was measured). The live Assignee is a real
account; the fixtures name the shared fixture user Aiko Tan instead.

## Styling

- Compass tokens and theme variables only. Raw px only for the plugin's sizes with no token (13px text, 272px columns, 6px tile radius, tile shadows…), each with a comment.
- One BEM block per module.
