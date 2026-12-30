import { useEffect, useId, useRef, useState } from 'react';
import CloseIcon from '@mattermost/compass-icons/components/close';
import DockLeftIcon from '@mattermost/compass-icons/components/dock-left';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import EmoticonPlusOutlineIcon from '@mattermost/compass-icons/components/emoticon-plus-outline';
import PaperclipIcon from '@mattermost/compass-icons/components/paperclip';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import ProductBoardsIcon from '@mattermost/compass-icons/components/product-boards';
import TuneIcon from '@mattermost/compass-icons/components/tune';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { ReactionsRow } from '@mattermost/compass-ui/components/reactions-row';
import { Tabs } from '@mattermost/compass-ui/components/tabs';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import Message from '../../../components/Message/Message';
import MessageInput from '../../../components/MessageInput/MessageInput';
import { useOverlayStage } from '../../../components/OverlayRoot';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type { BoardsCard, BoardsField, BoardsPerson } from '../../types';
import {
  boardsOption,
  boardsValueIds,
  isBoardsFieldValueEmpty,
} from '../../utils/cards';
import { cx } from '../../utils/cx';
import {
  boardsRelativeTime,
  formatBoardsDate,
  formatBoardsDateTime,
  formatBoardsNumber,
} from '../../utils/format';
import { boardsOptionChipStyle } from '../../utils/options';
import { boardsPersonLookup, type BoardsPersonView } from '../../utils/people';
import { BoardsPersonLabel, BoardsValueChip } from '../BoardsFieldValue';
import { BoardsFieldTypeIcon } from '../BoardsTypeIcon';
import styles from './BoardsCardModal.module.scss';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type BoardsCardTab = 'comments' | 'history';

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
  avatars?: Record<string, string>;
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
  /** "Open in sidebar" was pressed. */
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
  /** A comment was sent from the reply box. */
  onComment?: (message: string) => void;
  /** The card can't change: no editing affordances. */
  readOnly?: boolean;
  /** Overlay host; default the shell frame from `OverlayRootProvider`, else the body. */
  container?: HTMLElement | null;
}

function ValueTrigger({
  field,
  value,
  person,
  readOnly,
  me,
  onEdit,
}: {
  field: BoardsField;
  value: unknown;
  person: (id: string) => BoardsPersonView;
  readOnly: boolean;
  me?: BoardsPerson;
  onEdit?: () => void;
}) {
  const empty = isBoardsFieldValueEmpty(field, value);
  let content: React.ReactNode;
  if (empty) {
    content = <span className={styles['boards-card-modal__empty']}>Empty</span>;
  } else if (field.type === 'select' || field.type === 'multiselect') {
    content = boardsValueIds(value).map((id) => {
      const option = boardsOption(field, id);
      return option ? (
        <BoardsValueChip
          key={id}
          className={styles['boards-card-modal__option']}
          style={boardsOptionChipStyle(option.color)}
        >
          {option.name}
        </BoardsValueChip>
      ) : null;
    });
  } else if (field.type === 'user' || field.type === 'multiuser') {
    content = boardsValueIds(value).map((id) => (
      <BoardsPersonLabel key={id} person={person(id)} />
    ));
  } else if (field.type === 'number') {
    content = formatBoardsNumber(value);
  } else if (field.type === 'date') {
    content = formatBoardsDate(value);
  } else if (field.type === 'checkbox') {
    content = 'Checked';
  } else {
    content = String(value);
  }
  const isPerson = field.type === 'user' || field.type === 'multiuser';
  const named = me && boardsValueIds(value).includes(me.id);
  return (
    <div
      className={cx(
        styles['boards-card-modal__value'],
        field.type === 'date' && styles['boards-card-modal__value--date'],
        (field.type === 'number' ||
          field.type === 'text' ||
          field.type === 'date') &&
          styles['boards-card-modal__value--fill'],
      )}
    >
      <button
        type="button"
        className={styles['boards-card-modal__value-trigger']}
        aria-haspopup={
          field.type === 'select' || field.type === 'multiselect' || isPerson
            ? 'listbox'
            : 'dialog'
        }
        aria-label={`${field.name}: ${empty ? 'Empty' : ''}`.trim()}
        disabled={readOnly}
        onClick={onEdit}
      >
        {content}
      </button>
      {field.type === 'date' && !empty && !readOnly && (
        <WithTooltip label={`Clear ${field.name}`}>
          <IconButton
            size="x-small"
            icon={<Icon glyph={<CloseIcon />} />}
            onClick={onEdit}
          />
        </WithTooltip>
      )}
      {isPerson && !readOnly && me && !named && (
        <Button
          emphasis="quaternary"
          size="x-small"
          className={styles['boards-card-modal__set-to-me']}
          onClick={onEdit}
        >
          Set to me
        </Button>
      )}
    </div>
  );
}

