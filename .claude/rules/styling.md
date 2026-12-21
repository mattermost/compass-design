---
paths:
  - '**/*.module.scss'
  - '**/tokens.scss'
  - 'src/styles/**/*.scss'
---

# Styling

Apply when editing styles (especially `*.module.scss`). Prefer tokens from `src/styles/tokens.scss` and theme vars (`--center-channel-color`, `--center-channel-bg`, `--button-bg`, etc.).

**Cursor twin:** keep [.cursor/rules/styling.mdc](../../.cursor/rules/styling.mdc) in sync with this file.

## SCSS: BEM + nesting

One root block per component module; nest elements and modifiers under it.

1. **One root block** — e.g. `.button`. No other top-level selectors for that component.
2. **Elements** — `&__element` under the block.
3. **Modifiers** — `&--modifier` under the block.
4. **Modifier → element** — inside a modifier, target `.block__element` (full class).

Compound modifiers on one element — interpolate (Sass requires `&` at the start only):

```scss
#{&}--destructive#{&}--emphasis-primary {
  /* ... */
}
```

Do not write `&--destructive&--emphasis-primary`. Keyframes may stay at file top; the component lives under the single block.

```scss
.button {
  display: inline-flex;

  &__label {
    line-height: 1;
  }

  &--size-small {
    padding: var(--spacing-xxs) var(--spacing-l);
    .button__label {
      font-size: var(--font-size-75);
    }
  }
}
```

## Prefer design tokens over hardcoded values

| Concern     | Tokens                                                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spacing     | `--spacing-xxxxs` (2px) … `--spacing-xxxxxl` (48px)                                                                                                                         |
| Font size   | `--font-size-25` (10px) … `--font-size-1000` (40px)                                                                                                                         |
| Font weight | `--font-weight-regular` / `--font-weight-semibold` (prefer semibold; `--font-weight-bold` is 640 and allowed; `--font-weight-extra-bold` (700) only when Figma requires it) |
| Line height | `--line-height-*`                                                                                                                                                           |
| Radius      | `--radius-xs` … `--radius-xl`; pills → `--radius-pill` (`--radius-full` is deprecated)                                                                                      |
| Shadow      | `--elevation-1` … `--elevation-6`                                                                                                                                           |
| Icon boxes  | `--icon-size-10` … `--icon-size-104`                                                                                                                                        |

```scss
// ❌ BAD
padding: 12px 16px;
gap: 8px;
font-size: 14px;
border-radius: 8px;
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.12);
color: #386fe5;
color: var(--center-channel-color, #3f4350);

// ✅ GOOD
padding: var(--spacing-m) var(--spacing-l);
gap: var(--spacing-xs);
font-size: var(--font-size-100);
border-radius: var(--radius-m);
box-shadow: var(--elevation-2);
color: var(--color-info);
```

- Prefer nearest token or `calc()` of tokens over raw `px`.
- Do not put tokenizable spacing/font in inline `style={{}}` — use a CSS module.
- **Exceptions:** `1px` hairlines; visually-hidden `1px`/`-1px`; one-off layout widths with no token; container/media breakpoints; `webapp-compat.scss` `@layer` maps shared Mattermost names (`--neutral-*`, `--semantic-color-*`) to Compass palette / token defaults so host unlayered values win when embedded.
- **Cascade layers:** every token/theme/reset/vendor stylesheet declaration sits in a `compass-ui.*` layer (order in `packages/compass-ui/src/styles/layers.scss`) so unlayered host values win and multiple compass-ui copies coexist. Never layer component `*.module.scss` — hosts' unlayered element rules (Bootstrap `button`, `input`) would beat them.
- **Tokens are additive-only:** never rename, remove, or revalue a shipped token — older copies stay on the page. Add a new token instead; the build checks `packages/compass-ui/tokens.snapshot.json`. Avoid names the Mattermost webapp defines with a different value (e.g. use `--radius-pill`, not `--radius-full`).
- Before finishing, scan new/edited styles for leftover raw `px`, hex, numeric `font-weight`, or hardcoded `ms`/`ease`.

## Animation: easing and duration

Never hard-code durations or easing keywords — use tokens:

| Scenario                  | Easing              | Duration              |
| ------------------------- | ------------------- | --------------------- |
| On-screen, small movement | `--ease-transition` | `--duration-quick`    |
| On-screen, large movement | `--ease-transition` | `--duration-moderate` |
| Entrance                  | `--ease-entrance`   | `--duration-quick`    |
| Exit                      | `--ease-exit`       | `--duration-quick`    |

