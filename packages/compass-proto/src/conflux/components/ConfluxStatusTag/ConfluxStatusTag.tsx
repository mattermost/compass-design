import type { MouseEvent } from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Tag } from '@mattermost/compass-ui/components/tag';
import type { ConfluxPageStatus } from '../../types';
import { cx } from '../../utils/cx';
import { CONFLUX_STATUS } from './confluxStatus';
import styles from './ConfluxStatusTag.module.scss';

export interface ConfluxStatusTagProps {
  /** The page's review status. `''` renders nothing. */
  status: ConfluxPageStatus;
  /**
   * Makes the tag a chip button (the page bar's status control). Omit for a
   * read-only tag.
   */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Shows a trailing `chevron-down`: the tag opens a status menu. Defaults to
   * on when `onClick` is set.
   */
  trigger?: boolean;
  /** Keeps the menu trigger pressed (`aria-expanded`) while its menu is open. */
  open?: boolean;
  className?: string;
}

/**
 * A page's review status as a small Compass `Tag` with a leading glyph:
 * Draft (default, `pencil-outline`), In review (warning, `eye-outline`),
 * Approved (success, `check-circle-outline`) and Changes requested (danger,
 * `alert-circle-outline`). With `onClick` it is the page bar's status chip
 * (the plugin's `page_status_control.tsx`).
 */
export default function ConfluxStatusTag({
  status,
  onClick,
  trigger = onClick !== undefined,
  open,
  className,
}: ConfluxStatusTagProps) {
  if (!status) return null;
  const { label, type, glyph } = CONFLUX_STATUS[status];
  const tag = (
    <Tag
      size="small"
      type={type}
      leadingIcon={<Icon glyph={glyph} />}
      label={
        <>
          {label}
          {trigger && (
            <span className={styles['conflux-status-tag__chevron']} aria-hidden>
              <Icon size="10" glyph={<ChevronDownIcon />} />
            </span>
          )}
        </>
      }
      className={onClick ? undefined : className}
    />
  );
  if (!onClick) return tag;
  return (
    <button
      type="button"
      className={cx(styles['conflux-status-tag'], className)}
      aria-label={`Status: ${label}`}
      aria-haspopup={trigger ? 'menu' : undefined}
      aria-expanded={trigger ? Boolean(open) : undefined}
      onClick={onClick}
    >
      {tag}
    </button>
  );
}
