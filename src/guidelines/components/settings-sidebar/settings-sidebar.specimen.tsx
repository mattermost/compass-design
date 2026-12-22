import { useState } from 'react';
import BellOutlineIcon from '@mattermost/compass-icons/components/bell-outline';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import PhoneInTalkIcon from '@mattermost/compass-icons/components/phone-in-talk';
import { Icon } from '@mattermost/compass-ui/components/icon';
import {
  SettingsSidebar,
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
  {
    heading: 'PLUGIN PREFERENCES',
    items: [
      {
        id: 'calls',
        label: 'Calls',
        icon: <Icon glyph={<PhoneInTalkIcon />} size="16" />,
      },
    ],
  },
];

export default function SettingsSidebarLibrary() {
  const [activeId, setActiveId] = useState('availability');

  return (
    <>
      <div className={styles['components__button-block']}>
        <div className={styles['components__button-row']}>
          <span className={styles['components__instance-label']}>
            Active: {activeId}
          </span>
          <SettingsSidebar
            groups={GROUPS}
            activeId={activeId}
            onSelect={setActiveId}
          />
        </div>
      </div>
    </>
  );
}
