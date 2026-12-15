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
import PhoneIcon from '@mattermost/compass-icons/components/phone';
import VideoOutlineIcon from '@mattermost/compass-icons/components/video-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import type {
  ButtonAppearance,
  ButtonSize,
} from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import {
  PopoverMenu,
  PopoverMenuGroup,
} from '@mattermost/compass-ui/components/popover-menu';
import {
  SplitButton,
  SplitButtonTrigger,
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
  const [status, setStatus] = useState('Click Start call or open the menu');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className={styles['components__button-row']}>
      <SplitButton
        aria-label="Start call actions"
        emphasis="primary"
        size="medium"
      >
        <Button
          leadingIcon={<Icon glyph={<PhoneIcon />} />}
          onClick={() => setStatus('Started audio call')}
        >
          Start call
        </Button>
        <SplitButtonTrigger
          ref={triggerRef}
          open={open}
          aria-label="Call options"
          onClick={() => setOpen((v) => !v)}
        />
      </SplitButton>

      <span className={styles['components__instance-label']}>{status}</span>

      <PortaledSpecimenMenu
        anchorRef={triggerRef}
        open={open}
        onClose={close}
        ariaLabel="Call options"
      >
        <PopoverMenuGroup>
          <MenuItem
            label="Start video call"
            leadingVisual={<Icon glyph={<VideoOutlineIcon />} />}
            onClick={() => {
              setStatus('Started video call');
              close();
              triggerRef.current?.focus();
            }}
          />
          <MenuItem
            label="Audio settings"
            leadingVisual={<Icon glyph={<PhoneIcon />} />}
            onClick={() => {
              setStatus('Opened audio settings');
              close();
              triggerRef.current?.focus();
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
                <Button>Start call</Button>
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

export default function SplitButtonLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <p className={styles['components__paragraph']}>
        Interactive portaled menu demo and full prop matrices for{' '}
        <code>SplitButton</code>.
      </p>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>
          Interactive (portaled menu)
        </h3>
        <InteractiveDemo />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Default</h3>
        <SplitButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Compact</h3>
        <SplitButtonPermutationGrid
          appearance="default"
          compact
          destructive={false}
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Destructive</h3>
        <SplitButtonPermutationGrid
          appearance="default"
          destructive
          disabled={false}
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Disabled</h3>
        <SplitButtonPermutationGrid
          appearance="default"
          destructive={false}
          disabled
        />
      </div>

      <div className={styles['components__section']}>
        <h3 className={styles['components__section-title']}>Inverted</h3>
        <div className={styles['components__button-inverted-stage']}>
          <SplitButtonPermutationGrid
            appearance="inverted"
            destructive={false}
            disabled={false}
          />
        </div>
      </div>
    </div>
  );
}
