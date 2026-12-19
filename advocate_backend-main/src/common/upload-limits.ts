/** Single source of truth for private document uploads. The frontend mirrors these numbers, but only the server enforces them. */
export const MAX_FILES = 5;
export const MAX_BYTES = 10 * 1024 * 1024;
export const ALLOWED: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  'application/pdf': { ext: 'pdf', magic: (b) => b.subarray(0, 5).toString() === '%PDF-' },
  'image/jpeg': { ext: 'jpg', magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: 'png', magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: 'docx', magic: (b) => b[0] === 0x50 && b[1] === 0x4b },
};
export const UPLOAD_LIMITS = { maxFiles: MAX_FILES, maxSizeBytes: MAX_BYTES, allowedMimeTypes: Object.keys(ALLOWED) };
