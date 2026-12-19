import type { UploadConstraints } from '@/types/api';

// Mirrors the limits the backend must enforce again server-side (never trust the client).
export const uploadConstraints: UploadConstraints = {
  maxFiles: 5,
  maxSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
};
export const allowedExtensions = '.pdf, .jpg, .jpeg, .png, .docx';
export const acceptAttr = '.pdf,.jpg,.jpeg,.png,.docx';

export type FileProblem = 'type' | 'size' | 'count' | 'duplicate';
export function checkFile(file: File, existing: File[]): FileProblem | null {
  if (existing.length >= uploadConstraints.maxFiles) return 'count';
  if (!uploadConstraints.allowedMimeTypes.includes(file.type)) return 'type';
  if (file.size > uploadConstraints.maxSizeBytes) return 'size';
  if (existing.some((f) => f.name === file.name && f.size === file.size)) return 'duplicate';
  return null;
}
export const formatSize = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
