import { useEffect, useRef, type ReactNode } from 'react';
import styles from './ChannelShell.module.scss';

export interface ChannelShellComposerProps {
  children: ReactNode;
}

/**
 * Docks a composer on top of the channel (or right sidebar) content instead of
 * beside it. The wrapper is absolutely positioned at the bottom of its
 * positioned ancestor; its height is published as `--composer-height` on that
 * ancestor so the message list can pad its end and the last message stays
 * reachable while earlier ones scroll beneath the scrim.
 */
export default function ChannelShellComposer({
  children,
}: ChannelShellComposerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.offsetParent as HTMLElement | null;
    if (!el || !host) return undefined;
    const publish = () =>
      host.style.setProperty('--composer-height', `${el.offsetHeight}px`);
    publish();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => {
      observer.disconnect();
      host.style.removeProperty('--composer-height');
    };
  }, []);

  return (
    <div ref={ref} className={styles['channel-shell__message-input']}>
      {children}
    </div>
  );
}
