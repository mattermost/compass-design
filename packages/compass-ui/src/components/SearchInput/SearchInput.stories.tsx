import type { ChangeEvent, ReactNode } from 'react';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SearchInput from './SearchInput';
import type { SearchInputSize } from './SearchInput';

const SIZES: SearchInputSize[] = ['small', 'medium', 'large'];

const MESSAGE_TONES = ['error', 'warning', 'info', 'success'] as const;

const meta = {
  title: 'Components/Forms and Input/Search Input',
  component: SearchInput,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: SIZES },
    messageTone: { control: 'select', options: [...MESSAGE_TONES] },
  },
} satisfies Meta<typeof SearchInput>;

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
          width: 112,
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

function ClearableSearchInput() {
  const [value, setValue] = useState('release notes');

  return (
    <SearchInput
      label="Search"
      value={value}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
      }}
      onClear={() => {
        setValue('');
      }}
    />
  );
}

export const Default: Story = {
  args: {
    placeholder: 'Search...',
    size: 'medium',
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Search channels',
    placeholder: 'Find a channel...',
  },
};

export const Clearable: Story = {
  render: () => <ClearableSearchInput />,
};

export const Invalid: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  args: {
    label: 'Search',
    defaultValue: 'bad query',
    invalid: true,
  },
};

export const WithMessage: Story = {
  // a11y (todo): palette contrast (error red, warning/success/info fills, avatar fallbacks) is under 4.5:1; pending a design decision on the palette (#431).
  parameters: { a11y: { test: 'todo' } },
  args: {
    label: 'Search',
    message: 'No matches found.',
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
          <SearchInput
            key={size}
            size={size}
            placeholder={`${size} search...`}
          />
        ))}
      </Row>
      <Row label="Label">
        <SearchInput label="Search channels" placeholder="Find a channel..." />
        <SearchInput
          label="With value"
          defaultValue="release notes"
          onClear={() => {}}
        />
      </Row>
      <Row label="States">
        <SearchInput
          label="Disabled"
          disabled
          placeholder="Disabled search..."
        />
        <SearchInput label="Invalid" defaultValue="bad query" invalid />
        <ClearableSearchInput />
      </Row>
      <Row label="Field message">
        <SearchInput label="Search" message="No matches found." />
        <SearchInput
          label="Search"
          defaultValue="design"
          message="Try another keyword."
          messageTone="info"
        />
      </Row>
    </div>
  ),
};
