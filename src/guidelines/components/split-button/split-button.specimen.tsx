import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import BookmarkOutlineIcon from '@mattermost/compass-icons/components/bookmark-outline';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import PhoneIcon from '@mattermost/compass-icons/components/phone';
import SendIcon from '@mattermost/compass-icons/components/send';
import VideoOutlineIcon from '@mattermost/compass-icons/components/video-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import type {
  ButtonAppearance,
  ButtonSize,
} from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import type {
  IconButtonPadding,
  IconButtonSize,
  IconButtonStyle,
} from '@mattermost/compass-ui/components/icon-button';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import {
  PopoverMenu,
  PopoverMenuGroup,
} from '@mattermost/compass-ui/components/popover-menu';
import {
  SplitButton,
  SplitButtonTrigger,
  SplitIconButton,
} from '@mattermost/compass-ui/components/split-button';
import type { SplitButtonEmphasis } from '@mattermost/compass-ui/components/split-button';
import { useOutsideClose } from '@mattermost/compass-ui/hooks/use-outside-close';
import { usePopoverTransition } from '@mattermost/compass-ui/hooks/use-popover-transition';
import styles from '@/styles/library-demo/components.module.scss';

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

function PortaledSpecimenMenu({
  anchorRef,
  open,
  onClose,
  ariaLabel,
  children,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: ReactNode;
}) {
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
      <PopoverMenu open={visible} aria-label={ariaLabel}>
        {children}
      </PopoverMenu>
    </div>,
    document.body,
  );
}

