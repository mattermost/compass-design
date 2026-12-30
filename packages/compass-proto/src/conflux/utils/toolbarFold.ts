/**
 * The page bar's formatting toolbar folds its buttons away as the bar
 * narrows, ported from the plugin's `webapp/src/components/toolbar_fold.tsx`.
 * In the plugin the folded buttons move into the Insert (+) menu; the kit
 * only drops them from the row.
 */

/** The buttons that fold as the page bar narrows, the first to go first. */
export const CONFLUX_FOLD_ORDER = [
  'link',
  'checklist',
  'align',
  'numbered',
  'bullet',
  'italic',
  'underline',
] as const;

/** A toolbar button that can fold. */
export type ConfluxFoldable = (typeof CONFLUX_FOLD_ORDER)[number];

// A 32px button and the 4px gap after it; a separator with its margins and gaps.
const BUTTON = 36;
const SEPARATOR = 21;

// Always on the row: text style, bold, more formatting, color, emoji and +, with the separators
// after text style, after the marks, and after color.
const FIXED = 6 * BUTTON + 3 * SEPARATOR;
const TABLE_TOOLS = 6 * BUTTON + SEPARATOR;
const CODE_LANGUAGE = 150;

// Link takes the separator before it with it.
const widthOf = (item: ConfluxFoldable) =>
  item === 'link' ? BUTTON + SEPARATOR : BUTTON;

/** Where the editor's cursor is: a table or code block shows extra controls that take room first. */
export interface ConfluxFoldContext {
  table?: boolean;
  code?: boolean;
}

/**
 * Which buttons fold so the row fits `width` (the toolbar slot's content
 * width), from the right, as Confluence does. The plugin's `foldToolbar`.
 */
export function confluxFoldToolbar(
  width: number,
  context: ConfluxFoldContext = {},
): Set<ConfluxFoldable> {
  const folded = new Set<ConfluxFoldable>();
  let needed =
    FIXED +
    (context.table ? TABLE_TOOLS : 0) +
    (context.code ? CODE_LANGUAGE : 0) +
    CONFLUX_FOLD_ORDER.reduce((sum, item) => sum + widthOf(item), 0);
  for (const item of CONFLUX_FOLD_ORDER) {
    if (needed <= width) break;
    folded.add(item);
    needed -= widthOf(item);
  }
  return folded;
}
