import type { ReactNode } from 'react';
import AttachmentCard from '@/components/AttachmentCard/AttachmentCard';
import FieldMessage from '@/components/FieldMessage/FieldMessage';
import { attachmentTypeFor, fileExtension, formatFileSize } from './fileInfo';
import styles from './FileUpload.module.scss';

export type FileUploadItemStatus =
  | 'selected'
  | 'uploading'
  | 'uploaded'
  | 'error';

/**
 * One row of the selected-files list. Plain data owned by the host, so it also
 * describes files that already live on a server (no `File` needed).
 */
export interface FileUploadItem {
  /** Stable key, also passed to `onRemoveFile`. */
  id: string;
  /** File name shown in the row. Data, not translated. */
  name: string;
  /** Size in bytes, shown in the row's meta line. */
  size?: number;
  /** MIME type, used to pick the file icon. */
  type?: string;
  /** `selected` and `uploaded` show a remove button, `uploading` a cancel button, `error` shows `error` under the row. Default: `selected`. */
  status?: FileUploadItemStatus;
  /** Upload progress 0–100, used while `uploading`. */
  progress?: number;
  /** Error text under the row. Accepts translated nodes. Shown when `status` is `error`. */
  error?: ReactNode;
  /** Thumbnail URL; switches the row icon to an image thumbnail. */
  thumbnailSrc?: string;
}

export interface FileUploadListProps {
  items: FileUploadItem[];
  onRemove?: (id: string) => void;
  formatFileMeta?: (item: FileUploadItem) => ReactNode;
  filesLabel: string;
  removeFileLabel: string;
  cancelUploadLabel: string;
  disabled?: boolean;
}

const defaultFormatFileMeta = (item: FileUploadItem): ReactNode => {
  const ext = fileExtension(item.name).toUpperCase();
  const size = item.size != null ? formatFileSize(item.size) : '';
  return [ext, size].filter(Boolean).join(' ') || undefined;
};

export default function FileUploadList({
  items,
  onRemove,
  formatFileMeta = defaultFormatFileMeta,
  filesLabel,
  removeFileLabel,
  cancelUploadLabel,
  disabled,
}: FileUploadListProps) {
  return (
    <ul className={styles['file-upload__list']} aria-label={filesLabel}>
      {items.map((item) => {
        const status = item.status ?? 'selected';
        return (
          <li
            key={item.id}
            className={styles['file-upload__item']}
            data-status={status}
          >
            <AttachmentCard
              fileName={item.name}
              fileMeta={formatFileMeta(item)}
              fileType={
                item.thumbnailSrc
                  ? 'image-thumbnail'
                  : attachmentTypeFor(item.name, item.type)
              }
              thumbnailSrc={item.thumbnailSrc}
              state={status === 'uploading' ? 'uploading' : 'uploaded'}
              progress={item.progress}
              cancelUploadLabel={cancelUploadLabel}
              removeLabel={removeFileLabel}
              onRemove={disabled ? undefined : () => onRemove?.(item.id)}
            />
            {status === 'error' && item.error != null && (
              <FieldMessage message={item.error} tone="error" />
            )}
          </li>
        );
      })}
    </ul>
  );
}
