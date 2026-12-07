import type {
  ChangeEvent,
  DragEvent,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
} from 'react';
import { forwardRef, useCallback, useId, useRef, useState } from 'react';
import UploadOutlineIcon from '@mattermost/compass-icons/components/upload-outline';
import Button from '@/components/Button/Button';
import {
  hasFieldMessage,
  isFieldInvalid,
  mergeFieldDescribedBy,
} from '@/components/field/fieldDescribedBy';
import FieldMessage from '@/components/FieldMessage/FieldMessage';
import type { FieldMessageTone } from '@/components/FieldMessage/FieldMessage';
import Icon from '@/components/Icon/Icon';
import Spinner from '@/components/Spinner/Spinner';
import { mergeClassNames } from '@/utils/props';
import { toKebab } from '@/utils/string';
import FileUploadList from './FileUploadList';
import type { FileUploadItem } from './FileUploadList';
import type { FileUploadRejection } from './validateFiles';
import { validateFiles } from './validateFiles';
import styles from './FileUpload.module.scss';

export type FileUploadVariant =
  | 'drop-zone'
  | 'button'
  | 'field'
  | 'avatar'
  | 'overlay';

export interface FileUploadProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'title' | 'children'
> {
  /** Optional CSS class name. */
  className?: string;
  /**
   * - `drop-zone` (default): dashed target that takes dropped files and opens the picker on click or Enter / Space.
   * - `button`: picker button only.
   * - `field`: a settings row (System Console style): picker button, the current file name (`value`, or `noFileLabel`) and an optional Remove button.
   * - `avatar`: image picker: a `preview` next to Select and optional Remove buttons.
   * - `overlay`: drop surface that fills its positioned parent, for dragging files over a whole screen. No picker; the host mounts it while files are dragged over the window and owns its stacking (`z-index`).
   */
  variant?: FileUploadVariant;
  /**
   * Accepted types, same syntax as `<input accept>` (`image/*,.pdf`). Also
   * applied to dropped files, which the native attribute does not filter.
   */
  accept?: string;
  /** Allow several files in one selection. Default: false. */
  multiple?: boolean;
  /** Largest file accepted, in bytes. Larger files are reported as rejected. */
  maxSize?: number;
  /** Most files accepted per selection (1 when not `multiple`). Extra files are reported as rejected. */
  maxFiles?: number;
  /** Disables the picker, drops and remove buttons. */
  disabled?: boolean;
  /**
   * Shows a spinner and ignores new selections while the host handles the files
   * (for example while it uploads). The component never uploads anything itself.
   */
  loading?: boolean;
  /** Shows invalid styling. Also implied by an `error` `message`. */
  invalid?: boolean;
  /**
   * Primary line of the `drop-zone` and `overlay` variants. Default: "Drag and drop files here"
   * ("a file" when not `multiple`); "Drop files to upload" for `overlay`.
   */
  label?: ReactNode;
  /** Visible text of the picker control. Default: "Browse files" ("Browse file" when not `multiple`); "Choose file" for `field`, "Select image" for `avatar`. */
  browseLabel?: ReactNode;
  /** Replaces `label` while files are dragged over the drop zone. Default: "Drop to upload". */
  dragActiveLabel?: ReactNode;
  /** Hint under the label, for example accepted types and size limits. */
  description?: ReactNode;
  /**
   * Field message under the control. Accepts translated nodes. Defaults to the
   * error tone when set without `messageTone`.
   */
  message?: ReactNode;
  /** Visual tone for `message`. Default: `error` when `message` is set. */
  messageTone?: FieldMessageTone;
  /**
   * Called with the files that passed `accept`, `maxSize` and `maxFiles`, from
   * the picker or a drop. Not called when every file was rejected.
   */
  onFilesSelected?: (files: File[]) => void;
  /** Called with the files that failed validation and why, after `onFilesSelected` for the same selection. */
  onFilesRejected?: (rejections: FileUploadRejection[]) => void;
  /**
   * Selected files to list under the `drop-zone` and `button` variants, as
   * `AttachmentCard` rows with progress and errors. Controlled by the host,
   * which also does the uploading; ignored by the other variants.
   */
  files?: FileUploadItem[];
  /** Called with the item `id` when a row's remove (or, while `uploading`, cancel) button is pressed. */
  onRemoveFile?: (id: string) => void;
  /** Meta line of each row. Default: file type and size, e.g. "PNG 15 KB". */
  formatFileMeta?: (item: FileUploadItem) => ReactNode;
  /** Accessible name of the files list. Default: "Selected files". */
  filesLabel?: string;
  /** Accessible name of a row's remove button. Default: "Remove file". */
  removeFileLabel?: string;
  /** Accessible name of a row's cancel button while `uploading`. Default: "Cancel upload". */
  cancelUploadLabel?: string;
  /** `field` and `avatar`: the current file, for example its name. Accepts translated nodes. */
  value?: ReactNode;
  /** `field`: shown when there is no `value`. Default: "No file chosen". */
  noFileLabel?: ReactNode;
  /** `avatar`: the current image, for example a `UserAvatar`, `TeamAvatar` or `<img>`. */
  preview?: ReactNode;
  /** `field` and `avatar`: shows a Remove button and calls this when it is pressed. */
  onRemove?: () => void;
  /** Visible text of the Remove button. Default: "Remove". */
  removeLabel?: ReactNode;
  /**
   * Extra attributes for the hidden file input (for example `name`, `required`,
   * `data-testid`). The component's own `type`, `accept`, `multiple`,
   * `disabled` and `onChange` take precedence.
   */
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'accept' | 'multiple' | 'disabled' | 'onChange' | 'children'
  >;
}

