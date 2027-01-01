import { useEffect, useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { createPortal } from 'react-dom';
import { useOverlayStage } from '../../../components/OverlayRoot';
import type {
  BoardsBoard,
  BoardsField,
  BoardsFieldType,
  BoardsPerson,
} from '../../types';
import { searchBoardsCards } from '../../utils/cards';
import { cx } from '../../utils/cx';
import { useBoardsAttributes } from '../../utils/useBoardsAttributes';
import { BoardsBanner } from '../BoardsBanner';
import { BoardsBarActions } from '../BoardsBarActions';
import { BoardsCalendar } from '../BoardsCalendar';
import { BoardsCardModal } from '../BoardsCardModal';
import { BoardsGallery } from '../BoardsGallery';
import { BoardsKanban } from '../BoardsKanban';
import { BoardsTable } from '../BoardsTable';
import { BoardsTimeline } from '../BoardsTimeline';
import { BoardsToolbar, type BoardsToolbarControl } from '../BoardsToolbar';
import { BoardsViewTabs } from '../BoardsViewTabs';
import styles from './BoardsBoardView.module.scss';

export interface BoardsBoardViewProps {
  /** The board: attributes, views and cards. */
  board: BoardsBoard;
  /** The view shown (controlled). Omit to let the component keep it. */
  activeViewId?: string;
  /** The view shown first when uncontrolled; default the first view. */
  defaultViewId?: string;
  /** A view tab was pressed. */
  onViewChange?: (viewId: string) => void;
  /** The open card (controlled); `null` for none. Omit to let the component keep it. */
  openCardId?: string | null;
  /** A card was opened, or the modal closed (`null`). */
  onOpenCardChange?: (cardId: string | null) => void;
  /** Today, `YYYY-MM-DD`, for the calendar and timeline. */
  today: string;
  /** People user attributes name. */
  people?: BoardsPerson[];
  /** Avatar registry by person id. */
  avatars?: Partial<Record<string, string>>;
  /** The current user, for "Set to me". */
  me?: BoardsPerson;
  /** "Now", for the card's History; default the real time. */
  now?: Date;
  /** The board can't change: a warning banner, and no editing affordances. */
  readOnly?: boolean;
  /** A toolbar trigger was pressed (Group by, Properties, Filter, Sort…). */
  onToolbarControl?: (control: BoardsToolbarControl) => void;
  /** "Manage attributes" (in the bar or the card) was pressed. */
  onManageAttributes?: () => void;
  /**
   * Shows the full-screen button beside "Manage attributes". Default true.
   * Full screen covers the shell frame (the overlay root), never the window.
   */
  canFullScreen?: boolean;
  /**
   * The card modal's "Open in sidebar" was pressed: the modal closes, and the
   * host shows the card in `BoardsCardSidebar` (in `ProductShell`'s `trailing`).
   */
  onOpenCardInSidebar?: (cardId: string) => void;
  /**
   * "+ Add attribute" in the card picked a type; return the new attribute. Pass
   * `useBoardsAttributes(board)`'s `addAttribute` (with its `board`) to share
   * added attributes with `BoardsCardSidebar`. Omit to keep them here.
   */
  onAddAttribute?: (type: BoardsFieldType) => BoardsField;
  /** The new attribute was named; pair with `onAddAttribute`. */
  onRenameAttribute?: (fieldId: string, name: string) => void;
  /** Overlay host for the card modal and full screen; default the shell frame, else the body. */
  container?: HTMLElement | null;
  className?: string;
}

/**
 * A whole board (the plugin's `BoardView`): the view tabs with Manage
 * attributes and full screen, the view's toolbar, the view itself (kanban,
 * table, calendar, gallery or timeline) and the card modal. Search, collapsed
 * table groups and full screen are kept here; the open view and card can be
 * controlled.
 */
export function BoardsBoardView({
  board: boardProp,
  activeViewId,
  defaultViewId,
  onViewChange,
  openCardId,
  onOpenCardChange,
  today,
  people,
  avatars,
  me,
  now,
  readOnly = false,
  onToolbarControl,
  onManageAttributes,
  canFullScreen = true,
  onOpenCardInSidebar,
  onAddAttribute,
  onRenameAttribute,
  container,
  className,
}: BoardsBoardViewProps) {
  // Added attributes live here unless the host keeps them (to share with the sidebar).
  const own = useBoardsAttributes(boardProp);
  const board = onAddAttribute ? boardProp : own.board;
  const addAttribute = onAddAttribute ?? own.addAttribute;
  const renameAttribute = onAddAttribute
    ? onRenameAttribute
    : own.renameAttribute;
  const stage = useOverlayStage(container);
  const [ownViewId, setOwnViewId] = useState(
    defaultViewId ?? board.views[0]?.id,
  );
  const [ownCardId, setOwnCardId] = useState<string | null>(null);
  const [lastCardId, setLastCardId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, string[]>>({});
  const [fullScreenState, setFullScreen] = useState(false);
  const fullScreen = canFullScreen && fullScreenState;

  const viewId = activeViewId ?? ownViewId;
  const view = board.views.find((v) => v.id === viewId) ?? board.views[0];
  const cardId = openCardId === undefined ? ownCardId : openCardId;
  // The modal keeps its last card while it animates out.
  const shownCard = board.cards.find((c) => c.id === (cardId ?? lastCardId));

  const selectView = (id: string) => {
    setOwnViewId(id);
    setSearch('');
    onViewChange?.(id);
  };
  const openCard = (id: string | null) => {
    setOwnCardId(id);
    onOpenCardChange?.(id);
  };
  // Remember the card however it opened (here or through `openCardId`), so the
  // modal can animate out after the host clears it.
  useEffect(() => {
    if (cardId) setLastCardId(cardId);
  }, [cardId]);

  if (!view) {
    return (
      <div className={cx(styles['boards-board-view'], className)}>
        <BoardsBanner>This board has no views yet</BoardsBanner>
      </div>
    );
  }

  const cards = searchBoardsCards(board.cards, search);
  // As the plugin: views say "No cards yet" only for an empty board; a search
  // that hides every card gets its own banner.
  const searchHidesAll =
    board.cards.length > 0 && cards.length === 0 && search.trim() !== '';
  const common = {
    view,
    fields: board.fields,
    cards,
    totalCards: board.cards.length,
    readOnly,
    onOpenCard: (id: string) => openCard(id),
  };
  const peopleProps = { people, avatars };

  let body;
  switch (view.type) {
    case 'kanban':
      body = <BoardsKanban {...common} {...peopleProps} />;
      break;
    case 'table':
      body = (
        <BoardsTable
          {...common}
          {...peopleProps}
          collapsedGroupKeys={collapsed[view.id] ?? []}
          onToggleGroup={(key, isCollapsed) =>
            setCollapsed((current) => {
              const keys = (current[view.id] ?? []).filter((k) => k !== key);
              return {
                ...current,
                [view.id]: isCollapsed ? [...keys, key] : keys,
              };
            })
          }
        />
      );
      break;
    case 'calendar':
      body = (
        <BoardsCalendar
          key={view.id}
          {...common}
          {...peopleProps}
          today={today}
        />
      );
      break;
    case 'gallery':
      body = <BoardsGallery {...common} {...peopleProps} />;
      break;
    case 'timeline':
      body = <BoardsTimeline key={view.id} {...common} today={today} />;
      break;
  }

  const page = (
    <div
      className={cx(
        styles['boards-board-view'],
        fullScreen && styles['boards-board-view--full-screen'],
        className,
      )}
    >
      {readOnly && (
        <BoardsBanner tone="warning">
          Boards is read-only until the PostAttributes feature flag is enabled.
        </BoardsBanner>
      )}
      <BoardsViewTabs
        views={board.views}
        activeViewId={view.id}
        onSelect={selectView}
        readOnly={readOnly}
        actions={
          <BoardsBarActions
            readOnly={readOnly}
            canFullScreen={canFullScreen}
            fullScreen={fullScreen}
            onToggleFullScreen={() => setFullScreen((f) => !f)}
            onManageAttributes={onManageAttributes}
          />
        }
      />
      <BoardsToolbar
        view={view}
        fields={board.fields}
        searchText={search}
        onSearchChange={setSearch}
        onControl={onToolbarControl}
        readOnly={readOnly}
      />
      {searchHidesAll && (
        <BoardsBanner filtered>
          <span>No cards match "{search.trim()}".</span>
          <Button
            emphasis="quaternary"
            size="small"
            onClick={() => setSearch('')}
          >
            Clear search
          </Button>
        </BoardsBanner>
      )}
      {body}
      {shownCard && (
        <BoardsCardModal
          open={Boolean(cardId)}
          card={shownCard}
          boardName={board.name}
          fields={board.fields}
          people={people}
          avatars={avatars}
          me={me}
          now={now}
          readOnly={readOnly}
          container={container}
          onClose={() => openCard(null)}
          onOpenBoard={() => openCard(null)}
          canOpenInSidebar={Boolean(onOpenCardInSidebar)}
          onOpenInSidebar={() => {
            const id = cardId;
            openCard(null);
            if (id) onOpenCardInSidebar?.(id);
          }}
          onManageAttributes={onManageAttributes}
          onAddAttribute={addAttribute}
          onRenameAttribute={renameAttribute}
        />
      )}
    </div>
  );

  // Full screen covers the shell frame (the overlay root), not the window.
  return fullScreen && stage.container
    ? createPortal(page, stage.container)
    : page;
}
