import {
  Fragment,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ContentCopyIcon from '@mattermost/compass-icons/components/content-copy';
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import FileMultipleOutlineIcon from '@mattermost/compass-icons/components/file-multiple-outline';
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import MagnifyIcon from '@mattermost/compass-icons/components/magnify';
import { Button } from '@mattermost/compass-ui/components/button';
import {
  Combobox,
  type ComboboxOption,
} from '@mattermost/compass-ui/components/combobox';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { PopoverMenuDivider } from '@mattermost/compass-ui/components/popover-menu';
import {
  UserAvatar,
  type UserAvatarSize,
} from '@mattermost/compass-ui/components/user-avatar';
import { useOverlayStage } from '../../../components/OverlayRoot';
import PortalMenu from '../../../components/PortalMenu/PortalMenu';
import WithTooltip from '../../../components/WithTooltip/WithTooltip';
import type {
  ConfluxPerson,
  ConfluxShareGrant,
  ConfluxShareMode,
  ConfluxShareRole,
} from '../../types';
import { cx } from '../../utils/cx';
import styles from './ConfluxShareModal.module.scss';

/** The roles a page offers, highest first (the plugin's `PAGE_ROLES`). */
const ROLES: ConfluxShareRole[] = ['edit', 'comment', 'view'];

/** The plugin's `useRoleLabel`. */
const ROLE_LABEL: Record<ConfluxShareRole, string> = {
  edit: 'Can edit',
  comment: 'Can comment',
  view: 'Can view',
};

const MODE_LABEL: Record<ConfluxShareMode, string> = {
  open: 'Open',
  restricted: 'Restricted',
};

const MODE_DESCRIPTION: Record<ConfluxShareMode, string> = {
  open: 'Anyone in this space',
  restricted: 'Only people with specific access can view or edit',
};

const MODE_GLYPH: Record<ConfluxShareMode, ReactNode> = {
  open: <GlobeIcon />,
  restricted: <LockOutlineIcon />,
};

const REMOVE = 'remove';

/** The plugin's `MAX_SUGGESTIONS`. */
const MAX_RESULTS = 8;

/**
 * Initials for someone without a photo, as a Combobox row or chip visual.
 * Combobox and Chip hand their visual a numeric `size`; this takes it.
 */
function PersonInitials({
  name,
  size = 24,
}: {
  name: string;
  size?: number | string;
}) {
  return (
    <UserAvatar size={String(size) as UserAvatarSize} name={name} alt="" />
  );
}

interface ChoiceOption {
  value: string;
  label: string;
  secondaryLabel?: string;
  leadingVisual?: ReactNode;
  /** A divider follows this row. */
  dividerAfter?: boolean;
  /** An action rather than a value, such as removing someone. */
  destructive?: boolean;
}

interface ShareChoiceProps {
  /** Names the trigger and the menu. */
  label: string;
  value: string;
  options: ChoiceOption[];
  onChange: (value: string) => void;
  /**
   * `button`: a quaternary Button, for roles. `general`: the general access
   * mode as plain text with a chevron behind its globe or lock, one button.
   */
  variant?: 'button' | 'general';
  /** Drawn inside the `general` trigger, before the value. */
  leading?: ReactNode;
  /** Open the menu above the trigger (footer controls). */
  above?: boolean;
}

/**
 * A value picked from a short menu, shown as the value with a chevron (the
 * plugin's `ShareChoice` in `share_parts.tsx`). The menu portals to the
 * shell frame, above the modal.
 */
function ShareChoice({
  label,
  value,
  options,
  onChange,
  variant = 'button',
  leading,
  above = false,
}: ShareChoiceProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const valueId = useId();
  const current = options.find((o) => o.value === value);
  const valueText = (
    <span
      id={valueId}
      className={
        variant === 'general'
          ? styles['conflux-share-modal__general-value']
          : undefined
      }
    >
      {current?.label ?? ''}
    </span>
  );
  const triggerProps = {
    'aria-label': label,
    'aria-describedby': valueId,
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open,
    onClick: () => setOpen((o) => !o),
    onKeyDown: (e: KeyboardEvent) => {
      if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        setOpen(true);
      }
    },
  };
  return (
    <>
      <span ref={anchorRef} className={styles['conflux-share-modal__anchor']}>
        {variant === 'button' ? (
          <Button
            type="button"
            emphasis="quaternary"
            size="medium"
            trailingIcon={<Icon glyph={<ChevronDownIcon />} />}
            {...triggerProps}
          >
            {valueText}
          </Button>
        ) : (
          <button
            type="button"
            className={styles['conflux-share-modal__general-trigger']}
            {...triggerProps}
          >
            {leading}
            {valueText}
            <Icon size="16" glyph={<ChevronDownIcon />} />
          </button>
        )}
      </span>
      <PortalMenu
        open={open}
        anchorRef={anchorRef}
        align={variant === 'button' ? 'end' : 'start'}
        above={above}
        label={label}
        onClose={() => setOpen(false)}
      >
        {options.map((option) => (
          <Fragment key={option.value}>
            <MenuItem
              role={option.destructive ? 'menuitem' : 'menuitemradio'}
              aria-checked={
                option.destructive ? undefined : option.value === value
              }
              label={option.label}
              secondaryLabel={option.secondaryLabel}
              secondaryLabelPosition="below"
              leadingVisual={option.leadingVisual}
              leadingElement={Boolean(option.leadingVisual)}
              trailingElement={!option.destructive && option.value === value}
              destructive={option.destructive}
              onClick={() => {
                setOpen(false);
                onChange(option.value);
              }}
            />
            {option.dividerAfter && <PopoverMenuDivider />}
          </Fragment>
        ))}
      </PortalMenu>
    </>
  );
}

