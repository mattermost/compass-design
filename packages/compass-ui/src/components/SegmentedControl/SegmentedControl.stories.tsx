import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { fn } from 'storybook/test';
import AccountOutlineIcon from '@mattermost/compass-icons/components/account-outline';
import CodeTagsIcon from '@mattermost/compass-icons/components/code-tags';
import CreationOutlineIcon from '@mattermost/compass-icons/components/creation-outline';
import EyeOutlineIcon from '@mattermost/compass-icons/components/eye-outline';
import FileTextOutlineIcon from '@mattermost/compass-icons/components/file-text-outline';
import MessageTextOutlineIcon from '@mattermost/compass-icons/components/message-text-outline';
import PoundIcon from '@mattermost/compass-icons/components/pound';
import Icon from '@/components/Icon/Icon';
import SegmentedControl from './SegmentedControl';
import type {
  SegmentedControlOption,
  SegmentedControlProps,
} from './SegmentedControl';

const SEARCH_ICONS: Record<string, ReactNode> = {
  channels: <Icon glyph={<PoundIcon />} />,
  messages: <Icon glyph={<MessageTextOutlineIcon />} />,
  files: <Icon glyph={<FileTextOutlineIcon />} />,
  people: <Icon glyph={<AccountOutlineIcon />} />,
  copilot: <Icon glyph={<CreationOutlineIcon />} />,
};

const SEARCH_MODES: SegmentedControlOption[] = [
  { key: 'channels', label: 'Channels' },
  { key: 'messages', label: 'Messages' },
  { key: 'files', label: 'Files' },
  { key: 'people', label: 'People' },
  { key: 'copilot', label: 'Copilot' },
];

const LABELS: SegmentedControlOption[] = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
];

const VIEW_MODES: SegmentedControlOption[] = [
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

const meta = {
  title: 'Components/Forms and Input/Segmented Control',
  component: SegmentedControl,
  tags: ['autodocs'],
  argTypes: {
    role: { control: 'radio', options: ['tablist', 'radiogroup'] },
    size: { control: 'radio', options: ['small', 'medium'] },
    appearance: { control: 'radio', options: ['default', 'inverted'] },
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stateful({
  withIcons = false,
  ...props
}: SegmentedControlProps & { withIcons?: boolean }) {
  const [value, setValue] = useState(props.value);
  const options = withIcons
    ? props.options.map((option) => ({
        ...option,
        icon: SEARCH_ICONS[option.key],
      }))
    : props.options;
  return (
    <SegmentedControl
      {...props}
      options={options}
      value={value}
      onChange={(key) => {
        setValue(key);
        props.onChange(key);
      }}
    />
  );
}

export const Default: Story = {
  args: {
    'aria-label': 'Search mode',
    options: SEARCH_MODES,
    value: 'messages',
    onChange: fn(),
  },
  render: (args) => <Stateful {...args} withIcons />,
};

export const LabelsOnly: Story = {
  args: {
    'aria-label': 'Calendar range',
    role: 'radiogroup',
    options: LABELS,
    value: 'week',
    onChange: fn(),
  },
  render: (args) => <Stateful {...args} />,
};

export const WithDisabledSegment: Story = {
  args: {
    'aria-label': 'Search mode',
    options: [
      { key: 'channels', label: 'Channels' },
      { key: 'messages', label: 'Messages' },
      {
        key: 'files',
        label: 'Files',
        disabled: true,
        title: 'Files search is unavailable',
      },
      { key: 'people', label: 'People' },
    ],
    value: 'channels',
    onChange: fn(),
  },
  render: (args) => <Stateful {...args} />,
};

export const Sizes: Story = {
  args: {
    'aria-label': 'Search mode',
    options: SEARCH_MODES,
    value: 'messages',
    onChange: fn(),
  },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 16,
        width: 'fit-content',
      }}
    >
      <Stateful {...args} withIcons size="small" />
      <Stateful {...args} withIcons size="medium" />
    </div>
  ),
};

export const IconOnly: Story = {
  args: {
    'aria-label': 'Markdown view',
    role: 'radiogroup',
    options: VIEW_MODES,
    value: 'rendered',
    onChange: fn(),
  },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 16,
        width: 'fit-content',
      }}
    >
      <Stateful {...args} size="small" />
      <Stateful {...args} size="medium" />
    </div>
  ),
};

export const Inverted: Story = {
  args: {
    'aria-label': 'Markdown view',
    role: 'radiogroup',
    appearance: 'inverted',
    options: VIEW_MODES,
    value: 'rendered',
    onChange: fn(),
  },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 16,
        padding: 16,
        borderRadius: 8,
        backgroundColor: 'var(--sidebar-header-bg)',
        width: 'fit-content',
      }}
    >
      <Stateful
        {...args}
        aria-label="Search mode"
        role="tablist"
        options={SEARCH_MODES}
        value="messages"
        withIcons
      />
      <Stateful {...args} size="small" />
      <Stateful {...args} size="medium" />
    </div>
  ),
};

export const Static: Story = {
  args: {
    'aria-label': 'Calendar range',
    role: 'radiogroup',
    options: LABELS,
    value: 'week',
    onChange: fn(),
  },
};
