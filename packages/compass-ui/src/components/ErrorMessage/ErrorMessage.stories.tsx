import type { Meta, StoryObj } from '@storybook/react';

import ErrorMessage from './ErrorMessage';

const meta = {
  title: 'Components/Feedback and Notices/Error Message',
  component: ErrorMessage,
  tags: ['autodocs'],
} satisfies Meta<typeof ErrorMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  args: {
    message: 'This field is required.',
  },
};

export const Examples: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      <ErrorMessage message="This field is required." />
      <ErrorMessage message="Invalid email address." />
      <ErrorMessage message="Password must be at least 8 characters." />
    </div>
  ),
};
