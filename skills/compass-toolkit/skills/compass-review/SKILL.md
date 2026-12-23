---
name: compass-review
description: Audit existing Mattermost UI code against the Compass design rules without changing it. Use when asked to review, audit, check or lint a screen, component, plugin UI, prototype, file, folder, diff or pull request for Compass compliance, design consistency, token use, accessibility or UX writing. Read-only by default; it reports findings with file and line and the rule each one breaks. To build or fix UI, use compass-build.
---

# Compass review

Audit code against the Compass rules and report what breaks them. **Do not edit files** unless the user asks you to fix findings after reading the report.

**Check the install first.** If `../compass-build/SKILL.md` (it holds the version note) or `../compass-build/references/checklist.md` doesn't exist, stop and tell the user to put `compass-build` beside this skill with `npx skills add mattermost/compass-design --skill '*'` (add `--global` if this skill is installed globally, and `--agent` for the agent in use). The plugin brings its own separate copy instead; see [the toolkit README](https://github.com/mattermost/compass-design/blob/main/skills/compass-toolkit/README.md). Don't audit without the rules.

The rules live in `compass-build`. Read `../compass-build/references/` as needed (`checklist.md` first). This skill and `compass-build` are installed together. Before reporting, read `compass-build`'s version note and check the installed component API (for example whether `DateRangePicker` has `label` and `Select` has `message`). Don't report a missing prop-based pattern as a violation if the installed version can't do it; apply the documented fallbacks and report the gap instead.

Rules tagged **[proposed]** in those files are suggestions, not violations: report them as "Suggestion", never as a blocker.

## Input

A file, folder, component, diff or PR. If the target is unclear, ask which one. For a PR or diff, review only what changed.

## Workflow

1. **Pick the context:** core feature, plugin or prototype (`references/context.md`). It changes what counts as a violation (for example, `compass-proto` imports are fine only in a prototype).
2. **Scan for mechanical issues** (search, then read each hit in context):
   - Raw values: hex colors, `px` for spacing, font sizes, radii, shadows, `ms`, `ease` keywords. Border widths (`border: 1px solid`, `border-left: 4px solid`) are not raw-value violations, and a spacing token used as a border width (`border-left: var(--spacing-xxxs) solid`) is one: report it.
   - Inline `style={{ ... }}` with tokenizable values, `!important`, deep selectors into Compass components.
   - Root-barrel imports from `@mattermost/compass-ui`, or the standalone stylesheet loaded in a host.
   - More than one primary Button in a view (count a `Button` with no `emphasis` prop, or `emphasis={undefined}`, as primary, since that is its default); `secondary` where `tertiary` is the norm.
   - A new primary `Button` (or in-tab Cancel/Save row) inside a surface that already has a footer / sticky primary Save — search parents for `emphasis='primary'`, SaveBar, `ViewFooter`, or similar shell save chrome.
   - `e.message`, `err.message`, or `String(e)` rendered into `SectionNotice`, toasts, or other user-visible copy (Should fix / Blocker for invented error UX). Prefer stable i18n titles.
   - HTML `required` on Compass `TextInput` / `TextArea` / similar with no `message` / `messageTone` (or host `error=`) path for field failures (whether or not submit is custom).
   - Full-view `EmptyState` coexisting with a header primary that does the same create/add job: prefer create on `EmptyState` `action` / `actionSlot` (only when creation is allowed), and hide the header primary only while empty. If the nearest sibling is header-only create, match the sibling and flag only when both compete. Do not remove the only create path.
   - Inline empty inside a panel that already has other content: flag an `EmptyState` there (writing.md wants a muted line). Do not move create onto that EmptyState; keep create in the header/toolbar.
   - Icons in Compass buttons: `IconButton` without `aria-label`, or with a raw glyph (a Blocker or Should fix). On `Button`, `IconButton`, menu items and menu triggers, every icon goes through `<Icon glyph={<X />} />` in `icon`, `leadingIcon`, `trailingIcon` or `leadingVisual`; a bare icon component, or an icon passed as a child of `Button`, is a Should fix. An explicit icon `size` is allowed as a deliberate override: report it as a Suggestion, not a violation. An explicit `small` or `compact` size on the button itself is correct; do not flag it.
   - A `Switch` inside a form with a submit button; Radio groups of more than four options.
   - Modals: a `ModalOverlay` with no `onClose`, a `Modal` with no `open`, or an overlay rendered only while visible (no motion, no Escape or backdrop close); `size` left at the default without a reason; a subtitle that could be `subtitlePlacement="beside"` or removed; a create or edit title that isn't the plain `New <thing>` / `Edit <thing>`; confirm dialogs, and any modal whose body stays short in every state (a rename, a one or two field form), with dividers left on or at the default. A body that can grow (lazy or conditional fields) or scroll keeps them, so don't flag those. A tabbed modal (tabs in `headerSlot`) is the exception: its header divider is off whatever the body height. Check every `Modal` and wrapper call site, because a wrapper that sets dividers off for one modal does not do it for the rest.
   - Layout: a bare wrapper `<div>` (no width of its own) around a repeating row, as a flex item under `align-items: flex-start`: it shrinks to its content, so a `width: 100%` row inside it follows the wrapper. A child that has its own `width: 100%` directly in the flex column is not shrunk. Confirm the computed width in the browser before reporting.
   - Forms: `gap` set on a `<form>` while fields sit inside a wrapper `<div>` or lazy-loaded section; `--spacing-l` between floating-label fields (the rule is `--spacing-xxl`).
   - A `PopoverMenu` rendered conditionally or without `open` (no enter or exit motion).
   - Duplicate field `id`s rendered on one screen (a selector with a fixed default `id` used several times).
   - Modals: `Tabs` without `appearance='underlined'`, tabs in the body, or tabs in `headerSlot` with the header divider on or a padded wrapper (two lines, bar inset); both dividers on for a body that stays short in every state. A selector on `[class*='modal-header__slot']` that zeroes the slot padding is the accepted workaround until mattermost/compass-design#371 lands: don't report it unless the installed `Modal` already has a prop for it, and report any override of `Tabs` internals (`tabs__controls`, `tabs__tab-list`), or the action placed in `Tabs` `controls` instead of `headerAction`.
   - Parent/child modals (a list that opens a detail `Modal`, and back): views swapped in place with no transition, `open` passed to only the first view, or the overlay unmounted between views. Each view should have a controlled `open` and the switch should exit then enter, unless the design asks for a cross-fade (see `compass-build` `references/motion-and-states.md`).
   - `IconButton` or `Button` left at the default size (no `size`, or `medium`) inside a table row, list row or dense toolbar (Should fix); rows take `small` + compact, toolbars and headers `small` (see `compass-build/references/components.md`).
   - Icon-only `IconButton` (trash, back, close in a row or header) with no tooltip.
   - A discard confirm that opens without comparing the form to its initial values.
   - A native `type=date`, or a `readOnly` field styled like an input; two `EmptyState`s stacked in one view; sections stacked that `Tabs` would separate.
   - `TextInput` without a fitting `type` (email, tel, url, number).
   - Text alpha below 0.75 (use `--center-channel-color-muted`), icon alpha below 0.64.
   - Hardcoded English in `aria-label`, `title` or `placeholder` inside components.