interface MoreAction {
  id: string;
  label: string;
  icon: ReactNode;
  onClick?: () => void;
}

/** The header's ⋯ menu (the plugin's `ShareMoreMenu`). */
function ShareMoreMenu({ actions }: { actions: MoreAction[] }) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const label = 'More actions';
  return (
    <>
      <span ref={anchorRef} className={styles['conflux-share-modal__anchor']}>
        <WithTooltip label={label}>
          <IconButton
            size="small"
            padding="compact"
            active={open}
            aria-haspopup="menu"
            aria-expanded={open}
            icon={<Icon glyph={<DotsHorizontalIcon />} />}
            onClick={() => setOpen((o) => !o)}
          />
        </WithTooltip>
      </span>
      <PortalMenu
        open={open}
        anchorRef={anchorRef}
        align="end"
        label={label}
        onClose={() => setOpen(false)}
      >
        {actions.map((action) => (
          <MenuItem
            key={action.id}
            role="menuitem"
            label={action.label}
            leadingVisual={<Icon glyph={action.icon} />}
            leadingElement
            onClick={() => {
              setOpen(false);
              action.onClick?.();
            }}
          />
        ))}
      </PortalMenu>
    </>
  );
}

export interface ConfluxShareModalProps {
  /** Shows the modal; it animates in and out with Compass's modal motion. */
  open: boolean;
  /** The page's title; the heading reads Share “{pageTitle}”. */
  pageTitle: string;
  /** People the "Add people" box searches (e.g. `CONFLUX_PEOPLE`). */
  people: ConfluxPerson[];
  /** Close (×), Escape or a press on the scrim. */
  onClose: () => void;
  /** Photo URLs by person id, e.g. from `createAvatarRegistry`; `avatarSrc` wins. */
  avatars?: Partial<Record<string, string>>;
  /** General access when the modal mounts. Default: `open`. */
  defaultMode?: ConfluxShareMode;
  /** The role Open gives everyone in the space, when the modal mounts. Default: `edit`. */
  defaultRole?: ConfluxShareRole;
  /** Specific access when the modal mounts. The live test page has none. */
  defaultGrants?: ConfluxShareGrant[];
  /** Share was pressed with these people picked, at this role. They join the specific-access list. */
  onShare?: (personIds: string[], role: ConfluxShareRole) => void;
  /** General access changed (Open / Restricted). */
  onModeChange?: (mode: ConfluxShareMode) => void;
  /** The role Open gives changed. */
  onRoleChange?: (role: ConfluxShareRole) => void;
  /** A specific-access role changed; `null` removed the person. */
  onGrantChange?: (personId: string, role: ConfluxShareRole | null) => void;
  /** Copy link (header). */
  onCopyLink?: () => void;
  /** More actions → Apply to sub-pages. */
  onApplyToSubpages?: () => void;
  /** More actions → Copy parent’s access. */
  onCopyParentAccess?: () => void;
  /** The "this space" link under Open (the plugin opens "Who has access"). */
  onOpenAccess?: () => void;
  /** Element the scrim is staged in. Defaults to the enclosing shell frame (`useOverlayRoot`), else `document.body`. */
  container?: HTMLElement | null;
  className?: string;
}

/**
 * The page Share modal (the plugin's `PageShareModal` and `ShareFrame` in
 * `share_modal.tsx`, with the rows from `share_parts.tsx`). "Add people"
 * searches `people`; each pick becomes a chip, a role picker appears beside
 * the box and the footer turns into Cancel / Share. Otherwise the footer is
 * general access: Open (anyone in this space, at a role) or Restricted.
 * Invite, chips, mode, roles and specific access are kept inside, so `open`
 * and `onClose` give a working modal; the callbacks report each change.
 */
