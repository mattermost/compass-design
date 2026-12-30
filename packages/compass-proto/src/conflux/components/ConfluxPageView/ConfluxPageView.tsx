import { useCallback, useMemo, useRef, useState } from 'react';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import type { ConfluxPage } from '../../types';
import { cx } from '../../utils/cx';
import {
  confluxAncestorIds,
  confluxHeadingSlug,
  confluxPageById,
  confluxTextCounts,
  formatConfluxTextCounts,
} from '../../utils/pageTree';
import { ConfluxBreadcrumbs } from '../ConfluxBreadcrumbs';
import { ConfluxDocument } from '../ConfluxDocument';
import { ConfluxPageBar, type ConfluxPageBarProps } from '../ConfluxPageBar';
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
> {
  /** The open page. */
  page: ConfluxPage;
  /** Every page of the space, for the breadcrumb trail. */
  pages: readonly ConfluxPage[];
  /** The breadcrumb home button was pressed: open the space home. */
  onHome?: () => void;
  /** A breadcrumb was pressed: open that page. */
  onOpen?: (id: string) => void;
  className?: string;
}

/**
 * An open Conflux page under the channel header (the plugin's
 * `page_view.tsx`): the page bar, then the scrolling page: breadcrumbs, the
 * icon and title, the static body, and the word count. Section headings
 * (h2) get an outline minimap at the right edge that widens into an "On this
 * page" card on hover or focus; it hides when the view is narrow.
 */
export default function ConfluxPageView({
  page,
  pages,
  onHome,
  onOpen,
  className,
  ...barActions
}: ConfluxPageViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sections = useMemo(
    () =>
      page.blocks.flatMap((block) =>
        block.type === 'heading' && block.level === 2
          ? [
              {
                id: `${HEADING_ID_PREFIX}${confluxHeadingSlug(block.text)}`,
                text: block.text,
              },
            ]
          : [],
      ),
    [page.blocks],
  );
  const [currentSection, setCurrentSection] = useState(0);

  const ancestors = useMemo(
    () =>
      confluxAncestorIds(pages, page.id).flatMap((id) => {
        const ancestor = confluxPageById(pages, id);
        return ancestor ? [{ id, title: ancestor.title }] : [];
      }),
    [pages, page.id],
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
                <span className={styles['conflux-page-view__icon']} aria-hidden>
                  {page.icon}
                </span>
              )}
              <h1 className={styles['conflux-page-view__title']}>
                {page.title}
              </h1>
            </div>
            <ConfluxDocument
              blocks={page.blocks}
              headingIdPrefix={HEADING_ID_PREFIX}
            />
            <p className={styles['conflux-page-view__count']}>
              {formatConfluxTextCounts(counts)}
            </p>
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
