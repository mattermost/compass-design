import { useId, useRef, useState } from 'react';
import BellOffOutlineIcon from '@mattermost/compass-icons/components/bell-off-outline';
import BellOutlineIcon from '@mattermost/compass-icons/components/bell-outline';
import ContentCopyIcon from '@mattermost/compass-icons/components/content-copy';
import DockWindowIcon from '@mattermost/compass-icons/components/dock-window';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import LinkVariantIcon from '@mattermost/compass-icons/components/link-variant';
import MessageTextOutlineIcon from '@mattermost/compass-icons/components/message-text-outline';
import TrashCanOutlineIcon from '@mattermost/compass-icons/components/trash-can-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { RightSidebarHeader } from '@mattermost/compass-ui/components/right-sidebar-header';
import PortalMenu from '../../../components/PortalMenu/PortalMenu';
import RightSidebar from '../../../components/RightSidebar/RightSidebar';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type {
  BoardsCard,
  BoardsField,
  BoardsFieldType,
  BoardsPerson,
} from '../../types';
import { cx } from '../../utils/cx';
import { boardsPersonLookup } from '../../utils/people';
import {
  BoardsCardActivity,
  BoardsCardAttributes,
  BoardsCardComposer,
  BoardsCardDescription,
  BoardsCardTitle,
  type BoardsCardTab,
} from '../BoardsCardParts';
import styles from './BoardsCardSidebar.module.scss';

/** A row of the sidebar's Card actions menu (the plugin's `CardActionsMenu`). */
export type BoardsCardAction =
  | 'open-in-modal'
  | 'copy-link'
  | 'duplicate'
  | 'open-thread'
  | 'delete';

export interface BoardsCardSidebarProps {
  /** The card shown. */
  card: BoardsCard;
  /** The board's name, beside "Card" in the header. */
  boardName: string;
  /** The board's attributes, in the board's order; added ones come last. */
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
  /** Close (×) was pressed. */
  onClose: () => void;
  /** The board name in the header was pressed (the plugin opens the board). */
  onOpenBoard?: () => void;
  /** Card actions → "Open in modal": the host closes the sidebar and opens `BoardsCardModal`. */
  onOpenInModal?: () => void;
  /** Any Card actions row, "Open in modal" included. */
  onCardAction?: (action: BoardsCardAction) => void;
  /** Following the card's thread; omit to let the bell keep its own state. */
  following?: boolean;
  /** The bell was pressed, with the new state. */
  onFollowChange?: (following: boolean) => void;
  /** "Manage" over the attributes. */
  onManageAttributes?: () => void;
  /** An attribute's value was pressed (the plugin opens its editor). */
  onEditValue?: (fieldId: string) => void;
  /** "+ Add attribute" picked a type; return the new attribute (`useBoardsAttributes`). Omit to leave the button out. */
  onAddAttribute?: (type: BoardsFieldType) => BoardsField;
  /** The new attribute was named. */
  onRenameAttribute?: (fieldId: string, name: string) => void;
  /** The add-reaction chip under the description was pressed. */
  onAddReaction?: () => void;
  /** A comment was sent from the reply box. */
  onComment?: (message: string) => void;
  /** The card can't change: no editing affordances and no reply box. */
  readOnly?: boolean;
  className?: string;
}

const ACTIONS: {
  id: BoardsCardAction;
  label: string;
  Glyph: typeof DockWindowIcon;
  destructive?: boolean;
}[] = [
  { id: 'open-in-modal', label: 'Open in modal', Glyph: DockWindowIcon },
  { id: 'copy-link', label: 'Copy link', Glyph: LinkVariantIcon },
  { id: 'duplicate', label: 'Duplicate', Glyph: ContentCopyIcon },
  { id: 'open-thread', label: 'Open thread', Glyph: MessageTextOutlineIcon },
  {
    id: 'delete',
    label: 'Delete card',
    Glyph: TrashCanOutlineIcon,
    destructive: true,
  },
];

/**
 * A card in the right-hand sidebar (the plugin's `CardSidebar`, registered
 * with core's sidebar): a header like a thread's ("Card", the board's name,
 * Follow, Expand, Close), then Card actions, the title, the attributes, the
 * description and Comments / History, with the reply box pinned at the bottom.
 * Hosts put it in `ProductShell`'s `trailing` slot.
 */
