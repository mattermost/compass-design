import HomeVariantOutlineIcon from '@mattermost/compass-icons/components/home-variant-outline';
import MagnifyIcon from '@mattermost/compass-icons/components/magnify';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import { cx } from '../../utils/cx';
import styles from './ConfluxSpaceTopBar.module.scss';

export interface ConfluxSpaceTopBarProps {
  /** The home button was pressed (already on the space home: a no-op in the plugin). */
  onHome?: () => void;
  /** Quick find: search the space's pages. */
  onQuickFind?: () => void;
  /** New page: create a top-level page. */
  onNewPage?: () => void;
  /** Share: open the share dialog. */
  onShare?: () => void;
  className?: string;
}

/**
 * The space home's top bar (the plugin's `space_home.tsx` header): a home
 * button on the left; Quick find, New page (the view's primary action) and
 * Share on the right.
 */
export default function ConfluxSpaceTopBar({
  onHome,
  onQuickFind,
  onNewPage,
  onShare,
  className,
}: ConfluxSpaceTopBarProps) {
  return (
    <div className={cx(styles['conflux-space-top-bar'], className)}>
      <WithTooltip label="Space home" placement="bottom">
        <IconButton
          size="small"
          icon={<Icon glyph={<HomeVariantOutlineIcon />} />}
          aria-label="Space home"
          onClick={onHome}
        />
      </WithTooltip>
      <div className={styles['conflux-space-top-bar__actions']}>
        <Button
          emphasis="tertiary"
          size="small"
          leadingIcon={<Icon glyph={<MagnifyIcon />} />}
          onClick={onQuickFind}
        >
          Quick find
        </Button>
        <Button
          emphasis="primary"
          size="small"
          leadingIcon={<Icon glyph={<PlusIcon />} />}
          onClick={onNewPage}
        >
          New page
        </Button>
        <Button emphasis="tertiary" size="small" onClick={onShare}>
          Share
        </Button>
      </div>
    </div>
  );
}
