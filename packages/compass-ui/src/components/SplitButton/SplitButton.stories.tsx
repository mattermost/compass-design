import type { Meta, StoryObj } from '@storybook/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { expect, userEvent, within } from 'storybook/test';
import BookmarkOutlineIcon from '@mattermost/compass-icons/components/bookmark-outline';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import PhoneIcon from '@mattermost/compass-icons/components/phone';
import SendIcon from '@mattermost/compass-icons/components/send';
import VideoOutlineIcon from '@mattermost/compass-icons/components/video-outline';
import Button from '@/components/Button/Button';
import type { ButtonAppearance, ButtonSize } from '@/components/Button/Button';
import Icon from '@/components/Icon/Icon';
import IconButton from '@/components/IconButton/IconButton';
import type {
  IconButtonPadding,
  IconButtonSize,
  IconButtonStyle,
} from '@/components/IconButton/IconButton';
import MenuItem from '@/components/MenuItem/MenuItem';
import PopoverMenu, {
  PopoverMenuGroup,
} from '@/components/PopoverMenu/PopoverMenu';
import { useOutsideClose } from '@/hooks/useOutsideClose';
import { usePopoverTransition } from '@/hooks/usePopoverTransition';
import SplitButton, { type SplitButtonProps } from './SplitButton';
import SplitButtonTrigger from './SplitButtonTrigger';
import SplitIconButton from './SplitIconButton';
import type { SplitButtonEmphasis } from './splitButtonContext';

const EMPHASES: SplitButtonEmphasis[] = [
  'primary',
  'secondary',
  'tertiary',
  'quaternary',
  'dim',
];

const SIZES: ButtonSize[] = ['x-small', 'small', 'medium', 'large'];
const ICON_SIZES: IconButtonSize[] = ['x-small', 'small', 'medium', 'large'];
const PADDINGS: IconButtonPadding[] = ['default', 'compact'];

type SplitButtonStoryArgs = Omit<SplitButtonProps, 'children'> & {
  label?: string;
  open?: boolean;
};

const meta = {
  title: 'Components/Actions/Split Button',
  component: SplitButton,
  tags: ['autodocs'],
  argTypes: {
    emphasis: { control: 'select', options: EMPHASES },
    size: { control: 'select', options: SIZES },
    appearance: { control: 'select', options: ['default', 'inverted'] },
    compact: { control: 'boolean' },
    destructive: { control: 'boolean' },
    disabled: { control: 'boolean' },
    open: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    emphasis: 'primary',
    size: 'medium',
    appearance: 'default',
    compact: false,
    destructive: false,
    disabled: false,
    open: false,
    label: 'Send',
  },
  render: ({ label = 'Send', open = false, ...rest }) => (
    <SplitButton aria-label={`${label} actions`} {...rest}>
      <Button>{label}</Button>
      <SplitButtonTrigger
        open={open}
        aria-label={`More ${label.toLowerCase()} options`}
      />
    </SplitButton>
  ),
} satisfies Meta<SplitButtonStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLeadingIcon: Story = {
  render: (args) => (
    <SplitButton
      aria-label="Send actions"
      emphasis={args.emphasis}
      size={args.size}
      appearance={args.appearance}
      compact={args.compact}
      destructive={args.destructive}
      disabled={args.disabled}
    >
      <Button leadingIcon={<Icon glyph={<SendIcon />} />}>
        {args.label ?? 'Send'}
      </Button>
      <SplitButtonTrigger open={args.open} aria-label="More send options" />
    </SplitButton>
  ),
};

interface PortaledMenuProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

function PortaledMenu({
  anchorRef,
  open,
  onClose,
  children,
}: PortaledMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const { mounted, visible } = usePopoverTransition(open);
  const [layerStyle, setLayerStyle] = useState<CSSProperties>({
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 'var(--z-menu)',
  });

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const menuHeight = menuRef.current?.offsetHeight ?? 140;
    const menuWidth = menuRef.current?.offsetWidth ?? 212;
    const gap = 4;
    const flipAbove =
      window.innerHeight - rect.bottom < menuHeight + gap &&
      rect.top > menuHeight + gap;
    const left = Math.max(
      0,
      Math.min(rect.left, window.innerWidth - menuWidth),
    );

    setLayerStyle({
      position: 'fixed',
      left,
      ...(flipAbove
        ? { bottom: window.innerHeight - rect.top + gap, top: 'auto' }
        : { top: rect.bottom + gap, bottom: 'auto' }),
      zIndex: 'var(--z-menu)',
      '--popover-transform-origin': flipAbove ? 'bottom left' : 'top left',
    } as CSSProperties & Record<'--popover-transform-origin', string>);
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!mounted) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    document.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('scroll', updatePosition, true);
    };
  }, [mounted, visible, updatePosition]);

  useOutsideClose(anchorRef, open, onClose, menuRef);

  useEffect(() => {
    if (!open || !mounted) return;
    menuRef.current
      ?.querySelector<HTMLButtonElement>('button:not(:disabled)')
      ?.focus();
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        anchorRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, anchorRef]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div ref={menuRef} style={layerStyle}>
      <PopoverMenu open={visible} aria-label="Secondary actions">
        {children}
      </PopoverMenu>
    </div>,
    document.body,
  );
}

