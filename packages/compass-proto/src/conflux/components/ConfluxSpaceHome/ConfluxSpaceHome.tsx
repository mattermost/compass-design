import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import type { ConfluxPage, ConfluxSpace } from '../../types';
import { cx } from '../../utils/cx';
import { ConfluxSpaceHero } from '../ConfluxSpaceHero';
import {
  ConfluxSpaceTopBar,
  type ConfluxSpaceTopBarProps,
} from '../ConfluxSpaceTopBar';
import styles from './ConfluxSpaceHome.module.scss';

export interface ConfluxSpaceHomeProps extends Pick<
  ConfluxSpaceTopBarProps,
  'onNewPage' | 'onQuickFind' | 'onShare'
> {
  /** The space: name, purpose and member count for the hero. */
  space: ConfluxSpace;
  /**
   * Every page, in "Recently updated" order (most recent first). The Pages
   * metric counts them all; the list shows the first `limit`. The space's
   * home page (`space.homePageId`), if listed, is left out of both.
   */
  pages: readonly ConfluxPage[];
  /**
   * A recently updated page was clicked: open it. Omit to let the links
   * navigate to their `href`.
   */
  onOpen?: (id: string) => void;
  /** "Write an overview" was pressed: start the space's overview page. */
  onWriteOverview?: () => void;
  /**
   * Most rows in "Recently updated" (the plugin's `RECENT_LIMIT`). Default: 8.
   */
  limit?: number;
  /** `href` of a page link, for open-in-new-tab. Default: `#{id}`. */
  getHref?: (id: string) => string;
  className?: string;
}

/**
 * A space's home (the plugin's `space_home.tsx`), shown when the space
 * channel opens without a page and the space has no home page: the top bar,
 * the `ConfluxSpaceHero`, the prompt to write an overview, and the
 * "Recently updated" list.
 */
export default function ConfluxSpaceHome({
  space,
  pages,
  onOpen,
  onNewPage,
  onQuickFind,
  onShare,
  onWriteOverview,
  limit = 8,
  getHref = (id) => `#${id}`,
  className,
}: ConfluxSpaceHomeProps) {
  // The plugin's `excludeId`: the home page isn't one of the space's pages.
  const listed = pages.filter((page) => page.id !== space.homePageId);
  const recent = listed.slice(0, limit);
  return (
    <div className={cx(styles['conflux-space-home'], className)}>
      <ConfluxSpaceTopBar
        onQuickFind={onQuickFind}
        onNewPage={onNewPage}
        onShare={onShare}
      />
      <Scrollbar className={styles['conflux-space-home__scroll']}>
        <ConfluxSpaceHero space={space} pageCount={listed.length} />
        <div className={styles['conflux-space-home__body']}>
          <div className={styles['conflux-space-home__prompt']}>
            <p className={styles['conflux-space-home__prompt-text']}>
              Write an overview for this space: what it’s for, who it’s for and
              where to begin. Everyone who opens the space sees it first.
            </p>
            <Button
              emphasis="tertiary"
              size="small"
              leadingIcon={<Icon glyph={<PencilOutlineIcon />} />}
              onClick={onWriteOverview}
            >
              Write an overview
            </Button>
          </div>
          {recent.length > 0 && (
            <section
              className={styles['conflux-space-home__recent-section']}
              aria-labelledby={`conflux-recent-${space.id}`}
            >
              <h2
                id={`conflux-recent-${space.id}`}
                className={styles['conflux-space-home__section-title']}
              >
                Recently updated
              </h2>
              <ul className={styles['conflux-space-home__recent']}>
                {recent.map((page) => (
                  <li key={page.id}>
                    <a
                      className={styles['conflux-space-home__recent-row']}
                      href={getHref(page.id)}
                      onClick={(event) => {
                        // Without `onOpen`, or on a modified click, the link
                        // navigates to its `href` as usual.
                        if (
                          !onOpen ||
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey
                        ) {
                          return;
                        }
                        event.preventDefault();
                        onOpen(page.id);
                      }}
                    >
                      <span
                        className={styles['conflux-space-home__recent-icon']}
                        aria-hidden
                      >
                        {page.icon ?? (
                          <Icon size="20" glyph={<FileTextOutlineIcon />} />
                        )}
                      </span>
                      <span
                        className={styles['conflux-space-home__recent-title']}
                      >
                        {page.title}
                      </span>
                      <span
                        className={styles['conflux-space-home__recent-date']}
                      >
                        {page.updatedDate}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Scrollbar>
    </div>
  );
}
