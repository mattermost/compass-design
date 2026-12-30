import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import type { ConfluxPage, ConfluxSpace } from '../../types';
import { cx } from '../../utils/cx';
import {
  confluxAncestorIds,
  confluxHeadingIds,
  confluxPageById,
  confluxSpacePages,
  confluxTextCounts,
  formatConfluxTextCounts,
} from '../../utils/pageTree';
import { ConfluxBreadcrumbs } from '../ConfluxBreadcrumbs';
import { ConfluxDocument } from '../ConfluxDocument';
import { ConfluxPageBar, type ConfluxPageBarProps } from '../ConfluxPageBar';
import { ConfluxSpaceHero } from '../ConfluxSpaceHero';
import styles from './ConfluxPageView.module.scss';

const HEADING_ID_PREFIX = 'conflux-heading-';

export interface ConfluxPageViewProps extends Pick<
  ConfluxPageBarProps,
  | 'onStatusClick'
  | 'statusMenuOpen'
  | 'onQuickFind'
  | 'onNewPage'
  | 'onComments'
  | 'commentCount'
  | 'onShare'
  | 'onMoreActions'
  | 'onWideWidth'
  | 'canEdit'
  | 'canSetStatus'
> {
  /** The open page. */
  page: ConfluxPage;
  /**
   * Every page of the space, for the breadcrumb trail and the hero's Pages
   * count. The space's home page is left out of both (`confluxSpacePages`).
   */
  pages: readonly ConfluxPage[];
  /** The page's space: its home page id, and the hero when `home`. */
  space?: ConfluxSpace;
  /**
   * The page is the space's home page (the plugin's `isHome`): the
   * `ConfluxSpaceHero` replaces the breadcrumbs, icon and title, and there is
   * no word count. Needs `space`. Default: false.
   */
  home?: boolean;
  /** The breadcrumb home button was pressed: open the space home. */
  onHome?: () => void;
  /** A breadcrumb was pressed: open that page. */
  onOpen?: (id: string) => void;
  className?: string;
}

/**
 * An open Conflux page under the channel header (the plugin's
 * `page_view.tsx`): the page bar, then the scrolling page: breadcrumbs, the
 * icon and title, the static body, and the word count. With `home` it is the
 * space's home page, which opening the space shows: the space hero instead of
 * the breadcrumbs and title, and no word count. Section headings
 * (h2) get an outline minimap at the right edge that widens into an "On this
 * page" card on hover or focus; it hides when the view is narrow.
 */
export default function ConfluxPageView({
  page,
  pages,
  space,
  home = false,
  onHome,
  onOpen,
  className,
  ...barActions
}: ConfluxPageViewProps) {
  const spacePages = useMemo(
    () => confluxSpacePages(pages, space?.homePageId),
    [pages, space?.homePageId],
  );
  const isHome = home && space != null;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // The same unique ids `ConfluxDocument` gives the headings, so repeated
  // headings each get their own entry.
  const sections = useMemo(() => {
    const ids = confluxHeadingIds(page.blocks);
    return page.blocks.flatMap((block, i) =>
      block.type === 'heading' && block.level === 2
        ? [{ id: `${HEADING_ID_PREFIX}${ids[i]}`, text: block.text }]
        : [],
    );
  }, [page.blocks]);
  const [currentSection, setCurrentSection] = useState(0);

  const ancestors = useMemo(
    () =>
      confluxAncestorIds(spacePages, page.id).flatMap((id) => {
        const ancestor = confluxPageById(spacePages, id);
        return ancestor ? [{ id, title: ancestor.title }] : [];
      }),
    [spacePages, page.id],
  );
  const counts = useMemo(() => confluxTextCounts(page.blocks), [page.blocks]);

  // The current section is the last heading scrolled past the top third.
  const onScroll = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const limit =
      scroller.getBoundingClientRect().top + scroller.clientHeight / 3;
    let index = 0;
    sections.forEach((section, i) => {
      const heading = scroller.ownerDocument.getElementById(section.id);
      if (heading && heading.getBoundingClientRect().top <= limit) index = i;
    });
    setCurrentSection(index);
  }, [sections]);

  // A new page (or new headings) doesn't fire a scroll event: recompute the
  // current section once its headings have rendered.
  useEffect(() => {
    onScroll();
  }, [onScroll]);

  const goTo = (index: number) => {
    setCurrentSection(index);
    scrollRef.current?.ownerDocument
      .getElementById(sections[index].id)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={cx(styles['conflux-page-view'], className)}>
      <ConfluxPageBar
        updatedLabel={page.updatedLabel}
        status={page.status}
        {...barActions}
      />
      <div className={styles['conflux-page-view__body']}>
        <Scrollbar
          ref={scrollRef}
          onScroll={onScroll}
          className={styles['conflux-page-view__scroll']}
        >
          <article className={styles['conflux-page-view__page']}>
            {/* The plugin's `titleBlock`: the space's hero on its home page. */}
            {isHome ? (
              <ConfluxSpaceHero space={space} pageCount={spacePages.length} />
            ) : (
              <>
                <div className={styles['conflux-page-view__breadcrumbs']}>
                  <ConfluxBreadcrumbs
                    ancestors={ancestors}
                    current={page.title}
                    onHome={onHome}
                    onOpen={onOpen}
                  />
                </div>
                <div className={styles['conflux-page-view__heading']}>
                  {page.icon && (
                    <span
                      className={styles['conflux-page-view__icon']}
                      aria-hidden
                    >
                      {page.icon}
                    </span>
                  )}
                  <h1 className={styles['conflux-page-view__title']}>
                    {page.title}
                  </h1>
                </div>
              </>
            )}
            <ConfluxDocument
              blocks={page.blocks}
              headingIdPrefix={HEADING_ID_PREFIX}
            />
            {!isHome && (
              <p className={styles['conflux-page-view__count']}>
                {formatConfluxTextCounts(counts)}
              </p>
            )}
          </article>
        </Scrollbar>
        {sections.length > 0 && (
          <nav
            className={styles['conflux-page-view__minimap']}
            aria-label="On this page"
          >
            {sections.map((section, i) => (
              <button
                key={section.id}
                type="button"
                className={cx(
                  styles['conflux-page-view__minimap-item'],
                  i === currentSection &&
                    styles['conflux-page-view__minimap-item--current'],
                )}
                aria-current={i === currentSection ? 'location' : undefined}
                onClick={() => goTo(i)}
              >
                <span className={styles['conflux-page-view__minimap-label']}>
                  {section.text}
                </span>
                <span
                  className={styles['conflux-page-view__minimap-dash']}
                  aria-hidden
                />
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
