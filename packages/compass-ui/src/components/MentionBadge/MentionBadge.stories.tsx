import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import Icon from '@/components/Icon/Icon';
import MentionBadge from './MentionBadge';
import type {
  MentionBadgeLocation,
  MentionBadgeProps,
  MentionBadgeSize,
} from './MentionBadge';
import {
  ICON_NONE,
  iconSelectArgType,
  resolveStoryIcon,
} from '../../storybook/icons';

const LOCATIONS: MentionBadgeLocation[] = [
  'sidebar',
  'sidebar-plain',
  'menu-item',
  'content',
];
const SIZES: MentionBadgeSize[] = ['small', 'medium', 'large'];
const COUNTS = [1, 22, 100];

type MentionBadgeStoryArgs = Omit<MentionBadgeProps, 'leadingIcon'> & {
  leadingIcon?: string;
};

const meta = {
  title: 'Components/Status Indicators/Mention Badge',
  component: MentionBadge,
  tags: ['autodocs'],
  argTypes: {
    location: { control: 'select', options: LOCATIONS },
    size: { control: 'select', options: SIZES },
    urgent: { control: 'boolean' },
    leadingIcon: iconSelectArgType({ optional: true }),
  },
  args: {
    leadingIcon: ICON_NONE,
  },
  render: ({ leadingIcon, ...rest }) => (
    <MentionBadge
      {...rest}
      leadingIcon={
        resolveStoryIcon(leadingIcon, { wrapIcon: true }) as ReactNode
      }
    />
  ),
} satisfies Meta<MentionBadgeStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({
  children,
  inverted = false,
  label,
}: {
  children: ReactNode;
  inverted?: boolean;
  label: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        alignItems: 'center',
        padding: inverted ? 12 : 0,
        borderRadius: inverted ? 8 : 0,
        background: inverted ? 'var(--sidebar-header-bg)' : 'transparent',
      }}
    >
      <span
        style={{
          width: 136,
          fontSize: 12,
          color: inverted
            ? 'var(--sidebar-text)'
            : 'var(--center-channel-color)',
        }}
      >
        {label}
      </span>
      {children}
    </div>
  );
}

export const Default: Story = {
  args: {
    count: 22,
    location: 'sidebar',
    size: 'medium',
  },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'inline-flex',
          padding: 12,
          borderRadius: 8,
          background: 'var(--sidebar-header-bg)',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export const Sizes: Story = {
  render: () => (
    <div
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        gap: 12,
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        background: 'var(--sidebar-header-bg)',
      }}
    >
      {SIZES.map((size) => (
        <MentionBadge key={size} count={22} location="sidebar" size={size} />
      ))}
    </div>
  ),
};

export const Overflow: Story = {
  args: {
    count: 100,
    location: 'content',
    size: 'medium',
  },
};

export const SidebarPlain: Story = {
  args: {
    count: 4,
    location: 'sidebar-plain',
    size: 'medium',
  },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'inline-flex',
          padding: 12,
          borderRadius: 8,
          background: 'var(--sidebar-header-bg)',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export const Urgent: Story = {
  parameters: {
    // a11y (todo): palette contrast (--dnd-indicator red) is under 4.5:1; pending a design decision on the palette (#431).
    a11y: { test: 'todo' },
  },
  args: {
    count: 3,
    location: 'sidebar',
    size: 'medium',
    urgent: true,
  },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'inline-flex',
          padding: 12,
          borderRadius: 8,
          background: 'var(--sidebar-header-bg)',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export const WithLeadingIcon: Story = {
  args: {
    count: 2,
    location: 'sidebar-plain',
    size: 'medium',
    leadingIcon: 'pencil-outline',
  },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'inline-flex',
          padding: 12,
          borderRadius: 8,
          background: 'var(--sidebar-header-bg)',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export const AllVariants: Story = {
  parameters: {
    // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
    a11y: { test: 'todo' },
    controls: { disable: true },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {SIZES.map((size) => (
        <Row key={size} label={`Sidebar ${size}`} inverted>
          {COUNTS.map((count) => (
            <MentionBadge
              key={count}
              count={count}
              location="sidebar"
              size={size}
            />
          ))}
        </Row>
      ))}
      <Row label="Sidebar plain" inverted>
        {SIZES.map((size) => (
          <MentionBadge
            key={size}
            count={size === 'small' ? 1 : size === 'medium' ? 22 : 100}
            location="sidebar-plain"
            size={size}
          />
        ))}
      </Row>
      <Row label="Urgent" inverted>
        {SIZES.map((size) => (
          <MentionBadge
            key={size}
            count={size === 'small' ? 1 : size === 'medium' ? 22 : 100}
            location="sidebar"
            size={size}
            urgent
          />
        ))}
      </Row>
      <Row label="Leading icon" inverted>
        {SIZES.map((size) => (
          <MentionBadge
            key={size}
            count={2}
            size={size}
            leadingIcon={<Icon glyph={<PencilOutlineIcon />} />}
          />
        ))}
      </Row>
      {LOCATIONS.filter(
        (location) => location !== 'sidebar' && location !== 'sidebar-plain',
      ).map((location) => (
        <Row key={location} label={location}>
          {SIZES.map((size) => (
            <MentionBadge
              key={size}
              count={size === 'small' ? 1 : size === 'medium' ? 22 : 100}
              location={location}
              size={size}
            />
          ))}
        </Row>
      ))}
    </div>
  ),
};
