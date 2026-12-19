import { apiRequest, mockDelay, USE_MOCKS } from '@/lib/api-client';
import type { LegalQueryInput, LegalQueryResponse } from '@/types/api';

interface CreatedQuery { id: string; status: 'RECEIVED'; uploadToken: string }
interface UploadUrl { fileId: string; uploadUrl: string; headers: Record<string, string> }

/** Three steps per file: ask the API for a short-lived signed URL, PUT the bytes straight to private storage, then ask the API to verify them. */
async function uploadOne(queryId: string, token: string, file: File): Promise<void> {
  const u = await apiRequest<UploadUrl>(`/legal-queries/${queryId}/files/upload-url`, { method: 'POST', body: JSON.stringify({ uploadToken: token, fileName: file.name, mimeType: file.type, sizeBytes: file.size }) });
  const put = await fetch(u.uploadUrl, { method: 'PUT', headers: u.headers, body: file });
  if (!put.ok) throw new Error('Upload to storage failed');
  await apiRequest(`/legal-queries/${queryId}/files/${u.fileId}/complete`, { method: 'POST', body: JSON.stringify({ uploadToken: token }) });
}

/** POST /legal-queries, then upload each file. The query is saved even if some files fail; failures are reported, not hidden. Files are never kept in browser storage. */
export async function submitLegalQuery(input: LegalQueryInput, files: File[]): Promise<LegalQueryResponse> {
  if (USE_MOCKS) { await mockDelay(1000); return { id: `mock-q-${Date.now()}`, status: 'RECEIVED', uploadedFileCount: files.length }; }
  const q = await apiRequest<CreatedQuery>('/legal-queries', { method: 'POST', body: JSON.stringify(input) });
  const failedFiles: string[] = []; let ok = 0;
  for (const f of files) { try { await uploadOne(q.id, q.uploadToken, f); ok++; } catch { failedFiles.push(f.name); } }
  return { id: q.id, status: 'RECEIVED', uploadedFileCount: ok, failedFiles };
}
