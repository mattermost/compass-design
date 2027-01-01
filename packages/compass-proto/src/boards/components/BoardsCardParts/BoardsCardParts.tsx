import { useId, useState, type ReactNode } from 'react';
import CloseIcon from '@mattermost/compass-icons/components/close';
import EmoticonPlusOutlineIcon from '@mattermost/compass-icons/components/emoticon-plus-outline';
import PaperclipIcon from '@mattermost/compass-icons/components/paperclip';
import TuneIcon from '@mattermost/compass-icons/components/tune';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { ReactionsRow } from '@mattermost/compass-ui/components/reactions-row';
import { Tabs } from '@mattermost/compass-ui/components/tabs';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import Message from '../../../components/Message/Message';
import MessageInput from '../../../components/MessageInput/MessageInput';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type {
  BoardsCard,
  BoardsField,
  BoardsFieldType,
  BoardsPerson,
} from '../../types';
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
import type { BoardsPersonView } from '../../utils/people';
import { BoardsAddAttribute } from '../BoardsAddAttribute';
import { BoardsPersonLabel, BoardsValueChip } from '../BoardsFieldValue';
import { BoardsFieldTypeIcon } from '../BoardsTypeIcon';
import styles from './BoardsCardParts.module.scss';

/** The tab the card's activity shows. */
export type BoardsCardTab = 'comments' | 'history';

/** Looks a person up by id, for labels and avatars (`boardsPersonLookup`). */
type PersonLookup = (id: string) => BoardsPersonView;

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
  person: PersonLookup;
  readOnly: boolean;
  me?: BoardsPerson;
  onEdit?: () => void;
}) {
  const empty = isBoardsFieldValueEmpty(field, value);
  const nameId = useId();
  const triggerId = useId();
  let content: ReactNode;
  if (empty) {
    content = <span className={styles['boards-card__empty']}>Empty</span>;
  } else if (field.type === 'select' || field.type === 'multiselect') {
    content = boardsValueIds(value).map((id) => {
      const option = boardsOption(field, id);
      return option ? (
        <BoardsValueChip
          key={id}
          className={styles['boards-card__option']}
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
        styles['boards-card__value'],
        field.type === 'date' && styles['boards-card__value--date'],
        (field.type === 'number' ||
          field.type === 'text' ||
          field.type === 'date') &&
          styles['boards-card__value--fill'],
      )}
    >
      <button
        type="button"
        className={styles['boards-card__value-trigger']}
        aria-haspopup={
          field.type === 'select' || field.type === 'multiselect' || isPerson
            ? 'listbox'
            : 'dialog'
        }
        // "Status: In Progress": the field's name, then what the button shows.
        id={triggerId}
        aria-labelledby={`${nameId} ${triggerId}`}
        disabled={readOnly}
        onClick={onEdit}
      >
        {content}
      </button>
      <span id={nameId} hidden>
        {field.name}:
      </span>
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
          className={styles['boards-card__set-to-me']}
          onClick={onEdit}
        >
          Set to me
        </Button>
      )}
    </div>
  );
}

export interface BoardsCardTitleProps {
  /** The heading's id, for the surface's `aria-labelledby`. */
  id: string;
  card: BoardsCard;
  readOnly?: boolean;
}

/** The card's title (the plugin's `CardTitle`): 22px semibold, a button that would start the edit. */
export function BoardsCardTitle({
  id,
  card,
  readOnly = false,
}: BoardsCardTitleProps) {
  return (
    <div className={styles['boards-card__title-row']}>
      <h2 id={id} className={styles['boards-card__title']}>
        <button
          type="button"
          className={styles['boards-card__title-button']}
          disabled={readOnly}
        >
          {card.title || 'Untitled'}
        </button>
      </h2>
    </div>
  );
}

export interface BoardsCardAttributesProps {
  card: BoardsCard;
  /** The board's attributes, in the board's order; added ones come last. */
  fields: BoardsField[];
  person: PersonLookup;
  /** The current user: "Set to me" is offered while a person attribute doesn't name them. */
  me?: BoardsPerson;
  readOnly?: boolean;
  /** "Manage" over the attributes. */
  onManageAttributes?: () => void;
  /** An attribute's value was pressed (the plugin opens its editor). */
  onEditValue?: (fieldId: string) => void;
  /** "+ Add attribute" picked a type; return the new attribute. Omit to leave the button out. */
  onAddAttribute?: (type: BoardsFieldType) => BoardsField;
  /** The new attribute was named. */
  onRenameAttribute?: (fieldId: string, name: string) => void;
  /** `sidebar`: the card sidebar's tighter label line (17.14px). */
  variant?: 'modal' | 'sidebar';
  className?: string;
}