function InteractiveDemos() {
  const [sendOpen, setSendOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [status, setStatus] = useState('Click a primary action or open a menu');
  const sendTriggerRef = useRef<HTMLButtonElement>(null);
  const callTriggerRef = useRef<HTMLButtonElement>(null);

  const closeSend = useCallback(() => setSendOpen(false), []);
  const closeCall = useCallback(() => setCallOpen(false), []);

  return (
    <div className={styles['components__button-row']}>
      <SplitButton aria-label="Send actions" emphasis="primary" size="medium">
        <Button
          leadingIcon={<Icon glyph={<SendIcon />} />}
          onClick={() => setStatus('Sent message')}
        >
          Send
        </Button>
        <SplitButtonTrigger
          ref={sendTriggerRef}
          open={sendOpen}
          aria-label="More send options"
          onClick={() => setSendOpen((v) => !v)}
        />
      </SplitButton>

      <SplitIconButton
        aria-label="Call actions"
        size="small"
        padding="compact"
        rounded
      >
        <IconButton
          aria-label="Start call"
          icon={<Icon glyph={<PhoneIcon />} />}
          onClick={() => setStatus('Started audio call')}
        />
        <SplitButtonTrigger
          ref={callTriggerRef}
          open={callOpen}
          aria-label="Call options"
          onClick={() => setCallOpen((v) => !v)}
        />
      </SplitIconButton>

      <span className={styles['components__instance-label']}>{status}</span>

      <PortaledSpecimenMenu
        anchorRef={sendTriggerRef}
        open={sendOpen}
        onClose={closeSend}
        ariaLabel="More send options"
      >
        <PopoverMenuGroup>
          <MenuItem
            label="Schedule send"
            leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
            onClick={() => {
              setStatus('Scheduled send');
              closeSend();
              sendTriggerRef.current?.focus();
            }}
          />
          <MenuItem
            label="Save as draft"
            leadingVisual={<Icon glyph={<BookmarkOutlineIcon />} />}
            onClick={() => {
              setStatus('Saved as draft');
              closeSend();
              sendTriggerRef.current?.focus();
            }}
          />
        </PopoverMenuGroup>
      </PortaledSpecimenMenu>

      <PortaledSpecimenMenu
        anchorRef={callTriggerRef}
        open={callOpen}
        onClose={closeCall}
        ariaLabel="Call options"
      >
        <PopoverMenuGroup>
          <MenuItem
            label="Start video call"
            leadingVisual={<Icon glyph={<VideoOutlineIcon />} />}
            onClick={() => {
              setStatus('Started video call');
              closeCall();
              callTriggerRef.current?.focus();
            }}
          />
          <MenuItem
            label="Audio settings"
            leadingVisual={<Icon glyph={<PhoneIcon />} />}
            onClick={() => {
              setStatus('Opened audio settings');
              closeCall();
              callTriggerRef.current?.focus();
            }}
          />
        </PopoverMenuGroup>
      </PortaledSpecimenMenu>
    </div>
  );
}

function SplitButtonPermutationGrid({
  appearance,
  compact = false,
  destructive,
  disabled,
}: {
  appearance: ButtonAppearance;
  compact?: boolean;
  destructive: boolean;
  disabled: boolean;
}) {
  return (
    <div className={styles['components__button-variant-matrix']}>
      <div className={styles['components__button-variant-matrix__head']}>
        <span
          className={styles['components__button-variant-matrix__corner']}
          aria-hidden
        />
        {SIZES.map((size) => (
          <span
            key={size}
            className={
              styles['components__button-variant-matrix__size-heading']
            }
          >
            {size}
          </span>
        ))}
      </div>
      {EMPHASES.map((emphasis) => (
        <div
          key={emphasis}
          className={styles['components__button-variant-matrix__row']}
        >
          <span
            className={
              styles['components__button-variant-matrix__emphasis-label']
            }
          >
            {emphasis}
          </span>
          {SIZES.map((size) => (
            <div
              key={size}
              className={styles['components__button-variant-matrix__cell']}
            >
              <SplitButton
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
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function SplitIconButtonPermutationGrid({
  appearance,
  destructive,
  disabled,
  rounded,
}: {
  appearance: IconButtonStyle;
  destructive: boolean;
  disabled: boolean;
  rounded: boolean;
}) {
  return (
    <div className={styles['components__button-variant-matrix']}>
      <div className={styles['components__button-variant-matrix__head']}>
        <span
          className={styles['components__button-variant-matrix__corner']}
          aria-hidden
        />
        {ICON_SIZES.map((size) => (
          <span
            key={size}
            className={
              styles['components__button-variant-matrix__size-heading']
            }
          >
            {size}
          </span>
        ))}
      </div>
      {PADDINGS.map((padding) => (
        <div
          key={padding}
          className={styles['components__button-variant-matrix__row']}
        >
          <span
            className={
              styles['components__button-variant-matrix__emphasis-label']
            }
          >
            {padding}
          </span>
          {ICON_SIZES.map((size) => (
            <div
              key={size}
              className={styles['components__button-variant-matrix__cell']}
            >
              <SplitIconButton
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
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function SplitButtonLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <p className={styles['components__paragraph']}>
        Interactive portaled menu demos and full prop matrices for{' '}
        <code>SplitButton</code> and <code>SplitIconButton</code>.
      </p>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          Interactive (portaled menu)
        </h3>
        <InteractiveDemos />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitButton — Default
        </h3>
        <SplitButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitButton — Compact
        </h3>
        <SplitButtonPermutationGrid
          appearance="default"
          compact
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitButton — Destructive
        </h3>
        <SplitButtonPermutationGrid
          appearance="default"
          destructive
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitButton — Disabled
        </h3>
        <SplitButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitButton — Inverted
        </h3>
        <div className={styles['components__button-inverted-stage']}>
          <SplitButtonPermutationGrid
            appearance="inverted"
            destructive={false}
            disabled={false}
          />
        </div>
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitIconButton — Default
        </h3>
        <SplitIconButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled={false}
          rounded={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitIconButton — Rounded
        </h3>
        <SplitIconButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled={false}
          rounded
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitIconButton — Destructive
        </h3>
        <SplitIconButtonPermutationGrid
          appearance="default"
          destructive
          disabled={false}
          rounded={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          SplitIconButton — Inverted
        </h3>
        <div className={styles['components__button-inverted-stage']}>
          <SplitIconButtonPermutationGrid
            appearance="inverted"
            destructive={false}
            disabled={false}
            rounded={false}
          />
        </div>
      </div>
    </div>
  );
}
