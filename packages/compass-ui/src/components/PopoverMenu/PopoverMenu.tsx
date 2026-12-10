import { forwardRef, useEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { usePopoverTransition } from '@/hooks/usePopoverTransition';
import Scrollbar from '@/components/Scrollbar/Scrollbar';
import styles from './PopoverMenu.module.scss';

/** Side of the trigger the menu opens toward (a Floating UI placement side). */
export type PopoverMenuSide = 'top' | 'bottom' | 'left' | 'right';

/**
 * Where the menu sits relative to its trigger, as a Floating UI placement:
 * a side, optionally followed by `-start` or `-end` (e.g. `'bottom-start'`).
 * Pass the placement the host actually resolved after flipping.
 */
export type PopoverMenuPlacement =
  | PopoverMenuSide
  | `${PopoverMenuSide}-start`
  | `${PopoverMenuSide}-end`;

export interface PopoverMenuProps extends HTMLAttributes<HTMLDivElement> {
  /** Parent menus use Elevation 4; nested child menus use Elevation 5. */
  variant?: 'parent' | 'child';
  /**
   * Controlled visibility with the Compass popover transition (scale + fade +
   * an 8px slide toward the trigger on open, reversed on close); the menu
   * unmounts after the exit. Omit to always render without transition. The host
   * owns the state and positioning.
   *
   * While `open` is `false` and the surface is only mounted to play its exit it
   * is `inert` (out of the tab order and accessibility tree) as well as
   * `pointer-events: none`.
   */
  open?: boolean;
  /**
   * Called after the exit finishes and the menu unmounts (only when `open` is
   * controlled). It fires from a timer set to `--duration-quick`, not from
   * `transitionend`, so it still fires under `prefers-reduced-motion` and in
   * jsdom (use `waitFor` or fake timers in tests).
   */
  onExited?: () => void;
  /**
   * Where the menu sits relative to its trigger, as a Floating UI placement.
   * Values: `'top' | 'bottom' | 'left' | 'right'`, each optionally followed by
   * `-start` or `-end` (e.g. `'bottom-start'`). Pass the **resolved** placement
   * (after your positioner flips), not the one you asked for.
   *
   * It only drives the enter/exit motion: `transform-origin` (the corner facing
   * the trigger) and the direction of the 8px slide. It never positions the
   * menu; the host still portals and places it.
   *
   * | Placement              | Origin                        | Opens by sliding |
   * | ---------------------- | ----------------------------- | ---------------- |
   * | `bottom-start`         | `top left`                    | down             |
   * | `bottom`               | `top center`                  | down             |
   * | `bottom-end`           | `top right`                   | down             |
   * | `top-start` / `-end`   | `bottom left` / `bottom right`| up               |
   * | `top`                  | `bottom center`               | up               |
   * | `right`, `right-*`     | `top left`                    | right            |
   * | `left`, `left-*`       | `top right`                   | left             |
   *
   * For `left` / `right` (submenus) the origin is the edge facing the parent,
   * at the top, because the child's first item lines up with the parent row.
   *
   * Omitted: origin `top left` and no slide, as before. The
   * `--popover-transform-origin` custom property on an ancestor still wins over
   * the origin `placement` derives. Has no effect while `open` is omitted.
   */
  placement?: PopoverMenuPlacement;
  children: ReactNode;
}

/**
 * Surface container for popover-style menus — border, fill, elevation, and width
 * constraints per Compass. Compose with {@link MenuItem} rows and optional
 * titles, group labels, and dividers. Use {@link PopoverMenuScroll} when the item
 * list should scroll while a {@link PopoverMenuTitle} stays pinned.
 *
 * Open/close animates `opacity` and one `transform` (scale 0.9 plus an 8px
 * slide toward the trigger, to scale 1 and no offset) over `--duration-quick`,
 * with `--ease-entrance` on open and `--ease-exit` on close; under
 * `prefers-reduced-motion` the transform and the transition are dropped. The
 * host owns positioning. Pass the resolved `placement` so the origin and slide
 * match the trigger; or set `--popover-transform-origin` on an ancestor, which
 * overrides the origin `placement` derives. Leave a 4px gap between trigger and
 * menu.
 *
 * Content that measures itself while the menu is entering (for example with
 * `getBoundingClientRect` or `react-virtualized-auto-sizer`) reads the scaled,
 * shifted rect. Measure layout size (`offsetWidth` / `clientHeight`) instead.
 *
 * The ref reaches the surface root `div`.
 */
const PopoverMenu = forwardRef<HTMLDivElement, PopoverMenuProps>(
  function PopoverMenu(
    {
      variant = 'parent',
      open,
      onExited,
      placement,
      children,
      className = '',
      ...rest
    },
    ref,
  ) {
    const { mounted, visible } = usePopoverTransition(open ?? true);
    const transitioned = open !== undefined;
    const exiting = transitioned && !open;
    const wasMounted = useRef(mounted);
    const onExitedRef = useRef(onExited);
    onExitedRef.current = onExited;

    useEffect(() => {
      if (wasMounted.current && !mounted && transitioned) {
        onExitedRef.current?.();
      }
      wasMounted.current = mounted;
    }, [mounted, transitioned]);

    if (transitioned && !mounted) return null;

    const rootClass = [
      styles['popover-menu'],
      variant === 'child'
        ? styles['popover-menu--child']
        : styles['popover-menu--parent'],
      transitioned && styles['popover-menu--transition'],
      transitioned &&
        placement &&
        styles[`popover-menu--placement-${placement}`],
      transitioned && visible && styles['popover-menu--visible'],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        ref={ref}
        className={rootClass}
        {...rest}
        {...(exiting ? { inert: true } : null)}
      >
        {children}
      </div>
    );
  },
);

export default PopoverMenu;

export interface PopoverMenuScrollProps {
  children: ReactNode;
  /** Maximum height of the scrollable region, including its vertical padding (coerces numbers to px). */
  maxHeight: string | number;
  className?: string;
}

/**
 * Scrollable region for long item lists; keeps a sibling title visible when used with `maxHeight`.
 * It owns the menu's vertical padding, so the region runs edge to edge and rows scroll under the
 * border instead of stopping 8px short of it.
 */
export function PopoverMenuScroll({
  maxHeight,
  children,
  className = '',
}: PopoverMenuScrollProps) {
  const maxH = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;
  return (
    <Scrollbar
      className={[styles['popover-menu__scroll'], className]
        .filter(Boolean)
        .join(' ')}
      style={{ maxHeight: maxH }}
    >
      <div className={styles['popover-menu__scroll-content']}>{children}</div>
    </Scrollbar>
  );
}

export interface PopoverMenuTitleProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

/** Optional heading above menu items; keep pinned outside a scrolling body when using `maxHeight` on `PopoverMenu`. */
export function PopoverMenuTitle({
  children,
  className = '',
  ...rest
}: PopoverMenuTitleProps) {
  return (
    <p
      className={[styles['popover-menu__title'], className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </p>
  );
}

export interface PopoverMenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Accessible label when the group has no visible `PopoverMenuGroupTitle`. */
  'aria-label'?: string;
}

/** Groups related menu items. */
export function PopoverMenuGroup({
  children,
  className = '',
  ...rest
}: PopoverMenuGroupProps) {
  return (
    <div
      role="group"
      className={[styles['popover-menu__group'], className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface PopoverMenuGroupTitleProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

/** Optional label for a `PopoverMenuGroup`. */
export function PopoverMenuGroupTitle({
  children,
  className = '',
  ...rest
}: PopoverMenuGroupTitleProps) {
  return (
    <p
      className={[styles['popover-menu__group-title'], className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </p>
  );
}

export type PopoverMenuDividerProps = HTMLAttributes<HTMLDivElement>;

/** Horizontal rule between groups or below a menu title. */
export function PopoverMenuDivider({
  className = '',
  ...rest
}: PopoverMenuDividerProps) {
  return (
    <div
      className={[styles['popover-menu__divider'], className]
        .filter(Boolean)
        .join(' ')}
      role="separator"
      {...rest}
    />
  );
}
