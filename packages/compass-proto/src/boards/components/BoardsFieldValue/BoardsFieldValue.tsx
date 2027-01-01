import type { ReactNode } from 'react';
import CheckIcon from '@mattermost/compass-icons/components/check';
import { Chip } from '@mattermost/compass-ui/components/chip';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import type { BoardsCard, BoardsField, BoardsPerson } from '../../types';
import {
  boardsOption,
  boardsValueIds,
  isBoardsFieldValueEmpty,
} from '../../utils/cards';
import { cx } from '../../utils/cx';
import { formatBoardsDate, formatBoardsNumber } from '../../utils/format';
import { boardsOptionChipStyle } from '../../utils/options';
import { boardsPersonLookup, type BoardsPersonView } from '../../utils/people';
import styles from './BoardsFieldValue.module.scss';

/** Who values can name, and their photos; shared by every value renderer. */
export interface BoardsPeopleProps {
  /** People user attributes name. Unknown ids show as "Unknown user". */
  people?: BoardsPerson[];
  /** Avatar registry by person id (`createAvatarRegistry`). */
  avatars?: Partial<Record<string, string>>;
}

/**
 * Compass's chip for a value: medium and compact (the plugin's `ValueChip`).
 * It shows a value rather than acting as a control.
 */
export function BoardsValueChip({
  className,
  style,
  title,
  leadingIcon,
  children,
}: {
  className?: string;
  style?: React.CSSProperties;
  title?: string;
  leadingIcon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Chip
      size="medium"
      compact
      className={cx(styles['boards-field-value__chip'], className)}
      style={style}
      title={title}
      leadingIcon={leadingIcon}
    >
      {children}
    </Chip>
  );
}

/** A person's 20px avatar, ringed in the page colour so stacked avatars part (`.boards-avatar`). */
export function BoardsAvatar({
  person,
  size = '20',
  ring = true,
}: {
  person: BoardsPersonView;
  /** 20 on cards and in cells; the calendar's chips use 16. */
  size?: '16' | '20';
  /** The 2px page-colour ring; off in labels and History. */
  ring?: boolean;
}) {
  return (
    <span
      className={cx(
        styles['boards-field-value__avatar'],
        ring && styles['boards-field-value__avatar--ring'],
      )}
      title={person.label}
    >
      <UserAvatar
        size={size}
        src={person.src}
        name={person.name ?? person.label.replace(/^@/, '')}
        alt={person.label}
      />
    </span>
  );
}

/** A person with their @username, where there is room (`UserWithName`). */
export function BoardsPersonLabel({ person }: { person: BoardsPersonView }) {
  return (
    <span className={styles['boards-field-value__person']}>
      <BoardsAvatar person={person} ring={false} />
      <span className={styles['boards-field-value__person-name']}>
        {person.label}
      </span>
    </span>
  );
}

export interface BoardsFieldValueProps extends BoardsPeopleProps {
  field: BoardsField;
  value: unknown;
  /** People with their @username beside the avatar (table cells); avatars alone on tiles. */
  showNames?: boolean;
  /** Smaller avatars, for the calendar's one-line events. */
  compactAvatars?: boolean;
}

/**
 * One attribute value on a card tile or in a table cell (the plugin's
 * `CardFieldValue`): options as chips in their colours, numbers and dates as
 * chips, people as avatars, a checked checkbox as a chip with a check and the
 * attribute's name. Nothing for an empty value.
 */
export function BoardsFieldValue({
  field,
  value,
  showNames = false,
  compactAvatars = false,
  people,
  avatars,
}: BoardsFieldValueProps) {
  if (isBoardsFieldValueEmpty(field, value)) return null;
  switch (field.type) {
    case 'select':
    case 'multiselect':
      return (
        <>
          {boardsValueIds(value).map((id) => {
            const option = boardsOption(field, id);
            if (!option) return null;
            return (
              <BoardsValueChip
                key={id}
                className={styles['boards-field-value__chip--option']}
                style={boardsOptionChipStyle(option.color)}
                title={`${field.name}: ${option.name}`}
              >
                {option.name}
              </BoardsValueChip>
            );
          })}
        </>
      );
    case 'user':
    case 'multiuser': {
      const personOf = boardsPersonLookup(people, avatars);
      return (
        <span
          className={cx(
            styles['boards-field-value__avatars'],
            showNames && styles['boards-field-value__avatars--named'],
          )}
          aria-label={field.name}
        >
          {boardsValueIds(value).map((id) =>
            showNames ? (
              <BoardsPersonLabel key={id} person={personOf(id)} />
            ) : (
              <BoardsAvatar
                key={id}
                person={personOf(id)}
                size={compactAvatars ? '16' : '20'}
              />
            ),
          )}
        </span>
      );
    }
    case 'date':
      return (
        <BoardsValueChip title={field.name}>
          {formatBoardsDate(value)}
        </BoardsValueChip>
      );
    case 'number': {
      const shown = formatBoardsNumber(value) || String(value);
      return (
        <BoardsValueChip
          className={styles['boards-field-value__chip--number']}
          title={`${field.name}: ${shown}`}
        >
          {shown}
        </BoardsValueChip>
      );
    }
    case 'checkbox':
      return (
        <BoardsValueChip
          leadingIcon={<CheckIcon />}
          title={`${field.name}: checked`}
        >
          {field.name}
        </BoardsValueChip>
      );
    default:
      return (
        <BoardsValueChip title={`${field.name}: ${String(value)}`}>
          {Array.isArray(value) ? value.join(', ') : String(value)}
        </BoardsValueChip>
      );
  }
}

export interface BoardsCardFieldsProps extends BoardsPeopleProps {
  card: BoardsCard;
  /** The attributes the view shows on cards, in order. */
  fields: BoardsField[];
  className?: string;
  /** Smaller avatars, for the calendar. */
  compactAvatars?: boolean;
}

/**
 * A card's shown attributes under its title (the plugin's `CardFields`):
 * chips on the left, people on the right; empty values skipped; nothing when
 * every value is empty.
 */
export function BoardsCardFields({
  card,
  fields,
  className,
  compactAvatars,
  people,
  avatars,
}: BoardsCardFieldsProps) {
  const withValues = fields
    .map((field) => ({ field, value: card.values[field.id] }))
    .filter(({ field, value }) => !isBoardsFieldValueEmpty(field, value));
  if (!withValues.length) return null;
  const isPerson = (field: BoardsField) =>
    field.type === 'user' || field.type === 'multiuser';
  const render = ({ field, value }: { field: BoardsField; value: unknown }) => (
    <BoardsFieldValue
      key={field.id}
      field={field}
      value={value}
      compactAvatars={compactAvatars}
      people={people}
      avatars={avatars}
    />
  );
  return (
    <div className={cx(styles['boards-field-value__footer'], className)}>
      <div className={styles['boards-field-value__chips']}>
        {withValues.filter(({ field }) => !isPerson(field)).map(render)}
      </div>
      {withValues.filter(({ field }) => isPerson(field)).map(render)}
    </div>
  );
}
