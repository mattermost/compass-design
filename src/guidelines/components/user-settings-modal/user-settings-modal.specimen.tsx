import { useRef, useState } from 'react';
import BellOutlineIcon from '@mattermost/compass-icons/components/bell-outline';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import {
  SettingsSection,
  UserSettingsModal,
  type SettingsNavGroup,
} from '@mattermost/compass-proto';
import styles from '@/styles/library-demo/components.module.scss';

const GROUPS: SettingsNavGroup[] = [
  {
    items: [
      {
        id: 'notifications',
        label: 'Notifications',
        icon: <Icon glyph={<BellOutlineIcon />} size="16" />,
      },
      {
        id: 'availability',
        label: 'Availability',
        icon: <Icon glyph={<ClockOutlineIcon />} size="16" />,
        newBadge: true,
      },
      {
        id: 'display',
        label: 'Display',
        icon: <Icon glyph={<EyeOutlineIcon />} size="16" />,
      },
    ],
  },
];

export default function UserSettingsModalLibrary() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState('availability');
  const frameRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className={styles['components__button-block']}>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Settings modal (staged in frame)
          </span>
          <Button emphasis="secondary" onClick={() => setOpen(true)}>
            Open Settings
          </Button>
          <div
            ref={frameRef}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 880,
              height: 520,
              overflow: 'hidden',
              borderRadius: 'var(--radius-m)',
              background: 'var(--center-channel-bg)',
              fontSize: 'var(--font-size-200)',
              color: 'var(--center-channel-color)',
            }}
          >
            <p style={{ padding: 16, margin: 0 }}>
              The settings modal opens staged inside this frame.
            </p>
            <UserSettingsModal
              open={open}
              onClose={() => setOpen(false)}
              container={frameRef.current}
              lockScroll={false}
              overlayStyle={{ position: 'absolute' }}
              navGroups={GROUPS}
              activeNavId={activeId}
              onNavSelect={setActiveId}
            >
              {activeId === 'availability' ? (
                <div style={{ padding: '28px 32px 32px' }}>
                  <h2 className={styles['components__specimen-heading']}>
                    Availability
                  </h2>
                  <SettingsSection
                    title="Working hours"
                    newBadge
                    description="Weekdays, 8:00 AM – 6:00 PM"
                    onEdit={() => undefined}
                  />
                  <SettingsSection
                    title="Share last active time"
                    description="On"
                    onEdit={() => undefined}
                  />
                </div>
              ) : (
                <div style={{ padding: '28px 32px 32px' }}>
                  <h2 className={styles['components__specimen-heading']}>
                    {GROUPS[0].items.find((i) => i.id === activeId)?.label ??
                      activeId}
                  </h2>
                  <p className={styles['components__specimen-paragraph']}>
                    This section is not built in the specimen.
                  </p>
                </div>
              )}
            </UserSettingsModal>
          </div>
        </div>
      </div>
    </>
  );
}
