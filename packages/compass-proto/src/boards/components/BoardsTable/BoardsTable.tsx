import type { ReactNode } from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import DragVerticalIcon from '@mattermost/compass-icons/components/drag-vertical';
import OpenInNewIcon from '@mattermost/compass-icons/components/open-in-new';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type {
  BoardsCalculation,
  BoardsCard,
  BoardsField,
  BoardsView,
} from '../../types';
import {
  BOARDS_TITLE_COLUMN,
  boardsCalculationName,
  boardsCalculationsFor,
  calculateBoards,
  type BoardsCalculationColumn,
} from '../../utils/calculations';
import {
  boardsFieldById,
  boardsViewFields,
  groupBoardsCards,
  sortBoardsCards,
} from '../../utils/cards';
import { cx } from '../../utils/cx';
import { boardsOptionColor } from '../../utils/options';
import { BoardsBanner } from '../BoardsBanner';
import { BoardsFieldValue, type BoardsPeopleProps } from '../BoardsFieldValue';
import { BoardsFieldTypeIcon } from '../BoardsTypeIcon';
import { BoardsQuickAdd } from '../BoardsQuickAdd';
import styles from './BoardsTable.module.scss';

/** Width of an attribute column without a stored width (`DEFAULT_COLUMN_WIDTH`). */
export const BOARDS_COLUMN_WIDTH = 200;
/** Width of the title column without a stored width (`DEFAULT_TITLE_COLUMN_WIDTH`). */
export const BOARDS_TITLE_COLUMN_WIDTH = 360;

export interface BoardsTableProps extends BoardsPeopleProps {
  /** A table view: its columns (card fields), widths, grouping and calculations. */
  view: BoardsView;
  /** The board's attributes. */
  fields: BoardsField[];
  /** The cards to show (already searched); the view orders them. */
  cards: BoardsCard[];
  /** The board's card count before search (the plugin's `totalCards`): "No cards yet" shows only when it is 0. Default: `cards.length`. */
  totalCards?: number;
  /** Group keys whose rows are folded away. */
  collapsedGroupKeys?: string[];
  /** A group's chevron was pressed: `collapsed` is the state it asks for. */
  onToggleGroup?: (groupKey: string, collapsed: boolean) => void;
  /** A card's open button was pressed. As in the plugin, the title itself only starts an edit, and does nothing when read-only. */
  onOpenCard?: (cardId: string) => void;
  /** "+ New" was pressed: under a group (its key) or under the table (undefined). */
  onQuickAdd?: (groupKey?: string) => void;
  /** A column header's "…" was pressed. */
  onColumnMenu?: (fieldId: string) => void;
  /** A calculation trigger was pressed, with its column (`title` or an attribute id). */
  onCalculationMenu?: (columnId: string) => void;
  /** The board can't change: no editing affordances, menus or "+ New". */
  readOnly?: boolean;
}

function Dot({ color }: { color?: Parameters<typeof boardsOptionColor>[0] }) {
  return (
    <span
      className={styles['boards-table__dot']}
      style={{ backgroundColor: boardsOptionColor(color) }}
      aria-hidden
    />
  );
}

function FillerCell({ className }: { className?: string }) {
  return (
    <td
      className={cx(
        className ?? styles['boards-table__cell'],
        styles['boards-table__filler'],
      )}
      aria-hidden
    />
  );
}

/**
 * A table (the plugin's `TableView`): a sticky header row of attribute names
 * with their type icons, a row per card with its title (sticky on the left)
 * and values, groups with a chevron, dot, name, count and "+ New" when the
 * view groups, a calculation row under each group, and the board's total
 * calculation row stuck to the bottom.
 */