export default function ConfluxShareModal({
  open,
  pageTitle,
  people,
  onClose,
  avatars,
  defaultMode = 'open',
  defaultRole = 'edit',
  defaultGrants = [],
  onShare,
  onModeChange,
  onRoleChange,
  onGrantChange,
  onCopyLink,
  onApplyToSubpages,
  onCopyParentAccess,
  onOpenAccess,
  container,
  className,
}: ConfluxShareModalProps) {
  const stage = useOverlayStage(container);
  const [mode, setMode] = useState<ConfluxShareMode>(defaultMode);
  const [role, setRole] = useState<ConfluxShareRole>(defaultRole);
  const [grants, setGrants] = useState<ConfluxShareGrant[]>(defaultGrants);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [inviteRole, setInviteRole] = useState<ConfluxShareRole>('edit');
  const inviting = picked.length > 0;

  const byId = useMemo(
    () => new Map(people.map((person) => [person.id, person])),
    [people],
  );
  const srcOf = (person: ConfluxPerson) =>
    person.avatarSrc ?? avatars?.[person.id];
  const toOption = (person: ConfluxPerson): ComboboxOption => {
    const src = srcOf(person);
    return {
      value: person.id,
      label: person.name,
      secondaryLabel: `@${person.username}`,
      ...(src
        ? { leadingAvatar: { src, alt: '' } }
        : {
            leadingVisual: <PersonInitials name={person.name} />,
          }),
    };
  };

  // Like the plugin's search: people not picked or already listed, by name or username.
  const term = query.trim().toLowerCase();
  const listed = new Set([...picked, ...grants.map((g) => g.personId)]);
  const options = term
    ? people
        .filter(
          (p) =>
            !listed.has(p.id) &&
            (p.name.toLowerCase().includes(term) ||
              p.username.toLowerCase().includes(term)),
        )
        .slice(0, MAX_RESULTS)
        .map(toOption)
    : [];
  const selectedOptions = picked
    .map((id) => byId.get(id))
    .filter((p): p is ConfluxPerson => Boolean(p))
    .map(toOption);

  const clearInvite = () => {
    setPicked([]);
    setInviteRole('edit');
    setQuery('');
  };

  const share = () => {
    if (!inviting) return;
    setGrants((prev) => [
      ...prev,
      ...picked.map((personId) => ({ personId, role: inviteRole })),
    ]);
    onShare?.(picked, inviteRole);
    clearInvite();
  };

  const handlePick = (value: string | string[] | null) => {
    let next: string[] = [];
    if (Array.isArray(value)) next = value;
    else if (value) next = [value];
    if (next.length > picked.length) setQuery('');
    setPicked(next);
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!inviting) return;
    // With nothing typed there is no result to pick, so Enter shares.
    if (e.key === 'Enter' && !query.trim()) {
      e.preventDefault();
      share();
    } else if (e.key === 'Escape' && !e.defaultPrevented) {
      // Drops the picks first; the modal ignores an Escape that was handled.
      e.preventDefault();
      clearInvite();
    }
  };

  const changeMode = (next: ConfluxShareMode) => {
    setMode(next);
    onModeChange?.(next);
  };
  const changeRole = (next: ConfluxShareRole) => {
    setRole(next);
    onRoleChange?.(next);
  };
  const changeGrant = (personId: string, next: ConfluxShareRole | null) => {
    setGrants((prev) =>
      next === null
        ? prev.filter((g) => g.personId !== personId)
        : prev.map((g) => (g.personId === personId ? { ...g, role: next } : g)),
    );
    onGrantChange?.(personId, next);
  };

  const roleOptions = ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }));

  const generalAccess = (
    <div className={styles['conflux-share-modal__general']}>
      <div className={styles['conflux-share-modal__row-main']}>
        <ShareChoice
          variant="general"
          above
          label="General access"
          value={mode}
          options={(['open', 'restricted'] as const).map((m) => ({
            value: m,
            label: MODE_LABEL[m],
            secondaryLabel: MODE_DESCRIPTION[m],
            leadingVisual: <Icon glyph={MODE_GLYPH[m]} />,
          }))}
          onChange={(v) => changeMode(v as ConfluxShareMode)}
          leading={
            <span
              className={cx(
                styles['conflux-share-modal__general-icon'],
                styles[`conflux-share-modal__general-icon--${mode}`],
              )}
              aria-hidden
            >
              <Icon size="24" glyph={MODE_GLYPH[mode]} />
            </span>
          }
        />
        <span className={styles['conflux-share-modal__muted']}>
          {mode === 'open' ? (
            <>
              {'Anyone in '}
              <Button
                type="button"
                emphasis="link"
                size="small"
                onClick={onOpenAccess}
              >
                this space
              </Button>
            </>
          ) : (
            MODE_DESCRIPTION.restricted
          )}
        </span>
      </div>
      {mode === 'open' && (
        <ShareChoice
          above
          label="General access role"
          value={role}
          options={roleOptions}
          onChange={(v) => changeRole(v as ConfluxShareRole)}
        />
      )}
    </div>
  );

  const inviteActions = (
    <>
      <Button type="button" emphasis="tertiary" onClick={clearInvite}>
        Cancel
      </Button>
      <Button type="button" emphasis="primary" onClick={share}>
        Share
      </Button>
    </>
  );

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      container={stage.container}
      lockScroll={stage.lockScroll}
      style={stage.style}
    >
      <Modal
        open={open}
        size="medium"
        className={cx(styles['conflux-share-modal'], className)}
        title={`Share \u201c${pageTitle}\u201d`}
        onClose={onClose}
        headerDivider={false}
        headerAction={
          <div className={styles['conflux-share-modal__header-actions']}>
            <ShareMoreMenu
              actions={[
                {
                  id: 'subpages',
                  label: 'Apply to sub-pages',
                  icon: <FileMultipleOutlineIcon />,
                  onClick: onApplyToSubpages,
                },
                {
                  id: 'parent',
                  label: 'Copy parent\u2019s access',
                  icon: <ContentCopyIcon />,
                  onClick: onCopyParentAccess,
                },
              ]}
            />
            <Button
              type="button"
              emphasis="secondary"
              size="small"
              leadingIcon={<Icon glyph={<ContentCopyIcon />} />}
              onClick={onCopyLink}
            >
              Copy link
            </Button>
          </div>
        }
        footer={inviting ? inviteActions : undefined}
        footerLeading={inviting ? undefined : generalAccess}
      >
        <div className={styles['conflux-share-modal__body']}>
          <div className={styles['conflux-share-modal__add']}>
            <Combobox
              className={styles['conflux-share-modal__add-input']}
              multiple
              filter={false}
              size="medium"
              label="Add people"
              leadingIcon={
                inviting ? undefined : <Icon glyph={<MagnifyIcon />} />
              }
              options={options}
              selectedOptions={selectedOptions}
              value={picked}
              onChange={handlePick}
              inputValue={query}
              onInputChange={setQuery}
              onKeyDown={handleSearchKeyDown}
              emptyMessage={term ? 'No results found' : 'Type to search people'}
              portalContainer={stage.container ?? null}
            />
            {inviting && (
              <ShareChoice
                label={'Role for the people you\u2019re adding'}
                value={inviteRole}
                options={roleOptions}
                onChange={(v) => setInviteRole(v as ConfluxShareRole)}
              />
            )}
          </div>
          {!inviting && grants.length > 0 && (
            <ul
              className={styles['conflux-share-modal__grants']}
              aria-label="Specific access"
            >
              {grants.map((grant) => {
                const person = byId.get(grant.personId);
                const name = person?.name ?? grant.personId;
                const handle = person?.username ?? grant.personId;
                return (
                  <li
                    key={grant.personId}
                    className={styles['conflux-share-modal__grant']}
                  >
                    <div className={styles['conflux-share-modal__row-main']}>
                      <UserAvatar
                        size="32"
                        name={name}
                        src={person ? srcOf(person) : undefined}
                        alt=""
                      />
                      <span
                        className={styles['conflux-share-modal__grant-names']}
                      >
                        <span
                          className={styles['conflux-share-modal__grant-name']}
                        >
                          {name}
                        </span>
                        {handle !== name && (
                          <span
                            className={styles['conflux-share-modal__muted']}
                          >
                            {`@${handle}`}
                          </span>
                        )}
                      </span>
                    </div>
                    <ShareChoice
                      label={`Role for ${handle}`}
                      value={grant.role}
                      options={[
                        ...roleOptions.map((o, i) => ({
                          ...o,
                          dividerAfter: i === roleOptions.length - 1,
                        })),
                        {
                          value: REMOVE,
                          label:
                            mode === 'open'
                              ? 'Remove specific access'
                              : 'Remove access',
                          destructive: true,
                        },
                      ]}
                      onChange={(v) =>
                        changeGrant(
                          grant.personId,
                          v === REMOVE ? null : (v as ConfluxShareRole),
                        )
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Modal>
    </ModalOverlay>
  );
}
