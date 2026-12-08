# Palette contrast audit (WCAG 2.2 AA) — compass-design, issue #431

Read-only investigation. No palette values, tokens, components or `todo` flags were changed or committed; local flips were reverted (`git status` clean apart from this file).

**How it was measured.** All 62 `test: 'todo'` flags were flipped to `'error'` locally and `npx vitest run --project storybook` was run in `packages/compass-ui` (axe 4.11, tags wcag2a/2aa/21a/21aa/22aa, headless Chromium; the container's Chromium build 1243 was pointed at via a symlinked `PLAYWRIGHT_BROWSERS_PATH`, Playwright not reinstalled). Run once per theme (denim = repo default, then sapphire, quartz, indigo, onyx via a temporary `initialGlobals.theme`). Ratios below are axe's, i.e. **measured**, unless marked *computed* (my own WCAG luminance maths on the token hexes) or *inferred*.

## 0. Findings that change the picture

1. **CI only ever tests denim.** `globalTypes.theme.defaultValue` is not applied in the vitest run (my first "sapphire" run was byte-identical to denim). Only `initialGlobals` switches theme. So "green" CI says nothing about the other four themes.
2. **Other themes have failures that are NOT behind any `todo`.** With every `todo` flipped, failing stories were: denim 59, sapphire 58, quartz 62, **indigo 89, onyx 92**. In indigo/onyx, ~50 stories without a `todo` fail because the hardcoded `--button-bg` / `--mention-bg` / `--sidebar-text-active-border` `#4a7ce8` gives white labels 3.93:1 (every primary Button, Modal, AdminPanel, EmptyState, banners, …). Quartz adds `NewMessageBanner` (dark label `#1b1d22` on `#1c58d9`, 2.76). This is a bigger, separate debt than the 48-story bucket.
3. **The "palette" bucket is not all palette.** Several failures are component choices that pass with the palette untouched (info banner action-button overlay, MentionBadge 48% alpha fill, typography specimen pill). See §4.
4. **The info blue itself passes**: `--semantic-color-info` = blue-400 `#386fe5` with white is 4.59:1 *(computed)*.

## 1. Inventory — palette-bucket stories (denim, measured)

48/48 palette-bucket stories fail when flipped. One row per failing pair. Select All Variants / Default also fail on the placeholder (excluded below); FieldMessage Default is the unstable story noted below.

| Component | Stories | Failing pair (fg on bg) | Ratio | Text size | axe rule |
|---|---|---|---|---|---|
| AdminConsoleFooter | With Warning, All Variants | `#cc8f00` on `#ffffff` | 2.8 | 12px | color-contrast |
| AdminConsoleFooter | With Error, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 12px | color-contrast |
| Button | All Variants | `#d24b4e` on `#fbf1f1` | 3.9 | 12px | color-contrast |
| Button | All Variants, Focus Via Ref | `#ffffff` on `#d24b4e` | 4.32 | 12px/14px | color-contrast |
| Button | All Variants | `#d24b4e` on `#ffffff` | 4.32 | 12px | color-contrast |
| Combobox | With Message, Invalid, With Description And Error, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 14px/12px/10px | color-contrast |
| ErrorMessage | Default, Examples | `#d24b4e` on `#ffffff` | 4.32 | 12px | color-contrast |
| FieldMessage | Tones | `#f5ab00` on `#ffffff` | 1.96 | 12px | color-contrast |
| FieldMessage | Tones | `#3db887` on `#ffffff` | 2.49 | 12px | color-contrast |
| FieldMessage | Prefer Field Props | `#d24b4e` on `#ffffff` | 4.32 | 10px/12px | color-contrast |
| GlobalBanner | Warning, All Variants | `#ffffff` on `#cc8f00` | 2.8 | 14px | color-contrast |
| GlobalBanner | All Variants | `#ffffff` on `#43a17b` | 3.17 | 12px | color-contrast |
| GlobalBanner | All Variants | `#ffffff` on `#339970` | 3.54 | 14px | color-contrast |
| GlobalBanner | All Variants | `#ffffff` on `#487be7` | 3.99 | 12px | color-contrast |
| MentionBadge | All Variants | `#ffffff` on `#a3a5ab` | 2.46 | 11px/12px | color-contrast |
| MentionBadge | All Variants | `#ffffff` on `#5d89ea` | 3.36 | 11px/12px | color-contrast |
| MenuItem | Destructive, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 14px/12px | color-contrast |
| Modal | Default, With Back Button | `#ffffff` on `#d24b4e` | 4.32 | 14px | color-contrast |
| PasswordInput | Invalid, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 10px/12px | color-contrast |
| PopoverMenu | Autocomplete scrolling | `#eff9f5` on `#3db887` | 2.32 | 11.208px | color-contrast |
| PopoverMenu | Autocomplete scrolling | `#f6f6f8` on `#8d93a5` | 2.84 | 11.208px | color-contrast |
| PopoverMenu | User autocomplete, Autocomplete scrolling | `#fdf4ec` on `#e07315` | 2.91 | 11.208px | color-contrast |
| PopoverMenu | Autocomplete scrolling | `#ecf6fd` on `#1592e0` | 3.08 | 11.208px | color-contrast |
| PopoverMenu | User autocomplete, Autocomplete scrolling | `#ecf6f6` on `#119292` | 3.43 | 11.208px | color-contrast |
| RightSidebarHeader | With Tag | `#ffffff` on `#5d89ea` | 3.36 | 10px | color-contrast |
| SearchInput | Invalid, With Message, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 10px/14px/12px | color-contrast |
| Select | With Message | `#d24b4e` on `#ffffff` | 4.32 | 14px/12px | color-contrast |
| Tag | All Variants | `#ffffff` on `#cc8f00` | 2.8 | 10px | color-contrast |
| Tag | All Variants | `#ffffff` on `#5d89ea` | 3.36 | 10px | color-contrast |
| Tag | All Variants | `#ffffff` on `#339970` | 3.54 | 10px | color-contrast |
| TextArea | With Message, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 14px/12px | color-contrast |
| TextInput | All Variants | `#f5ab00` on `#ffffff` | 1.96 | 12px | color-contrast |
| TextInput | Trailing Action, All Variants | `#3db887` on `#ffffff` | 2.49 | 12px | color-contrast |
| TextInput | With Message, All Variants | `#d24b4e` on `#ffffff` | 4.32 | 10px/12px/14px | color-contrast |
| TileButton | All Variants | `#d24b4e` on `#fdf8f8` | 4.1 | 11px | color-contrast |
| Toast | Warning, Without Dismiss, All Variants | `#ffffff` on `#cc8f00` | 2.8 | 14px | color-contrast |
| Toast | Success, Without Dismiss, All Variants | `#ffffff` on `#339970` | 3.54 | 14px | color-contrast |
| Toast | Info, Without Dismiss, All Variants | `#ffffff` on `#487be7` | 3.99 | 12px | color-contrast |
| TransitionFlash | With Host Reset, With Host Reset And Workaround, Compass Only | `#339970` on `#e7f3ee` | 3.11 | 12px | color-contrast |
| typography | Scale | `#386fe5` on `#dde6fa` | 3.66 | 11px | color-contrast |
| typography | Heading Scale, Body Scale | `#386fe5` on `#e7eefc` | 3.94 | 11px | color-contrast |
| UserAvatar | Fallback, All Variants | `#fef8eb` on `#f5ab00` | 1.85 | 18.68px | color-contrast |
| UserAvatar | Fallback, All Variants | `#eff9f5` on `#3db887` | 2.32 | 18.68px | color-contrast |
| UserAvatar | Fallback, All Variants | `#f6f6f8` on `#8d93a5` | 2.84 | 18.68px | color-contrast |
| UserAvatar | Fallback, All Variants | `#fdf4ec` on `#e07315` | 2.91 | 18.68px | color-contrast |
| UserAvatar | Fallback, All Variants | `#ecf6fd` on `#1592e0` | 3.08 | 18.68px | color-contrast |
| UserAvatar | Fallback, All Variants | `#ecf6f6` on `#119292` | 3.43 | 5.604px | color-contrast |

## Excluded: other `todo` reasons (not the palette bucket)

| Story | Reason | Flipped result |
|---|---|---|
| ChannelSidebarItem All Variants, Custom Visuals | muted channels at 72% | `#757f94` on `#192a4d` 3.52 (denim); 2.91 sapphire, 2.40 quartz |
| Select Default, All Variants | placeholder at 64% | `#84878f` on `#fff` 3.59 (All Variants also contains the error-red pair) |
| Modal Scrollable Body, Host Overlay; Scrollbar Default, Auto Hide, Scroll Positions, Sidebar Surface | Scrollbar `tabIndex={-1}` | `scrollable-region-focusable` (not contrast) |
| Themes ThemeTokens | swatch labels | **passed** with `error` in all five theme runs; the `todo` looks stale |

Specific-note stories: Select WithMessage fails as noted (`#d24b4e` on `#fff` 4.32). **FieldMessage Default passed** in denim (full run and twice in isolation, also in isolation under quartz) but **failed in the full quartz run** with the same pair. Its axe result is order-dependent, so treat it as an error-red story, not as a story that can come off `todo` (cause not investigated).


## 2. Root causes (distinct tokens/pairs)

Stories import the default theme only. "Themed?" says whether the value changes per theme (measured in the five runs).

| # | Token / pair | Denim ratio | Themed? | Other themes (measured) | Stories gated |
|---|---|---|---|---|---|
| A | **Error red** `--error-text` (red-400 `#d24b4e`; red-300 `#da6c6e` in sapphire/indigo/onyx). Text on white; white label on solid fill; text on 8% tint | 4.32 text, 4.32 fill, 3.90 / 4.10 on tints | yes | sapphire 3.30 text/fill, 3.03–3.16 tints (worse); indigo/onyx: text passes on dark surfaces, **white-on-fill 3.30 fails**; quartz same as denim | 23 (+ Select WithMessage, FieldMessage Default) |
| B | **Warning amber** `--semantic-color-warning` = yellow-600 `#cc8f00`; white label on it, or as text on white. Also `--away-indicator` yellow-500 `#f5ab00` as FieldMessage/TextInput warning text | 2.80 / 1.96 | no (fixed semantic) | same in all themes | 3 only-warning + 8 shared |
| C | **Success green** `--semantic-color-success` = green-600 `#339970`, white label 3.54; green-600 text on its 12% tint 3.11 (ReactionsRow ack, TransitionFlash); `--online-indicator` green-500 `#3db887` as text 2.49 | 3.54 / 3.11 / 2.49 | no | same; indigo/onyx tint pair measures 4.34 / 4.19 (dark tint) | 5 only-success + shared |
| D | **Info**: token passes (4.59). Failing: banner/toast *action button* has a white 8% resting overlay → `#487be7` 3.99 (`#43a17b` 3.17 on success) | 3.99 / 3.17 | no | same | Toast Info (alone) + shared |
| E | **Theme accent fill** `--sidebar-text-active-border` (blue-300 `#5d89ea`) with white label, used by Tag info, MentionBadge icon-button, RightSidebarHeader tag | 3.36 | yes | sapphire cyan-300 `#57b5f0` 2.26; quartz cyan-500 `#1592e0` 3.37; indigo/onyx `#4a7ce8` 3.93 | RightSidebarHeader, + Tag, MentionBadge |
| F | **MentionBadge menu-item** fill = 48% of text colour, `#a3a5ab`, white label | 2.46 | follows text colour | indigo/onyx measured 4.00 / 3.95 (dark label on grey: also fails) | MentionBadge |
| G | **Avatar fallback fills** (white .92 label): yellow-500 1.85, green-500 2.32, neutral-500 2.84, orange-500 2.91, cyan-500 3.08, teal-700 3.43. red/blue/purple/indigo/charcoal pass | see left | no | same | UserAvatar ×2, PopoverMenu ×2 |
| H | **Typography specimen pill**: blue-400 text on blue tint | 3.94 / 3.66 | text/tint follow theme | indigo/onyx 3.1–3.4 | typography ×3 |
| I | *Beyond the bucket:* dark-theme `#4a7ce8` button/mention/tag fill with white label | passes in denim | yes | indigo/onyx 3.93 | ~50 stories **with no `todo`** |

## 3. Options per failing token

Constraints that apply to all: tokens are additive-only and `tokens.snapshot.json` is CI-checked (the snapshot includes the standalone theme roles such as `--error-text`, so revaluing them here fails it too — a new token/role is the only shipped-API-safe route). `--semantic-color-*`, `--error-text`, `--online/away-indicator`, `--sidebar-text-active-border`, `--mention-*`, `--button-bg` are **names the Mattermost webapp defines** (INTEGRATION.md); in this repo they are only standalone defaults (`webapp-compat.scss` layer, `themes.scss`). Changing the default here does not change webapp rendering; the webapp value wins. I could not inspect the webapp, and **did not check Figma**, so every "deviates from Figma" below is an inference from the code comments (e.g. UserAvatar fallback colours "match Figma's Color enum").

| Token | Smallest change to reach AA | New value → ratio | Blast radius | Ownership / Figma |
|---|---|---|---|---|
| **A. Error red** | Darken light-theme text/fill | ramp stop red-500 `#c43133` → 5.48 text/fill, 4.87 on its own 8% tint *(computed)*; minimum-change hex `#cd494c` → 4.51 (off-ramp, new value) | 18 components read `--error-text`/`--color-danger`: Button, IconButton, MenuItem, TileButton, SearchInput, TextInput, TextArea, PasswordInput, Select, Combobox, FieldMessage, AdminConsoleFooter, SectionNotice, PopoverNotice, Chip, Radio, Checkbox, ProgressBar | Webapp-owned semantic role. Revaluing `--error-text` breaks additive-only → needs a new role. Sapphire's red-300 is *already* 3.3 on white (needs the same fix). **Dark themes must keep a light error text but need a separate darker *fill* role** (white on red-300 = 3.30; red-500 as text on dark = 3.2). One value cannot serve all five themes. |
| **B. Warning** | Two uses, two fixes. (1) Fills with white label: switch label to dark `#1b1d22` → 6.02, no palette change. (2) Amber as *text on white*: no ramp stop between yellow-600 (2.80) and yellow-700 (4.23, still fails) | yellow-800 `#7a5600` 6.65; minimum hex `#9d6e00` 4.50 | Fills: Toast, GlobalBanner, Tag. Text: AdminConsoleFooter, SectionNotice, PopoverNotice, MessageSeparator, FieldMessage (via `--away-indicator`), ProgressBar | `--semantic-color-warning` is shared with the webapp. (1) is a component-level Figma deviation (Tag already sets a white label deliberately). (2) needs a designer-picked darker amber. `--away-indicator` (1.96) also fails 3:1 as a non-text dot *(computed; axe doesn't test it)*. |
| **C. Success** | Step to the next ramp stop | green-700 `#297a5a` → 5.22 white-on-fill; 4.58 as text on 12% tint; minimum hex `#2c8561` 4.53 *(computed)* | Toast, GlobalBanner, Tag, ReactionsRow, SectionNotice, PopoverNotice, ProgressBar, TourPoint, FieldMessage | Shared `--semantic-color-success`. `--online-indicator` green-500 (2.49 as FieldMessage text) is a presence colour owned by the host theme — FieldMessage should read a text-grade token instead. |
| **D. Info / action overlay** | Remove or lower the resting white 8% overlay on the banner action button | 0% overlay → 4.59 (headroom is 0.09, so effectively none); success banner needs C first | Toast, GlobalBanner action buttons | **None** — component CSS only. |
| **E. Theme accent fill** | Component stops using the sidebar accent as a fill, or picks label colour by fill | Tag info → `--color-info` blue-400 4.59 (denim); dark label on cyan-300 7.45 *(computed)* | Tag, MentionBadge (icon-button), RightSidebarHeader tag | The accent is a theme role (host-owned). Component-level possible, but it changes the "info tag follows theme accent" look. |
| **F. MentionBadge 48%** | Raise fill alpha | 0.75 → 4.80 (0.72 → 4.41, so 0.75 is the floor and equals the muted token) *(computed)* | MentionBadge menu-item location only | Component CSS; no token. Matches the AGENTS.md muted alpha 0.75. |
| **G. Avatar fallbacks** | Per colour: darker ramp stop, or dark initials | white label: neutral-700 4.92, green-700 4.68, orange-700 (orange-600 fails 3.97), cyan-700, teal-800 5.38, yellow-800 5.90 (muddy). Dark `#1b1d22` initials: yellow 8.60, green 6.75, neutral 5.50, orange 5.33, cyan 4.99 (teal-700 4.46 fails) *(computed, white at .92 alpha)* | UserAvatar, PopoverMenu autocomplete rows, anything using fallback avatars | Ramp tokens untouched (the mapping is in `UserAvatar.module.scss`), but it **deviates from Figma's Color enum**: visible change for consumers. Designer call. |
| **H. Specimen pill** | Use blue-500 text | 5.23 / 4.87 *(computed)* | Typography specimen only | Docs/specimen CSS. |
| **I. Dark `#4a7ce8`** | Darken the dark-theme button/mention/tag blue | `#4472d5` → 4.55 *(computed)* | Every primary Button/Modal/banner in indigo, onyx | Theme value (host-owned in the webapp, repo defaults in `themes.scss`; snapshot-checked). |

## 4. Recommendation

**Can come off `todo` with a component/specimen-level fix, no palette decision**
- **Toast Info** (D): its only failing pair is the action-button overlay.
- **typography ×3** (H): specimen pill colour.
- **MentionBadge** (F) fixes one of its two pairs; the story stays `todo` until E is decided.
- Stale: **Themes ThemeTokens** passes in all five themes (not palette bucket, but its `todo` can go).

**Need one design decision each (and what it clears)**
1. **Error red (A)** — clears 23 stories + Select WithMessage + FieldMessage Default (25), the largest single win. The decision must be per-theme: light themes need a darker text/fill; dark themes need a lighter text role *and* a darker fill role. Do not fix it by revaluing `--error-text` here.
2. **Warning amber (B)** — dark label on fills (cheap, deviates from white-label design) vs. a darker amber. Clears Toast/GlobalBanner/AdminConsoleFooter Warning (3) and, with C, the "All Variants" stories.
3. **Success green (C)** — green-700 is an existing ramp stop; clears Toast Success, TextInput Trailing Action, TransitionFlash ×3 (5), plus shared stories.
4. **Avatar fallbacks (G)** — 4 stories; darker fills vs dark initials; Figma deviation.
5. **Theme accent / fill labels (E, I)** — Tag, MentionBadge, RightSidebarHeader (1–3 stories), but the same decision fixes ~50 currently-untested stories in indigo/onyx.

**Suggested order:** A, then C, B, then G; fix D/F/H in a code PR now. Independently of any palette work, consider adding indigo/onyx (and sapphire, quartz) as a second CI pass, since today's green only means "green in denim".

**Not verified:** Figma values; the webapp's actual `--semantic-color-*` / `--error-text` values; non-text 3:1 (axe does not test it); hover/focus/active states not rendered by stories; large-text thresholds were applied by axe, not by me. `TransitionFlash` / `PopoverMenu Open transition` black-on-dark pairs (`#000` on `#111827`, 1.18) in indigo/onyx look like mid-animation sampling, *inferred*, and are not counted as real failures. One run per theme; FieldMessage Default shows the suite can be order-dependent.