export const WithPortaledMenu: Story = {
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [lastAction, setLastAction] = useState('None');
    const triggerRef = useRef<HTMLButtonElement>(null);
    const close = useCallback(() => setOpen(false), []);

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <SplitButton aria-label="Send actions" emphasis="primary" size="medium">
          <Button
            leadingIcon={<Icon glyph={<SendIcon />} />}
            onClick={() => setLastAction('Send now')}
          >
            Send
          </Button>
          <SplitButtonTrigger
            ref={triggerRef}
            open={open}
            aria-label="More send options"
            onClick={() => setOpen((v) => !v)}
          />
        </SplitButton>
        <span
          style={{
            fontSize: 'var(--font-size-75)',
            color: 'var(--center-channel-color)',
          }}
        >
          Last action: {lastAction}
        </span>
        <PortaledMenu anchorRef={triggerRef} open={open} onClose={close}>
          <PopoverMenuGroup>
            <MenuItem
              label="Schedule send"
              leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
              onClick={() => {
                setLastAction('Schedule send');
                close();
                triggerRef.current?.focus();
              }}
            />
            <MenuItem
              label="Save as draft"
              leadingVisual={<Icon glyph={<BookmarkOutlineIcon />} />}
              onClick={() => {
                setLastAction('Save as draft');
                close();
                triggerRef.current?.focus();
              }}
            />
          </PopoverMenuGroup>
        </PortaledMenu>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'More send options' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveFocus();
  },
};

export const SplitIconButtonWithMenu: Story = {
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [lastAction, setLastAction] = useState('None');
    const triggerRef = useRef<HTMLButtonElement>(null);
    const close = useCallback(() => setOpen(false), []);

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <SplitIconButton
          aria-label="Call actions"
          size="small"
          padding="compact"
          rounded
        >
          <IconButton
            aria-label="Start call"
            icon={<Icon glyph={<PhoneIcon />} />}
            onClick={() => setLastAction('Start call')}
          />
          <SplitButtonTrigger
            ref={triggerRef}
            open={open}
            aria-label="Call options"
            onClick={() => setOpen((v) => !v)}
          />
        </SplitIconButton>
        <span
          style={{
            fontSize: 'var(--font-size-75)',
            color: 'var(--center-channel-color)',
          }}
        >
          Last action: {lastAction}
        </span>
        <PortaledMenu anchorRef={triggerRef} open={open} onClose={close}>
          <PopoverMenuGroup>
            <MenuItem
              label="Start video call"
              leadingVisual={<Icon glyph={<VideoOutlineIcon />} />}
              onClick={() => {
                setLastAction('Start video call');
                close();
                triggerRef.current?.focus();
              }}
            />
            <MenuItem
              label="Audio settings"
              leadingVisual={<Icon glyph={<PhoneIcon />} />}
              onClick={() => {
                setLastAction('Audio settings');
                close();
                triggerRef.current?.focus();
              }}
            />
          </PopoverMenuGroup>
        </PortaledMenu>
      </div>
    );
  },
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <SplitButton aria-label="Default actions" emphasis="primary">
        <Button>Send</Button>
        <SplitButtonTrigger aria-label="More send options" />
      </SplitButton>
      <SplitButton aria-label="Open menu actions" emphasis="primary">
        <Button>Send</Button>
        <SplitButtonTrigger open aria-label="More send options" />
      </SplitButton>
      <SplitButton aria-label="Loading actions" emphasis="primary">
        <Button loading>Sending</Button>
        <SplitButtonTrigger aria-label="More send options" />
      </SplitButton>
      <SplitButton aria-label="Disabled trigger actions" emphasis="primary">
        <Button>Send</Button>
        <SplitButtonTrigger disabled aria-label="More send options" />
      </SplitButton>
      <SplitButton
        aria-label="Disabled group actions"
        emphasis="primary"
        disabled
      >
        <Button>Send</Button>
        <SplitButtonTrigger aria-label="More send options" />
      </SplitButton>
    </div>
  ),
};