“Large movement” = significant travel across the viewport (e.g. panel from off-screen).

## Focus rings (buttons and compact controls)

`Button` and `IconButton` draw focus with `outline` + `outline-offset` on `:focus-visible` — a 3px gap (real surface showing through) and a 2px ring. Do **not** stack two `box-shadow` spreads for the gap + ring: those layers anti-alias against each other at rounded corners and show a faint grey tick. Do **not** use a `::after` overlay plus `position: relative` to scale the ring: that makes the control a positioning context and breaks parents that absolutely place it (e.g. banner dismiss).

Use the same treatment on similar compact controls (`IconButton`, `TileButton`, `Dropdown`, `Tabs`, Chip dismiss, `AppBarItem`, other icon-only buttons):

```scss
// ❌ BAD — stacked shadows (corner artefacts)
&:focus-visible {
  outline: none;
  box-shadow:
    0 0 0 3px var(--center-channel-bg),
    0 0 0 5px var(--button-bg);
}

// ❌ BAD — overlay + containing block
position: relative;
&::after { … }

// ❌ BAD — resting transparent outline + outline transition: a host reset
// (`*:focus { outline: none }`, as in the webapp) makes the ring fade out on
// the control that lost focus (#184)
outline: 2px solid color-mix(in srgb, var(--focus-ring-color) 0%, transparent);
transition: outline-color var(--duration-quick) var(--ease-transition);

// ✅ GOOD — shared mixin: no resting outline, ring only under :focus-visible,
// fades in via a keyframe animation (nothing animates on focus-leave)
@include focus-ring; // or focus-ring($color, $offset)
```