function hasFiles(e: DragEvent): boolean {
  return Array.from(e.dataTransfer?.types ?? []).includes('Files');
}

/**
 * File Upload lets people choose files from their device: a dashed drop zone that also
 * works from the keyboard, a picker button, a settings-row field, an image picker, or a
 * screen-wide drop overlay. It only reports the files that pass type, size and count
 * checks; uploading and previews stay with the host, which can pass progress back as `files`.
 *
 * The ref goes to the focusable control: the file input in the `drop-zone` variant, the
 * `Button` in the `button`, `field` and `avatar` variants, and the root in `overlay`.
 */
const FileUpload = forwardRef<HTMLElement, FileUploadProps>(function FileUpload(
  {
    className,
    variant = 'drop-zone',
    accept,
    multiple = false,
    maxSize,
    maxFiles,
    disabled = false,
    loading = false,
    invalid = false,
    label,
    browseLabel,
    dragActiveLabel = 'Drop to upload',
    description,
    message,
    messageTone,
    onFilesSelected,
    onFilesRejected,
    files,
    onRemoveFile,
    formatFileMeta,
    filesLabel = 'Selected files',
    removeFileLabel = 'Remove file',
    cancelUploadLabel = 'Cancel upload',
    value,
    noFileLabel = 'No file chosen',
    preview,
    onRemove,
    removeLabel = 'Remove',
    inputProps,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  // dragenter / dragleave also fire for child elements; count to know when the drag truly left.
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const inactive = disabled || loading;
  const isOverlay = variant === 'overlay';
  const isDropTarget = variant === 'drop-zone' || isOverlay;
  // Variants whose focusable control is a Button that opens the hidden input.
  const isButtonControl = !isDropTarget;
  const limit = multiple ? maxFiles : 1;

  const resolvedLabel =
    label ??
    (isOverlay
      ? 'Drop files to upload'
      : multiple
        ? 'Drag and drop files here'
        : 'Drag and drop a file here');
  const resolvedBrowse =
    browseLabel ??
    (variant === 'field'
      ? 'Choose file'
      : variant === 'avatar'
        ? 'Select image'
        : multiple
          ? 'Browse files'
          : 'Browse file');

  const handleFiles = useCallback(
    (selected: File[]) => {
      if (selected.length === 0) return;
      const { accepted, rejected } = validateFiles(selected, {
        accept,
        maxSize,
        maxFiles: limit,
      });
      if (accepted.length > 0) onFilesSelected?.(accepted);
      if (rejected.length > 0) onFilesRejected?.(rejected);
    },
    [accept, maxSize, limit, onFilesRejected, onFilesSelected],
  );

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    // Reset so choosing the same file again still fires change.
    e.target.value = '';
    if (!inactive) handleFiles(selected);
  };

  const resetDrag = () => {
    dragDepth.current = 0;
    setIsDragging(false);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    onDragEnter?.(e);
    if (!isDropTarget || !hasFiles(e)) return;
    e.preventDefault();
    // The zone is the drop target: keep a parent drop overlay from reacting too.
    e.stopPropagation();
    dragDepth.current += 1;
    if (!inactive) setIsDragging(true);
  };
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    onDragOver?.(e);
    if (!hasFiles(e)) return;
    e.preventDefault();
    if (isDropTarget) {
      e.stopPropagation();
      if (e.dataTransfer)
        e.dataTransfer.dropEffect = inactive ? 'none' : 'copy';
    } else if (e.dataTransfer) {
      // Variants without a drop target must still not let the browser navigate to the file.
      e.dataTransfer.dropEffect = 'none';
    }
  };
  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    onDragLeave?.(e);
    if (!isDropTarget || !hasFiles(e)) return;
    e.stopPropagation();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    onDrop?.(e);
    if (!hasFiles(e)) return;
    // Always stop the browser from navigating to a dropped file.
    e.preventDefault();
    if (!isDropTarget) return;
    e.stopPropagation();
    resetDrag();
    if (inactive) return;
    handleFiles(Array.from(e.dataTransfer?.files ?? []));
  };

  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (isButtonControl || isOverlay) return;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref, isButtonControl, isOverlay],
  );

  const showInvalid = isFieldInvalid(invalid, message, messageTone);
  const showMessage = hasFieldMessage(message);
  const messageId = showMessage ? `${generatedId}-message` : undefined;
  const descriptionId =
    description != null ? `${generatedId}-description` : undefined;
  const valueId = variant === 'field' ? `${generatedId}-value` : undefined;
  const browseId = `${generatedId}-browse`;
  const inputId = inputProps?.id ?? `${generatedId}-input`;
  const describedBy = mergeFieldDescribedBy(
    inputProps?.['aria-describedby'],
    [valueId, descriptionId, messageId].filter(Boolean).join(' ') || undefined,
    undefined,
  );

  const rootClass = mergeClassNames(
    styles['file-upload'],
    styles[`file-upload--variant-${toKebab(variant)}`],
    isDragging && styles['file-upload--dragging'],
    disabled && styles['file-upload--disabled'],
    loading && styles['file-upload--loading'],
    showInvalid && styles['file-upload--invalid'],
    className,
  );

  const descriptionNode =
    description != null ? (
      <span id={descriptionId} className={styles['file-upload__description']}>
        {description}
      </span>
    ) : null;

  const rootProps = {
    ...rest,
    className: rootClass,
    'aria-busy': loading || undefined,
    onDragEnter: handleDragEnter,
    onDragOver: handleDragOver,
    onDragLeave: handleDragLeave,
    onDrop: handleDrop,
  };

  if (isOverlay) {
    return (
      <div {...rootProps} ref={ref as Ref<HTMLDivElement>}>
        <div className={styles['file-upload__overlay-card']}>
          <span className={styles['file-upload__icon']} aria-hidden="true">
            {loading ? (
              <Spinner size="32" aria-label="" />
            ) : (
              <Icon glyph={<UploadOutlineIcon />} size="32" />
            )}
          </span>
          <span className={styles['file-upload__label']}>{resolvedLabel}</span>
          {descriptionNode}
        </div>
      </div>
    );
  }

  const input = (
    <input
      {...inputProps}
      ref={setInputRef}
      id={inputId}
      type="file"
      className={mergeClassNames(
        isButtonControl
          ? styles['file-upload__input--detached']
          : styles['file-upload__input'],
        inputProps?.className,
      )}
      accept={accept}
      multiple={multiple}
      disabled={inactive}
      onChange={handleInputChange}
      aria-labelledby={isButtonControl ? undefined : browseId}
      aria-describedby={isButtonControl ? undefined : describedBy}
      aria-invalid={showInvalid && !isButtonControl ? true : undefined}
      tabIndex={isButtonControl ? -1 : inputProps?.tabIndex}
      aria-hidden={isButtonControl ? true : undefined}
    />
  );

  const pickerButton = (
    <Button
      ref={ref as Ref<HTMLButtonElement>}
      type="button"
      emphasis="secondary"
      size={variant === 'field' ? 'small' : 'medium'}
      leadingIcon={<Icon glyph={<UploadOutlineIcon />} />}
      loading={loading}
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={showInvalid ? true : undefined}
      onClick={() => inputRef.current?.click()}
    >
      {resolvedBrowse}
    </Button>
  );

  const removeButton =
    onRemove != null ? (
      <Button
        type="button"
        emphasis="tertiary"
        size={variant === 'field' ? 'small' : 'medium'}
        disabled={inactive}
        onClick={onRemove}
      >
        {removeLabel}
      </Button>
    ) : null;

  let control: ReactNode;
  if (variant === 'field') {
    control = (
      <div className={styles['file-upload__field-row']}>
        {pickerButton}
        <span
          id={valueId}
          className={mergeClassNames(
            styles['file-upload__value'],
            value == null && styles['file-upload__value--empty'],
          )}
        >
          {value ?? noFileLabel}
        </span>
        {value != null && removeButton}
      </div>
    );
  } else if (variant === 'avatar') {
    control = (
      <div className={styles['file-upload__avatar-row']}>
        {preview != null && (
          <div className={styles['file-upload__preview']}>{preview}</div>
        )}
        <div className={styles['file-upload__avatar-actions']}>
          <div className={styles['file-upload__actions']}>
            {pickerButton}
            {removeButton}
          </div>
          {descriptionNode}
        </div>
      </div>
    );
  } else if (variant === 'button') {
    control = (
      <>
        {pickerButton}
        {descriptionNode}
      </>
    );
  } else {
    control = (
      <label className={styles['file-upload__zone']} htmlFor={inputId}>
        <span className={styles['file-upload__icon']} aria-hidden="true">
          {loading ? (
            <Spinner size="24" aria-label="" />
          ) : (
            <Icon glyph={<UploadOutlineIcon />} size="24" />
          )}
        </span>
        <span className={styles['file-upload__label']}>
          {isDragging ? dragActiveLabel : resolvedLabel}
        </span>
        <span id={browseId} className={styles['file-upload__browse']}>
          {resolvedBrowse}
        </span>
        {descriptionNode}
      </label>
    );
  }

  // `field` shows its description under the row; the other variants render it inside their control.
  const fieldDescription = variant === 'field' ? descriptionNode : null;
  const showList =
    (variant === 'drop-zone' || variant === 'button') &&
    files != null &&
    files.length > 0;

  return (
    <div {...rootProps}>
      {input}
      {control}
      {fieldDescription}
      {showList && (
        <FileUploadList
          items={files}
          onRemove={onRemoveFile}
          formatFileMeta={formatFileMeta}
          filesLabel={filesLabel}
          removeFileLabel={removeFileLabel}
          cancelUploadLabel={cancelUploadLabel}
          disabled={disabled}
        />
      )}
      {showMessage && (
        <FieldMessage
          id={messageId}
          message={message}
          tone={messageTone ?? 'error'}
        />
      )}
    </div>
  );
});

export default FileUpload;