export function BoardsTable({
  view,
  fields,
  cards,
  totalCards,
  collapsedGroupKeys = [],
  onToggleGroup,
  onOpenCard,
  onQuickAdd,
  onColumnMenu,
  onCalculationMenu,
  readOnly = false,
  people,
  avatars,
}: BoardsTableProps) {
  const columns = boardsViewFields(view, fields);
  const ordered = sortBoardsCards(cards, view);
  const groupBy = boardsFieldById(fields, view.groupByFieldId);
  const groups = groupBy ? groupBoardsCards(ordered, view, fields) : null;
  const widths: Record<string, number> = {
    [BOARDS_TITLE_COLUMN]:
      view.columnWidths?.[BOARDS_TITLE_COLUMN] ?? BOARDS_TITLE_COLUMN_WIDTH,
  };
  for (const field of columns)
    widths[field.id] = view.columnWidths?.[field.id] ?? BOARDS_COLUMN_WIDTH;
  const tableWidth = Object.values(widths).reduce((sum, w) => sum + w, 0);
  const colSpan = columns.length + 2;

  const calculationRow = (
    rowCards: BoardsCard[],
    scope: { key: string; name?: string; total: boolean },
  ) => {
    const entries: Array<{
      id: string;
      column: BoardsCalculationColumn;
      name: string;
    }> = [
      { id: BOARDS_TITLE_COLUMN, column: BOARDS_TITLE_COLUMN, name: 'Title' },
      ...columns.map((field) => ({
        id: field.id,
        column: field,
        name: field.name,
      })),
    ];
    const where = scope.name ? ` in ${scope.name}` : '';
    return (
      <tr
        className={cx(
          styles['boards-table__calculation-row'],
          scope.total && styles['boards-table__calculation-row--total'],
        )}
      >
        {entries.map(({ id, column, name }, i) => {
          const stored: BoardsCalculation = view.calculations?.[id] ?? 'none';
          const calculation = boardsCalculationsFor(column).includes(stored)
            ? stored
            : 'none';
          const chosen = calculation !== 'none';
          const value = chosen
            ? calculateBoards(calculation, rowCards, column)
            : '';
          const caption = i === 0 && scope.total ? scope.name : undefined;
          return (
            <td
              key={id}
              className={cx(
                styles['boards-table__calculation'],
                id === BOARDS_TITLE_COLUMN &&
                  styles['boards-table__calculation--title'],
              )}
            >
              {caption && (
                <span className={styles['boards-table__calculation-caption']}>
                  {caption}
                </span>
              )}
              {(chosen || !readOnly) && (
                <button
                  type="button"
                  className={cx(
                    styles['boards-table__calculation-trigger'],
                    !chosen &&
                      styles['boards-table__calculation-trigger--empty'],
                  )}
                  aria-haspopup="menu"
                  aria-label={
                    chosen
                      ? `${boardsCalculationName(calculation)} ${value} for ${name}${where}`
                      : `Calculate ${name}${where}`
                  }
                  disabled={readOnly}
                  onClick={() => onCalculationMenu?.(id)}
                >
                  <span className={styles['boards-table__calculation-name']}>
                    {boardsCalculationName(calculation)}
                  </span>
                  {chosen && (
                    <span className={styles['boards-table__calculation-value']}>
                      {value}
                    </span>
                  )}
                </button>
              )}
            </td>
          );
        })}
        <FillerCell className={styles['boards-table__calculation']} />
      </tr>
    );
  };

  const rows = (rowCards: BoardsCard[]): ReactNode =>
    rowCards.map((card) => (
      <tr key={card.id} className={styles['boards-table__row']}>
        <th
          scope="row"
          className={cx(
            styles['boards-table__cell'],
            styles['boards-table__cell--title'],
          )}
        >
          <div className={styles['boards-table__title-wrap']}>
            {!readOnly && (
              <span
                className={styles['boards-table__grip']}
                role="button"
                aria-roledescription="draggable"
                aria-label={`Move card ${card.title}`}
              >
                <DragVerticalIcon size={16} />
              </span>
            )}
            <div
              className={styles['boards-table__title']}
              role={readOnly ? undefined : 'button'}
              tabIndex={readOnly ? undefined : 0}
            >
              {card.title}
            </div>
            <span className={styles['boards-table__open']}>
              <WithTooltip label="Open card">
                <IconButton
                  size="small"
                  icon={<Icon glyph={<OpenInNewIcon />} />}
                  aria-label={`Open card ${card.title}`}
                  onClick={() => onOpenCard?.(card.id)}
                />
              </WithTooltip>
            </span>
          </div>
        </th>
        {columns.map((field) => (
          <td key={field.id} className={styles['boards-table__cell']}>
            <div
              className={styles['boards-table__value']}
              role={readOnly ? undefined : 'button'}
              tabIndex={readOnly ? undefined : 0}
              aria-label={readOnly ? undefined : `Edit ${field.name}`}
            >
              <BoardsFieldValue
                field={field}
                value={card.values[field.id]}
                showNames
                people={people}
                avatars={avatars}
              />
            </div>
          </td>
        ))}
        <FillerCell />
      </tr>
    ));

  return (
    <>
      {(totalCards ?? cards.length) === 0 && (
        <BoardsBanner>
          {readOnly
            ? 'No cards yet.'
            : 'No cards yet. Use + New to add the first one.'}
        </BoardsBanner>
      )}
      <div className={styles['boards-table__scroll']}>
        <table
          className={styles['boards-table']}
          aria-label={view.title}
          style={{ width: tableWidth, minWidth: '100%' }}
        >
          <colgroup>
            <col style={{ width: widths[BOARDS_TITLE_COLUMN] }} />
            {columns.map((field) => (
              <col key={field.id} style={{ width: widths[field.id] }} />
            ))}
            <col />
          </colgroup>
          <thead>
            <tr>
              <th
                scope="col"
                className={cx(
                  styles['boards-table__th'],
                  styles['boards-table__th--title'],
                )}
              >
                <div className={styles['boards-table__header']}>
                  <div className={styles['boards-table__header-label']}>
                    <span className={styles['boards-table__header-name']}>
                      Title
                    </span>
                  </div>
                </div>
              </th>
              {columns.map((field) => (
                <th
                  key={field.id}
                  scope="col"
                  className={styles['boards-table__th']}
                  aria-label={field.name}
                >
                  <div className={styles['boards-table__header']}>
                    <div className={styles['boards-table__header-label']}>
                      <BoardsFieldTypeIcon type={field.type} />
                      <span className={styles['boards-table__header-name']}>
                        {field.name}
                      </span>
                    </div>
                    {!readOnly && (
                      <span className={styles['boards-table__menu']}>
                        <WithTooltip label={`Options for ${field.name}`}>
                          <IconButton
                            size="small"
                            icon={<Icon glyph={<DotsHorizontalIcon />} />}
                            aria-haspopup="menu"
                            onClick={() => onColumnMenu?.(field.id)}
                          />
                        </WithTooltip>
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th
                className={cx(
                  styles['boards-table__th'],
                  styles['boards-table__filler'],
                )}
                aria-hidden
              />
            </tr>
          </thead>
          {groups ? (
            groups.map((group) => {
              const collapsed = collapsedGroupKeys.includes(group.key);
              return (
                <tbody key={group.key}>
                  <tr className={styles['boards-table__group-row']}>
                    <td colSpan={colSpan}>
                      <div className={styles['boards-table__group-header']}>
                        <WithTooltip
                          label={`${collapsed ? 'Expand' : 'Collapse'} group`}
                        >
                          <IconButton
                            size="small"
                            icon={
                              <Icon
                                glyph={
                                  collapsed ? (
                                    <ChevronRightIcon />
                                  ) : (
                                    <ChevronDownIcon />
                                  )
                                }
                              />
                            }
                            aria-label={`${collapsed ? 'Expand' : 'Collapse'} group ${group.name}`}
                            aria-expanded={!collapsed}
                            onClick={() =>
                              onToggleGroup?.(group.key, !collapsed)
                            }
                          />
                        </WithTooltip>
                        {!group.isEmptyColumn && <Dot color={group.color} />}
                        <span className={styles['boards-table__group-name']}>
                          {group.name}
                        </span>
                        <span
                          className={styles['boards-table__count']}
                          aria-label={`${group.cards.length} cards`}
                        >
                          {group.cards.length}
                        </span>
                        <BoardsQuickAdd
                          disabled={readOnly}
                          aria-label={`New card in ${group.name}`}
                          onClick={() => onQuickAdd?.(group.key)}
                        />
                      </div>
                    </td>
                  </tr>
                  {!collapsed && rows(group.cards)}
                  {calculationRow(group.cards, {
                    key: group.key,
                    name: group.name,
                    total: false,
                  })}
                </tbody>
              );
            })
          ) : (
            <tbody>{rows(ordered)}</tbody>
          )}
          <tfoot>
            {!groups && (
              <tr>
                <td
                  colSpan={colSpan}
                  className={styles['boards-table__footer']}
                >
                  <BoardsQuickAdd
                    disabled={readOnly}
                    onClick={() => onQuickAdd?.()}
                  />
                </td>
              </tr>
            )}
            {calculationRow(ordered, {
              key: 'total',
              name: groups ? 'All cards' : undefined,
              total: true,
            })}
          </tfoot>
        </table>
      </div>
    </>
  );
}
