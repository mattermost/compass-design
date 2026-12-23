import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import UnreadBadge from './UnreadBadge';
import type { UnreadBadgeLocation, UnreadBadgeSize } from './UnreadBadge';

const SIZES: UnreadBadgeSize[] = ['6', '8'];
const LOCATIONS: UnreadBadgeLocation[] = ['sidebar', 'content'];

const meta = {
  title: 'Components/Status Indicators/Unread Badge',
  component: UnreadBadge,
  tags: ['autodocs'],
  argTypes: {
    location: { control: 'select', options: LOCATIONS },
    size: { control: 'select', options: SIZES },
  },
} satisfies Meta<typeof UnreadBadge>;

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
        gap: 16,
        alignItems: 'center',
        padding: inverted ? 12 : 0,
        borderRadius: inverted ? 8 : 0,
        background: inverted ? 'var(--sidebar-header-bg)' : 'transparent',
      }}
    >
      <span
        style={{
          width: 96,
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
    location: 'sidebar',
    size: '8',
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

export const Content: Story = {
  args: {
    location: 'content',
    size: '8',
  },
};

export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <Row label="Sidebar sizes" inverted>
        {SIZES.map((size) => (
          <UnreadBadge key={size} size={size} location="sidebar" />
        ))}
      </Row>
      <Row label="Content sizes">
        {SIZES.map((size) => (
          <UnreadBadge key={size} size={size} location="content" />
        ))}
      </Row>
    </div>
  ),
};
