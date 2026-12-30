import type {
  ConfluxBlock,
  ConfluxInline,
  ConfluxPage,
  ConfluxRichText,
} from '../types';

/**
 * Pages whose parent is `parentId`, in the order given. Omit `parentId` (or
 * pass `''`) for the top-level pages of the space.
 */
export function confluxChildPages(
  pages: readonly ConfluxPage[],
  parentId?: string,
): ConfluxPage[] {
  const parent = parentId || undefined;
  return pages.filter((page) => (page.parentId || undefined) === parent);
}

/** Whether the page has at least one child page. */
export function confluxHasChildren(
  pages: readonly ConfluxPage[],
  id: string,
): boolean {
  return pages.some((page) => page.parentId === id);
}

/**
 * Ids of the page's ancestors, top-level first (not including the page
 * itself). Empty for a top-level or unknown page.
 */
export function confluxAncestorIds(
  pages: readonly ConfluxPage[],
  id: string,
): string[] {
  const byId = new Map(pages.map((page) => [page.id, page]));
  const ancestors: string[] = [];
  const seen = new Set<string>([id]);
  let parentId = byId.get(id)?.parentId;
  while (parentId && !seen.has(parentId) && byId.has(parentId)) {
    ancestors.unshift(parentId);
    seen.add(parentId);
    parentId = byId.get(parentId)?.parentId;
  }
  return ancestors;
}

/** The page with this id, if any. */
export function confluxPageById(
  pages: readonly ConfluxPage[],
  id: string | undefined,
): ConfluxPage | undefined {
  return id === undefined ? undefined : pages.find((page) => page.id === id);
}

/** Plain text of one inline piece. */
function inlineText(piece: ConfluxInline): string {
  return typeof piece === 'string' ? piece : piece.text;
}

/** Plain text of rich inline content. */
export function confluxPlainText(content: ConfluxRichText): string {
  return typeof content === 'string'
    ? content
    : content.map(inlineText).join('');
}

/** Plain text of each textblock in a block (list items are separate). */
function blockTexts(block: ConfluxBlock): string[] {
  switch (block.type) {
    case 'paragraph':
    case 'callout':
      return [confluxPlainText(block.content)];
    case 'heading':
      return [block.text];
    case 'bullet-list':
    case 'ordered-list':
      return block.items.map(confluxPlainText);
    case 'task-list':
      return block.items.map((item) => confluxPlainText(item.text));
    case 'code':
      return [block.code];
    case 'divider':
      return [];
  }
}

/** Word and character counts of a page body. */
export interface ConfluxTextCounts {
  words: number;
  characters: number;
}

/**
 * Counts words and characters the way the editor's character-count
 * extension (TipTap `CharacterCount`) does: characters are the text of every
 * block run together (no separators); words are the runs between spaces,
 * with blocks joined by a space. Only spaces split words, so a line break
 * inside a code block does not (the Release process page: 62 words · 395
 * characters, as the live plugin shows).
 */
export function confluxTextCounts(
  blocks: readonly ConfluxBlock[],
): ConfluxTextCounts {
  const texts = blocks.flatMap(blockTexts);
  const characters = texts.reduce((sum, text) => sum + text.length, 0);
  const words = texts
    .join(' ')
    .split(' ')
    .filter((word) => word.length > 0).length;
  return { words, characters };
}

/** "62 words · 395 characters", with singulars for 1. */
export function formatConfluxTextCounts({
  words,
  characters,
}: ConfluxTextCounts): string {
  return `${words} ${words === 1 ? 'word' : 'words'} · ${characters} ${
    characters === 1 ? 'character' : 'characters'
  }`;
}

/** Slug for a heading's anchor id ("What lives here" → "what-lives-here"). */
export function confluxHeadingSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Anchor slug of each block, by block index: a heading's `confluxHeadingSlug`,
 * or `undefined` for other blocks. A slug already used on the page gets the
 * first free `-2`, `-3`… suffix, so every id is unique, even when a heading's
 * own text matches a generated id ("Notes", "Notes", "Notes 2"). `ConfluxDocument`
 * renders these ids and an outline navigates by them, so both agree.
 */
export function confluxHeadingIds(
  blocks: readonly ConfluxBlock[],
): (string | undefined)[] {
  const used = new Set<string>();
  return blocks.map((block) => {
    if (block.type !== 'heading') return undefined;
    const slug = confluxHeadingSlug(block.text) || 'section';
    let id = slug;
    for (let n = 2; used.has(id); n++) id = `${slug}-${n}`;
    used.add(id);
    return id;
  });
}

/**
 * The space's pages as people see them (the plugin's `spacePages` in
 * `utils/space_tree.ts`). The home page holds the space's front page, so it
 * isn't one of the pages: it's left out, and the pages under it move to the
 * top level. Use it for the sidebar tree, the hero's Pages count, "Recently
 * updated" and breadcrumbs. Returns `pages` itself when there is no home page.
 */
export function confluxSpacePages<T extends ConfluxPage>(
  pages: readonly T[],
  homePageId: string | undefined,
): readonly T[] {
  if (!homePageId || !pages.some((page) => page.id === homePageId)) {
    return pages;
  }
  return pages
    .filter((page) => page.id !== homePageId)
    .map((page) =>
      page.parentId === homePageId ? { ...page, parentId: undefined } : page,
    );
}
