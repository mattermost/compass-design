import type { CSSProperties, MouseEvent } from 'react';
import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import DotsVerticalIcon from '@mattermost/compass-icons/components/dots-vertical';
import type { ConfluxPage } from '../../types';
import { cx } from '../../utils/cx';
import {
  confluxAncestorIds,
  confluxChildPages,
  confluxHasChildren,
} from '../../utils/pageTree';
import styles from './ConfluxPageTree.module.scss';

export interface ConfluxPageTreeProps {
  /** Every page of the space, in sidebar order; nesting comes from `parentId`. */
  pages: readonly ConfluxPage[];
  /** The open page: its row is highlighted with the active bar. */
  activeId?: string;
  /** Pages whose children are shown. Collapsed by default. */
  expandedIds: readonly string[];
  /** The chevron was pressed: expand or collapse the page's children. */
  onToggle: (id: string) => void;
  /** A page row was clicked: open the page. */
  onOpen: (id: string) => void;
  /** The row's kebab (page actions) was pressed. Omit to keep it inert. */
  onMenuClick?: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name of the page list; the space name (e.g. "Product Handbook"). */
  label: string;
  /** `href` of a page link, for open-in-new-tab. Default: `#{id}`. */
  getHref?: (id: string) => string;
  className?: string;
}

/**
 * The Conflux page tree: a space's pages, nested under its channel row in
 * the channel sidebar (the plugin's `space_sidebar_tree.tsx`, rendered
 * through core's sidebar channel children slot). Rows indent 16px per level;
 * a page with children gets a chevron in the gutter (its children open and
 * close in place, animated), every row a kebab that shows on hover or focus. A collapsed ancestor of the open page stays
 * tinted so the open page can be found.
 *
 * Semantics: nested lists of links with disclosure buttons (the chevron has
 * `aria-expanded` and `aria-controls`; the open page's link has
 * `aria-current`). The plugin declares `tree` / `treeitem` roles but has no
 * arrow-key model, so the kit leaves those roles out rather than announce a
 * widget whose keys do nothing.
 */
export default function ConfluxPageTree({
  pages,
  activeId,
  expandedIds,
  onToggle,
  onOpen,
  onMenuClick,
  label,
  getHref = (id) => `#${id}`,
  className,
}: ConfluxPageTreeProps) {
  const expanded = new Set(expandedIds);
  const activeAncestors = new Set(
    activeId ? confluxAncestorIds(pages, activeId) : [],
  );

  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onOpen(id);
  };

  const renderList = (parentId: string | undefined, depth: number) => {
    const siblings = confluxChildPages(pages, parentId);
    if (siblings.length === 0) return null;
    const isRoot = depth === 0;
    return (
      <ul
        aria-label={isRoot ? label : undefined}
        id={isRoot ? undefined : `conflux-page-tree-${parentId}`}
        className={cx(
          styles['conflux-page-tree'],
          isRoot && className,
          !isRoot && styles['conflux-page-tree--nested'],
        )}
      >
        {siblings.map((page) => {
          const hasChildren = confluxHasChildren(pages, page.id);
          const isExpanded = hasChildren && expanded.has(page.id);
          const isActive = page.id === activeId;
          const containsActive =
            hasChildren && !isExpanded && activeAncestors.has(page.id);
          return (
            <li key={page.id} className={styles['conflux-page-tree__item']}>
              <div
                className={cx(
                  styles['conflux-page-tree__row'],
                  isActive && styles['conflux-page-tree__row--active'],
                  containsActive &&
                    styles['conflux-page-tree__row--contains-active'],
                )}
                style={{ '--conflux-depth': depth } as CSSProperties}
              >
                {hasChildren && (
                  <button
                    type="button"
                    className={cx(
                      styles['conflux-page-tree__chevron'],
                      isExpanded &&
                        styles['conflux-page-tree__chevron--expanded'],
                    )}
                    aria-expanded={isExpanded}
                    aria-controls={`conflux-page-tree-${page.id}`}
                    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${page.title}`}
                    onClick={() => onToggle(page.id)}
                  >
                    <ChevronRightIcon size={16} />
                  </button>
                )}
                <a
                  className={styles['conflux-page-tree__link']}
                  href={getHref(page.id)}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => onLinkClick(event, page.id)}
                >
                  {/* The plugin's `PAGE_ICON` (`sidebar_items.ts`) when a page has no emoji, in the same 16px box. */}
                  <span
                    className={styles['conflux-page-tree__emoji']}
                    aria-hidden
                  >
                    {page.icon ?? <FileTextOutlineIcon size={16} />}
                  </span>
                  <span className={styles['conflux-page-tree__label']}>
                    {page.title}
                  </span>
                </a>
                <button
                  type="button"
                  className={styles['conflux-page-tree__menu-button']}
                  aria-haspopup="menu"
                  aria-label={`Page options for ${page.title}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onMenuClick?.(page.id, event);
                  }}
                >
                  <DotsVerticalIcon size={16} />
                </button>
              </div>
              {hasChildren && (
                // Children stay mounted so the group can animate open and
                // shut; collapsed, it is hidden and inert.
                <div
                  // React 18 (a supported peer) drops a boolean `inert` prop,
                  // so set the DOM property; collapsed links can't take focus.
                  ref={(node) => {
                    if (node) node.inert = !isExpanded;
                  }}
                  className={cx(
                    styles['conflux-page-tree__collapse'],
                    isExpanded &&
                      styles['conflux-page-tree__collapse--expanded'],
                  )}
                  aria-hidden={!isExpanded}
                >
                  <div className={styles['conflux-page-tree__collapse-inner']}>
                    {renderList(page.id, depth + 1)}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return renderList(undefined, 0);
}
