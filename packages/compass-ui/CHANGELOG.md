# Changelog

All notable changes to `@mattermost/compass-ui` are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/). Versioning follows [Semantic Versioning](https://semver.org/) while on `0.x` (API may change between minors).

## [Unreleased]

### Added

- **`Chip` `tone` (`'default'` | `'accent'`) and the `ChipTone` type:** `tone="accent"` draws the chip with the theme's link colour on an 8% `--button-bg` wash (the same on hover, so the text stays at 4.5:1 or more in every theme, including onyx and indigo), to set one chip apart from the plain values beside it, such as an attribute reference among literal values in a rule. Default `'default'` keeps today's look; default markup is unchanged (the accent adds a `chip--tone-accent` class).
- **`MenuItem` styles for `aria-disabled="true"` rows:** a row marked `aria-disabled` now reads as unavailable but stays focusable, so keyboard and screen reader users reach it and hear the reason given in `secondaryLabel`. The label row and visuals dim to 56% while the secondary label stays at its usual 75%, and hover and press tints no longer paint on it. No new prop and no markup change; the host still ignores activation of the row. Rows already passing `aria-disabled` now look unavailable, matching what they announce.
- **`ColorPicker` component ([#242](https://github.com/mattermost/compass-design/issues/242)):** a hex field with a swatch that opens a popover with a saturation/brightness area, a hue slider and preset swatches. The field is a compass `TextInput`, so `size` (`small` | `medium` | `large`; the field swatch is 12 / 16 / 20px), `label`, `message`, error styling and disabled match Text Input. Props: `variant` (`'field'` default, or `'swatch-picker'`: just the preset swatches inline as a radio group, no field or popover), `modes` (any of `'area'`, `'sliders'`, `'swatches'`; default area and swatches), `swatchSize` (`small` | `medium` | `large`, preset swatches at 20 / 24 / 32px), `value` / `defaultValue` / `onChange(hex)` (`#RRGGBB`), `colors` (`{ value, label, disabled? }`, default `COLOR_PICKER_DEFAULT_COLORS`; `[]` hides presets), `invalidHexMessage`, `triggerLabel` / `dialogLabel` / `areaLabel` / `hueLabel` / `saturationLabel` / `brightnessLabel` / `presetsLabel` (English defaults), `portalContainer`, `zIndex`, `name`. Ref goes to the root. New component, so no existing markup changes. Exported from `@mattermost/compass-ui/components/color-picker`.
- **`MentionBadge` `location="sidebar-plain"`, `urgent`, `leadingIcon`, `ref` forwarding, and `HTMLAttributes<HTMLSpanElement>` pass-through:** added `location="sidebar-plain"` (transparent background with `--sidebar-text` at 75% opacity for Drafts and secondary sidebar counts), optional `urgent` boolean for urgent mention styling (`--dnd-indicator` background with `--button-color` text), optional `leadingIcon` slot (sized via `IconSlotContext` at `10` for `small` and `12` for `medium`/`large`; always renders without a background fill), `forwardRef` to the root `<span>`, and `...rest` HTML attribute pass-through (`id`, `data-testid`, event handlers).
- **`MentionBadge` theming custom properties (`--mention-badge-bg`, `--mention-badge-color`):** a surface can set these to recolor every `MentionBadge` inside it; when unset, the `location` (and `urgent`) defaults apply. Default colors and markup are unchanged.
- **`MentionBadge` `location="content"`:** one location for normal content surfaces (thread rows, app-bar and toolbar icons), using `--button-bg` fill with `--button-color` text. `'channel'` and `'icon-button'` are now deprecated aliases of `'content'` and render identically; `'icon-button'` badges change from the `--sidebar-text-active-border` fill to `--button-bg`. Migrate to `location="content"`.
- **`UnreadBadge` `location` (`'sidebar'` | `'content'`):** replaces `context` to match `MentionBadge`; `'team-icon'` is `'sidebar'` and `'icon-button'` is `'content'`. `context` and `UnreadBadgeContext` remain as deprecated aliases (ignored when `location` is set) and colours are unchanged. Also adds the `--unread-badge-bg` theming custom property.

### Changed

- **`MentionBadge` default `size`, weight, and vertical centering:** default `size` is now `'medium'` (was `'small'`, matching its guideline), font weight uses `--font-weight-bold` (was `--font-weight-semibold`), and pill sizing uses fixed heights with `line-height: 1` and `text-box-trim` so digits sit vertically centered. Default markup changes only in the default size modifier class (`mention-badge--size-medium`).

## [0.1.0-alpha.39] - 2026-12-23

### Added

- **`ShortcutTag` and `ShortcutTagGroup` `location="inverted"`, `ref` forwarding, and HTML attribute pass-through:** added the `'inverted'` location variant (solid `--center-channel-color` background with `--center-channel-bg` text for high-contrast keycaps such as shortcut modals), `forwardRef` to the `<kbd>` / `<span>` root, and `HTMLAttributes` (`...rest`) pass-through. Default markup is unchanged.
- **`Tag` `danger-dim` type, `ref` forwarding, and label truncation:** added `'danger-dim'` to `TagType` (tinted danger surface using `--error-text-color-rgb` / `--error-text` with `--color-danger-rgb` / `--color-danger` fallbacks); wrapped `Tag` with `forwardRef<HTMLSpanElement, TagProps>` so tooltip hosts and DOM refs attach to the root `<span>`; added ellipsis truncation (`min-width: 0; overflow: hidden; text-overflow: ellipsis;`) to `.tag__label`.
- **`TypingIndicator` ([#265](https://github.com/mattermost/compass-design/issues/265)):** new presentational primitive, three dots in a rising wave (matching the agent thinking indicator) at 64% opacity, with a `size` prop (`'small'` or `'medium'`, default `'medium'`), an `appearance` prop (`'default'` or `'inverted'`, default `'default'`), an optional visible `label` (e.g. "Alice is typing") and a `typingLabel` screen-reader fallback (default "Typing"), exported from the root barrel and `@mattermost/compass-ui/components/typing-indicator`. Renders `role="status"`, passes root attributes through, and stops animating under `prefers-reduced-motion`. Passing `aria-hidden` drops `role="status"` and the hidden `typingLabel` for indicators whose parent already announces the state. The host decides who is typing and when to show it. No existing markup changes.
- **`SegmentedControl` `appearance="inverted"`, icon-only square segments, and `renderOption`:** `SegmentedControl` now accepts `appearance="inverted"` for dark chrome surfaces (using `--sidebar-text` tokens), optional `label` + `'aria-label'` on `SegmentedControlOption` for square icon-only segments (24×24px with 16px icons at `small`, 28×28px with 20px icons at `medium`), and `renderOption` to wrap each rendered segment `<button>` (for example with a host tooltip such as `WithTooltip`) while preserving ARIA roles, roving `tabIndex`, keyboard navigation, and indicator measurement. Default markup is unchanged.
- **`IconButton` `menu` variant ([#467](https://github.com/mattermost/compass-design/issues/467)):** optional `menu` boolean prop (default `false`) renders a trailing down chevron sized to match `SplitIconButton` (`12px` for `x-small`, `16px` for `small` / `medium` / `large`), widens the button while preserving height, and defaults `aria-haspopup` to `'menu'`. Default markup is unchanged when `menu` is omitted.
- **`ShortcutTag` theming custom properties (`--shortcut-tag-bg`, `--shortcut-tag-color`):** a surface can set these to theme every `ShortcutTag` / `ShortcutTagGroup` inside it; when unset, the `location` defaults apply. `MenuItem` and `Tooltip` now use them for their shortcuts instead of overriding `kbd` styles or passing `location="tooltips"`. Default markup and appearance are unchanged.
- **Avatar fallback palette tokens (`--avatar-fallback-teal`, `--avatar-fallback-lagoon`, `--avatar-fallback-jade`, `--avatar-fallback-cornflower`, `--avatar-fallback-violet`, `--avatar-fallback-fuchsia`, `--avatar-fallback-berry`, `--avatar-fallback-pink`, `--avatar-fallback-caramel`, `--avatar-fallback-ochre`, `--avatar-fallback-bark`, `--avatar-fallback-neutral`, `--avatar-fallback-color`):** theme-aware palette tokens (light defaults in `tokens.scss`, light/dark theme overrides in `themes.scss`) with widened lightness variety across twelve hues, OKLab ΔE `≥ 10` from all six US classification markings, and pairwise CVD separation across normal, deuteranopia, and tritanopia vision. Under protanopia, `cornflower` and `pink` are a documented exception (OKLab ΔE 5.99, below the 7.25 target).
- **`USER_AVATAR_FALLBACK_COLORS` export:** ordered list of the twelve fallback palette token keys.
- **`SplitButton` and `SplitIconButton` `disableTriggerWhileLoading` ([#454](https://github.com/mattermost/compass-design/issues/454)):** optional boolean (default `false`) to opt into disabling `SplitButtonTrigger` while the primary segment is loading. Default markup is unchanged.

### Changed

- **Breaking: `ShortcutTag` and `ShortcutTagGroup` no longer accept `size="large"`:** the `'large'` size is removed from `ShortcutTagSize` (and its `--size-large` style). It had no consumers; use `'medium'` instead. Default markup (`size="small"`) is unchanged.
- **`ShortcutTag` `tooltips` location text contrast:** the key text is now 75% `--neutral-0` (was 72%) to meet the text opacity floor, and `Tooltip` shortcuts match. Fill and markup are unchanged.
- **`ShortcutTag` `label` and `ShortcutTagGroup` `labels`:** widened from `string` / `string[]` to `ReactNode` / `ReactNode[]` so translated nodes (such as `<FormattedMessage />`) can be passed directly. Default markup is unchanged.
- **`Tag` size scale (`TagSize`, breaking):** renamed `'x-small'` → `'small'` (new default: 18px height, 10px text, `'10'` icon slot) and `'small'` → `'medium'` (22px height, 12px text, `'12'` icon slot) to match compact `Chip` heights. Existing `size="x-small"` callers must migrate to `size="small"` (or omit `size`), and `size="small"` callers wanting the larger size must migrate to `size="medium"`. Default markup changes in the size modifier class (`tag--size-small`).
- **`UserAvatar` fallback colours and initials:** deterministic name hashing now selects from the twelve fallback palette tokens (`teal`, `lagoon`, `jade`, `cornflower`, `violet`, `fuchsia`, `berry`, `pink`, `caramel`, `ochre`, `bark`, `neutral`) with opaque `--avatar-fallback-color` initials (`#ffffff` on light fills, `#090a0b` on dark fills) instead of `rgba(255, 255, 255, 0.92)`. Legacy `fallbackColor` values (`red`, `purple`, `charcoal`, `indigo`, `blue`, `cyan`, `yellow`, `green`, `orange`) remain accepted for backwards compatibility and map to the nearest safe palette token in CSS. Default markup changes only in the fallback colour modifier class.

### Fixed

- **`Dropdown` `aria-haspopup`:** the trigger now defaults to `aria-haspopup="menu"` instead of `"listbox"`, matching its guideline (a Dropdown opens a Popover Menu) and the WAI-ARIA menu button pattern, where `aria-haspopup` must match the popup's role. Default markup changes only in this attribute; a host can still override it by passing `aria-haspopup`. Put `role="menu"` on the `PopoverMenu` and give each row `menuitem`, `menuitemradio` or `menuitemcheckbox` (with `aria-checked`) as fits. To fill a form field with a value, use `Select` (a combobox with a listbox popup), not `Dropdown`.
- **`Button`, `IconButton`, `SplitButton`, `SplitIconButton`, and `SplitButtonTrigger` loading focus and `aria-disabled` styling ([#454](https://github.com/mattermost/compass-design/issues/454)):** `loading` on `Button` and `IconButton` now uses `aria-disabled="true"`, `aria-busy="true"`, and click suppression instead of native `disabled` so keyboard focus stays on the button; only an explicit `disabled` prop sets native `disabled`. A loading primary inside `SplitButton` or `SplitIconButton` no longer disables `SplitButtonTrigger` by default (opt in via `disableTriggerWhileLoading`). `Button`, `IconButton`, and `SplitButtonTrigger` now style `[aria-disabled='true']` like `:disabled`, including hover/active guards. Default (non-loading) markup is unchanged.

## [0.1.0-alpha.38] - 2026-12-14

### Added

- **`SplitButton`, `SplitIconButton`, and `SplitButtonTrigger` ([#445](https://github.com/mattermost/compass-design/issues/445)):** composable split-button containers (`role="group"`) and icon-only chevron menu trigger exported from `@mattermost/compass-ui/components/split-button` and the root barrel. `SplitButton` propagates `Button` variants (`emphasis` excluding `'link'`, `size`, `appearance`, `compact`, `destructive`, `disabled`) and shares surface tokens via `_button-surfaces.scss`; `SplitIconButton` propagates `IconButton` variants (`size`, `appearance`, `padding`, `destructive`, `disabled`). Both segments are focusable `<button>` elements with inset `:focus-visible` rings; `SplitButtonTrigger` sets `aria-haspopup="menu"`, `aria-expanded`, active styling via `open`, and a translatable `aria-label` (default `'More options'`). Standalone `Button` and `IconButton` default markup and visuals are unchanged.
- **`--center-channel-color-muted` and `--opacity-75` tokens:** muted (secondary) text color, `rgba(var(--center-channel-color-rgb), var(--opacity-75))`. It measures 4.8:1 on white (WCAG AA needs 4.5:1), where the hand-written 0.56 / 0.64 / 0.72 alphas it replaces measured 3.6 to 4.4:1. Additive; hosts keep owning `--center-channel-color-rgb`. Compass components compose the same `rgba(var(--center-channel-color-rgb), var(--opacity-75))` in their own styles, so they follow a theme scoped to a subtree. The token itself resolves against the `--center-channel-color-rgb` set on `:root`; a host that uses it inside a subtree that sets the rgb on a descendant element must redeclare `--center-channel-color-muted` in that scope. The standalone theme blocks (`themes.scss`, not shipped to hosts that own their theme) redeclare it for each built-in theme.
- **`MessageActions` `moreButtonProps` / `saveButtonProps` / `replyButtonProps`:** optional `BuiltInButtonProps` for the More actions button (all types) and the Save and Reply buttons (`center-channel` and `search-results`), so hosts can wire `onClick` or add `data-testid`. Their `aria-label` wins. Default markup is unchanged.
- **`PinnedSavedIndicators` `pinned` / `saved`:** optional booleans (default `true`, so default markup is unchanged) to show only the Pinned or only the Saved icon and label; the `•` separator renders only when both show, and nothing renders when both are `false`. When only one shows, the default `aria-label` is that label ("Pinned" or "Saved") instead of "Pinned and Saved". The component now also spreads other `div` attributes (`data-*`, `id`, `aria-*`) onto its root.
- **`--font-weight-extra-bold` (700):** new token for the heaviest weight. Open Sans is now served as a variable font (`@fontsource-variable/open-sans`, weight axis 300–800); consumers must register a variable Open Sans under the `Open Sans` family name to get weights between 600 and 700 (see INTEGRATION.md). `--font-family-body` is unchanged.
- **`DateRangePicker` `clearable`, `clearLabel` and `clearButtonProps` ([#284](https://github.com/mattermost/compass-design/issues/284)):** set `clearable` to show a clear button once a date (or range) is set. It calls `onChange('')` in single mode and `onRangeChange('', '')` in range mode, and returns focus to the field. `clearLabel` (default `'Clear'`) names the button; `clearButtonProps` passes attributes to it. Off by default, so default markup is unchanged.

### Changed

- **`SplitButton` `compact` inline padding:** the primary segment's inline-end padding is one step smaller at `small`, `medium` and `large` (`--spacing-xs`, `--spacing-s`, `--spacing-m` in place of `--spacing-s`, `--spacing-m`, `--spacing-l`, paired with the start padding). Only `compact` groups change; default markup is unchanged.
- **`IconButton` with a count and `CardButton` icon:** a count button's resting color is now the muted text color (75%) instead of the 64% icon color, because the count is text (4.8:1 on white instead of 3.6:1); inverted count buttons use 75% sidebar text, and a default count button steps up to 80% on its 8% hover/focus fill (about 4.4:1 at 75%). The `CardButton` icon is 64% (was 56%), the icon floor. Variant, active and hover colors are unchanged; default markup is unchanged.
- **Muted text is darker (WCAG AA contrast):** resting secondary text in compass-ui components (labels, helper text, `Button` `dim`, `TileButton`, `Tabs`, `SegmentedControl`, `ShortcutTag`, `TeamAvatar` fallback, and others) now uses `--center-channel-color-muted` (75%) instead of 56 to 72% alpha, and a few labels on 8% tinted fills use 80%. Placeholder, icon and disabled colors are unchanged. Default markup is unchanged.
- **Internal module split (no API change):** `SVG_SIZE_MAP`, `IconSlotContext` and `useIconSlotContext` now live in `Icon/iconSlot.ts`, `ICON_BUTTON_ICON_SIZES` in `IconButton/iconButtonSizes.ts`, and `EMOJI_BUTTON_EMOJI_SIZES` in `EmojiButton/emojiButtonSizes.ts`, so component files export only components (Fast Refresh). Every one is still exported from its component's subpath (`@mattermost/compass-ui/components/icon`, `…/icon-button`, `…/emoji-button`); only deep imports of the old files change. Default markup is unchanged.
- **`--font-weight-bold` is now 640** (was 700), a deliberate revalue of a shipped token; nothing in compass-ui read it. 700 is now `--font-weight-extra-bold`.
- **`MessageHeader` username and unread `ChannelSidebarItem` name:** use the bold weight (640) instead of semibold.

### Fixed

- **`Button` `trailingIcon` inside `SplitButton`:** a `Button` rendered as a `SplitButton` segment no longer renders `trailingIcon`, so the trailing slot can't sit beside the `SplitButtonTrigger`. `leadingIcon` is unchanged. Standalone `Button` markup is unchanged.
- **`Chip` `onRemove` no longer nests a focusable button in the chip:** the remove control is now a presentational `span[data-chip-remove]` (still `aria-hidden`, not in the tab order) inside the chip's `role="button"`, which fixes an axe `nested-interactive` violation. The chip itself is the single control: click the icon, or press Delete, Backspace or Enter on the chip, as before. `onRemove` still receives the click event, typed `MouseEvent<HTMLButtonElement>` for compatibility, but its `currentTarget` is now the `span`, so don't read button-only members from it. A chip inside a disabled `<fieldset>` still doesn't remove, as the old button didn't. Default markup changes (`button` to `span`).
- **`PaginationDots` hit area:** each dot's button is now 24×24px (was 20×20), the WCAG 2.2 minimum target size. The visible dot stays 6px; the row is 4px wider per dot.
- **`IconButton` `destructive` with `active`:** a destructive button held `active` keeps the danger color with a tinted background (16%, 24% on hover) instead of falling back to the link-colored active look.
- **`DateRangePicker` opens on the selected month ([#284](https://github.com/mattermost/compass-design/issues/284)):** the calendar now opens on the month of the selected date, or of the range start, instead of always today's month. With no value it still opens on today. No markup change.
- **`DateRangePicker` long values and RTL spacing:** a value too long for the field now ends in an ellipsis (the value element is `display: block` instead of `flex`, so `text-overflow: ellipsis` applies; vertical centering is unchanged), and the chevron's end margin uses `margin-inline-end` so it sits on the correct side in RTL. A date or range given with a time suffix (`2031-03-15T10:00`) now highlights its day. Default markup is unchanged.

## [0.1.0-alpha.37] - 2026-12-01

### Fixed

- **`StatusBadge` renders a real `Icon`:** the glyph is now `<Icon glyph={…} size={…} />`, as in the Figma Status Badge (an `Icon` at the badge's size), instead of a raw SVG at the box size. The glyph SVG is drawn at `SVG_SIZE_MAP[size]` (10→12, 12→14, 16→18, 20→24, 28→32, 32→36), so the visible circle matches the nominal size instead of being about 17% smaller from the compass-icons clear-space padding. Badge dimensions and props are unchanged; the inner `status-badge__glyph` span is replaced by `Icon`'s own markup, and the badge's pill clips the glyph overscan. `x-large` renders as before.
- **`UserAvatar` status ring:** the badge gets a 2px ring (`--spacing-xxxxs`; 1.5px on 48–72px and 1px on up to 40px avatars via `--user-avatar-status-ring`) in `--status-badge-bg` (default `--center-channel-bg`) drawn outside the badge box, so it still separates from the avatar now that the `StatusBadge` glyph fills its box. Badge position and size are unchanged.
- **`UserAvatar` status badge sizes:** avatars under 20px (`12`, `16`) never show a status badge, whatever `status` is. 20–28px use the smallest badge (`xx-small`, 10px `Icon`), 32–40px use `x-small`, 48–72px use `small`, 80–120px use `medium` and 128px uses `large`. They were `xx-small` up to 20px, `x-small` at 24–28px, `small` at 32–50px, `medium` at 56–80px, `large` at 96–120px and `x-large` at 128px. On 20–28px avatars the badge box is the 10px glyph (it was a 12px box that left a 1px margin of badge background inside the ring), the 96 and 120px avatars get the same 20px `medium` box as 80px, and badges keep their centre where the previous size had it (offsets: up to 40px flush, 48–50px flush, 56–72px 2px, 80px 1px, 96px 4px, 120px 7px, 128px 4px).
- **`PopoverMenu` transform origin:** transition uses `transform-origin: var(--popover-transform-origin, top left)` so hosts that end-align or flip a menu can set the origin toward the trigger (e.g. `top right` / `bottom right`) on the portaled layer. Default remains `top left`.

## [0.1.0-alpha.36] - 2026-11-20

### Fixed

- **`Dropdown` long-label truncation in flex hosts:** the standalone button now sets `overflow: hidden`, `justify-content: flex-start`, and `text-align: start` (overrides the UA button center align so a hard clip keeps the start of the label). `__trigger` is `display: flex; width: 100%`, and `__content` uses `flex: 1 1 0%`, so a host that constrains width (flex row with `min-width: 0`) can ellipsize the label from the end instead of overflowing or cutting both ends. Default markup is unchanged; hosts still must constrain the button's available width.

## [0.1.0-alpha.35] - 2026-11-20

### Fixed

- **`usePopoverTransition` / `TourPoint` open animation from the closed dot:** `usePopoverTransition` mounts the surface during render while it is still hidden, then fades and scales it in on the next frame. The surface was being created and marked visible in the same turn, so the enter transition had no starting frame (visible when `TourPoint` opens from the closed pulsing dot). Close is unchanged. Default markup is unchanged.

## [0.1.0-alpha.34] - 2026-11-20

### Added

- **`TourPoint` closed pulsing-dot state:** optional controlled `open` / uncontrolled `defaultOpen` (default `true`, so current auto-show callers are unchanged) and `onOpenChange`. When closed, the pulsing dot stays mounted as a clickable control (`openLabel` / `openButtonProps`) and opens the card on click. Close and Escape collapse to the dot when the host keeps the instance; mid-series `Next` / `Previous` reopen after exit on retained hosts. `showPulsingDot` controls the tip rings; the closed control always keeps the core dot.
- **`TourPoint` `secondaryAction`:** optional Previous control for multi-step series (same exit-then-callback timing as `primaryAction`). `TourPointAction` is the shared action shape; `TourPointPrimaryAction` remains an alias. Wire `progress.onPageChange` for clickable step dots (`activePage` is 1-indexed). Pagination dots render only when `progress.pages > 1`. Uncontrolled retained hosts reopen after Previous always, and after primary only for mid-series `Next` (`activePage < pages`); `Got it` / last-step `Done` stay collapsed like close / Escape.

### Fixed

- **`TourPoint` title font vs host Metropolis:** the title rule is now `.tour-point__title.tour-point__title:is(h2)` (specificity 0,2,1) so Mattermost `.app__body h2` cannot override `font-family: var(--font-family-body)`. Hosts can drop the `.app__body .anchored-tour-point h2` workaround after bumping.
- **`TourPoint` exit animation before dismiss callbacks:** close, Escape (when the event target is inside the card), and `primaryAction` / `secondaryAction` play the PopoverMenu-style scale/fade exit (`usePopoverTransition`, `--duration-quick`) and only then call their callbacks. A second dismiss while exiting is ignored. Escape is handled on the card root only (no window listener, no focus trap). Triangle and panel share a `tour-point__surface` so the arrow exits with the card; the pulsing tip stays on a fixed `tour-point__tip-pulse` at the tip origin so open/close scale does not drag it.
- **`TourPoint` pulsing tip stays put when collapsing:** the root’s `(0,0)` is the pointer tip. Closing to the pulsing-dot control no longer shifts the tip because the open card used to size the root. Hosts should position the root at the UI anchor (tip), not the card’s top-left. Markup adds a `tour-point__anchor` wrapper around the panel.
- **`TourPoint` card width with tip-anchored root:** panel uses `width: max-content` so copy still grows the card (the 0-wide tip root was resolving to `min-width` only).

### Changed

- **`TourPoint` body padding:** `var(--spacing-xxxs) var(--spacing-xl) var(--spacing-l)` (was `var(--spacing-m) var(--spacing-xl) var(--spacing-xl)`).
- **`TourPoint` pointer overlap:** the arrow sits 1px onto the panel on every `pointerPosition` so no hairline gap shows at the card edge.
- **`TourPoint` closed pulsing-dot hit area:** the open control is 32×32 (visual pulse remains 40×40).
- **`TourPoint` stacking:** root uses `z-index: var(--z-popover, 1200)` so a tip-positioned card clears page chrome; hosts can still override via `style` / `className`.
- **`TourPoint` Next / Previous focus:** after a mid-series step action’s exit, focus returns into the tip when the panel remounts for controlled `open` as well as uncontrolled retained hosts (so Escape and further keys keep working).
- **`SuggestionList` and `useSuggestionList` moved to `@mattermost/compass-proto`:** they were added after `0.1.0-alpha.32` and never published from this package, so there is nothing to migrate. The `components/suggestion-list` subpath and root exports are not in any compass-ui release.

## [0.1.0-alpha.33] - 2026-11-18

### Changed

- **`Dropdown` renders its own button:** the trigger no longer composes Compass `Button` (it was a quaternary medium button, so Button's padding and link-coloured hover won when that stylesheet loaded later). It is a `<button type="button">` with Dropdown's own padding, hover, active, focus and disabled styles. `--button-fg` overrides and the rule that flattened Button's label wrapper are gone. Default markup changes: Button's classes and the `button__label` span are no longer on the trigger. Props are unchanged (`size`, `padding`, `appearance`, `isOpen`, `leadingIcon`, `disabled`, and button attributes including `aria-*`).

### Fixed

- **Text at 72% opacity in `ThreadListItem`, `ThreadFooter` and `MessageActions`:** the `ThreadListItem` timestamp and reply count, the `ThreadFooter` last-reply text and the `MessageActions` button text were the center channel color at 64% opacity; they are 72%, the floor for text.
- **`MessageHeader` timestamp color:** the timestamp is the center channel color at 72% opacity (it was 56%), matching the design and the text opacity floor.
- **`MessageSeparator` reply count color:** the `reply-count` label is the center channel color at 72% opacity (it was the full center channel color), matching the design. The line is unchanged.
- **`ThreadListItem` long channel labels and the mention badge:** a long `channelLabel` now shortens with an ellipsis instead of running into the timestamp (the row keeps a gap between the two), and the mention badge uses the small size, a 14px circle nudged into the gutter's corner, so it no longer sits against the author name. The row's layout is otherwise unchanged.

### Added

- **`useAnchoredPopupPortal` `side` option and virtual anchors ([#258](https://github.com/mattermost/compass-design/issues/258)):** `side` (`auto` default, `above`, `below`) opens the popup on one side and never flips it, so it stays put as the page scrolls (a suggestion list above a composer); `maxHeight` is then the room on that side. The anchor ref now accepts any object with `getBoundingClientRect` (exported type `AnchoredPopupAnchor`), so a popup can be placed against a box that is not an element, such as a character inside a textarea. `Select`, `Combobox` and `DateRangePicker` behave as before.
- **`MessageActions` `jumpButtonProps`:** extra attributes for the Jump button in the `search-results` toolbar (typically `onClick` to open the message in its channel, or `data-testid`); `className` is merged and `aria-label` / `type` still win. Default markup is unchanged. Part of #264.

## [0.1.0-alpha.32] - 2026-11-13

### Fixed

- **`Modal` Escape no longer blocked by host listeners ([#247](https://github.com/mattermost/compass-design/issues/247)):** `closeOnEscape` is now handled on the dialog root's `onKeyDown` first, so a host `document` listener that calls `preventDefault` on every Escape (such as the webapp header search) can no longer stop the modal from closing. Escape that an inner widget or the modal's own `onKeyDown` already handled (`defaultPrevented`) is still ignored. The document listener stays as the fallback when focus is outside the dialog, and only the topmost modal reacts. A handled Escape now calls `preventDefault()`, so one Escape cannot close two modals and host listeners can tell it was consumed. `useModalFocus` returns `onDialogKeyDown` for custom dialogs; callers that ignore it keep the document-listener behavior. No markup change.
- **`DateRangePicker` Escape inside an open calendar:** closes the calendar and calls `preventDefault()` instead of also closing a parent `Modal`. No markup change.

## [0.1.0-alpha.31] - 2026-11-13

### Added

- **`StatusBadge` `--status-badge-offline-color` custom property:** overrides the `offline` glyph color so the badge can match sidebar, global header and other colored surfaces, alongside the existing `--status-badge-bg`. Falls back to the previous value, so default markup and appearance are unchanged.

### Changed

- **`StatusBadge` `size` gains `'large'` between `medium` and the old `large`, which is renamed `'x-large'` (breaking for hosts that passed `size="large"`):** `large` is now a 28px badge with a 28px glyph; the previous 32px badge (36px glyph) is `x-large`. Update `size="large"` to `size="x-large"` to keep the old rendering. Other sizes are unchanged.

- **`UserAvatar` status badge sizes and offsets:** 56–80px use `medium`, 96 and 120px use the new `large`, and 128px uses `x-large` (the old `large`). The badge also moves up/left on the larger avatars: right/bottom offset is now 1px at 80px (was 0), 0 at 96px, 3px at 120px (was -2px) and 2px at 128px (was -2px). Offsets are still to be confirmed against the Figma spec (#250).

## [0.1.0-alpha.30] - 2026-11-11

### Added

- **`--z-confirm-modal` (1060):** stacking token between `--z-modal` (1050) and `--z-menu` (1100) for a confirm opened over another modal. Matches the webapp's first stacked-modal step (+10). `ModalOverlay` still defaults to `--z-modal`; pass `zIndex="var(--z-confirm-modal)"` (or `1060`) on the confirm overlay. Nothing changes without it.

### Changed

- **`@mattermost/compass-icons` peer/dev dependency `^0.1.64` → `^0.1.65`:** picks up the new `power-sleep` icon. Hosts on 0.1.64 keep working with the caret range until they bump; install at least 0.1.65 to match this package's peer.

## [0.1.0-alpha.29] - 2026-11-11

### Changed

- **Z-index tokens now match the webapp scale (breaking for hosts that relied on the old values):** `--z-modal` 200 → 1050, `--z-tooltip` 300 → 1350, plus new `--z-menu` (1100) and `--z-popover` (1200); `--z-sidebar` is unchanged at 100. Portaled menus in `Select`, `Combobox` and `DateRangePicker` previously defaulted to a hardcoded 1000, which rendered behind the webapp's modal (1050); they now default to `var(--z-menu, 1100)`. Hosts that redefined `--z-modal` or passed `zIndex` keep working; remove the override if it only existed to match the webapp. `ModalOverlay` now stacks at 1050 by default. Only a few hosts read these tokens directly: a host layer that used `var(--z-modal)` or `var(--z-tooltip)` for its own stacking now sits higher, and a host that hardcoded 1050 to work around the old default can drop that and its `zIndex` override.

## [0.1.0-alpha.28] - 2026-11-10

### Added

- **`UserAvatar` `fallbackColor` `indigo` and `teal`:** two more initials backgrounds, `--color-indigo-500` and `--color-teal-700` (teal-500 is too light for white initials). They join the pool the name hash draws from.
- **`UserAvatar` `fallbackColor="charcoal"`:** a darker neutral initials background (`--color-neutral-900`).
- **`UserAvatar` sizes `36`, `50` and `128`:** three new `size` values, matching the webapp `Avatar` scale. `36` and `50` use the `small` status badge and `128` uses `large`, following the rule for neighbouring sizes. Existing sizes are unchanged.
- **`UserAvatar` forwards a `ref`:** the ref points at the root `div`, which exists for both the image and the initials fallback, so it works as a tooltip or popover anchor. Default markup is unchanged.
- **`UserAvatar` `status` variants:** `status` now also accepts `online`, `away`, `do-not-disturb` and `offline`, so every status renders at the badge size mapped from the avatar `size`. `true` still means `online`; omit it or pass `false` for no badge. New optional `statusLabel` (and `StatusBadge` `label`) sets the badge's accessible name, which defaults to the status value. The badge ring change under Changed applies to existing status avatars at 56–80px.
- **`SegmentedControl`:** a single-select option group for a short exclusive set (search modes, a compact filter, a form choice). `options` take `key`, `label` (translated nodes), an optional leading `icon`, `disabled`, and `buttonProps`. `value` / `onChange` control the selection. `role` is `tablist` (default: arrow keys move focus; Enter, Space, or a click selects; the host owns the panel; leaving the group puts the tab stop back on the selected segment) or `radiogroup` (arrow keys move the selection). Alt, Ctrl, and Meta with an arrow, Home, or End are left to the browser. A click, Enter, or Space on the segment that is already selected does not call `onChange`. In forced-colors mode the selected surface keeps a system Highlight outline. `size` is `small` (default) or `medium`, matching Button: small is 12px text with a 12px icon, medium is 14px text with a 16px icon. The track hugs its segments and uses an 8% center-channel fill, with no border. A center-channel surface with elevation 1 slides to the selected segment (`--duration-quick`); label color changes immediately, and reduced motion skips the slide. Unselected segments use a 4% center-channel fill on hover and keyboard focus, and the label moves from 75% to 88% opacity. Pass `aria-label` or `aria-labelledby` on the group.
- **`AdminPanel` / `AdminPanelHeader` header click-to-toggle:** when `expandable`, a pointer click on the title, subtitle or empty header area now toggles the panel through the same path as the expand button (`onToggleExpand` on `AdminPanelHeader`, `onExpandedStateChange` and the uncontrolled state on `AdminPanel`), restoring parity with the webapp's `AdminPanelTogglable`. Clicks on the header actions area (Switch, Button, `headerActions`, the expand button), on interactive elements anywhere in the header (links, buttons, inputs, `[role="button"]`, `[tabindex]`, …), and on a menu or calendar those actions portal outside the header do not toggle, and clicks a descendant already handled with `preventDefault()` are skipped. The expand button stays the only keyboard / accessible control. Expandable headers get a new `admin-panel-header--expandable` class (`cursor: pointer` and a subtle hover background); non-expandable markup is unchanged.
- **`Modal` `headerLeading` / `ModalHeader` `leading`:** optional content in the title position, left aligned and vertically centered with the close button. It is not wrapped in the heading and does not get heading typography, so a control keeps its own styles. `title` stays the accessible name and is visually hidden, the same as `hideTitle`. The subtitle is omitted while the slot is set. `showBackButton` still renders before the slot. `hideTitle` without the slot is still the close-only header, and `headerSlot` is unchanged. Nothing changes without the prop.
- **`ChannelSidebarItem` `customStatusLabel`:** optional visually hidden description of the custom status (for example "🌴 Out of office"), read with the row name. The emoji stays `aria-hidden`, so screen readers get the status without a tooltip or an extra tab stop. Accepts translated nodes. Rendered for direct messages and custom leading visuals, like `customStatusEmoji`. Nothing changes without it.
- **`Tooltip` emoji:** new optional `emoji` and `emojiSize` (`inline` | `large`, default `inline`). `inline` puts a 12px emoji beside the label; `large` stacks a 40px emoji above it, for a custom status. The emoji is decorative (`aria-hidden`), so the label must say what it means, and it replaces `icon` when both are passed. Matches the Figma Tooltip `Show icon` variants (None / Inline / Large), except that Figma's Large emoji is 44px and the closest `Emoji` size is 40px. Nothing changes without `emoji`.
- **`ChannelSidebarItem` custom `leadingVisual` and `trailingVisual`:** `leadingVisual` now also accepts a `ReactNode` that replaces the built-in glyph (strings keep selecting the built-in types). It renders in a fixed 24px icon column so the label stays aligned, and provides the 16px icon size via context so `<Icon glyph={...} />` needs no `size`. New optional `trailingVisual` renders before the mention badge / menu button in a fixed 24px column; it is status-only and, like the mention badge, fades out on hover / focus on rows with the overflow menu. `status` styling is independent of both. Custom visuals get the overflow menu like channel rows. Default markup is unchanged.
- **`ChannelSidebarItem` actions and collapsible parent rows:** new optional `actions` replaces the built-in overflow menu with your own controls (for example an `IconButton`) at the right edge. `actionsReveal` is `hover` (default, like the menu: the badge and `trailingVisual` give way) or `always` (visible, slightly dimmed, at rest; the badge and `trailingVisual` stay beside it), and `actionsOpen` keeps them revealed while a menu opened from them is open. `hideMenu` hides the built-in menu without adding actions. Setting `expanded` turns the row into the parent of a collapsible group: a chevron toggle appears in the left gutter on hover / focus with `aria-expanded`, `aria-controls` (`controlsId`), `onExpandedChange`, `toggleLabel` (one name for both states, default "Toggle"; `aria-expanded` carries the state) and `toggleButtonProps`. The group's list and collapse animation stay with the host. Nothing changes without these props. New `AgentsSidebar` story shows the pattern.
- **`Select` and `Combobox` field messages:** both take `message` and `messageTone` like `TextInput`. The message renders under the field, is linked to the trigger or input with `aria-describedby` (merged with any `aria-describedby` you pass), and, with the default error tone, marks the field invalid (`aria-invalid`). `Select` also takes `required` (`aria-required`) and `aria-describedby`, as `Combobox` already did. Nothing changes without these props.
- **`DateRangePicker` `label` prop:** a floating label inside the field, like `TextInput`, `Select` and `Combobox`. It floats to the top edge when the picker is open or has a value, and it names the trigger for assistive technology through `aria-labelledby`. Accepts translated nodes. Without `label` nothing changes.
- **Opacity tokens:** the foundation opacity scale is now emitted as CSS variables, `--opacity-4` … `--opacity-100` (4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 100). Compose them with theme RGB variables, e.g. `rgba(var(--center-channel-color-rgb), var(--opacity-32))`.

### Changed

- **`UserAvatar` automatic fallback colours:** with `charcoal`, `indigo` and `teal` added, the name hash now picks from eleven colours instead of eight, so an avatar without `fallbackColor` can change colour on upgrade (the same name still always gets the same colour). Pass `fallbackColor` to pin one. Default markup changes only in the colour modifier class. Tests that assert a fallback colour class for a given name need updating.
- **`UserAvatar` falls back to initials when the image fails:** a `src` that errors now shows the initials avatar instead of a broken image, and sets `data-image-failed="true"` on the root so hosts can tell. A new `src` is tried again, and your `onError` still runs. Default markup is unchanged until an image fails. The fallback is named by `alt` and takes its initials from `name`, which defaults to `alt`, so pass `name` when `alt` is not the person's name.
- **`UserAvatar` lazy-loads its image:** the `<img>` now has `loading="lazy"` by default, as the webapp `Avatar` does. Default markup changes (a new attribute on the image). Pass `loading="eager"` to opt out.
- **`UserAvatar` badge ring at 56–80px:** the `medium` status badge box is now 20px, the size of its glyph (was 24px), so the 2px ring is gone, and its offset is `0` instead of `-2px` so the badge stays in place. Default markup changes: every status badge inside `UserAvatar` gains a `user-avatar__badge` class. Only the badge inside `UserAvatar` changes; `StatusBadge` on its own is unchanged.
- **`ChannelSidebarItem` `customStatusEmoji` accepts a `ReactNode`:** the prop was `string`; it now also takes a node, so the emoji can carry a tooltip trigger. Strings render as before. Hosts that read the prop's type, for example to wrap `ChannelSidebarItemProps`, now see `ReactNode`.
- **`DateRangePicker` trigger role is now `combobox`:** the trigger was `role="button"`, which cannot carry `aria-required`, so `required` was not exposed. It is now `role="combobox"` (still `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`), which supports `aria-required`. Hosts and tests that query the trigger with `getByRole('button', …)` must switch to `combobox`. Props are unchanged.
- **`DateRangePicker` header shows a 3-letter month:** the header reads "Sep 2026" instead of "September 2026". New optional `shortMonthNames` prop (twelve strings) overrides it; when you pass your own `monthNames` without it, the header keeps using your full names, so translations are never cut mid-word. The day grid's accessible name still uses the full `monthNames`.
- **`DateRangePicker` popover spacing:** the calendar popover padding is now `var(--spacing-s)` (was `--spacing-l`), its width is derived from the day size (seven day columns plus padding, about 262px) instead of a fixed 340px, the month title is Heading 100 in the body font (14px/20px semibold, was 16px/24px Metropolis) so it is not truncated at the narrower width, and the built-in Today button is a `compact` `Button`.
- **`EmptyState` no longer paints a background:** the root dropped its default `background-color: var(--center-channel-bg)`, so it takes on whatever surface it is placed on (card, panel, modal body, tinted page) and consumers no longer need a `background: transparent` override. Layout rules are unchanged. Hosts that relied on the center-channel fill should set it on the wrapper. (#191)
- **`IconButton` count badge line-height:** `small` (14px → `--line-height-75`, 16px) and `large` (18px → `--line-height-100`, 20px) now use the line-height tokens instead of fixed pixel values, so the count's line box is 2px taller. `x-small` and `medium` are unchanged. Markup is unchanged.
- **`ImagePreview` show-icon line-height:** 15px → `--line-height-75` (16px), so the "Show image preview" row, and any card that contains it such as `LinkPreview`, is 1px taller. Markup is unchanged.
- **`ThreadFooter` last-reply time:** padding `4.5px 10px` → `4px 8px` (`--spacing-xxxs` / `--spacing-xs`) and line-height 15px → `--line-height-75` (16px). The height stays 24px and the element is 4px narrower.
- **`ThreadFooter` reply button markup:** the reply count is now rendered directly in the `Button` label instead of inside an extra inner `<span>`. `Button` already applies the same font, size and line-height, and the rendered size is unchanged.

### Fixed

- **`DateRangePicker` label follows review feedback:** the floating label is positioned with `inset-inline-start`, so it follows the calendar icon in RTL; it floats while the trigger has keyboard focus, so the placeholder is visible; and its resting colour is 72% opacity (labels are not covered by the placeholder exemption). A trigger with no `label`, `aria-label` or `aria-labelledby` is named by its value or placeholder text (`aria-labelledby` points at it; when both are empty the trigger takes `dialogLabel`, "Date picker", as its `aria-label`), since a `combobox` does not take its name from content as `button` did. That text is a date format hint, not the field's purpose, so pass `label` or `aria-label`. The `onFocus` and `onBlur` props are now called (they were typed but ignored).
- **`DateRangePicker` range fill no longer stacks:** each in-range day painted its 12% fill twice (cell background plus a `::before` bleeding 1px into its neighbours), so the selection looked darker where they overlapped. The range now uses one opaque fill (`color-mix` of `--button-bg` over `--center-channel-bg`) painted once.
- **Controls no longer flash when moving between neighbours (#184):** `IconButton`, `Button`, `TileButton`, `CardButton`, `Chip`, `Combobox`, `Dropdown`, `EmojiButton`, `FieldClearButton`, `MoreUnreadsBanner`, `PaginationDots`, `PasswordInput`, `ReactionButton`, `ReactionsRow`, `RightSidebarHeader`, `Tabs`, `AttachmentCard`, `MenuItem`, `ChannelInfoMsgHeader` and `DateRangePicker` had two transition-related flashes.
  - **State fade:** a `background-color` / `color` transition on the base state crossfaded fills when `toggled` / `selected` / `active` changed, so a toggled button and its peer faded in opposite directions. These fades now run only on `:hover` / `:active` of a plain control. Toggle controls (`TileButton`, `ReactionButton`, the `ReactionsRow` acknowledge button and `DateRangePicker` days, all of which set `aria-pressed`) have no hover fade, so turning one on or off while the pointer is over it switches instantly in both directions. `IconButton`, `EmojiButton`, `Tabs`, `MenuItem`, the `RightSidebarHeader` action and `ChannelInfoMsgHeader` tabs have no fades at all (hover and press snap): their active state can change while the pointer is over them, and a hover fade cannot be limited to controls whose active state never changes.
  - **Focus ring fade-out:** a resting 0%-opacity outline with an `outline-color` transition made a ring fade out on the control that lost focus whenever a host reset such as `*:focus { outline: none }` (as in the Mattermost webapp) loaded after Compass. Controls now have no resting outline and no outline transition; the ring is drawn only under `:focus-visible` (new internal `focus-ring` Sass mixin). With such a reset the keyboard ring also stays visible, because the `:focus-visible` rule now outranks it.
  - **Keyboard ring fade-in kept:** the ring still fades in on `:focus-visible` (150ms, a keyframe animation; none under `prefers-reduced-motion`), but nothing animates when focus leaves.
  - **Host-drawn focus rings suppressed:** under a host reset such as `*:focus { outline: none }`, the Compass ring on `TileButton`, `CardButton`, `EmojiButton`, `ReactionButton`, `ReactionsRow`, `Tabs`, `PaginationDots`, `MoreUnreadsBanner` and `AttachmentCard` was previously suppressed while focused, so a host's own focus indicator (the webapp's `.a11y--focused` box-shadow) was the only ring. The `:focus-visible` rule now outranks that reset, so these controls also reset `box-shadow` to their own value in every state, including after focus leaves (the webapp leaves `.a11y--focused` on the element until the next keyboard focus). No `!important`: the rule's specificity (0,3,0) beats a host `.a .b` shadow rule. The same applies to `border-radius`, which `.a11y--focused` also sets (`4px`) and which overrode, for example, the `PaginationDots` pill radius; `IconButton` gets the same radius protection. This keeps Compass's ring the only indicator. A host rule with an ID in its selector can still win; add those controls to it.
  - **Keyboard focus shows the hover appearance:** on `IconButton`, `EmojiButton`, `Tabs` and the `Button` emphases that have no fill at rest (`quaternary`, `dim` and `link`, including destructive and inverted), `:focus-visible` now also applies the hover fill and icon/label colour (and the `EmojiButton` emoji scale), so the ring is additive to the hover state.
  - **`RightSidebarHeader` action button is now a dim `Button`:** the built-in `actionLabel` action (Follow, Following, Filters) renders a `Button` with `emphasis="dim"`, `size="small"` and `compact` instead of a hand-styled `<button>`. The props are unchanged; the element gains the `Button` classes and keeps `aria-pressed` and the `right-sidebar-header__action` class. It picks up the shared focus ring, the hover fill on keyboard focus, and host-ring protection, and its active state (`actionActive`) keeps the filled look.
  - **Pagination dots ring:** the focus ring offset is `0`.
  - **Behavior change:** hover-out now snaps instead of fading. Hosts can drop a `transition: none` workaround for `[class*="_icon-button_"]`.
- **`Select` trigger keeps its height when it has no text:** with a floating `label` and no `placeholder` or value, the trigger's text span was empty, so the trigger collapsed to 32px inside the 40px field and the chevron sat about 4px above centre (and the clickable area was 8px short). The trigger now has the same minimum height as the field in every `size`. Markup is unchanged.
- **`Tabs` underlined appearance shows the active underline again:** the base tab rule's `:not()` pair (added to keep the host border-radius off the tab) raised its specificity above the active tab's underline colour, so the 2px underline under the active tab stayed transparent. The active rule now carries the same `:not()` pair and wins by source order. Markup is unchanged.
- **Floating labels no longer clip descenders at rest:** in the `medium` size, the resting label of `TextInput`, `TextArea`, `PasswordInput`, `Select` and `Combobox` was 14px text in a 16px line box with `overflow: hidden`, so the bottoms of letters like g, y, p and q were cut off until the label floated. The resting label now uses the 20px line height that matches its 14px size (`--line-height-100`). The label is vertically centred, so it does not move. `small` and `large` already matched.
- **`DateRangePicker` trigger has an accessible name:** the props type already extends the input attributes, but `aria-label`, `aria-labelledby`, `aria-describedby` and `required` were silently dropped, so the `role="button"` trigger had no name beyond its date text. They now reach the trigger (`required` sets `aria-required`). Use `label`, `aria-label` or `aria-labelledby` to name the field.
- **Chevrons line up across `Select`, `Combobox` and `DateRangePicker`:** the date picker's chevron used a 16px slot with no right margin (16px from the field edge), while `Select` and `Combobox` used a 12px slot with a 4px margin (20px). All three now use the 12px slot and the same 20px inset. The `Combobox` row also fills its field height, so its chevron and clear button no longer sit 1px high. Markup is unchanged.
- **`Chip` / `ChipGroup` keys leaking to host dialogs and forms:** Delete, Backspace, Enter and Space that remove a chip, and the arrow, Home and End keys that move between chips in a `ChipGroup`, now also stop propagating, so a surrounding modal no longer confirms and a host key listener no longer submits on the same press. This includes the chips in a multi-select `Combobox`. Keys a chip doesn't act on still bubble: Tab, Escape, removal keys on a chip without `onRemove`, any key in a disabled `ChipGroup`, and a key the `onKeyDown` prop already prevented. Capture-phase listeners and native listeners on ancestor elements still run first, so those hosts keep their own guard. `onKeyDown` still runs before the chip's own handling. Markup is unchanged.

## [0.1.0-alpha.27] - 2026-11-03

### Added

- **`EmptyState` `titleLevel` / `descriptionAs`:** optional. `titleLevel` (`1`–`6`, default `2`) sets the heading level of the title so it can fit the surrounding heading outline, for example `3` in a modal body. `descriptionAs` (`'p'` or `'div'`, default `'p'`) lets a description that contains block content use a `div`, since a `<p>` can't hold paragraphs or lists. Defaults match the current markup.
- **`EmptyState` `actionSlot`:** optional `ReactNode` for the action area, for controls `action` can't describe, such as a menu trigger, a split button or a permission-gated control. Rendered below the description, after `action` when both are set. The action area wraps and is spaced with a small gap. Without it the markup is unchanged.

### Changed

- **`EmptyState` width in shrink-to-fit parents:** the root's `min-width` floor is replaced by inline-size containment (`contain: inline-size` with `contain-intrinsic-inline-size`). In a parent that sizes to its content (flex or grid centering) the component still falls back to 240px instead of collapsing to its padding. In a parent with a definite width the size is unchanged, and a parent narrower than 240px is no longer forced to overflow (the fallback is also capped at the viewport width, and a flex or grid item can shrink below it), so hosts no longer need `--empty-state-min-width: 0` for that case. The variable still overrides the fallback width; it now sets the width used when the parent sizes to content, not a minimum. Markup is unchanged.

## [0.1.0-alpha.26] - 2026-11-02

### Added

- **`Combobox` `submitOnEnter`:** opt-out (default `true`). When `false`, Enter with the menu closed is prevented and stops propagating, so it can't submit a surrounding form. Default behavior is unchanged.

### Changed

- **`EmptyState` text width:** the title and description block is now capped at `max-width: 480px` (centered), so line length stays readable in wide views. Narrower containers are unaffected, and markup is unchanged.

### Fixed

- **`Combobox` Enter with the menu open submitting a surrounding form:** with no row to pick (no matches, empty or loading message), Enter is now handled and stops propagating, so it no longer submits a form or reaches host key listeners. An Enter that commits IME composition is left alone and no longer picks the highlighted row.

## [0.1.0-alpha.25] - 2026-10-30

### Added

- **`RightSidebarHeader` root attributes:** the header now accepts the root `<div>`'s HTML attributes (`data-testid`, `id`, `aria-*`, etc.), spread onto the root with `className` merged. Existing usage is unchanged.
- **`RightSidebarHeader` `onSecondaryTitleClick` / `secondaryTitleButtonProps`:** optional. When set, the secondary title (e.g. the parent channel of a thread) renders as a button. It looks the same at rest and shows a dim background on hover. Without it the markup is unchanged.
- **`RightSidebarHeader` `actions`:** optional `ReactNode` slot for custom controls (icon buttons, a Filters button with popover, etc.) in the header actions region, rendered after `actionLabel` and before the expand / pop out / close buttons. `actionLabel` / `onActionClick` / `actionActive` are unchanged.
- **`PasswordInput` `revealable`:** opt-out prop (default `true`) that hides the show/hide button for secrets that should stay masked, such as System Console API keys. The input stays `type="password"`, and `revealed`, `defaultRevealed` and `onRevealedChange` are ignored. Default markup is unchanged.
- **`Dropdown` `padding="default"`:** the third Figma padding (alongside `tight` and `compact`), with the roomiest inset at `x-small`, `small`, `medium` and `large`. Existing values and the default (`tight`) are unchanged.

### Changed

- **`RightSidebarHeader` secondary title contrast:** text is now 72% opacity (was 56%) to meet the text contrast floor. Applies to both the plain-text and button variants.
- **`RightSidebarHeader` back button:** now uses the `arrow-left` glyph instead of `arrow-back-ios`. Accessible name and props are unchanged.

### Fixed

- **`ModalHeader` `showBackButton` stretching the header from 80px to 92px:** the built-in back `IconButton` (40px) now uses the same negative vertical margin as the close button, so the title row stays at the 28px title line height with or without it. It also takes a `-12px` left margin, mirroring the close button's right margin, so the arrow aligns with the content edge. The back button gets a `modal-header__back` class; `backButtonProps.className` is still merged.
- **`AdminPanelFooter` opaque background bleeding past `AdminPanel` rounded corners:** the footer root no longer paints `background: var(--center-channel-bg)`, matching `AdminPanelHeader`. The panel's own background and `border-radius` provide the fill, and the top border still separates the footer. Previously the square fill showed through the bottom corners when a host set the panel to `overflow: visible`. Markup is unchanged. Hosts can drop local footer rounding or clipping workarounds.
- **`Dropdown` `padding="compact"` now matches Figma at every size:** compact was only styled for `medium`, so `x-small`, `small` and `large` rendered the same as `tight`, and `medium` used a 6px vertical / 8px inset (32px tall). Compact now follows the Figma insets: `x-small` 2px vertical / 6px left / 4px right, `small` 4 / 8 / 6, `medium` 4 / 10 / 8 (28px tall) and `large` 4 / 12 / 8. `tight` is unchanged, so the compact sizes now have usable inset options (#159): at `x-small` compact is 20px tall and `default` 24px; at `small` compact is 24px and `default` 32px, lining up with 24px and 28px controls.
- **`Dropdown` gap between the label and the chevron:** it was 4px at every size, looser than Figma. It is now 0px at `x-small`, `small` and `medium`, 2px at `large` and 3px at `x-large`. Markup is unchanged.
- **`Dropdown` long labels did not truncate:** the label kept its full `nowrap` width and the trigger overflowed its container. The label now ends in an ellipsis, and the root, trigger and content can shrink to the space the host gives them (the root has `min-width: 0; max-width: 100%`). The rule meant to make Button's label wrapper `display: contents` targeted an unhashed class that never matched the CSS-module name, so it now matches by position. Short labels size as before and markup is unchanged. Hosts can drop `[class*='dropdown__…']` overrides.
- **`EmptyState` collapsing to its padding in shrink-to-fit parents:** inside a flex or grid parent that centres its child, the root's `width: 100%` contributes no intrinsic size and SimpleBar's content is out of flow, so the component shrank to its padding. The root now has `min-width: min(240px, 100vw)` as a floor. In full-width parents the size is unchanged, and markup is unchanged. The floor follows the viewport, not the parent, so a host narrower than 240px should set `--empty-state-min-width: 0` to let it shrink; any other length overrides the floor. Hosts can drop local `min-width` or fixed-width wrappers.
- **`TileButton` label inset varied with the containing block:** the label's side padding was a percentage clamp (8–16px) that resolved against the containing block, not the tile, so it changed with root padding (#143). It is now the `--spacing-xs` token (8px) at every width. `--tile-button-padding-inline` still overrides it, and markup is unchanged.
- **`IconButton` with `count` stuck at a fixed width when `padding="compact"`:** the size and compact-padding square (for example 28×28 at `size="small"`) out-specified the count modifier's `width: auto`, so the count label was cramped against the icon. Count buttons now size to their content at every size, compact or default; height is unchanged. Markup is unchanged. Hosts can drop local `width: auto` overrides.
- **`Combobox` keys leaking to host dialogs and forms:** Enter that selects a row and Escape that closes the menu now also stop propagating past the input, so a surrounding modal no longer closes and a form no longer submits on the same press. Enter and Escape on a closed menu still bubble. Host listeners in the capture phase still run first, so those hosts keep their own guard. `onKeyDown` still runs, with `event.defaultPrevented` set as before.
- **`Combobox` losing focus on presses inside the menu:** a press on the menu's padding, scrollbar, or empty or loading message no longer moves focus off the input while the menu stays open, so the next key still reaches the input. Text fields inside a custom `emptyMessage` or `loadingMessage` can still take focus. Row clicks are unchanged.
- **`Combobox` clear button Enter:** Enter on the focused clear button now clears once, returns focus to the input and doesn't propagate, so it no longer submits a surrounding form. `clearButtonProps.onKeyDown` still runs after it. Markup is unchanged.

## [0.1.0-alpha.24] - 2026-10-28

### Changed

- **`Combobox` no longer opens its menu on focus:** Tab focus, `autoFocus`, focus returned after a dialog closes and focus handed back by the clear button leave the menu closed, with `aria-expanded="false"` and no `aria-activedescendant`, following the WAI-ARIA combobox pattern. The menu still opens on pointer press, typing, and ↓ / ↑. Select-all of the label on focus is unchanged, and is now cancelled if the user types, navigates or leaves before it runs. ↑ on a closed menu opens it with the last option highlighted.
- **`Combobox` `openOnFocus`:** new opt-in prop (default `false`) that restores opening the menu on focus, for hosts that relied on it (for example a popover search that opens on mount with `autoFocus`).

## [0.1.0-alpha.23] - 2026-10-27

### Added

- **`ProgressBar` `decorative`:** opt-in prop (default `false`) for bars that are purely visual, such as rows in a bar chart. It renders `aria-hidden="true"` and omits `role`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-label` (also clearing any of those passed through), so a screen reader doesn't announce a misleading percentage; put the accessible text on the surrounding element. Default markup and existing props are unchanged.

### Fixed

- **`Dropdown` label, icons and chevron rendered link-blue:** since `Button` moved its foreground to `--button-fg` (alpha.15), the quaternary emphasis that `Dropdown` uses sets `--button-fg` to `--link-color`, so `Dropdown`'s own `color` no longer reaches the label or icon slots. `Dropdown` now sets `--button-fg` (`--center-channel-color`, or `--sidebar-text` for `appearance="inverted"`) with enough specificity to win regardless of stylesheet order. Markup is unchanged.
- **`Toast` action button, `GlobalBanner` action button, `ThreadFooter` reply/follow buttons:** same cause as `Dropdown` above. These buttons set `color` on a `Button`, so the root text had the correct colour (white or grey), but the label and icon stayed link-blue. They now set `--button-fg`. Markup is unchanged.

## [0.1.0-alpha.22] - 2026-10-26

### Added

- **`ModalOverlay`** (`@mattermost/compass-ui/components/modal`): the modal scrim as a component. Wrap `Modal` in `<ModalOverlay open={open} onClose={handleClose}>` and it portals to `document.body` (or `container`; `container={null}` renders nothing until the node exists), locks body scroll while shown (ref-counted across compass-ui copies on the page and per document, so a popout window or iframe `container` locks its own body; pads the body by the scrollbar width so the page doesn't shift; `lockScroll={false}` to opt out), closes on backdrop press (a press that starts inside the dialog does not), and stays mounted for `--duration-quick` after `open` becomes false, with `modal-overlay--exiting`, before it unmounts and calls `onExited` (not called if the overlay itself unmounts mid-exit). The scrim stacks at `--z-modal` (200) by default; pass `zIndex` or redefine `--z-modal` when host chrome sits higher. `modalOverlayStyles` hosts that set no z-index now get the same default. `zIndex` and `style` are host inputs (`style` wins, so a staged overlay can set `position: 'absolute'`). Escape and focus stay on `Modal`. `modalOverlayStyles` stays exported for hosts that already position their own node.
- **`Combobox` input pass-through:** extra native input attributes (`data-*`, `aria-describedby`, `aria-errormessage`, `aria-labelledby`, `autoFocus`, `tabIndex`, `style`, …) and `onFocus`, `onBlur` and `onKeyDown` now go on the `<input role="combobox">`, the element the ref targets; `className` stays on the root. Attributes `Combobox` owns (`role`, `type`, `value`, `autoComplete`, `spellCheck`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-autocomplete`, `aria-busy`, plus `aria-invalid` and `aria-required`, which come from `invalid` and `required`) aren't in the type and win at runtime, and a host `aria-describedby` is kept. The handlers run after `Combobox`'s own, so `onKeyDown` can read `event.defaultPrevented` to tell whether `Combobox` handled the key (arrows, Enter on a row, Escape closing the menu, Backspace removing a chip). New `required` prop sets `aria-required="true"` with no native `required`, so the browser doesn't validate and `multiple` mode can still submit once chips are picked. New exported type `ComboboxOwnedInputProps`. Default markup is unchanged.

- **`ProgressBar` `decorative`:** opt-in for bars that are purely visual, such as rows in a bar chart where width is relative to the largest value rather than progress toward a goal. It renders `aria-hidden="true"` and omits `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-label`, so the surrounding row carries the accessible text. Default is `false`; default markup, `value`, `size`, `semanticColors`, `indeterminate` and `aria-label` are unchanged.

### Fixed

- **`TextInput`, `TextArea`, `SearchInput`, `PasswordInput`, `Combobox` whole-page restyles:** the rule that hides the placeholder under a resting floating label paired `:has()` with `::placeholder`, which Chromium can't scope, so with any of these components' styles on the page, every DOM change restyled the whole document. In the Mattermost webapp with a plugin that ships them, typing in the message box spent 36–50 ms restyling per keystroke. The rule now uses a sibling combinator (the label always precedes the input) with the same specificity; the placeholder is hidden in the same cases as before, and the markup is unchanged. A test now fails on any component selector that pairs `:has()` with `::placeholder` or `::file-selector-button`.
- `Combobox` Storybook controls (`size`, `disabled`, `invalid`, `leadingIcon`, …) for the `MultiSelect`, `MultiSelectManyLongChips`, `AsyncMultiSelect`, `Creatable`, `Clearable`, `CreatableMultiSelect`, `PlacementNearBottom`, and `InsideOverflowClip` stories (each defined its own `render` with no args parameter, so Controls panel changes never reached the rendered component).
- **`TourPoint` footer button:** the label and chevron rendered white on the button's white background. The override now sets `--button-fg` (which `Button` reads for its label and icon) instead of only `color`, so they use the panel color again.
- **`Combobox` invalid + focused border:** the outer ring was 2px, thicker than the 1px focus ring everywhere else (standard focus, and `TextInput`/`Select` invalid + focused). Now 1px, matching those.
- **`Combobox` chip left inset:** with `multiple` chips, the field's left padding stayed at the text inset (8–16px depending on size) while the top/bottom padding was tightened to fit the chip row (6–8px), so the first chip sat with uneven clearance — more on the left than above/below. The left inset now matches the top/bottom padding when chips are present (skipped when a leading icon sets its own start indent).

## [0.1.0-alpha.21] - 2026-10-22

### Added

- **`TeamAvatar` `variant`:** `'sidebar'` (default) keeps the current interactive, sidebar-colored look. `'menu'` is a decorative variant for menu rows and other surfaces on `center-channel-bg` — no pointer cursor, no hover outline or border, hidden from assistive tech, `state` and `badge` are ignored, and the initials fallback uses center-channel colors so it stays legible on light-sidebar themes.
- **`--menu-item-label-gap`:** optional custom property on `MenuItem` for the gap between the label and a below-position secondary label (default `--spacing-xxxs`, 4px). Slash command rows set it to `--spacing-xxxxs`.
- **`ComboboxOption` `leadingTeamAvatar`:** `{ src?, initials?, alt? }` renders a 24px `TeamAvatar` (`variant="menu"`) as the leading visual of a list row, for team pickers. With neither `src` nor `initials`, the fallback shows the first two letters of `label`. List rows only — chips don't render it; `leadingVisual` and `leadingAvatar` take precedence.

### Changed

- **BREAKING: `ActionButton` renamed to `TileButton`.** The other button components are named for how they look (`IconButton`, `CardButton`, `EmojiButton`, `ReactionButton`); `TileButton` describes the stacked icon-over-label tile, and avoids confusion with the "action buttons" on integration post actions and interactive dialogs. Update imports from `@mattermost/compass-ui/components/action-button` to `@mattermost/compass-ui/components/tile-button`, and the `ActionButton`, `ActionButtonProps` and `ActionButtonAsChildProps` names to `TileButton`, `TileButtonProps` and `TileButtonAsChildProps`. The Storybook title is now `Components/Actions/Tile Button`. No alias for the old name is provided.
- **BREAKING: `TileButton` `active` renamed to `toggled`.** Matches `IconButton` and `EmojiButton`, where `toggled` sets `aria-pressed` and the toggled visual. Behavior is unchanged: omit the prop for a plain action, and it is still not available with `asChild`. Unlike `IconButton` and `EmojiButton`, there is no appearance-only `active` prop.
- **`TileButton` CSS:** class names are now `tile-button*` (was `action-button*`), the toggled modifier is `tile-button--toggled` (was `action-button--active`), and the host override for label side padding is `--tile-button-padding-inline` (was `--action-button-padding-inline`).
- **`TileButton` label contrast:** the resting label is now 72% center-channel (was 64%) to meet the text opacity floor. The icon stays at 64%. Hover, pressed, toggled and destructive states are unchanged.
- **Popover container radius:** `PopoverMenu` (and so the `Combobox` and `Select` menus), `EmojiPopover`, `ProfilePopover` and the `DateRangePicker` calendar popover now use `--radius-m` (8px), up from `--radius-s` (4px), matching `PopoverNotice`.
- **`ShortcutTag` in a `MenuItem` trailing slot:** keyboard shortcuts there now render as plain text — no chip background, no padding, regular weight, 72% center-channel color — with a 4px gap between keys in a `ShortcutTagGroup`. They follow the row's color on destructive rows. `ShortcutTag` elsewhere is unchanged.
- **`MenuItem` trailing slot height:** the trailing slot is a fixed 24px box centered on the row, so a trailing item taller than the label line overflows it instead of growing the row and pushing the label down.
- **`PopoverMenuScroll` padding:** the menu's 8px top and bottom padding now lives inside the scroll region (and moves to it when a `PopoverMenu` contains one), so rows scroll under the border instead of stopping 8px short, and the scrollbar runs the full height. `maxHeight` now includes that padding, which makes `Combobox` and `Select` lists 16px shorter than before but keeps them within `maxHeight` plus the 2px border. Menus without a scroll region are unchanged.

### Fixed

- **`MenuItem` leading slot:** the slot padded every visual by 4px, which is correct for a 16px icon (24px box, matching the label line) but turned a 24px user or team avatar into a 32px box. The label then sat lower than it does on icon rows. The slot is now a 24px minimum with the visual centered inside it, so a 24px avatar shares that box and the label stays aligned. Taller visuals still grow the row and keep the label vertically centered.

## [0.1.0-alpha.20] - 2026-10-21

### Added

- **`Button` `emphasis="dim"`:** muted center-channel label with a transparent surface and a light hover fill — for quiet toolbar / view-header actions (e.g. Properties, Filter, Sort).
- **`Button` `compact`:** optional denser padding (default `false`). On `small`, padding is `6px 10px` (28px tall) with a 6px icon/label gap. On `x-small`, compact only tightens horizontal padding (8px → 6px) and keeps the 24px height / 4px gap. No-op on `emphasis="link"` (padding stays `0`).

### Changed

- **`Button` `x-small`:** horizontal padding reduced from 12px to 8px; icon/label gap set to 4px (stays 24px tall).
- **`Button` `large`:** icon/label gap increased from 8px to 12px (compact: 10px) so it scales with the 20px icon.
- **`Button` leading/trailing slots:** accept any React node (icons, badges, custom markup), not only Icon elements.
- **`ActionButton` width:** the default width is now 108px, up from 88px, to leave room for longer labels. Hosts that set their own width keep it, but it is now bounded: never below 64px (`min-width`) and never wider than the container (`max-width: 100%`).

### Fixed

- **`ActionButton` long labels:** the label no longer forces a single line. It wraps to two lines (centred, balanced), clamps with an ellipsis after that, and breaks a single over-long word, so translated labels stay inside the button. The button also shrinks when its container is narrower than its width, down to a minimum of 64px, and never grows to fill it. Side padding moves from the button to the label and eases from 16px (at 88px wide or more) to 8px (at 64px) so narrow buttons wrap less; hosts can set `--action-button-padding-inline` to override it. Host `padding-left` / `padding-right` overrides on the button now add to the label padding instead of replacing it. The icon stays top-aligned across a row. The full label remains in the DOM, so the accessible name is unchanged.

## [0.1.0-alpha.19] - 2026-10-20

### Added

- **`Modal` `manageFocus`:** set `false` when the host owns focus (e.g. a floating-ui focus manager) to turn off initial focus, the Tab trap and focus restore. The modal still joins the modal stack, so modals below it stay inert, and Escape still follows `closeOnEscape`. Initial focus and restore use the value at mount; the Tab trap follows later updates (so a host `enforceFocus` prop can toggle). Default `true` keeps the current behavior.
- **`modalOverlayStyles`** (`@mattermost/compass-ui/components/modal`): class names for a host-rendered overlay element — `modal-overlay` (scrim via `--modal-overlay-bg`, centers the dialog 24px above true center, fades in on mount) and `modal-overlay--exiting` (fades out). The host still owns the portal, z-index, scroll lock and backdrop clicks.
- **`--modal-overlay-bg`:** additive token for the modal scrim — `rgba(var(--color-neutral-1200-rgb), 0.64)` (near-black at 64%, matching webapp `.modal-backdrop.in`).
- **`Scrollbar` `size`:** optional `'default' | 'wide'`. `default` keeps the 8px track; `wide` uses a 10px track.
- **OAuth illustrations:** `oauth` and `outgoing-oauth-connections` ship from `@mattermost/compass-ui/illustrations/oauth` and `@mattermost/compass-ui/illustrations/outgoing-oauth-connections` (OAuth 2.0 Applications seal and Outgoing OAuth Connections arrow).

### Changed

- **`PopoverNotice`:** container corner radius is `--radius-m` (8px), up from `--radius-s` (4px).

### Fixed

- **`Modal` max size:** the dialog now caps its height at the viewport minus 160px (minus 240px when the viewport is at least 900px tall), as the Modal guideline specifies, and its width at the viewport minus 40px. The body is a single `minmax(0, 1fr)` grid row so it sizes to its content when short and gets a definite height under that cap. Overflow always uses `Scrollbar` (default 8px track), including `scrollable={false}` (that mode only fills the body for host-owned panes; the dialog no longer grows past the viewport).
- **`Modal` stacking across compass-ui copies:** the modal stack lived in each copy's module, so with a plugin's compass-ui copy on the page, both open modals handled Escape and Tab. The stack is now shared on `globalThis` under `Symbol.for('@mattermost/compass-ui/modal-stack/v1')`, so only the topmost modal reacts. The v1 entry format is frozen (opaque tokens, push/splice, last is top); incompatible changes would mint `v2`. Copies on `0.1.0-alpha.15` or earlier still keep their own stack.
- **`Scrollbar` thumb:** uses `--radius-pill` instead of a hardcoded `3px` corner radius.

## [0.1.0-alpha.18] - 2026-10-19

### Fixed

- **`SectionNotice` title:** host System Console rules such as `.admin-console h4 { margin-bottom: 2em; font-weight: 600 }` overrode the single-class title resets — leaving a large gap under the title, and letting host win `font-weight` on specificity even when the value matched. Margin and `font-weight` now use a doubled class selector so unlayered module CSS wins without `!important`.

## [0.1.0-alpha.17] - 2026-10-18

### Added

- **`FieldMessage`:** inline field status line with `tone` (`error` | `warning` | `info` | `success`). Error and warning use `role="alert"`.
- **`TextInput`, `TextArea`, `SearchInput` `message` / `messageTone`:** host-driven status under the field; error tone (or bare `invalid`) drives invalid chrome; message id is merged into `aria-describedby` ahead of the character counter.
- **`TextInput` `clearable`:** opt-in clear button (default off) with `onClear`, `clearLabel` (default `"Clear"`), and `clearButtonProps`. Escape clears when the button would be visible. Clear sits after `trailingIcon` and stays in tab order.
- **`TextInput` `trailingAction`:** control outside the bordered wrapper; message and counter stay as wide as the field column. Slot height matches the field control for `size` (32 / 40 / 48). Prefer a primary `Button` (Button defaults). TextArea does not take `trailingAction`.
- **`PasswordInput`:** dedicated password field (Search Input pattern) with built-in show/hide toggle — `showPasswordLabel` / `hidePasswordLabel` / `revealButtonProps`, optional controlled `revealed`, plus `message` / `messageTone`. Prefer this over composing Text Input when migrating webapp `PasswordInput`.

### Changed

- **`ErrorMessage`:** now renders `FieldMessage` with `tone="error"` (imports stay valid — used by Agents plugin).
- **`SearchInput` clear:** shared clear control; still always-on when filled, default `clearLabel` `"Clear search"`, `tabIndex={-1}`. Clear is also hidden (and Escape does not clear) when `readOnly`, matching Text Input.
- **`FieldMessage` icon:** top padding set to 2px so the 12px glyph optically centers with the 16px text line (was ~1–2px high / unpadded).
- **`TextInput` / `TextArea` character counter:** uses the same type size as Field Message (`font-size-75` / `line-height-75`).
- **`TextInput` / `TextArea` / `SearchInput` field message spacing:** `gap: var(--spacing-xs)` (8px) between the control and Field Message / counter instead of margin-top.
- **`FieldMessage` tones:** error / warning / success prefer host theme roles (`--error-text`, `--away-indicator`, `--online-indicator`) with Compass semantic fallbacks (`--color-danger|warning|success`). Info is text-only at `rgba(--center-channel-color-rgb, 0.75)` with no icon.
- **`TextInput` / `TextArea` footer:** Field Message and character counter sit on one row (message start, counter end) when both are set.
- **`TextInput` leading/trailing icons:** Icon slot context follows field `size` (12 / 16 / 16), matching the clear control. Small leading-icon label offset updated for the 12px glyph.

### Fixed

- **`FieldMessage` icon:** optical vertical alignment with the first line of text (was ~1–2px high).
- **Built-in clear `onChange`:** synthetic clear event includes `preventDefault` / `nativeEvent` so host handlers that touch those fields don’t throw.
- **`TextInput` label markup:** floating label uses `htmlFor` and sits beside the field chrome (same pattern as Search Input / Password Input), so the clear button is no longer a second labelable control inside `<label>`.

## [0.1.0-alpha.16] - 2026-10-16

### Added

- **`AdminPanelFooter`:** action rail for Admin Panel with `leftActions` and `rightActions` slots for `Button`, `IconButton`, or pagination. Compose via the new optional `AdminPanel` `footer` prop (collapses with the body when expandable).
- **`Select` `dividerAfter`:** optional flag on `SelectOption` that renders a menu divider after that option.
- **`Combobox` and `Select` `menuItemProps`:** forward any `MenuItem` prop that the menu doesn't own (`secondaryLabelPosition`, `trailingVisual`, `tag`, `tagLabel`, `mentionCount`, `customStatusEmoji`, `destructive`, `className`, `data-*`, …) to the option rows, either on the component (all rows) or on a single option (`ComboboxOption.menuItemProps` / `SelectOption.menuItemProps`, which wins; `className` is merged). Props the menu sets itself (ARIA, selection state, the click / pointer handlers it uses, `label`, `secondaryLabel`, `leadingVisual`, `disabled`) can't be overridden, and neither can `autoFocus`, which would pull focus off the input / trigger when the menu opens. `Combobox` selects on `onClick`, so it accepts `onPointerUp`; `Select` selects on `onPointerUp`, so it accepts `onClick`. `Combobox` doesn't apply it to the create row. New exported types `MenuItemPassthroughProps` (generic over the props the host owns) and `MenuItemOwnedProps`.

### Changed

- **`AdminPanel`:** `title` is optional when `children` are provided (body-only panels). Footer remains optional. TypeScript requires a header (`title`) or a body (`children`) — footer-only is not allowed. Expand/collapse still requires a header.
- **`AdminPanelFooter` → `AdminConsoleFooter`:** renamed the component, types (`AdminConsoleFooterProps`, `AdminConsoleFooterStatus`), CSS block (`.admin-console-footer`), docs slug (`/components/admin-console-footer`), and subpath export (`@mattermost/compass-ui/components/admin-console-footer`) to match `AdminConsoleHeader`.
- **`SectionNotice` secondary action:** uses `emphasis="tertiary"` instead of `emphasis="secondary"` so the supporting action stays lower-emphasis than the page’s main controls.

### Fixed

- **`SectionNotice` title:** renders as a semantic `<h4>` (was `<p>`) for document-outline parity with the Mattermost webapp notice. Title styles explicitly set margin, padding, font-family, size, weight, line-height, letter-spacing, text-transform, and color so host global `h4` rules do not bleed into Compass typography. Intentional default DOM change.
- **`AdminPanel`:** omits the padded `admin-panel__body` (and the expandable collapse wrapper) when `children` is empty, and omits the header divider when there is no body or footer, so header-only panels (e.g. System Console nav banners) no longer leave a blank strip.
- **`Combobox`, `Select` menu width:** the "match the field width" rule (`width: 100%; max-width: none`) had the same specificity as `PopoverMenu`'s `max-width: 496px`, so in the aggregated stylesheet (where `PopoverMenu` is emitted later) the menu was capped at 496px. The rule now nests under the popup so it wins regardless of order.
- **`MenuItem` vertical centering:** with a leading visual taller than the label row (e.g. a 24px avatar next to a single-line or inline-secondary-label row), the label and trailing visual sat at the top of the row. They now center on the row. A trailing check on a two-line row (secondary label below) now centers too instead of sitting at the top.
- **`Combobox`, `Select` hover scrolling:** hovering a row that was partly clipped at the edge of the menu scrolled it into view, which moved the next clipped row under the pointer and kept the list scrolling on its own. Hover now only moves the highlight; keyboard navigation still scrolls the highlighted row into view.
- **`Switch`, `Checkbox`, `Radio`:** host Bootstrap / System Console rules such as `.form-horizontal label { margin-bottom: 5px }` overrode the single-class `margin: 0` reset and pushed the control off-center in flex rows. The margin reset now uses a doubled block selector so unlayered module CSS wins without `!important`.
- **`Combobox` `multiple`:** with many or long chips the input's `min-height: 100%` resolved against the whole wrapped chip area, so the input grew taller than the field and its caret rendered outside it. The input now stretches only to its own flex line.
- **`Chip`:** a long label kept the chip at its full text width, so it overflowed its container (e.g. inside a `Combobox`). The chip now shrinks to its container (`min-width: 0; max-width: 100%`) and the label ellipsizes.
- **`MenuItem`:** a long label (nowrap, non-shrinking) pushed the trailing check icon out of the row. The label now truncates with an ellipsis so the trailing visual stays visible.

## [0.1.0-alpha.15] - 2026-10-11

### Added

- **`Button`, `IconButton`, and `ActionButton` `asChild`:** merge Compass styling and anatomy onto a single child element (typically `<a>` or a React Router `Link`) instead of rendering a nested `<button>`. New exported types `ButtonAsChildProps`, `IconButtonAsChildProps`, and `ActionButtonAsChildProps`. Disabled / loading links use `aria-disabled` (and `aria-busy` when loading), keep focus, and block click / middle-click navigation. `IconButton` `asChild` requires `aria-label` and omits `toggled`; `ActionButton` `asChild` omits `active`.
- **`RightSidebarHeader` `onPopout` / `popoutLabel`:** optional pop out button (`dock-window` glyph) rendered between expand and close. Default accessible name: "Open in new window".

### Fixed

- **`Button` `emphasis="link"`:** now renders `leadingIcon` and `trailingIcon` (the public type already accepted them). Hover underline stays on the label only.

## [0.1.0-alpha.14] - 2026-10-08

### Added

- **`Modal` focus and keyboard behavior:** focuses the dialog (or `initialFocusRef`) on mount, traps Tab / Shift+Tab inside it (focusable elements computed at keypress), closes on Escape via a document listener (skips events with `defaultPrevented`; opt out with `closeOnEscape={false}`), and restores focus to the previously focused element on unmount. The dialog root gains `tabIndex={-1}`. New props `closeOnEscape` and `initialFocusRef`; `aria-describedby` passes through.
- **`PopoverMenu` `open`:** optional controlled visibility with the popover scale + fade transition; unmounts after the exit; optional `onExited` fires once it has unmounted. Omitting it keeps the previous always-rendered behavior.
- **`Modal` `open` / `onExited`:** optional controlled visibility with a fade + drop-from-top + subtle scale 98%→100% transition (`--duration-quick`); Tab and Escape stop at the start of the exit, and the modal unmounts, restores focus, then calls `onExited`. Omitting `open` keeps the previous mount-controlled behavior.
- **`readDurationMs(token, fallback)`** (`@/utils/duration`, internal): reads a duration token for JS timers.
- **`Tabs` `appearance`:** optional `'default' | 'underlined'` prop. `underlined` draws a bottom rule with an indicator under the active tab. Default markup and look are unchanged.

### Changed (policy)

- **Overlay policy eased:** overlay primitives may own WAI-ARIA-pattern focus and keyboard behavior; portals, positioning, scroll lock, backdrop and open/close remain host-owned. See `AGENTS.md`.

### Fixed

- **`usePopoverTransition`** (`PopoverMenu`, `Select`, `Combobox`, `DateRangePicker`, …): the unmount delay is read from `--duration-quick` instead of a hard-coded 150ms, so it stays in sync with the CSS transition and any host override.
- **`Checkbox`, `Radio`, and `Switch`:** set `font-weight: regular` on the root label so host global `label { font-weight: bold }` rules (e.g. Bootstrap forms) do not bold option text.
- **`Checkbox` and `Radio`:** controls align to the first line of the label when the label wraps, instead of vertically centering across all lines.
- **`IconButton` inverted active:** uses `--sidebar-text` / `--sidebar-text-rgb` tokens so active/toggled inverted buttons match sidebar contrast.
- **`ChannelSidebarItem` overflow menu:** passes `<Icon glyph={<DotsVerticalIcon />} />` into `IconButton` (context-sized) instead of a raw compass-icons glyph.

## [0.1.0-alpha.13] - 2026-10-02

Safe to run several compass-ui copies, of any versions, on one page alongside a host that defines overlapping CSS variables (Mattermost core + plugins).

### Added

- **`--radius-pill`** (`9999px`): pill and circle radius. Its name doesn't collide with the Mattermost webapp.
- **Token contract in CI:** `scripts/verify-compass-ui-dist.mjs` snapshots every token name and value (`tokens.snapshot.json`) and fails when a token is removed or revalued. Tokens are additive-only. Update the snapshot intentionally with `npm run tokens:snapshot`.
- **Attribute pass-through:** `SectionNotice`, `TourPoint`, `EmptyState`, `Tag`, `Modal`, `ErrorMessage`, `ProgressBar`, `Tabs`, `AdminPanel`, `Toast`, `PopoverNotice` (and `Scrollbar`) put extra HTML attributes (`data-*`, `id`, `aria-*`, …) on their root. Component props win on conflicts; `className` is merged.
- **Built-in button props:** `closeButtonProps` (`TourPoint`, `PopoverNotice`, `ModalHeader`, `Modal`), `backButtonProps` (`ModalHeader`, `Modal`), `dismissButtonProps` (`SectionNotice`, `Toast`, `GlobalBanner`), `clearButtonProps` (`SearchInput`, `Combobox`) and `TabItem.buttonProps`. New exported types `BuiltInButtonProps` and `DataAttributes`.
- **Label props for built-in English:** every hardcoded accessible name or message now has an optional prop that defaults to the current English, e.g. `closeLabel`, `backLabel`, `dismissLabel`, `clearLabel`, `listboxLabel`, `selectionsLabel`, and `format*Label` functions for counts. See the PR for the full list.
- **`SectionNotice` action states:** `primaryActionDisabled`, `primaryActionLoading`, `secondaryActionDisabled`, `secondaryActionLoading`. `TourPointPrimaryAction` and `PopoverNoticeAction` gain `disabled` and `loading`.
- **Clearable `Combobox`:** `clearable` shows a keyboard-reachable clear button in single mode that calls `onChange(null)`. No-op with `multiple`.
- **`ModalHeader` / `Modal` `headerSlot`:** optional full-width content below the title+actions row and above the divider (e.g. a search field in Find Channels).

### Changed (non-breaking)

- **Cascade layers for all token stylesheets:** every declaration in `@mattermost/compass-ui/styles` and `/styles/standalone` now sits in a `compass-ui.*` layer (`base`, `vendor`, `webapp-compat`, `tokens`, `themes`), and each sheet opens with the layer order statement. Unlayered host values with the same name (for example the webapp's `--radius-full`, `--elevation-*`) always win, regardless of load order. Copies of compass-ui can no longer override each other's or the host's tokens. Component CSS stays unlayered. Storybook and standalone hosts render as before.
- **SimpleBar CSS** ships as `components/scrollbar/simplebar-vendor.css` inside `@layer compass-ui.vendor`, so a host's own SimpleBar CSS wins. This replaces the CSS-only `dist/node_modules/simplebar-react` folder, which shadowed the real `simplebar-react` package and broke Node ESM imports of `Scrollbar` (and of `Modal`, `PopoverMenu`, `EmptyState`, `Select`, `Combobox`) even when it was installed.
- **`simplebar-react` is a required peer dependency** (no longer `optional`), so npm 7+ installs it automatically.
- All 17 components that used `--radius-full` now use `--radius-pill`, so pills stay pills when the webapp's `--radius-full: 50%` wins.
- **Translatable text props:** text props that were typed `string` now accept `ReactNode` (for example `MenuGroupHeading.label`, `TourPoint.title`, `TourPointPrimaryAction.label`, `PopoverNotice.checkboxLabel`, `ActionButton.label`, `FeatureDiscoveryPanel.title`/`description`, `AdminPanel` and `AdminPanelHeader` `betaLabel`/`enterpriseLabel`/`buttonLabel`, `AdminConsoleFooter.saveLabel`/`cancelLabel`). Option labels used for filtering stay `string`.

### Deprecated

- **`--radius-full`**: use `--radius-pill`. It stays defined at `9999px` for existing consumers.

### Fixed

- **`Combobox` and `Select`** no longer crash when `scrollIntoView` is missing, as in jsdom-based consumer tests.
- **`DateRangePicker`** now shows the `placeholder` it already accepted (it was silently ignored). The default stays "mm/dd/yyyy".
- **`Scrollbar`** no longer inherits `--scrollbar-color` from a host scroller that sets the same name (the webapp's `Scrollbars` does). The `color` prop still overrides.

## [0.1.0-alpha.12] - 2026-10-01

### Changed

- **BREAKING:** Move `TeamSidebar` from `@mattermost/compass-ui` into unpublished `@mattermost/compass-proto`. Import it from `@mattermost/compass-proto`. `TeamAvatar` remains in UI.

## [0.1.0-alpha.11] - 2026-10-01

### Added

- **`Toast` `icon` prop**: optional `ReactNode` to override the default type glyph. Toast provides the correct size via context.
- **`Tabs` disabled tabs:** `TabItem.disabled` renders `aria-disabled="true"` with dimmed styling, ignores clicks and Enter/Space, and is skipped by arrow keys, Home, and End. `TabItem.title` sets the native tooltip (e.g. to explain why a tab is disabled). Disabled tabs use `aria-disabled` rather than the native `disabled` attribute so the tooltip still shows on hover.
- **Refs on interactive primitives:** `Button`, `IconButton`, `ActionButton`, `CardButton`, and `MenuItem` forward `ref` to their `<button>`. `Checkbox`, `Radio`, and `Switch` forward it to their `<input>`. Default exports and rendered markup are unchanged, and each sets `displayName`.
- **`ProgressBar` `indeterminate`:** for work with an unknown total, the bar shows an indicator sweeping across the track, timed from motion tokens. It keeps `role="progressbar"` and its `aria-label` and omits `aria-valuenow`. Under `prefers-reduced-motion` the indicator is static.
- **`Combobox` async and creatable modes:**
  - `loading` and `loadingMessage` show a loading row with a Spinner in place of the empty message, and set `aria-busy` on the input.
  - `selectedOptions` gives the option objects for the current value(s), so chips and the single-select label persist when async results no longer include them. This is a prop rather than an internal cache because a cache can't label values that were never in `options` (such as IDs preselected on load) and goes stale when labels change, while the host already holds those entities. Without `selectedOptions`, chip resolution and order are unchanged.
  - `creatable`, `onCreateOption`, and `formatCreateLabel` add a create row (`role="option"`, reachable with the arrow keys and Enter) when the typed text matches no option. With `onCreateOption` set, the host adds the value. Otherwise the trimmed text is committed through `onChange`. Created values not in `options` display their raw value.
  - `emptyMessage` widens to `ReactNode`.

### Changed (non-breaking)

- **Translated content in text props:** these props widen from `string` to `ReactNode`, so react-intl hosts can pass `<FormattedMessage/>` directly. String callers are unaffected. Affected: `Tag` `label`, `MenuItem` `label`, `Tabs` `TabItem.label`, `SectionNotice` `title` / `primaryButtonLabel` / `secondaryButtonLabel`, `EmptyState` `title`, `ErrorMessage` `message`, `Tooltip` `label` / `hint`, `Toast` `message` / `actionLabel`, `PopoverNotice` `title` and `PopoverNoticeAction.label`. `Select` and `Combobox` option labels stay `string` because they drive filtering and type-ahead.

### Changed

- **BREAKING:** Move unfinished / composed patterns out of `@mattermost/compass-ui` into unpublished `@mattermost/compass-proto`: `ChannelsSidebar`, `AdminConsoleSidebar`, `GlobalHeader`, and hardcoded menu recipes (`PlusMenu`, `HelpMenu`, `ChannelMenu`, `TeamMenu`, `ChannelCategoryMenu`, `ChannelHeaderMenu`, `ThreadActionsMenu`, `MessageMoreOptionsMenu`, `ProductSwitcherMenu`). Import them from `@mattermost/compass-proto`. `ChannelSidebarItem`, `TeamSidebar`, `TourPoint`, `PopoverMenu` / `MenuItem`, and `AdminConsoleHeader` remain in UI.
- **CSS packaging:** component CSS modules (and SimpleBar CSS for `Scrollbar`) ship with each component via `vite-plugin-lib-inject-css`. Consumers only need `@mattermost/compass-ui/styles` (plus `/styles/standalone` for standalone hosts). Drop any `@mattermost/compass-ui/component-styles` import — that entry is no longer exported.
- **Icon slots** — all compass-ui components that accept icon slot props (`leadingIcon`, `trailingIcon`, `icon`, etc.) now size icons automatically via `IconSlotContext`. Pass `<Icon glyph={<YourIcon />} />` with no `size` prop; the hosting component injects the correct size. Explicit `size` props still take precedence (non-breaking). Affected: `Button`, `IconButton`, `MenuItem`, `TextInput`, `SectionNotice`, `ActionButton`, `CardButton`, `GlobalBanner`, `Tooltip`, `Dropdown`, `Combobox`, `Select`, `AdminPanelHeader`, `Tag`, `Toast`, `PopoverNotice`.
- **`ICON_BUTTON_ICON_SIZES`** deprecated — callers no longer need to look up icon sizes for `IconButton` slots manually. The constant remains exported for migration; it will be removed in a future minor.
- **`Button`** leading/trailing icon slots no longer use `React.cloneElement` to inject size — sizing moves to `IconSlotContext`.
- **`PopoverNotice`** adds `popover-notice--no-icon` modifier when no icon is present, increasing left padding so body text is not flush to the edge.

## [0.1.0-alpha.10] - 2026-09-17

### Added

- **`IconSlotContext`** and **`useIconSlotContext`** exported from `@mattermost/compass-ui/components/icon`. Host components publish their required slot size via `<IconSlotContext.Provider value={{ size }}>`; `<Icon>` reads it as a fallback when no explicit `size` prop is passed (resolution: prop → context → `'24'`).

### Fixed

- **Themes** (`Denim`, `Sapphire`, `Quartz`): `--link-color` and `--link-color-rgb` corrected to `--color-blue-500` (was incorrectly `--color-blue-600` after a merge conflict).

## [0.1.0-alpha.9] - 2026-09-17

### Changed

- **`PopoverMenu` min-width** increased to 212px (was 160px); per-component inline width overrides removed — use the cascade default.
- **Dist CSS modules** renamed to kebab-case (`.module.css` suffix). Class hashes change; override via component props or host wrappers, not hard-coded module class names.

## [0.1.0-alpha.8] - 2026-09-16

### Changed

- **`Spinner`** `size` prop standardized to string literals (`'small'`, `'medium'`, `'large'`); consistent with other compass-ui size props.
- **`Chip`** `compact` prop added for reduced-padding chip rows.
- **`IconButton`** loading state added.

## [0.1.0-alpha.7] - 2026-09-16

### Added

- **Card Button** (`@mattermost/compass-ui/components/card-button`): selectable choice card with leading icon, title, description, and selected check. Includes `CardButtonGroup` for side-by-side radiogroups (Figma Card Button Group).
- **ModalHeader** (`@mattermost/compass-ui/components/modal-header`): extracted header with subtitle below/beside, optional back, optional `headerAction`, close-only (`hideTitle`), and divider. Figma [Patterns — Modals / Modal Header](https://www.figma.com/design/qdm5tKododENqnTvjLovDT/Patterns---Modals?node-id=789-15921).
- **ModalFooter** (`@mattermost/compass-ui/components/modal-footer`): footer chrome with types `2-actions`, `2-actions-separated`, `1-action`, `pagination`, `stepped-progress`, `spacer-small`, `spacer-large`, plus optional `leading` slot. Figma [Modal Footer](https://www.figma.com/design/qdm5tKododENqnTvjLovDT/Patterns---Modals?node-id=797-8156).
- **Modal:** composes ModalHeader / ModalFooter; adds `subtitlePlacement`, `hideTitle`, `headerAction`, `footerType`, `footerLeading`, `className` / `style`, `bodyPadding="none"`, and `scrollable`.
- **RightSidebarChannelMembers** (`@mattermost/compass-ui/components/right-sidebar-channel-members`): channel members panel for the right sidebar.
- **ReactionButton** (`@mattermost/compass-ui/components/reaction-button`): emoji + count toggle button for message reactions.
- **ReactionsRow** (`@mattermost/compass-ui/components/reactions-row`): lays out a set of `ReactionButton`s plus an add-reaction affordance.
- **MenuGroupHeading** (`@mattermost/compass-ui/components/menu-group-heading`): labelled group header for use between `Divider`-separated sections in `PopoverMenu`.
- **EmojiPopover** (`@mattermost/compass-ui/components/emoji-popover`): data-driven emoji picker popover; accepts `emojis` array and fires `onSelect`.

### Changed

- **Tour Point:** panel, pointer, and inverted Next label use `--button-bg` instead of the fixed `--color-info` semantic, so the callout follows the product theme.
- **Modal:** header/footer markup and styles move into ModalHeader / ModalFooter; subtitle typography aligns to Figma Body 75.
- **MessageReactions** replaced by `ReactionsRow` + `ReactionButton`. Import from `@mattermost/compass-ui/components/reactions-row` and `…/reaction-button`.

### Fixed

- **`GlobalBanner`**: add `flex-shrink: 0` to prevent height collapse when the banner is a flex child.
- **`ThreadFooter`**: remove vertical padding from root element that caused double-spacing in thread list rows.

## [0.1.0-alpha.6] - 2026-09-03

### Added

- Brand SVG illustrations ship from `@mattermost/compass-ui/illustrations/<name>` (React components; kebab-case filename is the subpath). `ILLUSTRATION_NAMES` is exported from `illustrations/names`.

### Changed

- **BREAKING:** Move unfinished / layout composites out of `@mattermost/compass-ui` into unpublished `@mattermost/compass-proto`: `Message`, `MessageInput`, `ChannelHeader`, `RightSidebar` (shell), `ReactionPill`, and `AppBarItem` (no docs topic). Import them from `@mattermost/compass-proto`. Message leaves (`MessageHeader`, `MessageActions`, `MessageReactions`, `MessageSeparator`, `MessageMoreOptionsMenu`, `PinnedSavedIndicators`), `Modal`, `TeamSidebar`, and `ChannelHeaderMenu` remain in UI.
- **BREAKING:** `RightSidebarHeader` is now a top-level UI export at `@mattermost/compass-ui/components/right-sidebar-header` (no longer co-exported from `…/right-sidebar`).
- **BREAKING:** `messageStyles` moves with `Message` to `@mattermost/compass-proto`.
- **Toast:** dismiss icon rests at 64% white; when `onDismiss` is omitted, content uses matching right padding, so the message is not flush to the edge.

## [0.1.0-alpha.5] - 2026-09-02

### Changed

- **BREAKING:** `Checkbox` and `Radio` replace the `valid` prop with `invalid?: boolean` (default `false`), aligned with `TextInput`, `TextArea`, `Select`, `Combobox`, and `SearchInput`. Use `invalid` or omit the prop instead of `valid={false}`.
- **BREAKING:** `ThreadFooter` `avatars` prop type changes from `{ src, alt }[]` to `UserAvatarGroupItem[]` (`key`, `name`, optional `src`). The legacy `AvatarData` type remains exported as **deprecated** for migration; map `alt` → `name` and add a stable `key` per avatar.
- **BREAKING:** `IconButton` no longer defaults `toggled` to `false`. Omit `toggled` for plain actions so `aria-pressed` is not set; pass `toggled={true|false}` only for toggle buttons.
- **Focus rings:** add `--focus-ring-color` and `--focus-ring-color-rgb` theme tokens (default `var(--button-bg)`). Standalone themes define them explicitly; `@mattermost/compass-ui/styles` aliases them in `webapp-compat.scss` for hosts that already set `--button-bg`. Compact controls (Button, IconButton, ActionButton, Dropdown, Tabs, Chip, PaginationDots, and similar) use the shared outline ring; form fields use 1px inset + 1px outer ring in `--focus-ring-color`.
- **Quaternary** Button and Dropdown default focus rings use `--focus-ring-color` instead of `--link-color`. Secondary Button still uses `--link-color` for its ring.
- **Form field SCSS** blocks renamed to kebab-case BEM (`.text-input`, `.search-input`, `.text-area`, `.select`, `.combobox`, `.date-range-picker`, including element modifiers such as `__leading-icon`). Dist CSS module class hashes change; override via component props or host wrappers, not hard-coded module class names.
- **Composite rows** (`ChannelSidebarItem`, `ThreadListItem`, `ThreadFooter`): decorative unread/mention badges are `aria-hidden`; screen-reader state uses a visually hidden `__status-hint`. Overflow menus are siblings of the primary control and reveal on `:hover` / `:focus-within` via opacity (not `display: none`).
- **`ThreadListItem`:** row content is text-selectable; primary activation is a focusable div (not a nested `<button>`). Overflow menu renders only when `onMenuClick` is provided. Click is suppressed only when the active text selection intersects the row.
- **`ThreadFooter`:** participant stack uses `UserAvatarGroup`; mention badge + `mentionCount` prop; last-reply time reveals on row hover or keyboard focus when following.
- **`Tabs`:** arrow-key roving tabindex with manual activation (Enter/Space selects). Optional `id` / `panelId` on `TabItem` for `aria-controls` pairing with host tabpanels.
- **`Tag`:** semantic variants bind to `--color-success`, `--color-warning`, and `--color-danger` tokens.
- **`AttachmentCard`:** file-open control renders as a button only when `onOpen` is provided; otherwise the identity block is non-interactive. Secondary actions also reveal on `:focus-within`.
- **`Message`** and **`ImagePreview`:** hover-only secondary actions also reveal on `:focus-within`.
- **`IconButton`:** focus ring uses outline + offset (same pattern as Button) instead of a stacked box-shadow overlay, avoiding extra positioning context.
- **`Radio`:** focus ring width aligned with Checkbox (2px).
- **`MenuItem`:** hover/active fills use theme RGB variables instead of hardcoded black `rgba`.

### Added

- `SearchInput` `invalid` prop for error styling and `aria-invalid`.
- `ThreadFooter` `mentionCount` prop (used when `badge="mention"`).
- `ThreadFooter` Storybook stories.
- Deprecated `AvatarData` export on `@mattermost/compass-ui/components/thread-footer` for legacy `{ src, alt }` consumers.
- `INTEGRATION.md` Button size mapping for webapp adopters (`xs`/`sm` → `x-small`/`small`).

### Fixed

- `TextInput` Storybook `trailingIcon` control (arg destructuring typo prevented trailing icons from rendering).
- `Radio` `aria-invalid` retained for invalid form contract with a scoped `jsx-a11y/role-supports-aria-props` suppression.
- `ThreadFooter` SCSS selectors for nested Button emphasis modifiers (attribute selectors instead of unsupported `:global` wrappers).
- `scripts/smoke-test-compass-ui-pack.mjs` exercises `leadingIcon` (camelCase) on Button.

## [0.1.0-alpha.4] - 2026-08-31

### Added

- `Modal` `bodyPadding="menu"` for `MenuItem` lists — 8px vertical / 16px horizontal so row labels align with the 32px header/footer margins.

### Changed

- `Modal` with header/footer dividers off: header bottom and footer top padding are removed (previously only the borders were cleared).

## [0.1.0-alpha.3] - 2026-08-28

### Changed

- **BREAKING (recommended):** Import components from subpaths — `@mattermost/compass-ui/components/<kebab-name>` — instead of the root barrel. Matches `@mattermost/shared` packaging; Jest and webpack load only the requested module graph. Root barrel (`@mattermost/compass-ui`) is retained for backwards compatibility but discouraged in test environments.
- Multi-entry Vite build with `preserveModules`: `dist/components/<name>/`, `dist/hooks/`, wildcard `package.json` exports, and `typesVersions` for deep subpath TypeScript resolution.
- Playground, docs, and `@mattermost/compass-proto` consumers migrated to subpath imports.

### Fixed

- CJS dist chunks unwrap `@mattermost/compass-icons` default exports (`mod?.default ?? mod`) in every `.cjs` file — fixes Jest `React.jsx: type is invalid -- got: object` warnings on icon props.
- Post-build normalization renames component output folders to kebab-case and bundles aggregated `component-styles` CSS.

### Added

- `scripts/generate-compass-ui-exports.mjs`, `scripts/normalize-compass-ui-dist.mjs`, `scripts/verify-compass-ui-dist.mjs` — exports codegen, dist layout normalization, and subpath isolation checks.
- `scripts/migrate-compass-ui-imports.mjs` — codemod for root → subpath import migration.
- Style sub-exports on component indexes: `btnStyles`, `messageStyles`, `channelsSidebarStyles`.
- INTEGRATION.md Jest `moduleNameMapper` guidance for Mattermost webapp consumers.

## [0.1.0-alpha.2] - 2026-08-27

### Changed

- **BREAKING:** Theme presets (`themes.scss`, including `--calls-bg`) move from `@mattermost/compass-ui/styles` to `/styles/standalone`. Webapp-safe `/styles` is tokens + webapp-compat only. Standalone hosts already import `/styles/standalone` and need no import change. Webapp should continue omitting standalone and rely on host theme vars (components keep palette fallbacks such as `var(--calls-bg, var(--color-indigo-600))`).

## [0.1.0-alpha.1] - 2026-08-27

### Changed

- **BREAKING:** Variant prop string values standardized to lowercase kebab-case across components (e.g. `emphasis="primary"`, `size="x-small"`, `appearance="do-not-disturb"`). Aligns with Mattermost webapp shared package conventions.
- Storybook autodocs descriptions synced from the first paragraph of each component guidelines page.
- User-facing display labels use Title Case where appropriate (product names, demo copy, aria-labels); variant prop values remain lowercase.

### Added

- `scripts/sync-storybook-descriptions.mjs` — refresh component JSDoc from guidelines intros.
- Agent docs for variant prop conventions and Storybook description sync workflow.

## [0.1.0-alpha.0] - 2026-08-26

First alpha on npm (`@alpha` dist-tag). Extracted from `mattermost-proto-playground`.

### Added

- **`@mattermost/compass-ui` workspace package** with Vite library build (ESM + CJS).
- **81 UI components** migrated from `src/components/ui/`.
- **Style exports:**
  - `@mattermost/compass-ui/styles` — tokens, themes, webapp-compat (`dist/compass-ui.css`)
  - `@mattermost/compass-ui/styles/standalone` — CSS reset + document `body` / heading chrome for Storybook and other standalone hosts
  - `@mattermost/compass-ui/component-styles` — component CSS modules + SimpleBar base styles (`dist/index.css`)
- **Root barrel** export from `src/index.ts` (components, hooks, utilities, sub-exports for layout shells).
- **Call icons:** `OutboundCallIcon`, `PhoneLockIcon` (in `compass-proto`). Dialpad uses `@mattermost/compass-icons` `dialpad`.
- **ChannelsSidebar helpers:** header/navigator subcomponents (fixture builders moved to proto).
- **Storybook** with theme toolbar (`denim`, `sapphire`, `quartz`, `indigo`, `onyx`).
- **CI workflow** (typecheck, build, `npm pack` artifact).
- `scripts/smoke-test-compass-ui-pack.mjs` — tarball install + Vite consumer build gate.
- `INTEGRATION.md` — consumer setup guide for Vite and Mattermost webapp.

### Changed

- `@mattermost/compass-ui/styles` is tokens/themes/webapp-compat only (no reset or document chrome), so webapp can import it safely. Standalone hosts also import `/styles/standalone`.
- Demo fixtures out of the published core surface: `buildDefaultChannelsSidebarModel` and `defaultAdminConsoleSidebarGroups` move to `@mattermost/compass-proto`; `RightSidebarThread` / `RightSidebarChannelInfo` move to proto. `ChannelsSidebar` / `AdminConsoleSidebar` remain props-driven in core (empty defaults).
- Monolith consumers (`mattermost-proto-playground`) import from `@mattermost/compass-ui` instead of `@/components/ui/*`.
- `ChannelShell`, `ThreadListItem`, `RightSidebarThread` no longer bundle demo avatar assets — consumers pass fixtures via props.

### Removed

- `src/components/ui/` and `src/components/icons/` from the playground monolith (source of truth is the package).

### Notes

- **Peer dependencies:** `react`, `react-dom`, `@mattermost/compass-icons`, `simplebar-react` (optional meta for simplebar).
- **Webapp integration** (webpack) validated separately; switch from `file:` to `@mattermost/compass-ui@alpha` for mergeable PRs.

[Unreleased]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.39...HEAD
[0.1.0-alpha.39]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.38...0.1.0-alpha.39
[0.1.0-alpha.38]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.37...0.1.0-alpha.38
[0.1.0-alpha.37]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.36...0.1.0-alpha.37
[0.1.0-alpha.36]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.35...0.1.0-alpha.36
[0.1.0-alpha.35]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.34...0.1.0-alpha.35
[0.1.0-alpha.34]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.33...0.1.0-alpha.34
[0.1.0-alpha.33]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.32...0.1.0-alpha.33
[0.1.0-alpha.32]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.31...0.1.0-alpha.32
[0.1.0-alpha.31]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.30...0.1.0-alpha.31
[0.1.0-alpha.30]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.29...0.1.0-alpha.30
[0.1.0-alpha.29]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.28...0.1.0-alpha.29
[0.1.0-alpha.28]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.27...0.1.0-alpha.28
[0.1.0-alpha.27]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.26...0.1.0-alpha.27
[0.1.0-alpha.26]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.25...0.1.0-alpha.26
[0.1.0-alpha.25]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.24...0.1.0-alpha.25
[0.1.0-alpha.24]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.23...0.1.0-alpha.24
[0.1.0-alpha.23]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.22...0.1.0-alpha.23
[0.1.0-alpha.22]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.21...0.1.0-alpha.22
[0.1.0-alpha.21]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.20...0.1.0-alpha.21
[0.1.0-alpha.20]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.19...0.1.0-alpha.20
[0.1.0-alpha.19]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.18...0.1.0-alpha.19
[0.1.0-alpha.18]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.17...0.1.0-alpha.18
[0.1.0-alpha.17]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.16...0.1.0-alpha.17
[0.1.0-alpha.16]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.15...0.1.0-alpha.16
[0.1.0-alpha.15]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.14...0.1.0-alpha.15
[0.1.0-alpha.14]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.13...0.1.0-alpha.14
[0.1.0-alpha.13]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.12...0.1.0-alpha.13
[0.1.0-alpha.12]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.11...0.1.0-alpha.12
[0.1.0-alpha.11]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.10...0.1.0-alpha.11
[0.1.0-alpha.10]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.9...0.1.0-alpha.10
[0.1.0-alpha.9]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.8...0.1.0-alpha.9
[0.1.0-alpha.8]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.7...0.1.0-alpha.8
[0.1.0-alpha.7]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.6...0.1.0-alpha.7
[0.1.0-alpha.6]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.5...0.1.0-alpha.6
[0.1.0-alpha.5]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.4...0.1.0-alpha.5
[0.1.0-alpha.4]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.3...0.1.0-alpha.4
[0.1.0-alpha.3]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.2...0.1.0-alpha.3
[0.1.0-alpha.2]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.1...0.1.0-alpha.2
[0.1.0-alpha.1]: https://github.com/mattermost/compass-design/compare/0.1.0-alpha.0...0.1.0-alpha.1
[0.1.0-alpha.0]: https://github.com/mattermost/compass-design/releases/tag/0.1.0-alpha.0