- Default ring colour: `--focus-ring-color` (theme alias for `--button-bg`). Use it directly in outline/focus styles; override locally only for contrast (destructive, sidebar, on-primary surfaces) or on a composite root for child controls.
- **Never transition** `outline-*` (the mixin's ring fade-in is a keyframe animation, which can't fade out), and never put a `background-color` / `color` transition on a control's base state: state changes (`toggled`, `selected`, `active`) and focus leaving must be instant so neighbours don't crossfade or flash. Declare hover / press fades under `&:hover, &:active` only. Repro: Storybook "Testing/Transition Flash Repro".
- `focus-ring($host-shadow: ...)`: opt-in for controls a host may also ring with a `box-shadow` (the webapp's `.a11y--focused`, which lingers after blur). Pass the control's own `box-shadow` (`none` if it has none); the mixin applies it in every state at specificity (0,3,0) via a doubled `:not()`, so it wins without `!important`. `$host-radius` does the same for `border-radius` (the webapp's `.a11y--focused` also sets one). States with their own shadow or radius (hover, selected, `ReactionButton--mine`, `IconButton--rounded`) must declare it at (0,3,0) or higher.
- Destructive: `outline-color` is `--error-text` / `--color-danger`. Secondary Button may still use `--link-color` for its ring.
- Inverted / dark surfaces: keep the same ring colour; the offset gap shows the real background (no fake inner fill).
- Form fields, checkboxes, radios, and switches keep their own field/box rings — don’t replace those with this button ring.
- Semantic banner/toast fills may override ring colour for contrast on that surface.

## Semantic colors

Fixed intent colors: `--color-info|success|warning|danger` (and `-rgb` for `rgba()`). Never raw palette (e.g. `--color-blue-400`).

These wrap shared Mattermost `--semantic-color-*` RGB tokens (same names as webapp). Compass maps standalone defaults to palette RGB in `webapp-compat.scss` `@layer`; host unlayered values win when Compass is embedded in webapp.

**Themeable error / destructive UI** (validation, destructive buttons, danger notices): reference the webapp theme role first:

```scss
color: var(--error-text, var(--color-danger));
background: rgba(var(--error-text-color-rgb, var(--color-danger-rgb)), 0.08);
```

**Presence** is not semantic: use `--online-indicator`, `--away-indicator`, `--dnd-indicator` (optional `--color-*` fallback). Do not use `--color-success|warning|danger` alone for StatusBadge / presence.

| Token                                               | Role                                                          |
| --------------------------------------------------- | ------------------------------------------------------------- |
| `--semantic-color-info\|success\|warning\|danger`   | Shared RGB with webapp (source of truth for fixed semantics)  |
| `--color-info\|success\|warning\|danger` (+ `-rgb`) | Convenience wrappers → `rgb(var(--semantic-color-*))`         |
| `--error-text` / `--error-text-color-rgb`           | Themeable error role (prefer in error/destructive components) |

Toasts / global banners: use `rgb(var(--semantic-color-*))` directly for type fills.

## Figma opacity suffixes

Figma `token/8` → `rgba(var(--token-rgb), 0.08)` (no suffixed CSS variable). Text color alpha clamp ≥ **0.75** (use `var(--center-channel-color-muted)`); icon color clamp ≥ **0.64** (3.6:1 on white, above the 3:1 non-text minimum). **Exceptions:** field placeholder text may use **0.64** (the same as the icon floor); disabled components may go as low as **0.4**. Backgrounds/borders/fills may use the mapped alpha as written.

Tokens exist for alpha steps: `--opacity-{4..100}` (compose: `rgba(var(--center-channel-color-rgb), var(--opacity-32))`). Don't hardcode alpha values such as 0.32 or 0.56.

## Opacity floors

Never style **text** below **75%** opacity or **icons** below **64%** (including `rgba`/`hsla` as `color`/`fill`, and `opacity` on text/icon elements). Muted/secondary text uses the `--center-channel-color-muted` token (75% of `--center-channel-color`, 4.8:1 on white, 4.56:1 on neutral-50; it dips to ~4.3:1 on neutral-100 surfaces, so don't put it there). Lower alpha is fine for backgrounds, borders, fills, overlays. Entrance/exit may fade temporarily; resting UI must meet the floors.

**Exception — placeholders:** Input / Select / Combobox placeholder text (hint copy in the empty field) may use **64%** opacity (`rgba(var(--center-channel-color-rgb), 0.64)`). Do not apply this floor exemption to labels, values, body copy, or other resting text.

**Exception — disabled:** Disabled controls and disabled menu/list rows may drop below the text/icon floors so they read as inactive, but not below **40%** opacity (`0.4`). Form fields often use **0.56** on the control surface; menu items often dim content at **0.4**. Do not use these values on enabled resting UI.

## Iconography: phone

Phone/call actions: filled `@mattermost/compass-icons/components/phone` — never `phone-outline`.

## Typography: prefer semibold

Prefer `var(--font-weight-semibold)` (600) for emphasis. `var(--font-weight-bold)` (640) is allowed where Figma calls for a heavier weight (message usernames, unread channel names, bold message text). Do not use `var(--font-weight-extra-bold)` (700) unless Figma explicitly specifies 700.

## Popover open/close

Menus/info popovers/dropdowns: scale 90%→100% + fade in on open (`--duration-quick` / `--ease-entrance`); reverse on close (`--ease-exit`). Set `transform-origin` toward the trigger — `PopoverMenu` defaults to `top left` (below + start). End-aligned menus (`left = trigger.left - width`) need `top right` below / `bottom right` above; start-aligned flips use `bottom left`. Prefer setting `--popover-transform-origin` on the portaled layer (inherited by the menu) when positioning.

JS timers that wait for a CSS transition (`usePopoverTransition`, etc.) must read the same duration token via `readDurationMs` from `@/utils/duration` — never a hard-coded `150`/`300`.

## Modal open/close

`Modal` with `open`: fade + drop from above with a subtle scale 98%→100% (`translateY(calc(-1 * var(--spacing-xxxl)))` → none, `transform-origin: top center`) on open (`--duration-quick` / `--ease-entrance`); reverse on close (`--ease-exit`). Honor `prefers-reduced-motion` (no transform, no transition). `ModalOverlay` fades the scrim with the same duration and easing tokens and waits for `--duration-quick` via `usePopoverTransition`; under reduced motion the scrim snaps off.

## Expand/collapse

In-place expand/collapse must animate — never snap. Prefer CSS grid `0fr`↔`1fr` with `--duration-moderate` / `--ease-transition`. Keep content mounted; toggle `--expanded`; `aria-expanded` / `aria-hidden` as appropriate.

```scss
.collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--duration-moderate) var(--ease-transition);

  &--expanded {
    grid-template-rows: 1fr;
  }
}

.collapse__inner {
  overflow: hidden;
  min-height: 0;
}
```

## Scrollbars

Scrolling regions in Compass UI components / guideline specimens: use `Scrollbars` from `src/components/ui/Scrollbars/` (not raw overflow). Parent needs `flex: 1; min-height: 0` in a flex column; pad a child inside `Scrollbars`, not the root. Dark surfaces: `color="--sidebar-text-rgb"`.

**Exception:** docs shell layout scrollers (`AppShell`, `DocsLayout`, `DocSidebar`, `OnThisPage`) keep native `overflow: auto` + `@include minimal-scrollbar` (sticky + flex chain).
