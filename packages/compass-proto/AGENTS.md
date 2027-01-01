# Compass proto (unpublished)

Follow this when working under `packages/compass-proto/` or composing proto UI in docs specimens and layouts.

## Inventory

Unpublished prototyping surface (root barrel only — no component subpaths):

- Mobile\* shells and patterns, plus device chrome (`DeviceFrame`, `MobileModalStage`)
- `ChannelShell`
- Call\* composites (`CallWidget`, `CallPopout`, `CallParticipantAvatar`, `CallNotice`, `RecordingIndicator`, panels)
- Desktop composites not ready for publish: `Message`, `MessageInput`, `SuggestionList` (with `useSuggestionList`), `ChannelHeader`, `ChannelsSidebar`, `AdminConsoleSidebar`, `GlobalHeader`, `TeamSidebar`, `RightSidebar` (shell), `AppBarItem`, `ProductRail`, `ProductShell`
- Hardcoded menu recipes: `PlusMenu`, `HelpMenu`, `ChannelMenu`, `TeamMenu`, `ChannelCategoryMenu`, `ChannelHeaderMenu`, `ThreadActionsMenu`, `MessageMoreOptionsMenu`, `ProductSwitcherMenu`, `UserAccountMenu`
- `SuggestionList` and `useSuggestionList` (composer autocomplete; API not yet ready to publish)
- Demo RHS panels (`RightSidebarThread`, `RightSidebarChannelInfo`) and sidebar fixture helpers
- Playbooks prototypes: `CollapsibleChecklist`, `ChecklistItem`
- `WithTooltip` (prototype tooltip host)
- Oxide kit (`src/oxide/`): chrome of the Oxide mobile client; see [Oxide kit](#oxide-kit)
- Conflux kit (`src/conflux/`): spaces and pages of the Conflux documentation plugin; see [Conflux kit](#conflux-kit)
- Boards kit (`src/boards/`): boards, views and cards of the Boards plugin; see [Boards kit](#boards-kit)

Published chrome that pairs with these (import from `@mattermost/compass-ui` subpaths): `RightSidebarHeader`, Message leaves, `Modal`, `ChannelSidebarItem`, `TourPoint`, `PopoverMenu` / `MenuItem`, etc.

## Popovers portal

Any popover, menu, or picker a proto composite opens (`EmojiPopover`, `PopoverMenu`, `ProfilePopover`, `TourPoint`, `PopoverNotice`, …) portals out of the trigger's container and is positioned against the trigger — never in flow or inside the trigger's wrapper. See [Popovers always portal](../../AGENTS.md#popovers-always-portal). When hosting a scaling `PopoverMenu`, set `--popover-transform-origin` with `top`/`left` (default `top left` is only below + start; end-aligned needs `top right` / `bottom right`), and keep the trigger `active` while open (`active={open}` on `IconButton`/`Button`; `MenuItem active` for submenu rows). `AnchoredMenu` in `ChannelBookmarksBar` is the copyable recipe.

## Docs

Proto composites that are patterns or layouts still need a docs **guidelines page and specimen page** registered in `src/manifests/topics.ts` (see the root [AGENTS.md](../../AGENTS.md#required-docs-for-every-new-foundation-component-or-pattern)). Proto does not get Storybook — Storybook documents published `@mattermost/compass-ui` only.

## Sample workspace fixtures

`src/fixtures/sample-workspace/generated.ts` is generated from `mattermost/mattermost-preview`; never edit it by hand. To refresh it, and what the generator fails on, see [src/fixtures/sample-workspace/README.md](src/fixtures/sample-workspace/README.md). Tests and specimens must not depend on exact counts or particular post ids, so a refresh doesn't break them.

## Changelog

Record proto changes (renamed props, new variants, etc.) in [CHANGELOG.md](./CHANGELOG.md), under `[Unreleased]` with the date they land (`YYYY-MM-DD`, newest first). `compass-proto` is unpublished, so it has no release sections. Do not put proto changes in `packages/compass-ui/CHANGELOG.md`, which covers the published `@mattermost/compass-ui` package only. The `Changelog` workflow only checks published compass-ui source, not this file.

## Tests

`npm test` in `packages/compass-proto` runs vitest (happy-dom). Proto imports `@mattermost/compass-ui` through its built `dist`, so build compass-ui first (`npm run build` in `packages/compass-ui`) on a fresh checkout.

## Icon Buttons: Icon glyph + WithTooltip

Every `IconButton` must take `icon={<Icon glyph={<SomeIcon />} />}` — never a raw `@mattermost/compass-icons` glyph. Omit `size` on `Icon`; `IconButton` injects it via `IconSlotContext`.

Every desktop `IconButton` in a prototype or layout specimen must also be wrapped in `WithTooltip` from this package (for now). Compass `Tooltip` is chrome only; this wrapper is the prototype host (400ms hover delay, portal, placement). Do not add hover, portals, or positioning to published `IconButton` or `Tooltip`.

```tsx
import { WithTooltip } from '@mattermost/compass-proto';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import BellOutlineIcon from '@mattermost/compass-icons/components/bell-outline';

<WithTooltip label="Mute channel">
  <IconButton icon={<Icon glyph={<BellOutlineIcon />} />} />
</WithTooltip>;
```

`WithTooltip` copies `label` onto the child as `aria-label` when the child has none. Pass `aria-label` yourself only when it should differ from the tooltip.

- Default `placement="top"`. Use `right` / `bottom` / `left` when the trigger sits on an edge.
- Optional `hint`, `shortcutKeys`, and `emoji` / `emojiSize` (`inline` | `large`) map through to Compass `Tooltip`.
- **Skip on mobile-only surfaces** (`Mobile*` bars, sheets, tab bars) — no hover. Still set `aria-label` on the Icon Button.
- **Skip** when the control already has a visible text label.
- Do not invent a second tooltip wrapper, CSS-only hover clone, or `title=`.

## Oxide kit

`src/oxide/` recreates the chrome of the Oxide mobile client (Android Compose and iOS SwiftUI shells) for prototypes. It mirrors the Oxide source in `mattermost/mattermost-mobile-oxide`, not Compass patterns: when the apps change, the kit follows them. Component list and model: [src/oxide/README.md](src/oxide/README.md). Docs: the Oxide Home layout.

- One folder per component under `src/oxide/components/`: `Name/Name.tsx`, `Name/Name.module.scss`, `Name/index.ts`. Export it from `src/oxide/index.ts` in the right section and list it in the README.
- Every component and prop gets JSDoc that says what it is in Oxide terms; name the Compose / SwiftUI source when useful.
- Props: lowercase kebab-case variant values, `on*` callbacks, no platform prop. `OxideProvider` supplies the platform; components read `useOxide().platform` and add a `--android` / `--ios` modifier. Screens never branch on platform.
- Colours: theme variables and the `--oxide-*` aliases in `src/oxide/OxideProvider/OxideProvider.module.scss`. Add an alias there rather than repeating colour math in a component. Raw values only for device chrome and native sizes with no token, with a comment naming the source or measurement.
- Check against the real apps, not only the source: run the Oxide Android and iOS builds and measure. Check every change on Android and iOS, the three network postures, and a light and a dark theme.
- Fixtures carry no images; hosts pass them to `registerOxideMedia`. Keep the fixture world consistent: one current user (`OXIDE_ME`), the existing people and channels.
- Do not add non-Oxide components to `src/oxide/`.

## Conflux kit

`src/conflux/` recreates Conflux, the Mattermost documentation plugin ("Docs"), for prototypes: the page tree under a space's channel row, the page view (page bar with the plugin's toolbar fold, breadcrumbs, title, status, static body, minimap), the page Share modal and the space home. It mirrors the plugin (`mattermost/mattermost-plugin-conflux`), not Compass patterns: when the plugin changes, the kit follows it. Component list and model: [src/conflux/README.md](src/conflux/README.md).

- One folder per component under `src/conflux/components/`: `Name/Name.tsx`, `Name/Name.module.scss`, `Name/index.ts`. Export it from `src/conflux/index.ts` in the right section and list it in the README.
- Every component and prop gets JSDoc that says what it is in Conflux terms; name the plugin source file when useful.
- Pure props and `on*` callbacks; no store or platform code. Hosts own the open page and expanded state. Pages are static: the body renders from `ConfluxBlock`s, with no editor. Modals (`ConfluxShareModal`) keep their own form state so `open` + `onClose` is enough, and stage with `useOverlayStage` like `UserSettingsModal`; their menus use `PortalMenu`.
- Sidebar pieces plug into the shared `ChannelsSidebar` (row `customLeadingVisual`, `actions`, `children`; group `footer`; `ChannelsSidebarAddButton`) rather than forking it.
- Measure against the live plugin (desktop, default theme) and use Compass tokens; raw values only for measured sizes with no token, with a comment.
- Keep the fixture space consistent with the live test space (`CONFLUX_SPACE`, `CONFLUX_PAGES`, readable ids).
- Do not add non-Conflux components to `src/conflux/`.

## Boards kit

`src/boards/` recreates Boards, the Mattermost boards plugin (`com.mattermost.boardsv2`), for prototypes: a board's view tabs and toolbar, its five views (kanban, table, calendar, gallery, timeline) and the card modal. It mirrors the plugin (`mattermost/mattermost-plugin-boards-v2`), not Compass patterns: when the plugin changes, the kit follows it. Component list and model: [src/boards/README.md](src/boards/README.md).

- One folder per component under `src/boards/components/`: `Name/Name.tsx`, `Name/Name.module.scss`, `Name/index.ts`. Export it from `src/boards/index.ts` in the right section and list it in the README.
- Every component and prop gets JSDoc that says what it is in Boards terms; name the plugin source when useful.
- Pure props and `on*` callbacks; no store or platform code. Views are static with light interaction (switch views, open a card, fold groups, move the calendar and timeline); nothing edits. The card modal stages with `useOverlayStage` like `UserSettingsModal`.
- Measure against the live plugin (desktop, default theme, en-GB dates as measured) and use Compass tokens; raw values only for the plugin's sizes with no token, with a comment.
- Keep the fixture board consistent with the live test board (`BOARDS_PROJECT_TASKS`, readable ids). Never put a real account in the fixtures.
- Do not add non-Boards components to `src/boards/`.
