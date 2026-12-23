import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import ColorPicker from './ColorPicker';
import type {
  ColorPickerMode,
  ColorPickerProps,
  ColorPickerSize,
} from './ColorPicker';

const SIZES: ColorPickerSize[] = ['small', 'medium', 'large'];
const MODES: ColorPickerMode[] = ['area', 'sliders', 'swatches'];

function ControlledDemo(args: ColorPickerProps) {
  const [value, setValue] = useState('#2F9E5B');
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <ColorPicker {...args} value={value} onChange={setValue} />
      <span style={{ color: 'var(--center-channel-color)' }}>{value}</span>
    </div>
  );
}

const meta = {
  title: 'Components/Forms and Input/Color Picker',
  component: ColorPicker,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: SIZES },
    swatchSize: { control: 'select', options: SIZES },
    variant: { control: 'select', options: ['field', 'swatch-picker'] },
    modes: { control: 'check', options: MODES },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Label color', size: 'medium' },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: '#1C58D9' },
};

export const WithMessage: Story = {
  args: {
    defaultValue: '#7F57D6',
    message: 'Shown beside the channel name',
    messageTone: 'info',
  },
};

export const SwatchesOnly: Story = {
  args: { modes: ['swatches'], defaultValue: '#1C58D9' },
};

export const SlidersOnly: Story = {
  args: { modes: ['sliders'], defaultValue: '#2F9E5B' },
};

export const AreaOnly: Story = {
  args: { modes: ['area'], defaultValue: '#7F57D6' },
};

export const AllModes: Story = {
  args: { modes: ['area', 'sliders', 'swatches'], defaultValue: '#D24B4E' },
};

export const LargeSwatches: Story = {
  args: { modes: ['swatches'], swatchSize: 'large', defaultValue: '#1C58D9' },
};

export const SwatchPicker: Story = {
  args: {
    variant: 'swatch-picker',
    'aria-label': 'Label color',
    defaultValue: '#1C58D9',
  },
};

export const NoPresets: Story = {
  args: { colors: [], defaultValue: '#7F57D6' },
};

export const Controlled: Story = {
  render: (args) => <ControlledDemo {...args} />,
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: '#D24B4E' },
};

export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 280 }}>
      {SIZES.map((size) => (
        <ColorPicker
          key={size}
          label={size}
          size={size}
          defaultValue="#1C58D9"
        />
      ))}
      <ColorPicker label="Disabled" disabled defaultValue="#D24B4E" />
      <ColorPicker label="Empty" />
    </div>
  ),
};
