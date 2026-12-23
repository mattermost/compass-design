import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import TextArea from './TextArea';
import type { TextAreaSize } from './TextArea';

const SIZES: TextAreaSize[] = ['small', 'medium', 'large'];

const MESSAGE_TONES = ['error', 'warning', 'info', 'success'] as const;

const meta = {
  title: 'Components/Forms and Input/Text Area',
  component: TextArea,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: SIZES },
    messageTone: { control: 'select', options: [...MESSAGE_TONES] },
  },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'flex-start',
      }}
    >
      <span
        style={{
          width: 144,
          fontSize: 12,
          color: 'var(--center-channel-color)',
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
    placeholder: 'Enter a description...',
    rows: 3,
    size: 'medium',
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Description',
    placeholder: 'Enter a description...',
    rows: 3,
  },
};

export const WithCounter: Story = {
  args: {
    label: 'Bio',
    placeholder: 'Write your bio...',
    maxLength: 200,
    showCharacterCount: true,
  },
};

export const WithMessage: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  args: {
    label: 'Purpose',
    message: 'This field is required.',
    messageTone: 'error',
  },
};

export const AllVariants: Story = {
  parameters: {
    // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
    a11y: { test: 'todo' },
    controls: { disable: true },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      <Row label="Sizes">
        {SIZES.map((size) => (
          <TextArea key={size} size={size} placeholder={`${size}...`} />
        ))}
      </Row>
      <Row label="Label">
        <TextArea label="Description" placeholder="Enter a description..." />
        <TextArea
          label="With value"
          defaultValue="Some existing content here."
        />
      </Row>
      <Row label="Counter / invalid">
        <TextArea
          label="Bio"
          placeholder="Write your bio..."
          maxLength={200}
          showCharacterCount
        />
        <TextArea label="Error field" invalid placeholder="Required field" />
      </Row>
      <Row label="Disabled / read-only">
        <TextArea label="Disabled" disabled placeholder="Disabled" />
        <TextArea
          label="Read-only"
          readOnly
          defaultValue="Read only content."
        />
      </Row>
      <Row label="Field message">
        <TextArea label="Purpose" message="This field is required." />
        <TextArea
          label="Notes"
          message="Optional context for your team."
          messageTone="info"
        />
      </Row>
    </div>
  ),
};
