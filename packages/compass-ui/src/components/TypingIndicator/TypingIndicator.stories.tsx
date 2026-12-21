import type { Meta, StoryObj } from '@storybook/react';
import TypingIndicator from './TypingIndicator';

const meta = {
  title: 'Components/Progress Indicators/Typing Indicator',
  component: TypingIndicator,
  tags: ['autodocs'],
} satisfies Meta<typeof TypingIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: 'Alice is typing' },
};

export const DotsOnly: Story = {
  args: {},
};

export const MultipleTypers: Story = {
  args: { label: 'Alice and Bob are typing' },
};

export const Small: Story = {
  args: { label: 'Alice is typing', size: 'small' },
};

export const Inverted: Story = {
  args: { label: 'Agent is working', size: 'small', appearance: 'inverted' },
  decorators: [
    (Story) => (
      <div
        style={{
          background: 'var(--sidebar-header-bg)',
          padding: 'var(--spacing-m)',
          borderRadius: 'var(--radius-s)',
          display: 'inline-flex',
        }}
      >
        <Story />
      </div>
    ),
  ],
};
