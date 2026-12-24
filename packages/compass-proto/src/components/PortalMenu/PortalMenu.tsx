import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { PopoverMenu } from '@mattermost/compass-ui/components/popover-menu';
import { useOutsideClose } from '@mattermost/compass-ui/hooks/use-outside-close';
import { useOverlayRoot } from '../OverlayRoot';
import styles from './PortalMenu.module.scss';

export interface PortalMenuProps {
  open: boolean;
  /** The trigger the menu hangs from. */
  anchorRef: RefObject<HTMLElement | null>;
  /** Which edge of the trigger the menu lines up with. Default: `start`. */
  align?: 'start' | 'end';
  /** Open above the trigger when true (footer controls). Default: below. */
  above?: boolean;
  /**
   * Node to portal into. Defaults to the nearest shell frame (`useOverlayRoot`),
   * else `document.body`. In a frame the menu is positioned `absolute` inside it
   * and kept within its edges, so it can leave a modal or popover but not the app.
   */
  container?: HTMLElement | null;
  label: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A popover menu portaled out of its surroundings and positioned against its trigger
 * (above the dialog's layer), so the dialog never clips it or
 * grows to hold it. Escape and Tab close it and return focus to the trigger;
 * Arrow keys move between rows; an outside press closes it.
 */
export default function PortalMenu({
  open,
  anchorRef,
  align = 'start',
  above = false,
  container,
  label,
  onClose,
  children,
}: PortalMenuProps) {
  const root = useOverlayRoot();
  // `null` (frame still mounting) waits; `undefined` falls back to the body.
  const stage = container !== undefined ? container : root;
  const layerRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' });
  // Stays mounted through the close motion, so the menu can fade out.
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  // The anchor may wrap the trigger (a span around a Dropdown): focus the button.
  const focusTrigger = () => {
    const anchor = anchorRef.current;
    const target = anchor?.matches('button')
      ? anchor
      : anchor?.querySelector<HTMLElement>('button');
    target?.focus();
  };

  useOutsideClose(anchorRef, open, onClose, layerRef);

  useLayoutEffect(() => {
    if (!present) return undefined;
    const place = () => {
      const anchor = anchorRef.current;
      const layer = layerRef.current;
      if (!anchor || !layer) return;
      const rect = anchor.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = layer;
      const margin = 8;
      const gap = 4;
      // Staged in a frame: measure from the frame, not the viewport.
      const frame = stage?.getBoundingClientRect();
      const originX = frame?.left ?? 0;
      const originY = frame?.top ?? 0;
      const boundsW = frame?.width ?? window.innerWidth;
      const boundsH = frame?.height ?? window.innerHeight;
      const top = above
        ? Math.max(margin, rect.top - originY - gap - height)
        : Math.min(
            rect.bottom - originY + gap,
            Math.max(margin, boundsH - height - margin),
          );
      const edge = (align === 'end' ? rect.right - width : rect.left) - originX;
      const left = Math.min(
        Math.max(margin, edge),
        Math.max(margin, boundsW - width - margin),
      );
      setStyle(frame ? { position: 'absolute', top, left } : { top, left });
    };
    place();
    const ro = new ResizeObserver(place);
    if (layerRef.current) ro.observe(layerRef.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [present, anchorRef, align, above, stage]);

  // Portaled out of the dialog: move focus into the menu on open, and hand it
  // back to the trigger if it closes with focus still inside.
  useEffect(() => {
    if (!open) return undefined;
    const layer = layerRef.current;
    const frame = requestAnimationFrame(() => {
      layer?.querySelector<HTMLElement>('button')?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
      if (layer?.contains(document.activeElement)) focusTrigger();
    };
    // focusTrigger only reads anchorRef.current
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, anchorRef]);

  if (!present || stage === null) return null;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      // Keep the surrounding Modal open: only the menu closes.
      e.preventDefault();
      e.stopPropagation();
      onClose();
      focusTrigger();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(
      layerRef.current?.querySelectorAll<HTMLElement>('button') ?? [],
    );
    if (items.length === 0) return;
    e.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === 'ArrowDown'
        ? items[(index + 1) % items.length]
        : items[(index - 1 + items.length) % items.length];
    next.focus();
  };

  return createPortal(
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keyboard handler for the role="menu" surface inside this layer
    <div
      ref={layerRef}
      className={styles['portal-menu__layer']}
      style={style}
      onKeyDown={onKeyDown}
    >
      <PopoverMenu
        role="menu"
        aria-label={label}
        open={open}
        onExited={() => setPresent(false)}
      >
        {children}
      </PopoverMenu>
    </div>,
    stage ?? document.body,
  );
}
