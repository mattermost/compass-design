# Conflux kit

Building blocks for prototypes of **Conflux**, the Mattermost documentation
plugin ("Docs"). A channel becomes a **space**; its **pages** form a tree under
the channel's row in the sidebar, and opening a page shows it in the centre
channel under the channel header. A space without an open page shows its
**space home**.

The kit is part of `@mattermost/compass-proto` (prototyping only, never
published). It mirrors the plugin (`mattermost/mattermost-plugin-conflux`,
`webapp/src/components/` and `webapp/src/styles.scss`), measured against a live
server, and is built on Compass tokens, icons and components wherever they fit.
Pages are **static**: the body renders from a block model, with no editor.

Components take plain props and callbacks; no store, no platform code. The host
keeps the state (open page, expanded pages) and passes it down.

## Start a prototype

```tsx
import { useState } from 'react';
import BookOutlineIcon from '@mattermost/compass-icons/components/book-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import {
  CONFLUX_PAGES,
  CONFLUX_RECENT_PAGES,
  CONFLUX_SPACE,
  ChannelsSidebar,
  ChannelsSidebarAddButton,
  ConfluxPageTree,
  ConfluxPageView,
  ConfluxSpaceHome,
  ConfluxSpaceToggle,
  confluxPageById,
} from '@mattermost/compass-proto';

export default function DocsIdea() {
  const [openId, setOpenId] = useState<string>(); // undefined = space home
  const [expanded, setExpanded] = useState(['engineering']);
  const [spaceOpen, setSpaceOpen] = useState(true);
  const toggle = (id: string) =>
    setExpanded((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  const page = confluxPageById(CONFLUX_PAGES, openId);

  const sidebar = (
    <ChannelsSidebar
      model={{
        topGroupItems: [],
        groups: [
          {
            key: 'spaces',
            category: { label: 'SPACES' },
            items: [
              {
                name: CONFLUX_SPACE.name,
                active: !openId,
                customLeadingVisual: <Icon glyph={<BookOutlineIcon />} />,
                actions: (
                  <ConfluxSpaceToggle
                    name={CONFLUX_SPACE.name}
                    expanded={spaceOpen}
                    onToggle={() => setSpaceOpen((open) => !open)}
                  />
                ),
                actionsReveal: 'always',
                onClick: () => setOpenId(undefined),
                children: spaceOpen && (
                  <ConfluxPageTree
                    label={CONFLUX_SPACE.name}
                    pages={CONFLUX_PAGES}
                    activeId={openId}
                    expandedIds={expanded}
                    onToggle={toggle}
                    onOpen={setOpenId}
                  />
                ),
              },
            ],
            footer: <ChannelsSidebarAddButton label="Add Spaces" />,
          },
        ],
      }}
    />
  );

  const main = page ? (
    <ConfluxPageView
      page={page}
      pages={CONFLUX_PAGES}
      onHome={() => setOpenId(undefined)}
      onOpen={setOpenId}
    />
  ) : (
    <ConfluxSpaceHome
      space={CONFLUX_SPACE}
      pages={CONFLUX_RECENT_PAGES}
      onOpen={setOpenId}
    />
  );
  // Place `sidebar` and `main` in a ChannelShell (main under the channel header).
  return null;
}
```

Import everything from the package root, `@mattermost/compass-proto`.

## The model (`types.ts`)

| Type                | What it is                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ConfluxSpace`      | A channel turned into a space: `id`, `name`, `purpose`, `memberCount`, `private` (the sidebar icon becomes `book-lock-outline`).                                          |
| `ConfluxPage`       | `id`, `parentId` (omit for top level), `title`, `icon` (a native emoji), `status`, `updatedDate` ("Dec 30, 2026"), `updatedLabel` ("Updated just now"), `blocks`.         |
| `ConfluxPageStatus` | `''` (none), `draft`, `in-review`, `approved`, `changes-requested`.                                                                                                       |
| `ConfluxBlock`      | `paragraph`, `heading` (level 2 or 3), `bullet-list`, `ordered-list`, `task-list`, `callout` (tone `info`, `note`, `success`, `warning`), `code` (`language`), `divider`. |
| `ConfluxRichText`   | A string, or a list of strings and runs `{ text, bold?, italic?, code?, href? }`.                                                                                         |

Helpers (`utils/pageTree.ts`): `confluxChildPages`, `confluxHasChildren`,
`confluxAncestorIds`, `confluxPageById`, `confluxTextCounts` /
`formatConfluxTextCounts` (counted like the editor: "62 words · 395
characters"), `confluxPlainText`, `confluxHeadingSlug`.

## Components

All components have typed props with JSDoc; hover them in the editor.

**Sidebar**

- `ConfluxPageTree`: the space's pages under its channel row (`role="tree"`), with chevrons, a hover kebab, the active bar and the tinted collapsed ancestor of the open page.
- `ConfluxSpaceToggle`: the chevron after the space's name that shows or hides the tree. Pass it to the row's `actions` with `actionsReveal: 'always'`.
- From the shared `ChannelsSidebar`: a model row's `customLeadingVisual` (the `book-outline` / `book-lock-outline` space icon), `actions`, `actionsReveal`, `hideMenu` and `children` (core's sidebar channel children slot, where the tree goes); a group's `footer`; and `ChannelsSidebarAddButton` ("Add Spaces").

**Page**

- `ConfluxPageView`: the whole open page: page bar, breadcrumbs, icon and title, body, word count, and the outline minimap.
- `ConfluxPageBar`: the page's header bar: static formatting toolbar, updated label, status chip and page actions.
- `ConfluxBreadcrumbs`: Space home, ancestors, current page.
- `ConfluxStatusTag`: a status as a Compass `Tag`; with `onClick`, the status chip.
- `ConfluxDocument`: the static body renderer.

**Space home**

- `ConfluxSpaceHome`: top bar, hero (icon, name, purpose, metrics), the overview prompt and "Recently updated".
- `ConfluxSpaceTopBar`: home, Quick find, New page, Share.

## Fixtures

`fixtures/handbook.ts`: `CONFLUX_SPACE` (Product Handbook), `CONFLUX_PAGES`
(eleven pages in sidebar order, matching the live test space),
`CONFLUX_RECENT_PAGE_IDS` and `CONFLUX_RECENT_PAGES` ("Recently updated" order).

## Styling

- Compass tokens and theme variables only (`--spacing-*`, `--font-size-*`, `--opacity-*`, `--sidebar-text-rgb`, `--center-channel-color-rgb`, `--button-bg`, …). Raw px only for measured sizes with no token, each with a comment.
- One BEM block per module; text alpha ≥ 0.72, icons ≥ 0.56.
- The page bar and page view use container queries (`conflux-page-bar`, `conflux-page-view`), so they respond to their own width, not the window's.
