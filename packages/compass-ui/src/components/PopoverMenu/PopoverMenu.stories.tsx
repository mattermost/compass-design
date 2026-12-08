import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { Meta, StoryObj } from '@storybook/react';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import SlashForwardIcon from '@mattermost/compass-icons/components/slash-forward';
import avatarEmma from '@/assets/avatars/Emma Novak.png';
import { useOutsideClose } from '@/hooks/useOutsideClose';
import Button from '../Button/Button';
import Emoji from '../Emoji/Emoji';
import Icon from '../Icon/Icon';
import MenuItem from '../MenuItem/MenuItem';
import UserAvatar from '../UserAvatar/UserAvatar';
import PopoverMenu, {
  type PopoverMenuPlacement,
  PopoverMenuDivider,
  PopoverMenuGroup,
  PopoverMenuGroupTitle,
  PopoverMenuScroll,
  PopoverMenuTitle,
} from './PopoverMenu';

const PLACEMENTS: PopoverMenuPlacement[] = [
  'bottom-start',
  'bottom',
  'bottom-end',
  'top-start',
  'top',
  'top-end',
  'right',
  'right-start',
  'right-end',
  'left',
  'left-start',
  'left-end',
];

const meta = {
  title: 'Patterns/Popover Menu',
  component: PopoverMenu,
  tags: ['autodocs'],
  argTypes: {
    placement: {
      control: 'select',
      options: PLACEMENTS,
      description:
        'Resolved Floating UI placement. Drives only the transform origin and the 8px slide direction; the host positions the menu. Needs a controlled `open`.',
    },
    variant: { control: 'inline-radio', options: ['parent', 'child'] },
    open: { control: 'boolean' },
  },
} satisfies Meta<typeof PopoverMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: 'Default',
  render: () => (
    <PopoverMenu>
      <PopoverMenuTitle>Actions</PopoverMenuTitle>
      <PopoverMenuGroup>
        <MenuItem label="Mute channel" />
        <MenuItem label="Favorite" />
      </PopoverMenuGroup>
      <PopoverMenuDivider />
      <PopoverMenuGroup>
        <MenuItem label="Copy link" />
        <MenuItem label="Open in new window" />
      </PopoverMenuGroup>
    </PopoverMenu>
  ),
};

export const ChildMenu: Story = {
  name: 'Child menu',
  render: () => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
      <PopoverMenu>
        <MenuItem
          label="Channel settings"
          trailingElement
          trailingVisual={<Icon glyph={<ChevronRightIcon />} />}
        />
      </PopoverMenu>
      <PopoverMenu variant="child">
        <MenuItem label="Rename channel" />
        <MenuItem label="Convert to private" />
      </PopoverMenu>
    </div>
  ),
};

/** Guideline gap between trigger and menu; submenus overlap their parent by 8px instead. */
const TRIGGER_GAP = 4;
const SUBMENU_OVERLAP = 8;

/**
 * Story host: portals the menu to `document.body` and places it against the trigger with
 * `position: fixed`, as every host must. The menu only receives the resolved `placement`.
 */
function PlacementDemo({
  placement,
  variant,
}: {
  placement?: PopoverMenuPlacement;
  variant?: 'parent' | 'child';
}) {
  const [open, setOpen] = useState(false);
  const [layerMounted, setLayerMounted] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const triggerWrapRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger || !menu) return;
    const r = trigger.getBoundingClientRect();
    // Layout size (offsetWidth/offsetHeight), not getBoundingClientRect: the surface is
    // scaled while it enters.
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const [side = 'bottom', align] = (placement ?? 'bottom-start').split('-');
    let left = r.left;
    let top = r.top;
    if (side === 'bottom' || side === 'top') {
      top =
        side === 'bottom' ? r.bottom + TRIGGER_GAP : r.top - h - TRIGGER_GAP;
      left =
        align === 'end'
          ? r.right - w
          : align === 'start'
            ? r.left
            : r.left + r.width / 2 - w / 2;
    } else {
      left =
        side === 'right'
          ? r.right - SUBMENU_OVERLAP
          : r.left - w + SUBMENU_OVERLAP;
      top = align === 'end' ? r.bottom - h : r.top;
    }
    setPos({ left, top });
  }, [placement]);

  useLayoutEffect(() => {
    if (!layerMounted) return;
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [layerMounted, place]);

  const close = useCallback(() => setOpen(false), []);
  useOutsideClose(triggerWrapRef, open, close, layerRef);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  return (
    <div
      ref={triggerWrapRef}
      style={{
        display: 'flex',
        justifyContent: 'center',
        padding: '120px 280px',
      }}
    >
      <Button
        ref={triggerRef}
        emphasis="tertiary"
        aria-haspopup="menu"
        aria-expanded={open}
        active={open}
        onClick={() => {
          setLayerMounted(true);
          setOpen((v) => !v);
        }}
      >
        Menu
      </Button>
      {layerMounted &&
        createPortal(
          <div
            ref={layerRef}
            style={{
              position: 'fixed',
              left: pos?.left ?? 0,
              top: pos?.top ?? 0,
              zIndex: 'var(--z-menu)' as CSSProperties['zIndex'],
              visibility: pos ? 'visible' : 'hidden',
            }}
          >
            <PopoverMenu
              ref={menuRef}
              open={open}
              placement={placement}
              variant={variant}
              onExited={() => setLayerMounted(false)}
            >
              <MenuItem label="Mute channel" onClick={close} />
              <MenuItem label="Favorite" onClick={close} />
              <MenuItem label="Copy link" onClick={close} />
            </PopoverMenu>
          </div>,
          document.body,
        )}
    </div>
  );
}

