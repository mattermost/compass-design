import type { MouseEvent } from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import { cx } from '../../utils/cx';
import styles from './ConfluxSpaceToggle.module.scss';

export interface ConfluxSpaceToggleProps {
  /** The space's page tree is shown under its channel row. */
  expanded: boolean;
  /** Pressed: show or hide the page tree. */
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Space name, for the accessible name ("Expand Product Handbook"). */
  name: string;
  /** `id` of the page tree it shows and hides (`aria-controls`). */
  controlsId?: string;
  className?: string;
}

/**
 * The chevron after a space's name in its channel row (the plugin's
 * `space_sidebar_toggle.tsx`): shows or hides the space's page tree. Pass it
 * to the row's `actions` with `actionsReveal="always"`.
 */
export default function ConfluxSpaceToggle({
  expanded,
  onToggle,
  name,
  controlsId,
  className,
}: ConfluxSpaceToggleProps) {
  return (
    <button
      type="button"
      className={cx(styles['conflux-space-toggle'], className)}
      aria-expanded={expanded}
      aria-controls={controlsId}
      aria-label={`${expanded ? 'Collapse' : 'Expand'} ${name}`}
      onClick={(event) => {
        // The row behind it opens the channel; the toggle only folds the tree.
        event.stopPropagation();
        onToggle(event);
      }}
    >
      {expanded ? (
        <ChevronDownIcon size={16} />
      ) : (
        <ChevronRightIcon size={16} />
      )}
    </button>
  );
}
