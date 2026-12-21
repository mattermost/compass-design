import { useState } from 'react';
import AccountOutlineIcon from '@mattermost/compass-icons/components/account-outline';
import CodeTagsIcon from '@mattermost/compass-icons/components/code-tags';
import CreationOutlineIcon from '@mattermost/compass-icons/components/creation-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import MessageTextOutlineIcon from '@mattermost/compass-icons/components/message-text-outline';
import PoundIcon from '@mattermost/compass-icons/components/pound';
import { WithTooltip } from '@mattermost/compass-proto';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SegmentedControl } from '@mattermost/compass-ui/components/segmented-control';
import type {
  SegmentedControlAppearance,
  SegmentedControlOption,
} from '@mattermost/compass-ui/components/segmented-control';
import styles from '@/styles/library-demo/components.module.scss';

const SEARCH_MODES: SegmentedControlOption[] = [
  { key: 'channels', label: 'Channels', icon: <Icon glyph={<PoundIcon />} /> },
  {
    key: 'messages',
    label: 'Messages',
    icon: <Icon glyph={<MessageTextOutlineIcon />} />,
  },
  {
    key: 'files',
    label: 'Files',
    icon: <Icon glyph={<FileTextOutlineIcon />} />,
  },
  {
    key: 'people',
    label: 'People',
    icon: <Icon glyph={<AccountOutlineIcon />} />,
  },
  {
    key: 'copilot',
    label: 'Copilot',
    icon: <Icon glyph={<CreationOutlineIcon />} />,
  },
];

function SearchModes({ size = 'small' }: { size?: 'small' | 'medium' }) {
  const [value, setValue] = useState('messages');
  return (
    <SegmentedControl
      aria-label="Search mode"
      options={SEARCH_MODES}
      size={size}
      value={value}
      onChange={setValue}
    />
  );
}

function WithDisabled() {
  const [value, setValue] = useState('channels');
  return (
    <SegmentedControl
      aria-label="Search mode"
      value={value}
      onChange={setValue}
      options={[
        { key: 'channels', label: 'Channels' },
        { key: 'messages', label: 'Messages' },
        {
          key: 'files',
          label: 'Files',
          disabled: true,
          title: 'Files search is unavailable',
        },
      ]}
    />
  );
}

function Range() {
  const [value, setValue] = useState('week');
  return (
    <SegmentedControl
      aria-label="Calendar range"
      role="radiogroup"
      options={[
        { key: 'day', label: 'Day' },
        { key: 'week', label: 'Week' },
        { key: 'month', label: 'Month' },
      ]}
      value={value}
      onChange={setValue}
    />
  );
}

const ICON_ONLY_MODES: SegmentedControlOption[] = [
  {
    key: 'rendered',
    icon: <Icon glyph={<EyeOutlineIcon />} />,
    'aria-label': 'Preview',
  },
  {
    key: 'raw',
    icon: <Icon glyph={<CodeTagsIcon />} />,
    'aria-label': 'Code',
  },
];

function IconOnly({
  size = 'small',
  appearance = 'default',
  withTooltips = false,
}: {
  size?: 'small' | 'medium';
  appearance?: SegmentedControlAppearance;
  withTooltips?: boolean;
}) {
  const [value, setValue] = useState('rendered');
  return (
    <SegmentedControl
      aria-label="Markdown view"
      role="radiogroup"
      options={ICON_ONLY_MODES}
      size={size}
      appearance={appearance}
      value={value}
      onChange={setValue}
      renderOption={
        withTooltips
          ? (button, option) => (
              <WithTooltip label={option['aria-label'] ?? option.key}>
                {button}
              </WithTooltip>
            )
          : undefined
      }
    />
  );
}

export default function SegmentedControlLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Small</span>
        <SearchModes />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Medium</span>
        <SearchModes size="medium" />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>
          Form choice
        </span>
        <Range />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Disabled</span>
        <WithDisabled />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Icon-only</span>
        <IconOnly />
        <IconOnly size="medium" />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>
          With tooltips
        </span>
        <IconOnly withTooltips />
        <IconOnly size="medium" withTooltips />
      </div>
      <div
        className={[
          styles['components__button-row'],
          styles['components__button-row--inverted-bg'],
        ].join(' ')}
      >
        <span className={styles['components__instance-label']}>Inverted</span>
        <IconOnly appearance="inverted" withTooltips />
        <IconOnly size="medium" appearance="inverted" withTooltips />
      </div>
    </div>
  );
}
