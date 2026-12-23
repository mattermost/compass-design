import type { CSSProperties, ReactNode } from 'react';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import SettingsSidebar, {
  type SettingsNavGroup,
} from '../SettingsSidebar/SettingsSidebar';
import styles from './UserSettingsModal.module.scss';

export interface UserSettingsModalProps {
  open: boolean;
  onClose: () => void;
  /** Element the scrim is staged in (e.g. a device frame or prototype shell). */
  container?: HTMLElement | null;
  title?: ReactNode;
  navGroups: SettingsNavGroup[];
  activeNavId?: string;
  onNavSelect?: (id: string) => void;
  /** Pass through to `ModalOverlay` when the host owns scroll locking/staging. */
  lockScroll?: boolean;
  zIndex?: number;
  overlayStyle?: CSSProperties;
  className?: string;
  children: ReactNode;
}

/**
 * User Settings modal shell: large `Modal` with a `SettingsSidebar` rail and
 * an independently scrolling content pane. Host owns tab content and state.
 */
export default function UserSettingsModal({
  open,
  onClose,
  container,
  title = 'Settings',
  navGroups,
  activeNavId,
  onNavSelect,
  lockScroll,
  zIndex,
  overlayStyle,
  className = '',
  children,
}: UserSettingsModalProps) {
  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      container={container}
      lockScroll={lockScroll}
      zIndex={zIndex}
      style={overlayStyle}
    >
      <Modal
        open={open}
        title={title}
        size="large"
        className={[styles['user-settings-modal'], className]
          .filter(Boolean)
          .join(' ')}
        bodyPadding="none"
        scrollable={false}
        onClose={onClose}
      >
        <div className={styles['user-settings-modal__layout']}>
          <SettingsSidebar
            groups={navGroups}
            activeId={activeNavId}
            onSelect={onNavSelect}
          />
          <Scrollbar className={styles['user-settings-modal__pane']}>
            {children}
          </Scrollbar>
        </div>
      </Modal>
    </ModalOverlay>
  );
}
