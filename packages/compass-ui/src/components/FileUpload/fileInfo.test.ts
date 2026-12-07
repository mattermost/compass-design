import { describe, expect, it } from 'vitest';
import { attachmentTypeFor, fileExtension, formatFileSize } from './fileInfo';

describe('fileInfo', () => {
  it('formats sizes', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(15 * 1024)).toBe('15 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB');
    expect(formatFileSize(-1)).toBe('');
  });

  it('reads extensions', () => {
    expect(fileExtension('A.PNG')).toBe('png');
    expect(fileExtension('archive.tar.gz')).toBe('gz');
    expect(fileExtension('.env')).toBe('');
    expect(fileExtension('noext')).toBe('');
  });

  it('picks an icon from MIME type, then extension', () => {
    expect(attachmentTypeFor('a.bin', 'image/png')).toBe('image-icon');
    expect(attachmentTypeFor('a.bin', 'video/mp4')).toBe('video');
    expect(attachmentTypeFor('r.pdf')).toBe('pdf');
    expect(attachmentTypeFor('r.DOCX')).toBe('word');
    expect(attachmentTypeFor('r.unknown')).toBe('generic');
  });
});
