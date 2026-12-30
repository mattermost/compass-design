/** Shared Conflux domain types: spaces, pages and their static content. */

/**
 * Review status of a page. `''` means no status was set (the page shows
 * none). Draft, In review, Approved and Changes requested match the plugin's
 * status control.
 */
export type ConfluxPageStatus =
  | ''
  | 'draft'
  | 'in-review'
  | 'approved'
  | 'changes-requested';

/** A run of inline text with marks. Plain strings are unmarked runs. */
export interface ConfluxInlineRun {
  /** The run's text. */
  text: string;
  /** Bold mark. */
  bold?: boolean;
  /** Italic mark. */
  italic?: boolean;
  /** Inline code mark (monospace chip). */
  code?: boolean;
  /** Link target; the run renders as a link in `--link-color`. */
  href?: string;
}

/** One inline piece: a plain string or a marked run. */
export type ConfluxInline = string | ConfluxInlineRun;

/** Rich inline content: a plain string, or a list of inline pieces. */
export type ConfluxRichText = string | ConfluxInline[];

/** Tone of a callout block (maps to a Compass `SectionNotice` type). */
export type ConfluxCalloutTone = 'info' | 'note' | 'success' | 'warning';

/** A checklist row in a task list. */
export interface ConfluxTaskItem {
  /** The task's text. */
  text: ConfluxRichText;
  /** Ticked off. */
  checked?: boolean;
}

/** A static document block, as the Conflux editor stores it. */
export type ConfluxBlock =
  | { type: 'paragraph'; content: ConfluxRichText }
  | {
      type: 'heading';
      /** Level 2 (section) or 3 (sub-section). Page titles are level 1. */
      level: 2 | 3;
      text: string;
    }
  | { type: 'bullet-list'; items: ConfluxRichText[] }
  | { type: 'ordered-list'; items: ConfluxRichText[] }
  | { type: 'task-list'; items: ConfluxTaskItem[] }
  | { type: 'callout'; tone: ConfluxCalloutTone; content: ConfluxRichText }
  | {
      type: 'code';
      /** Language label (e.g. `bash`); not syntax-highlighted. */
      language?: string;
      code: string;
    }
  | { type: 'divider' };

/** A page in a space. Pages nest through `parentId`. */
export interface ConfluxPage {
  /** Stable id; used as the key, the active id and in callbacks. */
  id: string;
  /** Parent page id. Omit for a top-level page. */
  parentId?: string;
  /** Page title. */
  title: string;
  /** Page icon: a native emoji. Omit for none (the tree then shows `file-text-outline`). */
  icon?: string;
  /** Review status. Omit or `''` for none. */
  status?: ConfluxPageStatus;
  /** Last-updated date as the space home lists it, e.g. "Dec 30, 2026". */
  updatedDate: string;
  /** Last-updated label as the page bar shows it, e.g. "Updated just now". */
  updatedLabel: string;
  /** The page body. */
  blocks: ConfluxBlock[];
}

/** A space: a channel turned into a documentation space. */
export interface ConfluxSpace {
  /** Stable id. */
  id: string;
  /** Space (channel) display name. */
  name: string;
  /** One-line purpose shown in the space home hero. */
  purpose?: string;
  /** Number of channel members. */
  memberCount: number;
  /** Private channel: the sidebar row uses `book-lock-outline`. */
  private?: boolean;
  /**
   * The space's home page (the plugin's `home_page_id`). Opening the space
   * shows it as `ConfluxPageView` with `home`, and it leaves the tree and the
   * counts (`confluxSpacePages`). Omit for the space home.
   */
  homePageId?: string;
}

/**
 * Someone a page can be shared with. `id` is a fixture user id, so a host's
 * avatar registry (`createAvatarRegistry`) gives them their photo.
 */
export interface ConfluxPerson {
  /** Stable id; also the avatar registry key. */
  id: string;
  /** Username, shown as `@username`. */
  username: string;
  /** Display name. */
  name: string;
  /** Photo URL. Omit to use the `avatars` registry, else initials. */
  avatarSrc?: string;
}

/** A sharing role (the plugin's `ShareRole` on a page). */
export type ConfluxShareRole = 'edit' | 'comment' | 'view';

/** General access: everyone in the space at a role, or only specific people. */
export type ConfluxShareMode = 'open' | 'restricted';

/** Specific access: one person and the role they have on the page. */
export interface ConfluxShareGrant {
  /** The person's id (`ConfluxPerson.id`). */
  personId: string;
  /** The role they have. */
  role: ConfluxShareRole;
}
