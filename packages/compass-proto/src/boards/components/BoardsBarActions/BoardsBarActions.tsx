import ArrowCollapseIcon from '@mattermost/compass-icons/components/arrow-collapse';
import ArrowExpandIcon from '@mattermost/compass-icons/components/arrow-expand';
import TuneIcon from '@mattermost/compass-icons/components/tune';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import styles from './BoardsBarActions.module.scss';

export interface BoardsBarActionsProps {
  /** "Manage attributes" was pressed. Omit (with `readOnly`) to leave it out. */
  onManageAttributes?: () => void;
  /** The board fills the window; the button reads "Exit full screen". */
  fullScreen?: boolean;
  /** The full-screen button was pressed. */
  onToggleFullScreen?: () => void;
  /** Shows the full-screen button. Default true. */
  canFullScreen?: boolean;
  /** No "Manage attributes": the user can't edit the board. */
  readOnly?: boolean;
}

/**
 * The board's controls at the end of the view tabs (the plugin's
 * `BoardViewBarActions`): "Manage attributes" and full screen.
 */
export function BoardsBarActions({
  onManageAttributes,
  fullScreen = false,
  onToggleFullScreen,
  canFullScreen = true,
  readOnly = false,
}: BoardsBarActionsProps) {
  const label = fullScreen ? 'Exit full screen' : 'Full screen';
  return (
    <>
      {!readOnly && (
        <Button
          emphasis="dim"
          size="small"
          compact
          leadingIcon={<Icon glyph={<TuneIcon />} />}
          className={styles['boards-bar-actions__manage']}
          onClick={onManageAttributes}
        >
          Manage attributes
        </Button>
      )}
      {canFullScreen && (
        <WithTooltip label={label} placement="bottom">
          <IconButton
            size="small"
            icon={
              <Icon
                glyph={fullScreen ? <ArrowCollapseIcon /> : <ArrowExpandIcon />}
              />
            }
            className={
              fullScreen ? styles['boards-bar-actions__exit'] : undefined
            }
            aria-pressed={fullScreen}
            onClick={onToggleFullScreen}
          />
        </WithTooltip>
      )}
    </>
  );
}