3. **Compare to the nearest sibling** in the same product surface (another tab, list or panel in the same shell). Name those sibling files in the report. Flag invented save / empty / error / width patterns that the sibling already solves.
4. **Read the code for judgment issues** against the references: spacing and grouping, heading font and gaps, hierarchy, control choice, labels and required marking, disclosure, states and focus, motion, writing, accessibility.
5. **Run the project's checks, safely.** Read the lint, type-check and test scripts and any lifecycle hooks (`pre*`/`post*`, test setup) first. Skip anything that can write files (for example a script with `--fix`, a formatter in write mode, or a test hook that updates snapshots) or whose behavior is unclear, and say you skipped it. If working in the webapp, a plugin or the playground, use that project's own scripts. If working in the compass-design repo itself: `npm run lint` and `npm run lint:styles` from the repo root, `npm test` in `packages/compass-ui`. Include failures; do not fix them, and report which checks were unavailable.
6. **Write the report.**

## Report format

Group findings by severity, most serious first.

- **Blocker:** breaks accessibility, hardcodes colors or spacing that break themes, or breaks a "Never" rule.
- **Should fix:** a clear rule violation that does not break use.
- **Suggestion:** a **[proposed]** rule, or a judgment call.

Each finding, in one block:

```
[Severity] path/to/file.tsx:42 — short title
Rule: references/<file>.md, "<rule name>"
Found: what the code does
Fix: what it should do (token, component or value)
```

End with:

- **Sibling comparison:** which nearest sibling files you compared (or why none applied).
- **Summary:** counts by severity and the two or three issues that matter most.
- **Could not verify:** anything that needs a browser (theme, keyboard, screen reader, contrast, visual spacing) or a tool that did not run.

Keep findings short and concrete. Quote the rule; do not restate the guideline. Don't pad the report with praise or with rules that passed.

## After the report

Fixing is a separate step. If the user wants it, switch to `compass-build` and follow its "Retrofitting existing UI" section, working from this report.
