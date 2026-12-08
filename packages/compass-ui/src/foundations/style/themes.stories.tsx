import type { Meta, StoryObj } from '@storybook/react';
import { ThemeTokensContent } from '@/guidelines/foundations/themes/themes.specimen';

const meta = {
  title: 'Foundations/Style/Themes',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Role-based theme tokens across every built-in Compass theme.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ThemeTokens: Story = {
  // a11y (todo): swatch hex labels sit on arbitrary theme fills, so contrast depends on the swatch, not a component (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => <ThemeTokensContent />,
};