/**
 * Open and close the menu, and pick a `placement` in Controls to see the origin and slide
 * follow the side facing the trigger. The story portals the menu and positions it; the surface
 * only animates. Omit `placement` for the previous scale-only motion from `top left`.
 */
export const OpenTransition: Story = {
  name: 'Open transition',
  args: { placement: 'bottom-start', children: null },
  render: (args) => (
    <PlacementDemo placement={args.placement} variant={args.variant} />
  ),
};

/**
 * Autocomplete popovers are 480px wide and at most 304px tall. They are plain popover menus: the
 * host positions them above the message box and moves `active` as the user arrows through the
 * rows. The scroll region owns the vertical padding, so only the 1px border is subtracted.
 */
const AUTOCOMPLETE_WIDTH = 480;
const AUTOCOMPLETE_MAX_HEIGHT = 'calc(304px - 2px)';

export const UserAutocomplete: Story = {
  name: 'User autocomplete',
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => (
    <PopoverMenu style={{ width: AUTOCOMPLETE_WIDTH }} aria-label="Users">
      <PopoverMenuScroll maxHeight={AUTOCOMPLETE_MAX_HEIGHT}>
        <PopoverMenuGroup>
          <PopoverMenuGroupTitle>Channel members</PopoverMenuGroupTitle>
          <MenuItem
            active
            label="@emma"
            secondaryLabel="Emma Novak"
            secondaryLabelPosition="inline"
            leadingVisual={
              <UserAvatar src={avatarEmma} alt="Emma Novak" size="24" status />
            }
          />
          <MenuItem
            label="@emily"
            secondaryLabel="Emily Chen"
            secondaryLabelPosition="inline"
            leadingVisual={
              <UserAvatar alt="Emily Chen" name="Emily Chen" size="24" />
            }
          />
        </PopoverMenuGroup>
        <PopoverMenuDivider />
        <PopoverMenuGroup>
          <PopoverMenuGroupTitle>Other members</PopoverMenuGroupTitle>
          <MenuItem
            label="@emil"
            secondaryLabel="Emil Jansen"
            secondaryLabelPosition="inline"
            leadingVisual={
              <UserAvatar alt="Emil Jansen" name="Emil Jansen" size="24" />
            }
          />
        </PopoverMenuGroup>
      </PopoverMenuScroll>
    </PopoverMenu>
  ),
};

/** Slash command rows sit one spacing step tighter between the label and the description. */
const SLASH_COMMAND_ROW_STYLE = {
  '--menu-item-label-gap': 'var(--spacing-xxxxs)',
} as CSSProperties;

/** Figma "Leading Visual / Slash Command": a 32px tile (8px padding around a 16px glyph) with 6px above and below (one spacing step over the 4px in Figma), so the slot is 44px tall. */
function SlashCommandTile() {
  return (
    <span
      aria-hidden
      style={{
        display: 'flex',
        padding: 'var(--spacing-xs)',
        margin: 'var(--spacing-xxs) 0',
        borderRadius: 'var(--radius-s)',
        background: 'rgba(var(--center-channel-color-rgb), 0.08)',
      }}
    >
      <Icon glyph={<SlashForwardIcon />} />
    </span>
  );
}

