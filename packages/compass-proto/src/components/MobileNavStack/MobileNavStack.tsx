import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import styles from './MobileNavStack.module.scss';

export interface MobileNavStackProps {
  /** Key of the currently visible screen. Changing it slides to the new screen. */
  screen: string;
  /**
   * Screen keys in drill-in order, used to infer forward vs back.
   * When omitted, a screen visited before slides in from the left (back),
   * and a new screen slides in from the right (forward).
   */
  order?: string[];
  /**
   * Slide duration in ms. When omitted, the slide follows the
   * `--duration-moderate` token; the cleanup timer then assumes 300ms,
   * the token's current value (as in `MobileModalStage`).
   */
  transitionMs?: number;
  className?: string;
  /** Renders a screen. Screens paint their own background (e.g. `MobileModal`). */
  children: (screen: string) => ReactNode;
}

type Direction = 'forward' | 'back';

/**
 * iOS-style push/pop navigation inside a container (typically a
 * `MobileModalStage` modal): the next screen slides in from the right while
 * the current one shifts left; going back reverses the motion. The previous
 * screen stays mounted, `aria-hidden`, until the slide finishes.
 */
export default function MobileNavStack({
  screen,
  order,
  transitionMs,
  className = '',
  children,
}: MobileNavStackProps) {
  const [displayed, setDisplayed] = useState(screen);
  const [outgoing, setOutgoing] = useState<string | null>(null);
  const [direction, setDirection] = useState<Direction>('forward');
  const [entered, setEntered] = useState(true);
  const displayedRef = useRef(displayed);
  displayedRef.current = displayed;
  const visitedRef = useRef(new Set<string>([screen]));

  useEffect(() => {
    const from = displayedRef.current;
    if (screen === from) return;
    const nextDirection: Direction = order
      ? order.indexOf(screen) > order.indexOf(from)
        ? 'forward'
        : 'back'
      : visitedRef.current.has(screen)
        ? 'back'
        : 'forward';
    visitedRef.current.add(screen);
    setDirection(nextDirection);
    setOutgoing(from);
    setDisplayed(screen);
    setEntered(false);
  }, [screen, order]);

  useEffect(() => {
    if (entered || !outgoing) return;
    let innerId = 0;
    const outerId = requestAnimationFrame(() => {
      innerId = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(outerId);
      cancelAnimationFrame(innerId);
    };
  }, [displayed, outgoing, entered]);

  useEffect(() => {
    if (!outgoing) return;
    const timeoutId = window.setTimeout(
      () => setOutgoing(null),
      transitionMs ?? 300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [outgoing, displayed, transitionMs]);

  const layerClass = (role: 'incoming' | 'outgoing') => {
    const classes = [styles['mobile-nav-stack__layer']];
    if (!outgoing) return classes.join(' ');

    const above =
      (role === 'incoming' && direction === 'forward') ||
      (role === 'outgoing' && direction === 'back');
    if (above) classes.push(styles['mobile-nav-stack__layer--above']);

    if (role === 'outgoing') {
      if (entered) {
        classes.push(
          direction === 'forward'
            ? styles['mobile-nav-stack__layer--to-left']
            : styles['mobile-nav-stack__layer--to-right'],
        );
      }
      return classes.join(' ');
    }

    if (!entered) {
      classes.push(
        direction === 'forward'
          ? styles['mobile-nav-stack__layer--from-right']
          : styles['mobile-nav-stack__layer--from-left'],
      );
    } else {
      classes.push(styles['mobile-nav-stack__layer--entered']);
    }
    return classes.join(' ');
  };

  return (
    <div
      className={[styles['mobile-nav-stack'], className]
        .filter(Boolean)
        .join(' ')}
      style={
        transitionMs != null
          ? ({
              '--mobile-nav-stack-duration': `${transitionMs}ms`,
            } as CSSProperties)
          : undefined
      }
    >
      {outgoing && (
        <div
          key={`outgoing-${outgoing}`}
          className={layerClass('outgoing')}
          aria-hidden
          inert
        >
          {children(outgoing)}
        </div>
      )}
      <div key={`incoming-${displayed}`} className={layerClass('incoming')}>
        {children(displayed)}
      </div>
    </div>
  );
}
