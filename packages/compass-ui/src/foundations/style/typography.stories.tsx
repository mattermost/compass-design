import type { Meta, StoryObj } from '@storybook/react';
import {
  TypographyBodyScaleContent,
  TypographyFontStackContent,
  TypographyHeadingScaleContent,
  TypographyMarginsContent,
  TypographyScaleContent,
  TypographyWeightsContent,
} from '@/guidelines/foundations/typography/typography.specimen';

const meta = {
  title: 'Foundations/Style/Typography',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Font families, type scale, weights, and default margins.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FontStack: Story = {
  render: () => <TypographyFontStackContent />,
};

export const Scale: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => <TypographyScaleContent />,
};

export const HeadingScale: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => <TypographyHeadingScaleContent />,
};

export const BodyScale: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  render: () => <TypographyBodyScaleContent />,
};

export const Weights: Story = {
  render: () => <TypographyWeightsContent />,
};

export const Margins: Story = {
  render: () => <TypographyMarginsContent />,
};
