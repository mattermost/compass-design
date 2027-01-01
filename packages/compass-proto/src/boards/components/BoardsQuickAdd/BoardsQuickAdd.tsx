import PlusIcon from '@mattermost/compass-icons/components/plus';
import { cx } from '../../utils/cx';
import styles from './BoardsQuickAdd.module.scss';

export interface BoardsQuickAddProps {
  /** Button text; default "New". */
  label?: string;
  /** Names the button for assistive technology, e.g. "New card in Blocked". */
  'aria-label'?: string;
  /** The board is read-only. */
  disabled?: boolean;
  /** The plugin opens a title input here; prototypes get the press. */
  onClick?: () => void;
  className?: string;
}

/**
 * The "+ New" button under a column, a table group or the gallery (the
 * plugin's `QuickAdd` closed state, `.boards-quick-add__button`).
 */
export function BoardsQuickAdd({
  label = 'New',
  disabled = false,
  onClick,
  className,
  ...rest
}: BoardsQuickAddProps) {
  return (
    <button
      type="button"
      className={cx(styles['boards-quick-add'], className)}
      disabled={disabled}
      onClick={onClick}
      aria-label={rest['aria-label']}
    >
      <PlusIcon size={16} />
      {label}
    </button>
  );
}
