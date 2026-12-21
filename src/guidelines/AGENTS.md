# Guidelines / docs authoring

Follow this when working under `src/guidelines/`, docs manifests, or the docs shell.

Mobile*, Call*, `ChannelShell`, `Message`, `MessageInput`, `SuggestionList`, `ChannelHeader`, `ChannelsSidebar`, `AdminConsoleSidebar`, `GlobalHeader`, `TeamSidebar`, `RightSidebar` (shell), `AppBarItem`, `ProductRail`, `ProductShell`, and hardcoded `*Menu` recipes live in **`@mattermost/compass-proto`** (unpublished). Prefer importing those from `compass-proto` (root barrel — proto has no component subpaths), not `compass-ui`. Soft-label them as non-core / prototyping when writing docs voice. Published chrome such as `RightSidebarHeader`, Message leaves (`MessageHeader`, `MessageActions`, …), `Modal`, `ChannelSidebarItem`, `TourPoint`, and `PopoverMenu` / `MenuItem` stay on `@mattermost/compass-ui` subpaths.

`IconButton` always takes `icon={<Icon glyph={<SomeIcon />} />}` (no raw glyph; omit `size` — context sizes it). Desktop `IconButton`s in layout, pattern, and proto specimens also wrap with `WithTooltip` from `@mattermost/compass-proto` for now (see [packages/compass-proto/AGENTS.md](../../packages/compass-proto/AGENTS.md)). Icon Button anatomy/specimens that document the primitive itself may stay unwrapped. Skip `WithTooltip` on `Mobile*` surfaces.

## Adding a topic

Every docs entry is a **topic** in `src/manifests/topics.ts` (guidelines prose + specimen) at `/<category>/<slug>`.

Procedure (step-by-step): use the skill [skills/internal/add-docs-topic/SKILL.md](../../skills/internal/add-docs-topic/SKILL.md).

Invariants:

- Category is one of Foundations / Components / Patterns / Layouts.
- Every foundation, component, and pattern topic **must** have both MDX guidelines **and** a specimen page. Neither is optional. Published `@mattermost/compass-ui` components also need a Storybook story (see [packages/compass-ui/AGENTS.md](../../packages/compass-ui/AGENTS.md)).
- Sidebar grouping lives in `src/manifests/sections.ts`; Foundations bento placement is separate (`FoundationsBento.tsx`).

## Foundation specimen token rows

Shared chrome: `.foundations` in `src/styles/library-demo/foundations.module.scss`.

- No duplicate short-name column next to the token string.
- Token/value text: readable size, mono where appropriate, full `var(--center-channel-color)` — not tiny or low-opacity.
- Descriptions: `var(--center-channel-color-muted)` (0.75 alpha) minimum for text.
- Elevation / shape rows: use `foundations__elevation-*` / `foundations__shape-*` patterns.

## Doc shell: prose vs. non-prose

- Shell layout: `DocShell` (hero 1180px, body 960px) — layout only.
- MDX prose: wrap with `.doc-page__prose` (`DocPage.module.scss`). Rules use `:not([class])` so classed components are safe.
- Live UI in docs: wrap in `compass-doc-embed` via `DocUiEmbed`, `AnatomyStage`, or `Preview`.
- Components must never render bare `<h2>`, `<p>`, `<li>`, etc. without a CSS-module className.

## Popovers in specimens

Specimens, `<Preview>` blocks, and layouts that open a popover (`EmojiPopover`, `TourPoint`, `PopoverMenu`, `ProfilePopover`, `PopoverNotice`, tooltips) must **portal it out of the trigger's container** — never render it in the flow of the demo container. See [Popovers always portal](../../AGENTS.md#popovers-always-portal). Static always-open previews that document the popover's own surface (anatomy/states) may render in place, since there is no trigger.

## Specimens and MDX code samples

- **Import convention:** always use subpath imports from `@mattermost/compass-ui` — never the root barrel. Map PascalCase component names to kebab-case segments: `Button` → `@mattermost/compass-ui/components/button`, `useExitAnimation` → `@mattermost/compass-ui/hooks/use-exit-animation`. Style sub-exports (`btnStyles`) come from the owning component subpath (e.g. `@mattermost/compass-ui/components/button`). Proto pieces (`ChannelsSidebar`, `channelsSidebarStyles`, menu recipes, etc.) import from `@mattermost/compass-proto` (root barrel only). Split multi-component imports into separate lines. All compass-ui subpath `index.ts` files use **named** re-exports (`export { default as Foo }`), so always use named imports — `import { Divider } from '…/divider'`, never `import Divider from '…/divider'`.
- Variant props in specimens, `_components/*Samples.tsx`, and MDX `<Preview>` blocks must use the same **lowercase kebab-case** literals as `@mattermost/compass-ui` (e.g. `size="medium"`, `emphasis="tertiary"`). See [AGENTS.md](../../AGENTS.md#variant-prop-string-values).
- Matrix headings and button labels may stay human-readable (Title Case); prop values must not.

## Guideline MDX page structure

Component guideline pages cover **anatomy** and **states**. An optional `## When to use` section may sit before `## Implementation` when authors need to choose between a component's variants or sibling components (e.g. Button vs link-styled Button vs a real link). End with a short `## Implementation` paragraph that links to the specimen page (and may include a short code sample for API patterns like `asChild`).

## Guideline MDX voice

- **Bold sparingly** — in anatomy lists, bold only the short label before the em dash; otherwise prefer `` `backticks` `` for components/props/paths.
- **No CSS/tokens in prose** (outside code samples) — describe appearance in plain language; reserve token names for Foundations or explicit Implementation sections.
- **Product voice** — describe Mattermost/Compass behavior, not “the playground” or local demo wiring. Linking to the Specimen tab is fine.
