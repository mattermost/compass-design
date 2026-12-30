import type { KeyboardEvent, ReactNode } from 'react';
import { useRef } from 'react';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type { BoardsView } from '../../types';
import { cx } from '../../utils/cx';
import { BoardsViewTypeIcon } from '../BoardsTypeIcon';
import styles from './BoardsViewTabs.module.scss';

export interface BoardsViewTabsProps {
  /** The board's views, in tab order. */
  views: BoardsView[];
  /** The view shown. */
  activeViewId: string;
  /** A tab was pressed. */
  onSelect?: (viewId: string) => void;
  /** The "+" (Add view) button was pressed. */
  onAddView?: () => void;
  /** The selected tab's "…" (view actions) was pressed. */
  onViewMenu?: (viewId: string) => void;
  /** Views can be switched but not added or changed: no "…", "+" disabled. */
  readOnly?: boolean;
  /** Board controls at the end of the row (`BoardsBarActions`). */
  actions?: ReactNode;
}

/**
 * The row of view tabs over a board (the plugin's `ViewTabs`): a tab per
 * view with its type icon and title, the selected one underlined in the
 * button colour with its "…" over its right edge on hover, then Add view and
 * the board's controls.
 */
export function BoardsViewTabs({
  views,
  activeViewId,
  onSelect,
  onAddView,
  onViewMenu,
  readOnly = false,
  actions,
}: BoardsViewTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Arrow keys, Home and End move focus along the tabs.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[data-view-id]') ?? [],
    );
    const index = tabs.indexOf(e.target as HTMLElement);
    if (index < 0) return;
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft')
      next = (index + tabs.length - 1) % tabs.length;
    else next = e.key === 'Home' ? 0 : tabs.length - 1;
    e.preventDefault();
    tabs[next]?.focus();
  };

  return (
    <nav className={styles['boards-view-tabs']} aria-label="Board views">
      <div ref={listRef} className={styles['boards-view-tabs__list']}>
        {views.map((view) => {
          const selected = view.id === activeViewId;
          return (
            <div
              key={view.id}
              className={cx(
                styles['boards-view-tabs__tab'],
                selected && styles['boards-view-tabs__tab--selected'],
              )}
            >
              <button
                type="button"
                className={styles['boards-view-tabs__button']}
                aria-current={selected ? 'page' : undefined}
                tabIndex={selected ? 0 : -1}
                title={view.title}
                data-view-id={view.id}
                onKeyDown={onKeyDown}
                onClick={() => {
                  if (!selected) onSelect?.(view.id);
                }}
              >
                <BoardsViewTypeIcon type={view.type} />
                <span className={styles['boards-view-tabs__title']}>
                  {view.title}
                </span>
              </button>
              {selected && !readOnly && (
                <div className={styles['boards-view-tabs__menu']}>
                  <WithTooltip label={`Actions for view ${view.title}`}>
                    <IconButton
                      size="x-small"
                      padding="compact"
                      icon={<Icon glyph={<DotsHorizontalIcon />} />}
                      aria-haspopup="menu"
                      onClick={() => onViewMenu?.(view.id)}
                    />
                  </WithTooltip>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles['boards-view-tabs__add']}>
        <WithTooltip label="Add a new view">
          <IconButton
            size="small"
            icon={<Icon glyph={<PlusIcon />} />}
            aria-label="Add view"
            aria-haspopup="menu"
            disabled={readOnly}
            onClick={onAddView}
          />
        </WithTooltip>
      </div>
      {actions && (
        <div className={styles['boards-view-tabs__actions']}>{actions}</div>
      )}
    </nav>
  );
}
