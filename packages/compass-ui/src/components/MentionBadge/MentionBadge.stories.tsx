import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MentionBadge from './MentionBadge';
import type { MentionBadgeLocation, MentionBadgeSize } from './MentionBadge';

const LOCATIONS: MentionBadgeLocation[] = [
  'sidebar',
  'menu-item',
  'icon-button',
  'channel',
];
const SIZES: MentionBadgeSize[] = ['small', 'medium', 'large'];
const COUNTS = [1, 22, 100];

const meta = {
  title: 'Components/Status Indicators/Mention Badge',
  component: MentionBadge,
  tags: ['autodocs'],
  argTypes: {
    location: { control: 'select', options: LOCATIONS },
    size: { control: 'select', options: SIZES },
  },
} satisfies Meta<typeof MentionBadge>;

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
    size: 'small',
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

export const Overflow: Story = {
  args: {
    count: 100,
    location: 'channel',
    size: 'medium',
  },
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
      {LOCATIONS.filter((location) => location !== 'Sidebar').map(
        (location) => (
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
        ),
      )}
    </div>
  ),
};
