import BookOutlineIcon from '@mattermost/compass-icons/components/book-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import type { ConfluxSpace } from '../../types';
import { cx } from '../../utils/cx';
import styles from './ConfluxSpaceHero.module.scss';

export interface ConfluxSpaceHeroProps {
  /** The space: name, purpose and member count. */
  space: ConfluxSpace;
  /**
   * The Pages metric: the space's pages without its home page
   * (`confluxSpacePages(pages, space.homePageId).length`).
   */
  pageCount: number;
  className?: string;
}

/**
 * The head of a space's front page (the plugin's `SpaceHero` in
 * `space_home.tsx`): a tinted card with the space's icon, name and purpose,
 * and how many pages and members it has. It tops the space home, and takes
 * the place of the breadcrumbs and title on the space's home page.
 */
export default function ConfluxSpaceHero({
  space,
  pageCount,
  className,
}: ConfluxSpaceHeroProps) {
  const metrics = [
    { value: pageCount, label: pageCount === 1 ? 'Page' : 'Pages' },
    {
      value: space.memberCount,
      label: space.memberCount === 1 ? 'Member' : 'Members',
    },
  ];
  return (
    <section
      className={cx(styles['conflux-space-hero'], className)}
      aria-labelledby={`conflux-space-${space.id}`}
    >
      <div className={styles['conflux-space-hero__inner']}>
        <div className={styles['conflux-space-hero__intro']}>
          <div className={styles['conflux-space-hero__head']}>
            <span className={styles['conflux-space-hero__tile']} aria-hidden>
              <Icon size="24" glyph={<BookOutlineIcon />} />
            </span>
            <h1
              id={`conflux-space-${space.id}`}
              className={styles['conflux-space-hero__name']}
            >
              {space.name}
            </h1>
          </div>
          {space.purpose && (
            <p className={styles['conflux-space-hero__purpose']}>
              {space.purpose}
            </p>
          )}
        </div>
        <dl className={styles['conflux-space-hero__metrics']}>
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className={styles['conflux-space-hero__metric']}
            >
              <dt className={styles['conflux-space-hero__metric-label']}>
                {metric.label}
              </dt>
              <dd className={styles['conflux-space-hero__metric-value']}>
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