/** Integration commands bring their own image instead of the "/" tile; same 32px footprint and 6px margins. */
const APP_ICON_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#E0622F"/><path d="M16 6l8 10-8 10-8-10z" fill="#fff"/></svg>',
)}`;

function SlashCommandAppIcon() {
  return (
    <img
      src={APP_ICON_SRC}
      alt=""
      style={{
        display: 'block',
        width: 32,
        height: 32,
        margin: 'var(--spacing-xxs) 0',
        borderRadius: 'var(--radius-pill)',
        objectFit: 'cover',
      }}
    />
  );
}

export const SlashCommandAutocomplete: Story = {
  name: 'Slash command autocomplete',
  render: () => (
    <PopoverMenu style={{ width: AUTOCOMPLETE_WIDTH }} aria-label="Commands">
      <PopoverMenuScroll maxHeight={AUTOCOMPLETE_MAX_HEIGHT}>
        <PopoverMenuGroup>
          <PopoverMenuGroupTitle>Commands</PopoverMenuGroupTitle>
          <MenuItem
            style={SLASH_COMMAND_ROW_STYLE}
            active
            label="agenda [command]"
            secondaryLabel="Available commands: list, queue, setting, help"
            leadingVisual={<SlashCommandTile />}
          />
          <MenuItem
            style={SLASH_COMMAND_ROW_STYLE}
            label="deploy [command]"
            secondaryLabel="Available commands: status, releases, rollbacks, expire_freeze, help, about"
            leadingVisual={<SlashCommandAppIcon />}
          />
          <MenuItem
            style={SLASH_COMMAND_ROW_STYLE}
            label="away"
            secondaryLabel="Set your status to away"
            leadingVisual={<SlashCommandTile />}
          />
          <MenuItem
            style={SLASH_COMMAND_ROW_STYLE}
            label="call [subcommand]"
            secondaryLabel="Start or join a call in the current channel"
            leadingVisual={<SlashCommandTile />}
          />
          <MenuItem
            style={SLASH_COMMAND_ROW_STYLE}
            label="code"
            secondaryLabel="Display text as a code block"
            leadingVisual={<SlashCommandTile />}
          />
        </PopoverMenuGroup>
      </PopoverMenuScroll>
    </PopoverMenu>
  ),
};

export const ChannelLinkAutocomplete: Story = {
  name: 'Channel link autocomplete',
  render: () => (
    <PopoverMenu style={{ width: AUTOCOMPLETE_WIDTH }} aria-label="Channels">
      <PopoverMenuScroll maxHeight={AUTOCOMPLETE_MAX_HEIGHT}>
        <PopoverMenuGroup>
          <PopoverMenuGroupTitle>Public channels</PopoverMenuGroupTitle>
          <MenuItem
            active
            label="Design"
            secondaryLabel="~design"
            secondaryLabelPosition="inline"
            leadingVisual={<Icon glyph={<GlobeIcon />} />}
          />
          <MenuItem
            label="Design Systems"
            secondaryLabel="~design-systems"
            secondaryLabelPosition="inline"
            leadingVisual={<Icon glyph={<GlobeIcon />} />}
          />
        </PopoverMenuGroup>
        <PopoverMenuDivider />
        <PopoverMenuGroup>
          <PopoverMenuGroupTitle>Private channels</PopoverMenuGroupTitle>
          <MenuItem
            label="Design Leads"
            secondaryLabel="~design-leads"
            secondaryLabelPosition="inline"
            leadingVisual={<Icon glyph={<LockOutlineIcon />} />}
          />
        </PopoverMenuGroup>
      </PopoverMenuScroll>
    </PopoverMenu>
  ),
};

export const EmojiAutocomplete: Story = {
  name: 'Emoji autocomplete',
  render: () => (
    <PopoverMenu style={{ width: AUTOCOMPLETE_WIDTH }} aria-label="Emoji">
      <PopoverMenuScroll maxHeight={AUTOCOMPLETE_MAX_HEIGHT}>
        <PopoverMenuGroup>
          <MenuItem
            active
            label=":smile:"
            leadingVisual={<Emoji emoji="😄" size="16" />}
          />
          <MenuItem
            label=":smiley:"
            leadingVisual={<Emoji emoji="😃" size="16" />}
          />
          <MenuItem
            label=":smirk:"
            leadingVisual={<Emoji emoji="😏" size="16" />}
          />
          <MenuItem
            label=":smile_cat:"
            leadingVisual={<Emoji emoji="😸" size="16" />}
          />
        </PopoverMenuGroup>
      </PopoverMenuScroll>
    </PopoverMenu>
  ),
};

const MEMBERS = [
  'Aiko Tan',
  'Arjun Patel',
  'Danielle Okoro',
  'Darius Cole',
  'David Liang',
  'Emma Novak',
  'Ethan Brooks',
  'Isabella Cruz',
  'Leila Haddad',
  'Leonard Riley',
  'Lukas Meyer',
  'Marco Rinaldi',
];

/** A long result list scrolls inside the 304px popover. */
export const AutocompleteScrolling: Story = {
  name: 'Autocomplete scrolling',
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => (
    <PopoverMenu style={{ width: AUTOCOMPLETE_WIDTH }} aria-label="Users">
      <PopoverMenuScroll maxHeight={AUTOCOMPLETE_MAX_HEIGHT}>
        <PopoverMenuGroup>
          {MEMBERS.map((name, i) => (
            <MenuItem
              key={name}
              active={i === 0}
              label={`@${name.split(' ')[0].toLowerCase()}`}
              secondaryLabel={name}
              secondaryLabelPosition="inline"
              leadingVisual={<UserAvatar alt={name} name={name} size="24" />}
            />
          ))}
        </PopoverMenuGroup>
      </PopoverMenuScroll>
    </PopoverMenu>
  ),
};
