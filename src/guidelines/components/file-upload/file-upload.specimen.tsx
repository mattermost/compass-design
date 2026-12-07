import { useState } from 'react';
import {
  FileUpload,
  type FileUploadRejection,
} from '@mattermost/compass-ui/components/file-upload';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import styles from '@/styles/library-demo/components.module.scss';

function Interactive() {
  const [names, setNames] = useState<string[]>([]);
  const [rejections, setRejections] = useState<FileUploadRejection[]>([]);
  return (
    <div style={{ width: 420 }}>
      <FileUpload
        multiple
        accept="image/*"
        maxSize={5 * 1024 * 1024}
        maxFiles={3}
        description="Images up to 5 MB, 3 files"
        onFilesSelected={(files) => {
          setRejections([]);
          setNames(files.map((f) => f.name));
        }}
        onFilesRejected={setRejections}
        message={
          rejections.length > 0
            ? `${rejections.length} file(s) not added: ${rejections
                .map((r) => `${r.file.name} (${r.reason})`)
                .join(', ')}`
            : names.length > 0
              ? `Selected: ${names.join(', ')}`
              : undefined
        }
        messageTone={rejections.length > 0 ? 'error' : 'info'}
      />
    </div>
  );
}

export default function FileUploadLibrary() {
  return (
    <div className={styles['components__button-block']}>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Variants</span>
        <div style={{ width: 320 }}>
          <FileUpload description="One file" />
        </div>
        <FileUpload variant="button" browseLabel="Upload logo" />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>
          Settings and image
        </span>
        <FileUpload variant="field" description="PEM or CRT, up to 1 MB" />
        <FileUpload variant="field" value="saml-idp.crt" onRemove={() => {}} />
        <FileUpload
          variant="avatar"
          preview={<UserAvatar alt="Aiko Tan" size="72" />}
          onRemove={() => {}}
        />
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Files</span>
        <div style={{ width: 360 }}>
          <FileUpload
            multiple
            files={[
              { id: '1', name: 'report.pdf', size: 15360, status: 'uploaded' },
              {
                id: '2',
                name: 'photo.png',
                type: 'image/png',
                status: 'uploading',
                progress: 40,
              },
              {
                id: '3',
                name: 'archive.zip',
                status: 'error',
                error: 'File is too large.',
              },
            ]}
          />
        </div>
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Overlay</span>
        <div
          style={{
            position: 'relative',
            width: 360,
            height: 180,
            border: '1px solid rgba(var(--center-channel-color-rgb), 0.16)',
          }}
        >
          <FileUpload variant="overlay" multiple />
        </div>
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>States</span>
        <div style={{ width: 240 }}>
          <FileUpload invalid message="Only PDF files." />
        </div>
        <div style={{ width: 240 }}>
          <FileUpload loading />
        </div>
        <div style={{ width: 240 }}>
          <FileUpload disabled />
        </div>
      </div>
      <div className={styles['components__button-row']}>
        <span className={styles['components__instance-label']}>Validation</span>
        <Interactive />
      </div>
    </div>
  );
}
