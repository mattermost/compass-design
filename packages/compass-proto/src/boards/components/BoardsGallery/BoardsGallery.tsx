import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import DragVerticalIcon from '@mattermost/compass-icons/components/drag-vertical';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type { BoardsCard, BoardsField, BoardsView } from '../../types';
import { boardsViewFields, sortBoardsCards } from '../../utils/cards';
import { boardsExcerpt } from '../../utils/format';
import { BoardsBanner } from '../BoardsBanner';
import { BoardsCardFields, type BoardsPeopleProps } from '../BoardsFieldValue';
import { BoardsQuickAdd } from '../BoardsQuickAdd';
import styles from './BoardsGallery.module.scss';

export interface BoardsGalleryProps extends BoardsPeopleProps {
  /** A gallery view: its card fields and whether titles show. */
  view: BoardsView;
  /** The board's attributes. */
  fields: BoardsField[];
  /** The cards to show (already searched); the view orders them. */
  cards: BoardsCard[];
  /** The board's card count before search (the plugin's `totalCards`): "No cards yet" shows only when it is 0. Default: `cards.length`. */
  totalCards?: number;
  /** A tile was pressed. */
  onOpenCard?: (cardId: string) => void;
  /** A tile's "…" was pressed (Copy link, Open thread, Duplicate, Delete in the plugin). */
  onCardMenu?: (cardId: string) => void;
  /** The "+ New" tile was pressed. */
  onQuickAdd?: () => void;
  /** The board can't change: no drag handles or "+ New". */
  readOnly?: boolean;
}

/**
 * A gallery (the plugin's `GalleryView`): a grid of 176px tiles, each with
 * its title, up to four lines of its description and its fields at the foot,
 * a "…" menu in the corner, and a dashed "+ New" tile at the end.
 */
export function BoardsGallery({
  view,
  fields,
  cards,
  totalCards,
  onOpenCard,
  onCardMenu,
  onQuickAdd,
  readOnly = false,
  people,
  avatars,
}: BoardsGalleryProps) {
  const ordered = sortBoardsCards(cards, view);
  const cardFields = boardsViewFields(view, fields);
  const showTitle = view.showTitle ?? true;

  return (
    <>
      {(totalCards ?? cards.length) === 0 && (
        <BoardsBanner>
          {readOnly
            ? 'No cards yet.'
            : 'No cards yet. Use + New at the end of the grid to add the first one.'}
        </BoardsBanner>
      )}
      <div className={styles['boards-gallery']}>
        <ul className={styles['boards-gallery__grid']} aria-label={view.title}>
          {ordered.map((card) => {
            const excerpt = card.description
              ? boardsExcerpt(card.description)
              : '';
            return (
              <li
                key={card.id}
                className={
                  readOnly
                    ? styles['boards-gallery__card']
                    : `${styles['boards-gallery__card']} ${styles['boards-gallery__card--reorderable']}`
                }
              >
                <button
                  type="button"
                  className={styles['boards-gallery__open']}
                  aria-label={`Open card ${card.title}`}
                  onClick={() => onOpenCard?.(card.id)}
                />
                {showTitle && (
                  <div className={styles['boards-gallery__title']}>
                    {card.title}
                  </div>
                )}
                {excerpt && (
                  <p className={styles['boards-gallery__excerpt']}>{excerpt}</p>
                )}
                <BoardsCardFields
                  card={card}
                  fields={cardFields}
                  className={styles['boards-gallery__fields']}
                  people={people}
                  avatars={avatars}
                />
                {!readOnly && (
                  <span
                    className={styles['boards-gallery__grip']}
                    role="button"
                    aria-roledescription="draggable"
                    aria-label={`Move card ${card.title}`}
                  >
                    <DragVerticalIcon size={16} />
                  </span>
                )}
                <div className={styles['boards-gallery__menu']}>
                  <WithTooltip label={`Actions for ${card.title}`}>
                    <IconButton
                      size="small"
                      icon={<Icon glyph={<DotsHorizontalIcon />} />}
                      aria-haspopup="menu"
                      onClick={() => onCardMenu?.(card.id)}
                    />
                  </WithTooltip>
                </div>
              </li>
            );
          })}
          <li className={styles['boards-gallery__new']}>
            <BoardsQuickAdd
              className={styles['boards-gallery__new-button']}
              disabled={readOnly}
              onClick={onQuickAdd}
            />
          </li>
        </ul>
      </div>
    </>
  );
}
