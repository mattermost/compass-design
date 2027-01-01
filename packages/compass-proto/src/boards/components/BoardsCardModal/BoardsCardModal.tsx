import { useEffect, useId, useRef, useState } from 'react';
import CloseIcon from '@mattermost/compass-icons/components/close';
import DockLeftIcon from '@mattermost/compass-icons/components/dock-left';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import ProductBoardsIcon from '@mattermost/compass-icons/components/product-boards';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { useOverlayStage } from '../../../components/OverlayRoot';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type {
  BoardsCard,
  BoardsField,
  BoardsFieldType,
  BoardsPerson,
} from '../../types';
import { boardsPersonLookup } from '../../utils/people';
import {
  BoardsCardActivity,
  BoardsCardAttributes,
  BoardsCardComposer,
  BoardsCardDescription,
  BoardsCardTitle,
  type BoardsCardTab,
} from '../BoardsCardParts';
import styles from './BoardsCardModal.module.scss';

export type { BoardsCardTab } from '../BoardsCardParts';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface BoardsCardModalProps {
  /** Shows the modal; it animates out when this turns false. */
  open: boolean;
  /** The card shown. */
  card: BoardsCard;
  /** The board's name, in the topbar link. */
  boardName: string;
  /** The board's attributes, in the board's order. */
  fields: BoardsField[];
  /** People values and the history can name. */
  people?: BoardsPerson[];
  /** Avatar registry by person id. */
  avatars?: Partial<Record<string, string>>;
  /** The current user: "Set to me" is offered while a person attribute doesn't name them. */
  me?: BoardsPerson;
  /** "Now", for History's relative times; default the real time. */
  now?: Date;
  /** The tab shown first; default Comments. */
  defaultTab?: BoardsCardTab;
  /** Close, Escape or the backdrop. */
  onClose: () => void;
  /** The board link in the topbar was pressed (the plugin closes the card over the board). */
  onOpenBoard?: () => void;
  /** "Open in sidebar" was pressed (the host closes the modal and shows `BoardsCardSidebar`). */
  onOpenInSidebar?: () => void;
  /** Shows "Open in sidebar" (the plugin hides it where the server has no plugin sidebar). Default true. */
  canOpenInSidebar?: boolean;
  /** The add-reaction button under the description was pressed. */
  onAddReaction?: () => void;
  /** "Card actions" (Copy link, Open thread, Duplicate, Delete in the plugin). */
  onCardMenu?: () => void;
  /** "Manage" over the attributes. */
  onManageAttributes?: () => void;
  /** An attribute's value was pressed (the plugin opens its editor). */
  onEditValue?: (fieldId: string) => void;
  /** "+ Add attribute" picked a type; return the new attribute (`useBoardsAttributes`). Omit to leave the button out. */
  onAddAttribute?: (type: BoardsFieldType) => BoardsField;
  /** The new attribute was named. */
  onRenameAttribute?: (fieldId: string, name: string) => void;
  /** A comment was sent from the reply box. */
  onComment?: (message: string) => void;
  /** The card can't change: no editing affordances. */
  readOnly?: boolean;
  /** Overlay host; default the shell frame from `OverlayRootProvider`, else the body. */
  container?: HTMLElement | null;
}

/**
 * A card opened over the board (the plugin's `CardModal`, its default card
 * view): the board link, Card actions, Open in sidebar and Close on top;
 * the title, description, reactions and the Comments / History tabs on the
 * left; the card's attributes, then who created it and when, in a panel on
 * the right. Escape, Close and the backdrop close it.
 */
export function BoardsCardModal({
  open,
  card,
  boardName,
  fields,
  people,
  avatars,
  me,
  now,
  defaultTab = 'comments',
  onClose,
  onOpenBoard,
  onOpenInSidebar,
  canOpenInSidebar = true,
  onAddReaction,
  onCardMenu,
  onManageAttributes,
  onEditValue,
  onAddAttribute,
  onRenameAttribute,
  onComment,
  readOnly = false,
  container,
}: BoardsCardModalProps) {
  const stage = useOverlayStage(container);
  // State, not a ref: inside a shell the overlay root (and so the dialog) can
  // appear a render after `open`, and the effects below must run once it does.
  const [dialog, setDialog] = useState<HTMLDivElement | null>(null);
  const titleId = useId();
  const person = boardsPersonLookup(people, avatars);

  // Focus moves into the dialog on open and back to the trigger on close.
  useEffect(() => {
    if (!open || !dialog) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    dialog.focus();
    return () => previous?.focus?.();
  }, [open, dialog]);

  // Escape (unless an inner widget handled it) and a Tab trap: the dialog pattern. On the
  // document, so React handlers inside the dialog run first and can claim the key.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open || !dialog) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!dialog.contains(e.target as Node)) return;
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => !el.closest('[hidden]'));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = dialog.ownerDocument.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const doc = dialog.ownerDocument;
    doc.addEventListener('keydown', onKeyDown);
    return () => doc.removeEventListener('keydown', onKeyDown);
  }, [open, dialog]);

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      container={stage.container}
      lockScroll={stage.lockScroll}
      style={stage.style}
      className={styles['boards-card-modal-overlay']}
    >
      <div
        ref={setDialog}
        className={styles['boards-card-modal']}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className={styles['boards-card-modal__topbar']}>
          <button
            type="button"
            className={styles['boards-card-modal__board']}
            onClick={onOpenBoard}
          >
            <ProductBoardsIcon size={16} />
            <span className={styles['boards-card-modal__board-name']}>
              {boardName}
            </span>
          </button>
          <div className={styles['boards-card-modal__topbar-actions']}>
            <WithTooltip label="Card actions">
              <IconButton
                size="small"
                icon={<Icon glyph={<DotsHorizontalIcon />} />}
                aria-haspopup="menu"
                onClick={onCardMenu}
              />
            </WithTooltip>
            {canOpenInSidebar && (
              <WithTooltip label="Open in sidebar">
                <IconButton
                  size="small"
                  icon={
                    <Icon
                      glyph={<DockLeftIcon />}
                      className={styles['boards-card-modal__mirrored']}
                    />
                  }
                  onClick={onOpenInSidebar}
                />
              </WithTooltip>
            )}
            <WithTooltip label="Close">
              <IconButton
                size="small"
                icon={<Icon glyph={<CloseIcon />} />}
                onClick={onClose}
              />
            </WithTooltip>
          </div>
        </div>
        <div className={styles['boards-card-modal__body']}>
          <div className={styles['boards-card-modal__main']}>
            <BoardsCardTitle id={titleId} card={card} readOnly={readOnly} />
            <BoardsCardDescription
              card={card}
              readOnly={readOnly}
              onAddReaction={onAddReaction}
            />
            <BoardsCardActivity
              card={card}
              person={person}
              now={now}
              defaultTab={defaultTab}
              composer={
                readOnly ? undefined : (
                  <BoardsCardComposer key={card.id} onComment={onComment} />
                )
              }
            />
          </div>
          <aside
            className={styles['boards-card-modal__aside']}
            aria-label="Card attributes"
          >
            <BoardsCardAttributes
              card={card}
              fields={fields}
              person={person}
              me={me}
              readOnly={readOnly}
              onManageAttributes={onManageAttributes}
              onEditValue={onEditValue}
              onAddAttribute={onAddAttribute}
              onRenameAttribute={onRenameAttribute}
            />
          </aside>
        </div>
      </div>
    </ModalOverlay>
  );
}
