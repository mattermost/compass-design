import type { KeyboardEvent } from 'react';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import DragVerticalIcon from '@mattermost/compass-icons/components/drag-vertical';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type { BoardsCard, BoardsField, BoardsView } from '../../types';
import {
  boardsViewFields,
  sortBoardsCards,
  splitBoardsColumns,
  type BoardsGroup,
} from '../../utils/cards';
import { boardsOptionColor } from '../../utils/options';
import { BoardsBanner } from '../BoardsBanner';
import { BoardsCardFields, type BoardsPeopleProps } from '../BoardsFieldValue';
import { BoardsQuickAdd } from '../BoardsQuickAdd';
import styles from './BoardsKanban.module.scss';

export interface BoardsKanbanProps extends BoardsPeopleProps {
  /** A kanban view: its group-by attribute, columns and card fields. */
  view: BoardsView;
  /** The board's attributes. */
  fields: BoardsField[];
  /** The cards to show (already searched); the view orders them. */
  cards: BoardsCard[];
  /** The board's card count before search (the plugin's `totalCards`): "No cards yet" shows only when it is 0. Default: `cards.length`. */
  totalCards?: number;
  /** A card was opened (click, Enter or Space). */
  onOpenCard?: (cardId: string) => void;
  /** "+ New" in a column was pressed, with the column's key. */
  onQuickAdd?: (columnKey: string) => void;
  /** A column's "…" was pressed (the plugin offers "Hide column"). */
  onColumnMenu?: (columnKey: string) => void;
  /** A hidden column's eye was pressed. */
  onShowColumn?: (columnKey: string) => void;
  /** "+ Add column" was pressed. */
  onAddColumn?: () => void;
  /**
   * The columns are the board's own select's options: drag handles, the
   * column menu and "Add column". Off for a team or system attribute.
   */
  editableColumns?: boolean;
  /** The board can't change: no "+ New", menus or handles. */
  readOnly?: boolean;
}

function ColumnDot({ group }: { group: BoardsGroup }) {
  if (group.isEmptyColumn) return null;
  return (
    <span
      className={styles['boards-kanban__dot']}
      style={{ backgroundColor: boardsOptionColor(group.color) }}
      aria-hidden
    />
  );
}

function openOnKey(e: KeyboardEvent, open: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    open();
  }
}

/**
 * A kanban board (the plugin's `KanbanBoard`): a 272px column per option of
 * the group-by attribute with its dot, name and count, cards with their title
 * and chosen fields, "+ New" at each column's foot, then the hidden columns
 * and "Add column". The whole board scrolls; column headers stick.
 */
export function BoardsKanban({
  view,
  fields,
  cards,
  totalCards,
  onOpenCard,
  onQuickAdd,
  onColumnMenu,
  onShowColumn,
  onAddColumn,
  editableColumns = true,
  readOnly = false,
  people,
  avatars,
}: BoardsKanbanProps) {
  const ordered = sortBoardsCards(cards, view);
  const { shown, hidden } = splitBoardsColumns(ordered, view, fields);
  const cardFields = boardsViewFields(view, fields);
  const total = totalCards ?? cards.length;

  return (
    <>
      {total === 0 && (
        <BoardsBanner>
          {readOnly
            ? 'No cards yet.'
            : 'No cards yet. Use + New in a column to add the first one.'}
        </BoardsBanner>
      )}
      <div className={styles['boards-kanban']}>
        {shown.map((group) => (
          <section
            key={group.key}
            className={styles['boards-kanban__column']}
            aria-label={group.name}
          >
            <div className={styles['boards-kanban__header']}>
              <ColumnDot group={group} />
              <span className={styles['boards-kanban__name']}>
                {group.name}
              </span>
              <span
                className={styles['boards-kanban__count']}
                aria-label={`${group.cards.length} cards`}
              >
                {group.cards.length}
              </span>
              {!readOnly && editableColumns && (
                <span className={styles['boards-kanban__menu']}>
                  <WithTooltip label={`Options for column ${group.name}`}>
                    <IconButton
                      size="x-small"
                      icon={<Icon glyph={<DotsHorizontalIcon />} />}
                      aria-haspopup="menu"
                      onClick={() => onColumnMenu?.(group.key)}
                    />
                  </WithTooltip>
                </span>
              )}
              {!readOnly && editableColumns && !group.isEmptyColumn && (
                <span
                  className={styles['boards-kanban__drag-handle']}
                  aria-label={`Move column ${group.name}`}
                  aria-roledescription="column"
                  role="button"
                  title="Drag to move"
                >
                  <DragVerticalIcon size={16} />
                </span>
              )}
            </div>
            <div className={styles['boards-kanban__cards']}>
              {group.cards.map((card) => (
                <div key={card.id} className={styles['boards-kanban__card']}>
                  <div
                    className={styles['boards-kanban__card-body']}
                    role="button"
                    tabIndex={0}
                    aria-roledescription="card"
                    onClick={() => onOpenCard?.(card.id)}
                    onKeyDown={(e) => openOnKey(e, () => onOpenCard?.(card.id))}
                  >
                    <div className={styles['boards-kanban__card-title']}>
                      {card.title}
                    </div>
                    <BoardsCardFields
                      card={card}
                      fields={cardFields}
                      people={people}
                      avatars={avatars}
                    />
                  </div>
                </div>
              ))}
              <BoardsQuickAdd
                disabled={readOnly}
                aria-label={`New card in ${group.name}`}
                onClick={() => onQuickAdd?.(group.key)}
              />
            </div>
          </section>
        ))}
        {hidden.length > 0 && (
          <section
            className={styles['boards-kanban__hidden']}
            aria-label="Hidden columns"
          >
            <h3 className={styles['boards-kanban__hidden-title']}>
              Hidden columns
            </h3>
            <ul className={styles['boards-kanban__hidden-list']}>
              {hidden.map((group) => (
                <li
                  key={group.key}
                  className={styles['boards-kanban__hidden-item']}
                >
                  <ColumnDot group={group} />
                  <span className={styles['boards-kanban__hidden-name']}>
                    {group.name}
                  </span>
                  <span
                    className={styles['boards-kanban__count']}
                    aria-label={`${group.cards.length} cards`}
                  >
                    {group.cards.length}
                  </span>
                  {!readOnly && (
                    <span className={styles['boards-kanban__hidden-show']}>
                      <WithTooltip label="Show column">
                        <IconButton
                          size="x-small"
                          icon={<Icon glyph={<EyeOutlineIcon />} />}
                          aria-label={`Show column ${group.name}`}
                          onClick={() => onShowColumn?.(group.key)}
                        />
                      </WithTooltip>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        {editableColumns && (
          <div className={styles['boards-kanban__add-column']}>
            <button
              type="button"
              className={styles['boards-kanban__add-column-button']}
              disabled={readOnly}
              onClick={onAddColumn}
            >
              <PlusIcon size={16} />
              Add column
            </button>
          </div>
        )}
      </div>
    </>
  );
}
