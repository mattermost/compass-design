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
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import SendIcon from '@mattermost/compass-icons/components/send';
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
  SplitButtonTrigger,
  SplitIconButton,
} from '@mattermost/compass-ui/components/split-button';
import type { SplitButtonEmphasis } from '@mattermost/compass-ui/components/split-button';
import { useOutsideClose } from '@mattermost/compass-ui/hooks/use-outside-close';
import { usePopoverTransition } from '@mattermost/compass-ui/hooks/use-popover-transition';
import styles from '@/styles/library-demo/components.module.scss';

const ICON_SIZES: IconButtonSize[] = ['x-small', 'small', 'medium', 'large'];
const PADDINGS: IconButtonPadding[] = ['default', 'compact'];
const EMPHASES: SplitButtonEmphasis[] = [
  'primary',
  'secondary',
  'tertiary',
  'quaternary',
  'dim',
];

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

function InteractiveDemo() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(
    'Click Send or open the schedule-send menu',
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className={styles['components__button-row']}>
      <SplitIconButton
        aria-label="Send actions"
        emphasis="primary"
        size="small"
      >
        <IconButton
          aria-label="Send message"
          icon={<Icon glyph={<SendIcon />} />}
          onClick={() => setStatus('Sent message')}
        />
        <SplitButtonTrigger
          ref={triggerRef}
          open={open}
          aria-label="Send options"
          onClick={() => setOpen((v) => !v)}
        />
      </SplitIconButton>

      <span className={styles['components__instance-label']}>{status}</span>

      <PortaledSpecimenMenu
        anchorRef={triggerRef}
        open={open}
        onClose={close}
        ariaLabel="Send options"
      >
        <PopoverMenuGroup>
          <MenuItem
            label="Tomorrow at 9:00 AM"
            leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
            onClick={() => {
              setStatus('Scheduled for tomorrow at 9:00 AM');
              close();
              triggerRef.current?.focus();
            }}
          />
          <MenuItem
            label="Choose a custom time"
            leadingVisual={<Icon glyph={<ClockOutlineIcon />} />}
            onClick={() => {
              setStatus('Choose a custom time');
              close();
              triggerRef.current?.focus();
            }}
          />
        </PopoverMenuGroup>
      </PortaledSpecimenMenu>
    </div>
  );
}

function SplitIconButtonPermutationGrid({
  appearance,
  destructive,
  disabled,
}: {
  appearance: IconButtonStyle;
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
                aria-label={`Send ${padding} ${size}`}
                appearance={appearance}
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
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function SplitIconButtonEmphasisGrid({
  appearance,
  destructive,
  disabled,
}: {
  appearance: IconButtonStyle;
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
      {([undefined, ...EMPHASES] as const).map((emphasis) => (
        <div
          key={emphasis ?? 'default'}
          className={styles['components__button-variant-matrix__row']}
        >
          <span
            className={
              styles['components__button-variant-matrix__emphasis-label']
            }
          >
            {emphasis ?? 'default'}
          </span>
          {ICON_SIZES.map((size) => (
            <div
              key={size}
              className={styles['components__button-variant-matrix__cell']}
            >
              <SplitIconButton
                aria-label={`Send ${emphasis ?? 'default'} ${size}`}
                emphasis={emphasis}
                appearance={appearance}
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
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function SplitIconButtonLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <p className={styles['components__paragraph']}>
        Interactive portaled menu demo and full prop matrices for{' '}
        <code>SplitIconButton</code>.
      </p>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          Interactive (Message Input send)
        </h3>
        <InteractiveDemo />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Emphasis</h3>
        <SplitIconButtonEmphasisGrid
          appearance="default"
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Default</h3>
        <SplitIconButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Destructive</h3>
        <SplitIconButtonPermutationGrid
          appearance="default"
          destructive
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Disabled</h3>
        <SplitIconButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Inverted</h3>
        <div className={styles['components__button-inverted-stage']}>
          <SplitIconButtonPermutationGrid
            appearance="inverted"
            destructive={false}
            disabled={false}
          />
        </div>
      </div>
    </div>
  );
}
