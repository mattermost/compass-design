import { Fragment } from 'react';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import HomeVariantOutlineIcon from '@mattermost/compass-icons/components/home-variant-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import { cx } from '../../utils/cx';
import styles from './ConfluxBreadcrumbs.module.scss';

/** A page in the breadcrumb trail. */
export interface ConfluxBreadcrumb {
  id: string;
  title: string;
}

export interface ConfluxBreadcrumbsProps {
  /** The open page's ancestors, top-level first. Empty for a top-level page. */
  ancestors: readonly ConfluxBreadcrumb[];
  /** Title of the open page (the last crumb, not a link). */
  current: string;
  /** The home button was pressed: open the space home. */
  onHome?: () => void;
  /** An ancestor crumb was pressed: open that page. */
  onOpen?: (id: string) => void;
  className?: string;
}

/**
 * The page's breadcrumb trail above its title (the plugin's
 * `breadcrumbs.tsx`): a Space home button, then each ancestor page as a link
 * button, then the open page's title, separated by chevrons.
 */
export default function ConfluxBreadcrumbs({
  ancestors,
  current,
  onHome,
  onOpen,
  className,
}: ConfluxBreadcrumbsProps) {
  const separator = (
    <li className={styles['conflux-breadcrumbs__separator']} aria-hidden>
      <ChevronRightIcon size={16} />
    </li>
  );
  return (
    <nav
      aria-label="Breadcrumb"
      className={cx(styles['conflux-breadcrumbs'], className)}
    >
      <ol className={styles['conflux-breadcrumbs__list']}>
        <li className={styles['conflux-breadcrumbs__item']}>
          <WithTooltip label="Space home">
            <IconButton
              size="small"
              icon={<Icon glyph={<HomeVariantOutlineIcon />} />}
              aria-label="Space home"
              onClick={onHome}
            />
          </WithTooltip>
        </li>
        {ancestors.map((crumb) => (
          <Fragment key={crumb.id}>
            {separator}
            <li className={styles['conflux-breadcrumbs__item']}>
              <Button
                emphasis="link"
                size="small"
                onClick={() => onOpen?.(crumb.id)}
              >
                {crumb.title}
              </Button>
            </li>
          </Fragment>
        ))}
        {separator}
        <li
          className={cx(
            styles['conflux-breadcrumbs__item'],
            styles['conflux-breadcrumbs__current'],
          )}
          aria-current="page"
        >
          {current}
        </li>
      </ol>
    </nav>
  );
}
