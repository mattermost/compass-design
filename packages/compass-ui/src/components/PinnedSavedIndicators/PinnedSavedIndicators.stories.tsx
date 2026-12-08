import type { Meta, StoryObj } from '@storybook/react';
import PinnedSavedIndicators from './PinnedSavedIndicators';

const meta = {
  title: 'Components/Messaging/Pinned Saved Indicators',
  component: PinnedSavedIndicators,
  tags: ['autodocs'],
  argTypes: {
    pinned: { control: 'boolean' },
    saved: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div style={{ background: 'var(--center-channel-bg)', padding: 16 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PinnedSavedIndicators>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both flags default to true. */
export const PinnedAndSaved: Story = {};

export const PinnedOnly: Story = { args: { saved: false } };

export const SavedOnly: Story = { args: { pinned: false } };
