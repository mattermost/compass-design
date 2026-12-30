import BookOutlineIcon from '@mattermost/compass-icons/components/book-outline';
import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import type { ConfluxPage, ConfluxSpace } from '../../types';
import { cx } from '../../utils/cx';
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
   * metric counts them all; the list shows the first `limit`.
   */
  pages: readonly ConfluxPage[];
  /** A recently updated page was clicked: open it. */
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
 * A space's home page (the plugin's `space_home.tsx`), shown when the space
 * channel opens without a page: the top bar, a hero card with the space's
 * icon, name, purpose and metrics, the prompt to write an overview, and the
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
  const recent = pages.slice(0, limit);
  const metrics = [
    { value: pages.length, label: 'Pages' },
    {
      value: space.memberCount,
      label: space.memberCount === 1 ? 'Member' : 'Members',
    },
  ];
  return (
    <div className={cx(styles['conflux-space-home'], className)}>
      <ConfluxSpaceTopBar
        onQuickFind={onQuickFind}
        onNewPage={onNewPage}
        onShare={onShare}
      />
      <Scrollbar className={styles['conflux-space-home__scroll']}>
        <section
          className={styles['conflux-space-home__hero']}
          aria-labelledby={`conflux-space-${space.id}`}
        >
          <div className={styles['conflux-space-home__hero-inner']}>
            <div className={styles['conflux-space-home__intro']}>
              <div className={styles['conflux-space-home__head']}>
                <span
                  className={styles['conflux-space-home__tile']}
                  aria-hidden
                >
                  <Icon size="24" glyph={<BookOutlineIcon />} />
                </span>
                <h1
                  id={`conflux-space-${space.id}`}
                  className={styles['conflux-space-home__name']}
                >
                  {space.name}
                </h1>
              </div>
              {space.purpose && (
                <p className={styles['conflux-space-home__purpose']}>
                  {space.purpose}
                </p>
              )}
            </div>
            <dl className={styles['conflux-space-home__metrics']}>
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className={styles['conflux-space-home__metric']}
                >
                  <dt className={styles['conflux-space-home__metric-label']}>
                    {metric.label}
                  </dt>
                  <dd className={styles['conflux-space-home__metric-value']}>
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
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
                        if (event.metaKey || event.ctrlKey || event.shiftKey) {
                          return;
                        }
                        event.preventDefault();
                        onOpen?.(page.id);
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