/**
 * The card's attributes (the plugin's `CardAttributes`): an ATTRIBUTES heading
 * with Manage, a row per attribute (type icon, name, value), Created by and
 * Created at, then "+ Add attribute".
 */
export function BoardsCardAttributes({
  card,
  fields,
  person,
  me,
  readOnly = false,
  onManageAttributes,
  onEditValue,
  onAddAttribute,
  onRenameAttribute,
  variant = 'modal',
  className,
}: BoardsCardAttributesProps) {
  const headingId = useId();
  const creator = person(card.createdBy);
  return (
    <section
      className={cx(
        styles['boards-card__attributes-section'],
        variant === 'sidebar' &&
          styles['boards-card__attributes-section--sidebar'],
        className,
      )}
      aria-labelledby={headingId}
    >
      <div className={styles['boards-card__section-header']}>
        <h3 id={headingId} className={styles['boards-card__section-title']}>
          Attributes
        </h3>
        <WithTooltip label="Manage attributes">
          <Button
            emphasis="dim"
            size="small"
            compact
            aria-label="Manage attributes"
            className={styles['boards-card__manage']}
            disabled={readOnly}
            leadingIcon={<Icon glyph={<TuneIcon />} />}
            onClick={onManageAttributes}
          >
            Manage
          </Button>
        </WithTooltip>
      </div>
      <div className={styles['boards-card__attributes']}>
        {fields.map((field) => (
          <div key={field.id} className={styles['boards-card__attribute']}>
            <div className={styles['boards-card__attribute-heading']}>
              <BoardsFieldTypeIcon type={field.type} />
              <span className={styles['boards-card__attribute-name']}>
                {field.name}
              </span>
            </div>
            <div className={styles['boards-card__attribute-value']}>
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
        <div className={styles['boards-card__attribute']}>
          <div className={styles['boards-card__attribute-heading']}>
            <BoardsFieldTypeIcon type="user" />
            <span className={styles['boards-card__attribute-name']}>
              Created by
            </span>
          </div>
          <div className={styles['boards-card__attribute-value']}>
            <div className={styles['boards-card__readonly']}>
              <BoardsPersonLabel person={creator} />
            </div>
          </div>
        </div>
        <div className={styles['boards-card__attribute']}>
          <div className={styles['boards-card__attribute-heading']}>
            <BoardsFieldTypeIcon type="date" />
            <span className={styles['boards-card__attribute-name']}>
              Created at
            </span>
          </div>
          <div className={styles['boards-card__attribute-value']}>
            <div className={styles['boards-card__readonly']}>
              <time dateTime={card.createdAt}>
                {formatBoardsDateTime(card.createdAt)}
              </time>
            </div>
          </div>
        </div>
        {!readOnly && onAddAttribute && (
          <div className={styles['boards-card__add-attribute']}>
            <BoardsAddAttribute
              onAddAttribute={onAddAttribute}
              onRenameAttribute={onRenameAttribute}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export interface BoardsCardDescriptionProps {
  card: BoardsCard;
  readOnly?: boolean;
  /** The add-reaction chip under the description was pressed. */
  onAddReaction?: () => void;
  className?: string;
}

/**
 * The card's description (the plugin's `CardDescription`): a DESCRIPTION
 * heading with Attach, the text (or "Add a description…"), then the reactions
 * and core's add-reaction chip.
 */
export function BoardsCardDescription({
  card,
  readOnly = false,
  onAddReaction,
  className,
}: BoardsCardDescriptionProps) {
  const headingId = useId();
  const description = card.description?.trim() ?? '';
  return (
    <section
      className={cx(styles['boards-card__section'], className)}
      aria-labelledby={headingId}
    >
      <div className={styles['boards-card__section-header']}>
        <h3 id={headingId} className={styles['boards-card__section-title']}>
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
          className={styles['boards-card__description-view']}
          role={readOnly ? undefined : 'button'}
          tabIndex={readOnly ? undefined : 0}
          aria-label={readOnly ? undefined : 'Edit description'}
        >
          <div className={styles['boards-card__description']}>
            {description.split(/\n{2,}/).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
      ) : readOnly ? (
        <p className={styles['boards-card__muted']}>No description.</p>
      ) : (
        <button
          type="button"
          className={cx(
            styles['boards-card__description-view'],
            styles['boards-card__description-view--empty'],
          )}
        >
          Add a description…
        </button>
      )}
      <div className={styles['boards-card__reactions']}>
        <ReactionsRow />
        {!readOnly && (
          <WithTooltip label="Add a reaction">
            <button
              type="button"
              className={styles['boards-card__add-reaction']}
              onClick={onAddReaction}
            >
              <EmoticonPlusOutlineIcon size={16} />
            </button>
          </WithTooltip>
        )}
      </div>
    </section>
  );
}

export interface BoardsCardComposerProps {
  /** `wide`: the modal's full formatting bar. `narrow`: the sidebar's, folded into ⋯. */
  width?: 'wide' | 'narrow';
  /** A comment was sent. */
  onComment?: (message: string) => void;
  className?: string;
}

/**
 * The card's reply box: core's composer with its formatting bar open and the
 * plugin's tools only (no priority, burn-on-read or AI), and "Help" under it.
 */
export function BoardsCardComposer({
  width = 'wide',
  onComment,
  className,
}: BoardsCardComposerProps) {
  const [reply, setReply] = useState('');
  return (
    <div className={cx(styles['boards-card__composer'], className)}>
      <MessageInput
        className={styles['boards-card__message-input']}
        width={width}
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
        className={styles['boards-card__help']}
        aria-label="Messaging help"
      >
        Help
      </button>
    </div>
  );
}

export interface BoardsCardActivityProps {
  card: BoardsCard;
  person: PersonLookup;
  /** "Now", for History's relative times; default the real time. */
  now?: Date;
  /** The tab shown first; default Comments. */
  defaultTab?: BoardsCardTab;
  /** Rendered under the comments (the modal's reply box); the sidebar pins its own instead. */
  composer?: ReactNode;
  className?: string;
}

/**
 * Comments and History (the plugin's `CardComments` / `CardHistory`): the
 * card's thread replies, then who created it and when.
 */
export function BoardsCardActivity({
  card,
  person,
  now,
  defaultTab = 'comments',
  composer,
  className,
}: BoardsCardActivityProps) {
  const tabsId = useId();
  const [tab, setTab] = useState<BoardsCardTab>(defaultTab);
  const creator = person(card.createdBy);
  const comments = card.comments ?? [];
  return (
    <section
      className={cx(
        styles['boards-card__section'],
        styles['boards-card__section--activity'],
        className,
      )}
      aria-label="Activity"
    >
      <Tabs
        className={styles['boards-card__tabs']}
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
        className={styles['boards-card__tabpanel']}
        hidden={tab !== 'comments'}
      >
        <div className={styles['boards-card__thread']}>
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
          {composer}
        </div>
      </div>
      <div
        role="tabpanel"
        id={`${tabsId}-history-panel`}
        aria-labelledby={`${tabsId}-history`}
        className={styles['boards-card__tabpanel']}
        tabIndex={tab === 'history' ? 0 : undefined}
        hidden={tab !== 'history'}
      >
        <ul className={styles['boards-card__history']}>
          <li className={styles['boards-card__history-item']}>
            <span className={styles['boards-card__history-avatar']} aria-hidden>
              <UserAvatar
                size="20"
                src={creator.src}
                name={creator.name ?? creator.label.replace(/^@/, '')}
                alt=""
              />
            </span>
            <span className={styles['boards-card__history-text']}>
              {'Created by '}
              <strong>{creator.label}</strong>
            </span>
            <time
              className={styles['boards-card__history-time']}
              dateTime={card.createdAt}
              title={formatBoardsDateTime(card.createdAt)}
            >
              {boardsRelativeTime(card.createdAt, now)}
            </time>
          </li>
        </ul>
      </div>
    </section>
  );
}