function SplitButtonMatrix({
  appearance,
  compact = false,
  destructive,
  disabled,
  labelColor = 'var(--center-channel-color)',
}: {
  appearance: ButtonAppearance;
  compact?: boolean;
  destructive: boolean;
  disabled: boolean;
  labelColor?: string;
}) {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {EMPHASES.map((emphasis) => (
        <div
          key={emphasis}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <span style={{ width: 96, fontSize: 12, color: labelColor }}>
            {emphasis}
          </span>
          {SIZES.map((size) => (
            <SplitButton
              key={size}
              aria-label={`${emphasis} ${size} actions`}
              appearance={appearance}
              emphasis={emphasis}
              compact={compact}
              destructive={destructive}
              disabled={disabled}
              size={size}
            >
              <Button>Send</Button>
              <SplitButtonTrigger
                aria-label={`More ${emphasis} ${size} options`}
              />
            </SplitButton>
          ))}
        </div>
      ))}
    </div>
  );
}

export const AllVariants: Story = {
  parameters: {
    // a11y (todo): palette contrast (error red) is under 4.5:1; pending a design decision on the palette (#431).
    a11y: { test: 'todo' },
    controls: { disable: true },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 32 }}>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Default
        </h3>
        <SplitButtonMatrix
          appearance="default"
          destructive={false}
          disabled={false}
        />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Compact
        </h3>
        <SplitButtonMatrix
          appearance="default"
          compact
          destructive={false}
          disabled={false}
        />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Destructive
        </h3>
        <SplitButtonMatrix appearance="default" destructive disabled={false} />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Disabled
        </h3>
        <SplitButtonMatrix appearance="default" destructive={false} disabled />
      </section>
      <section
        style={{
          padding: 16,
          borderRadius: 8,
          background: 'var(--sidebar-header-bg)',
        }}
      >
        <h3 style={{ marginBottom: 12, color: 'var(--sidebar-text)' }}>
          Inverted
        </h3>
        <SplitButtonMatrix
          appearance="inverted"
          destructive={false}
          disabled={false}
          labelColor="var(--sidebar-text)"
        />
      </section>
    </div>
  ),
};

function SplitIconButtonMatrix({
  appearance,
  destructive,
  disabled,
  rounded,
  labelColor = 'var(--center-channel-color)',
}: {
  appearance: IconButtonStyle;
  destructive: boolean;
  disabled: boolean;
  rounded: boolean;
  labelColor?: string;
}) {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {PADDINGS.map((padding) => (
        <div
          key={padding}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <span style={{ width: 96, fontSize: 12, color: labelColor }}>
            {padding}
          </span>
          {ICON_SIZES.map((size) => (
            <SplitIconButton
              key={size}
              aria-label={`Call ${padding} ${size}`}
              appearance={appearance}
              padding={padding}
              size={size}
              rounded={rounded}
              destructive={destructive}
              disabled={disabled}
            >
              <IconButton
                aria-label="Start call"
                icon={<Icon glyph={<PhoneIcon />} />}
              />
              <SplitButtonTrigger aria-label="Call options" />
            </SplitIconButton>
          ))}
        </div>
      ))}
    </div>
  );
}

export const SplitIconButtonVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 32 }}>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Default
        </h3>
        <SplitIconButtonMatrix
          appearance="default"
          destructive={false}
          disabled={false}
          rounded={false}
        />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Rounded
        </h3>
        <SplitIconButtonMatrix
          appearance="default"
          destructive={false}
          disabled={false}
          rounded
        />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Destructive
        </h3>
        <SplitIconButtonMatrix
          appearance="default"
          destructive
          disabled={false}
          rounded={false}
        />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Disabled
        </h3>
        <SplitIconButtonMatrix
          appearance="default"
          destructive={false}
          disabled
          rounded={false}
        />
      </section>
      <section
        style={{
          padding: 16,
          borderRadius: 8,
          background: 'var(--sidebar-header-bg)',
        }}
      >
        <h3 style={{ marginBottom: 12, color: 'var(--sidebar-text)' }}>
          Inverted
        </h3>
        <SplitIconButtonMatrix
          appearance="inverted"
          destructive={false}
          disabled={false}
          rounded={false}
          labelColor="var(--sidebar-text)"
        />
      </section>
    </div>
  ),
};
