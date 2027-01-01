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
import {
  PopoverMenu,
  PopoverMenuScroll,
} from '@mattermost/compass-ui/components/popover-menu';
import { useOutsideClose } from '@mattermost/compass-ui/hooks/use-outside-close';
import { useOverlayRoot } from '../OverlayRoot';
import styles from './PortalMenu.module.scss';

export interface PortalMenuProps {
  open: boolean;
  /** The trigger the menu hangs from. */
  anchorRef: RefObject<HTMLElement | null>;
  /** Which edge of the trigger the menu lines up with. Default: `start`. */
  align?: 'start' | 'end';
  /**
   * Open above the trigger when true (footer controls). Default: below. Either
   * way the menu flips to the other side when it doesn't fit and that side
   * has more room.
   */
  above?: boolean;
  /**
   * Node to portal into. Defaults to the nearest shell frame (`useOverlayRoot`),
   * else `document.body`. In a frame the menu is positioned `absolute` inside it
   * and kept within its edges, so it can leave a modal or popover but not the app.
   */
  container?: HTMLElement | null;
  label: string;
  onClose: () => void;
  /**
   * Content above the rows, such as a search field. It sits on the menu
   * surface but outside the `role="menu"` element, which may only hold menu
   * rows, and it takes focus on open when it has an input.
   */
  header?: ReactNode;
  /**
   * Scroll the rows past this height (numbers are px), with any `header`
   * staying put. The scroll region wraps the `role="menu"` element, since a
   * menu may only hold menu rows.
   */
  maxHeight?: string | number;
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
  header,
  maxHeight,
  children,
}: PortalMenuProps) {
  // With a header or a scroll region, `role="menu"` moves from the surface to
  // an inner element that holds only the rows.
  const innerMenu = header != null || maxHeight != null;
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
      // Flip to the other side when the menu doesn't fit on the asked-for
      // side and the other has more room, so it never covers its trigger.
      const roomBelow = boundsH - (rect.bottom - originY) - gap - margin;
      const roomAbove = rect.top - originY - gap - margin;
      const placeAbove = above
        ? roomAbove >= height || roomAbove >= roomBelow
        : roomBelow < height && roomAbove > roomBelow;
      const top = placeAbove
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
      // Scale from the corner toward the trigger.
      const origin = `${placeAbove ? 'bottom' : 'top'} ${align === 'end' ? 'right' : 'left'}`;
      const position = {
        top,
        left,
        '--popover-transform-origin': origin,
      } as CSSProperties;
      setStyle(frame ? { ...position, position: 'absolute' } : position);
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
      layer
        ?.querySelector<HTMLElement>(
          header != null ? 'input, button' : 'button',
        )
        ?.focus();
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
        role={innerMenu ? undefined : 'menu'}
        aria-label={innerMenu ? undefined : label}
        open={open}
        onExited={() => setPresent(false)}
      >
        {innerMenu ? (
          <>
            {header}
            {maxHeight != null ? (
              <PopoverMenuScroll maxHeight={maxHeight}>
                <div role="menu" aria-label={label}>
                  {children}
                </div>
              </PopoverMenuScroll>
            ) : (
              <div role="menu" aria-label={label}>
                {children}
              </div>
            )}
          </>
        ) : (
          children
        )}
      </PopoverMenu>
    </div>,
    stage ?? document.body,
  );
}
