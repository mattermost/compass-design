import type { AttachmentCardFileType } from '@/components/AttachmentCard/AttachmentCard';

/** Lowercase extension without the dot, or '' when the name has none. */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 && dot < name.length - 1
    ? name.slice(dot + 1).toLowerCase()
    : '';
}

/** Binary-unit size, e.g. `15 KB`. Units are data; override with `formatFileMeta`. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded =
    unit === 0 || value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} ${units[unit]}`;
}

const BY_EXTENSION: Record<string, AttachmentCardFileType> = {
  pdf: 'pdf',
  doc: 'word',
  docx: 'word',
  xls: 'excel',
  xlsx: 'excel',
  csv: 'excel',
  ppt: 'powerpoint',
  pptx: 'powerpoint',
  txt: 'text',
  md: 'text',
  zip: 'zip',
  gz: 'zip',
  tar: 'zip',
  patch: 'patch',
  diff: 'patch',
  js: 'code',
  ts: 'code',
  tsx: 'code',
  jsx: 'code',
  json: 'code',
  html: 'code',
  css: 'code',
  go: 'code',
  py: 'code',
};

/** Picks the `AttachmentCard` file icon from the MIME type, then the extension. */
export function attachmentTypeFor(
  name: string,
  mime?: string,
): AttachmentCardFileType {
  const type = (mime ?? '').toLowerCase();
  if (type.startsWith('image/')) return 'image-icon';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  return BY_EXTENSION[fileExtension(name)] ?? 'generic';
}