export function BoardsCardSidebar({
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
  onOpenInModal,
  onCardAction,
  following: followingProp,
  onFollowChange,
  onManageAttributes,
  onEditValue,
  onAddAttribute,
  onRenameAttribute,
  onAddReaction,
  onComment,
  readOnly = false,
  className,
}: BoardsCardSidebarProps) {
  const titleId = useId();
  const person = boardsPersonLookup(people, avatars);
  // Uncontrolled, the bell remembers each card on its own.
  const [ownFollowing, setOwnFollowing] = useState<Record<string, boolean>>({});
  const following = followingProp ?? Boolean(ownFollowing[card.id]);
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLSpanElement>(null);

  const followLabel = following ? 'Following' : 'Follow';

  return (
    <RightSidebar
      className={cx(
        styles['boards-card-sidebar'],
        expanded && styles['boards-card-sidebar--expanded'],
        className,
      )}
      header={
        <RightSidebarHeader
          className={styles['boards-card-sidebar__header']}
          title="Card"
          secondaryTitle={boardName}
          onSecondaryTitleClick={onOpenBoard}
          actions={
            <WithTooltip label={followLabel} placement="bottom">
              <IconButton
                size="small"
                className={styles['boards-card-sidebar__follow']}
                icon={
                  <Icon
                    glyph={
                      following ? <BellOutlineIcon /> : <BellOffOutlineIcon />
                    }
                  />
                }
                toggled={following}
                aria-pressed={following}
                onClick={() => {
                  setOwnFollowing((all) => ({ ...all, [card.id]: !following }));
                  onFollowChange?.(!following);
                }}
              />
            </WithTooltip>
          }
          onExpand={() => setExpanded((value) => !value)}
          expanded={expanded}
          onClose={onClose}
        />
      }
      footer={
        readOnly ? undefined : (
          <BoardsCardComposer
            key={card.id}
            width="narrow"
            className={styles['boards-card-sidebar__composer']}
            onComment={onComment}
          />
        )
      }
    >
      <div
        className={styles['boards-card-sidebar__content']}
        role="region"
        aria-labelledby={titleId}
      >
        <div className={styles['boards-card-sidebar__topbar']}>
          <span ref={menuRef}>
            <WithTooltip label="Card actions">
              <IconButton
                size="small"
                icon={<Icon glyph={<DotsHorizontalIcon />} />}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                active={menuOpen}
                onClick={() => setMenuOpen((value) => !value)}
              />
            </WithTooltip>
          </span>
          <PortalMenu
            open={menuOpen}
            anchorRef={menuRef}
            align="end"
            label="Card actions"
            onClose={() => setMenuOpen(false)}
          >
            {ACTIONS.filter(
              (action) => !readOnly || action.id === 'open-in-modal',
            ).map(({ id, label, Glyph, destructive }) => (
              <MenuItem
                key={id}
                role="menuitem"
                label={label}
                destructive={destructive}
                leadingVisual={<Icon glyph={<Glyph />} />}
                onClick={() => {
                  setMenuOpen(false);
                  onCardAction?.(id);
                  if (id === 'open-in-modal') onOpenInModal?.();
                }}
              />
            ))}
          </PortalMenu>
        </div>
        <BoardsCardTitle id={titleId} card={card} readOnly={readOnly} />
        <BoardsCardAttributes
          card={card}
          fields={fields}
          person={person}
          me={me}
          readOnly={readOnly}
          variant="sidebar"
          onManageAttributes={onManageAttributes}
          onEditValue={onEditValue}
          onAddAttribute={onAddAttribute}
          onRenameAttribute={onRenameAttribute}
        />
        <BoardsCardDescription
          className={styles['boards-card-sidebar__description']}
          card={card}
          readOnly={readOnly}
          onAddReaction={onAddReaction}
        />
        <BoardsCardActivity
          className={styles['boards-card-sidebar__activity']}
          card={card}
          person={person}
          now={now}
          defaultTab={defaultTab}
        />
      </div>
    </RightSidebar>
  );
}