/**
 * A card opened over the board (the plugin's `CardModal`, its default card
 * view): the board link and Card actions, Open in sidebar and Close on top;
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
  onComment,
  readOnly = false,
  container,
}: BoardsCardModalProps) {
  const stage = useOverlayStage(container);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const attributesId = useId();
  const descriptionId = useId();
  const tabsId = useId();
  const [tab, setTab] = useState<BoardsCardTab>(defaultTab);
  const [reply, setReply] = useState('');
  const person = boardsPersonLookup(people, avatars);

  // Focus moves into the dialog on open and back to the trigger on close.
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => previous?.focus?.();
  }, [open]);

  // Escape (unless an inner widget handled it) and a Tab trap: the dialog pattern. On the
  // document, so React handlers inside the dialog run first and can claim the key.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const dialog = dialogRef.current;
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
  }, [open]);

  const creator = person(card.createdBy);
  const description = card.description?.trim() ?? '';
  const comments = card.comments ?? [];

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
        ref={dialogRef}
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
            <div className={styles['boards-card-modal__title-row']}>
              <h2 id={titleId} className={styles['boards-card-modal__title']}>
                <button
                  type="button"
                  className={styles['boards-card-modal__title-button']}
                  disabled={readOnly}
                >
                  {card.title || 'Untitled'}
                </button>
              </h2>
            </div>
            <section
              className={styles['boards-card-modal__section']}
              aria-labelledby={descriptionId}
            >
              <div className={styles['boards-card-modal__section-header']}>
                <h3
                  id={descriptionId}
                  className={styles['boards-card-modal__section-title']}
                >
                  Description
                </h3>
                {!readOnly && (
                  <Button
                    emphasis="quaternary"
                    size="small"
                    compact
                    leadingIcon={<Icon glyph={<PaperclipIcon />} />}
                  >
                    Attach
                  </Button>
                )}
              </div>
              {description ? (
                <div
                  className={styles['boards-card-modal__description-view']}
                  role={readOnly ? undefined : 'button'}
                  tabIndex={readOnly ? undefined : 0}
                  aria-label={readOnly ? undefined : 'Edit description'}
                >
                  <div className={styles['boards-card-modal__description']}>
                    {description.split(/\n{2,}/).map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              ) : readOnly ? (
                <p className={styles['boards-card-modal__muted']}>
                  No description.
                </p>
              ) : (
                <button
                  type="button"
                  className={cx(
                    styles['boards-card-modal__description-view'],
                    styles['boards-card-modal__description-view--empty'],
                  )}
                >
                  Add a description…
                </button>
              )}
              <div className={styles['boards-card-modal__reactions']}>
                <ReactionsRow />
                {!readOnly && (
                  <WithTooltip label="Add a reaction">
                    <button
                      type="button"
                      className={styles['boards-card-modal__add-reaction']}
                      onClick={onAddReaction}
                    >
                      <EmoticonPlusOutlineIcon size={16} />
                    </button>
                  </WithTooltip>
                )}
              </div>
            </section>
            <section
              className={cx(
                styles['boards-card-modal__section'],
                styles['boards-card-modal__section--activity'],
              )}
              aria-label="Activity"
            >
              <Tabs
                className={styles['boards-card-modal__tabs']}
                appearance="underlined"
                tabs={[
                  {
                    key: 'comments',
                    label: 'Comments',
                    id: `${tabsId}-comments`,
                    panelId: `${tabsId}-comments-panel`,
                  },
                  {
                    key: 'history',
                    label: 'History',
                    id: `${tabsId}-history`,
                    panelId: `${tabsId}-history-panel`,
                  },
                ]}
                activeKey={tab}
                onChange={(key) => setTab(key as BoardsCardTab)}
              />
              <div
                role="tabpanel"
                id={`${tabsId}-comments-panel`}
                aria-labelledby={`${tabsId}-comments`}
                className={styles['boards-card-modal__tabpanel']}
                hidden={tab !== 'comments'}
              >
                <div className={styles['boards-card-modal__thread']}>
                  {comments.map((comment) => {
                    const author = person(comment.personId);
                    return (
                      <Message
                        key={comment.id}
                        avatarSrc={author.src}
                        avatarAlt={author.label}
                        username={author.label.replace(/^@/, '')}
                        timestamp={comment.time}
                      >
                        {comment.message}
                      </Message>
                    );
                  })}
                  {!readOnly && (
                    <div className={styles['boards-card-modal__composer']}>
                      <MessageInput
                        className={styles['boards-card-modal__message-input']}
                        placeholder="Reply to this thread..."
                        defaultFormattingOpen
                        basicTools
                        value={reply}
                        onChange={setReply}
                        onSend={(text) => {
                          onComment?.(text);
                          setReply('');
                        }}
                      />
                      <button
                        type="button"
                        className={styles['boards-card-modal__help']}
                        aria-label="Messaging help"
                      >
                        Help
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div
                role="tabpanel"
                id={`${tabsId}-history-panel`}
                aria-labelledby={`${tabsId}-history`}
                className={styles['boards-card-modal__tabpanel']}
                tabIndex={tab === 'history' ? 0 : undefined}
                hidden={tab !== 'history'}
              >
                <ul className={styles['boards-card-modal__history']}>
                  <li className={styles['boards-card-modal__history-item']}>
                    <span
                      className={styles['boards-card-modal__history-avatar']}
                      aria-hidden
                    >
                      <UserAvatar
                        size="20"
                        src={creator.src}
                        name={creator.name ?? creator.label.replace(/^@/, '')}
                        alt=""
                      />
                    </span>
                    <span className={styles['boards-card-modal__history-text']}>
                      {'Created by '}
                      <strong>{creator.label}</strong>
                    </span>
                    <time
                      className={styles['boards-card-modal__history-time']}
                      dateTime={card.createdAt}
                      title={formatBoardsDateTime(card.createdAt)}
                    >
                      {boardsRelativeTime(card.createdAt, now)}
                    </time>
                  </li>
                </ul>
              </div>
            </section>
          </div>
          <aside
            className={styles['boards-card-modal__aside']}
            aria-label="Card attributes"
          >
            <section
              className={styles['boards-card-modal__attributes-section']}
              aria-labelledby={attributesId}
            >
              <div className={styles['boards-card-modal__section-header']}>
                <h3
                  id={attributesId}
                  className={styles['boards-card-modal__section-title']}
                >
                  Attributes
                </h3>
                <WithTooltip label="Manage attributes">
                  <Button
                    emphasis="dim"
                    size="small"
                    compact
                    aria-label="Manage attributes"
                    className={styles['boards-card-modal__manage']}
                    disabled={readOnly}
                    leadingIcon={<Icon glyph={<TuneIcon />} />}
                    onClick={onManageAttributes}
                  >
                    Manage
                  </Button>
                </WithTooltip>
              </div>
              <div className={styles['boards-card-modal__attributes']}>
                {fields.map((field) => (
                  <div
                    key={field.id}
                    className={styles['boards-card-modal__attribute']}
                  >
                    <div
                      className={styles['boards-card-modal__attribute-heading']}
                    >
                      <BoardsFieldTypeIcon type={field.type} />
                      <span
                        className={styles['boards-card-modal__attribute-name']}
                      >
                        {field.name}
                      </span>
                    </div>
                    <div
                      className={styles['boards-card-modal__attribute-value']}
                    >
                      <ValueTrigger
                        field={field}
                        value={card.values[field.id]}
                        person={person}
                        readOnly={readOnly}
                        me={me}
                        onEdit={() => onEditValue?.(field.id)}
                      />
                    </div>
                  </div>
                ))}
                <div className={styles['boards-card-modal__attribute']}>
                  <div
                    className={styles['boards-card-modal__attribute-heading']}
                  >
                    <BoardsFieldTypeIcon type="user" />
                    <span
                      className={styles['boards-card-modal__attribute-name']}
                    >
                      Created by
                    </span>
                  </div>
                  <div className={styles['boards-card-modal__attribute-value']}>
                    <div className={styles['boards-card-modal__readonly']}>
                      <BoardsPersonLabel person={creator} />
                    </div>
                  </div>
                </div>
                <div className={styles['boards-card-modal__attribute']}>
                  <div
                    className={styles['boards-card-modal__attribute-heading']}
                  >
                    <BoardsFieldTypeIcon type="date" />
                    <span
                      className={styles['boards-card-modal__attribute-name']}
                    >
                      Created at
                    </span>
                  </div>
                  <div className={styles['boards-card-modal__attribute-value']}>
                    <div className={styles['boards-card-modal__readonly']}>
                      <time dateTime={card.createdAt}>
                        {formatBoardsDateTime(card.createdAt)}
                      </time>
                    </div>
                  </div>
                </div>
                {!readOnly && (
                  <Button
                    emphasis="quaternary"
                    size="small"
                    compact
                    className={styles['boards-card-modal__add-attribute']}
                    leadingIcon={<Icon glyph={<PlusIcon />} />}
                  >
                    Add attribute
                  </Button>
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </ModalOverlay>
  );
}
