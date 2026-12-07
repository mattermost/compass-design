import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import UserAvatar from '@/components/UserAvatar/UserAvatar';
import FileUpload from './FileUpload';
import type { FileUploadProps } from './FileUpload';
import type { FileUploadItem } from './FileUploadList';
import type { FileUploadRejection } from './validateFiles';

const meta = {
  title: 'Components/Forms and Input/File Upload',
  component: FileUpload,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['drop-zone', 'button', 'field', 'avatar', 'overlay'],
    },
    messageTone: {
      control: 'select',
      options: ['error', 'warning', 'info', 'success'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: 'PNG or JPG, up to 5 MB' },
};

export const Multiple: Story = {
  args: { multiple: true, accept: 'image/*', maxFiles: 5 },
};

export const ButtonVariant: Story = {
  args: { variant: 'button', browseLabel: 'Upload logo' },
};

export const Invalid: Story = {
  args: { message: 'Only PDF files are accepted.' },
};

export const Loading: Story = { args: { loading: true } };

export const Disabled: Story = { args: { disabled: true } };

function ReportsSelectionDemo(args: FileUploadProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [rejected, setRejected] = useState<FileUploadRejection[]>([]);
  return (
    <FileUpload
      {...args}
      multiple
      accept="image/*"
      maxSize={1024 * 1024}
      description="Images up to 1 MB"
      onFilesSelected={(files) => {
        setRejected([]);
        setSelected(files.map((f) => f.name));
      }}
      onFilesRejected={setRejected}
      message={
        rejected.length > 0
          ? rejected.map((r) => `${r.file.name}: ${r.reason}`).join('; ')
          : selected.length > 0
            ? `Selected: ${selected.join(', ')}`
            : undefined
      }
      messageTone={rejected.length > 0 ? 'error' : 'info'}
    />
  );
}

export const ReportsSelection: Story = {
  render: (args) => <ReportsSelectionDemo {...args} />,
};

export const Field: Story = {
  args: {
    variant: 'field',
    description: 'PEM or CRT, up to 1 MB',
    accept: '.pem,.crt',
  },
};

export const FieldWithValue: Story = {
  args: { variant: 'field', value: 'saml-idp.crt', onRemove: () => {} },
};

export const Avatar: Story = {
  args: {
    variant: 'avatar',
    accept: 'image/*',
    description: 'PNG or JPG, up to 5 MB',
    preview: <UserAvatar alt="Aiko Tan" size="72" />,
    onRemove: () => {},
  },
};

export const Overlay: Story = {
  args: { variant: 'overlay', multiple: true },
  decorators: [
    (Story) => (
      <div
        style={{
          position: 'relative',
          height: 240,
          background: 'var(--center-channel-bg)',
          border: '1px solid rgba(var(--center-channel-color-rgb), 0.16)',
        }}
      >
        <Story />
      </div>
    ),
  ],
};

const ITEMS: FileUploadItem[] = [
  { id: '1', name: 'report.pdf', size: 15 * 1024, status: 'uploaded' },
  {
    id: '2',
    name: 'photo.png',
    type: 'image/png',
    size: 2 * 1024 * 1024,
    status: 'uploading',
    progress: 40,
  },
  {
    id: '3',
    name: 'archive.zip',
    size: 9 * 1024 * 1024,
    status: 'error',
    error: 'File is too large.',
  },
];

function WithFilesDemo(args: FileUploadProps) {
  const [items, setItems] = useState(ITEMS);
  return (
    <FileUpload
      {...args}
      multiple
      files={items}
      onRemoveFile={(id) => setItems((c) => c.filter((i) => i.id !== id))}
    />
  );
}

export const WithFiles: Story = {
  render: (args) => <WithFilesDemo {...args} />,
};
