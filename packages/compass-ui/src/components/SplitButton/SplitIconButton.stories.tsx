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
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import SendIcon from '@mattermost/compass-icons/components/send';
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
import SplitButtonTrigger from './SplitButtonTrigger';
import SplitIconButton, { type SplitIconButtonProps } from './SplitIconButton';
import type { SplitButtonEmphasis } from './splitButtonContext';

const ICON_SIZES: IconButtonSize[] = ['x-small', 'small', 'medium', 'large'];
const PADDINGS: IconButtonPadding[] = ['default', 'compact'];
const EMPHASES: SplitButtonEmphasis[] = [
  'primary',
  'secondary',
  'tertiary',
  'quaternary',
  'dim',
];

type SplitIconButtonStoryArgs = Omit<SplitIconButtonProps, 'children'> & {
  open?: boolean;
};

const meta = {
  title: 'Components/Actions/Split Icon Button',
  component: SplitIconButton,
  tags: ['autodocs'],
  argTypes: {
    emphasis: { control: 'select', options: [undefined, ...EMPHASES] },
    size: { control: 'select', options: ICON_SIZES },
    appearance: { control: 'select', options: ['default', 'inverted'] },
    padding: { control: 'select', options: PADDINGS },
    destructive: { control: 'boolean' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    open: { control: 'boolean' },
  },
  args: {
    size: 'small',
    appearance: 'default',
    padding: 'default',
    destructive: false,
    disabled: false,
    loading: false,
    open: false,
  },
  render: ({ open = false, ...rest }) => (
    <SplitIconButton aria-label="Send actions" {...rest}>
      <IconButton
        aria-label="Send message"
        icon={<Icon glyph={<SendIcon />} />}
      />
      <SplitButtonTrigger open={open} aria-label="Send options" />
    </SplitIconButton>
  ),
} satisfies Meta<SplitIconButtonStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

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
      <PopoverMenu open={visible} aria-label="Send options">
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
        <SplitIconButton
          aria-label="Send actions"
          emphasis="primary"
          size="small"
        >
          <IconButton
            aria-label="Send message"
            icon={<Icon glyph={<SendIcon />} />}
            onClick={() => setLastAction('Send message')}
          />
          <SplitButtonTrigger
            ref={triggerRef}
            open={open}
            aria-label="Send options"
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
              label="Tomorrow at 9:00 AM"
              leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
              onClick={() => {
                setLastAction('Scheduled for tomorrow at 9:00 AM');
                close();
                triggerRef.current?.focus();
              }}
            />
            <MenuItem
              label="Choose a custom time"
              leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
              onClick={() => {
                setLastAction('Choose a custom time');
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
    const trigger = canvas.getByRole('button', { name: 'Send options' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveFocus();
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
      <SplitIconButton aria-label="Default send actions" size="small">
        <IconButton
          aria-label="Send message"
          icon={<Icon glyph={<SendIcon />} />}
        />
        <SplitButtonTrigger aria-label="Send options" />
      </SplitIconButton>
      <SplitIconButton aria-label="Open menu send actions" size="small">
        <IconButton
          aria-label="Send message"
          icon={<Icon glyph={<SendIcon />} />}
        />
        <SplitButtonTrigger open aria-label="Send options" />
      </SplitIconButton>
      <SplitIconButton aria-label="Loading send actions" size="small" loading>
        <IconButton
          aria-label="Sending message"
          icon={<Icon glyph={<SendIcon />} />}
        />
        <SplitButtonTrigger aria-label="Send options" />
      </SplitIconButton>
      <SplitIconButton aria-label="Disabled send actions" size="small" disabled>
        <IconButton
          aria-label="Send message"
          icon={<Icon glyph={<SendIcon />} />}
        />
        <SplitButtonTrigger aria-label="Send options" />
      </SplitIconButton>
    </div>
  ),
};

function SplitIconButtonMatrix({
  appearance,
  padding = 'default',
  destructive,
  disabled,
  labelColor = 'var(--center-channel-color)',
}: {
  appearance: IconButtonStyle;
  padding?: IconButtonPadding;
  destructive: boolean;
  disabled: boolean;
  labelColor?: string;
}) {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {([undefined, ...EMPHASES] as const).map((emphasis) => (
        <div
          key={emphasis ?? 'default'}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <span style={{ width: 96, fontSize: 12, color: labelColor }}>
            {emphasis ?? 'default'}
          </span>
          {ICON_SIZES.map((size) => (
            <SplitIconButton
              key={size}
              aria-label={`Send ${emphasis ?? 'default'} ${padding} ${size}`}
              appearance={appearance}
              emphasis={emphasis}
              padding={padding}
              size={size}
              destructive={destructive}
              disabled={disabled}
            >
              <IconButton
                aria-label="Send message"
                icon={<Icon glyph={<SendIcon />} />}
              />
              <SplitButtonTrigger aria-label="Send options" />
            </SplitIconButton>
          ))}
        </div>
      ))}
    </div>
  );
}

export const Emphases: Story = {
  parameters: {
    // x-small chevron trigger is intentionally narrower than 24px by design.
    a11y: { config: { rules: [{ id: 'target-size', enabled: false }] } },
    controls: { disable: true },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {([undefined, ...EMPHASES] as const).map((emphasis) => (
        <div
          key={emphasis ?? 'default'}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <span
            style={{
              width: 96,
              fontSize: 12,
              color: 'var(--center-channel-color)',
            }}
          >
            {emphasis ?? 'default'}
          </span>
          {ICON_SIZES.map((size) => (
            <SplitIconButton
              key={size}
              aria-label={`Send ${emphasis ?? 'default'} ${size}`}
              emphasis={emphasis}
              size={size}
            >
              <IconButton
                aria-label="Send message"
                icon={<Icon glyph={<SendIcon />} />}
              />
              <SplitButtonTrigger aria-label="Send options" />
            </SplitIconButton>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const AllVariants: Story = {
  parameters: {
    // x-small chevron trigger is intentionally narrower than 24px by design.
    a11y: { config: { rules: [{ id: 'target-size', enabled: false }] } },
    controls: { disable: true },
  },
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
        />
      </section>
      <section>
        <h3 style={{ marginBottom: 12, color: 'var(--center-channel-color)' }}>
          Compact
        </h3>
        <SplitIconButtonMatrix
          appearance="default"
          padding="compact"
          destructive={false}
          disabled={false}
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
          labelColor="var(--sidebar-text)"
        />
      </section>
    </div>
  ),
};
