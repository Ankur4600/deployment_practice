import { apiRequest } from '@/lib/api-client';
import type { BlogPost, Paginated, PracticeAreaDto, FaqItemDto } from '@/types/api';

/** Admin-only endpoints. The backend enforces ADMIN/ADVOCATE on every one of these; the UI guard is only a convenience. */
export const saveContent = (key: string, value: unknown) => apiRequest<{ key: string }>(`/admin/site-content/${key}`, { method: 'PUT', body: JSON.stringify({ value }) });

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData(); fd.append('file', file);
  return (await apiRequest<{ url: string }>('/admin/uploads/image', { method: 'POST', body: fd })).url;
}

export interface AreaInput { slug: string; icon: string; imageUrl: string; titleEn: string; titleHi: string; summaryEn: string; summaryHi: string; bodyEn: string; bodyHi: string; sortOrder: number; isPublished: boolean }
export const listAreas = () => apiRequest<PracticeAreaDto[]>('/admin/practice-areas');
export const createArea = (d: AreaInput) => apiRequest<PracticeAreaDto>('/admin/practice-areas', { method: 'POST', body: JSON.stringify(d) });
export const updateArea = (id: string, d: Partial<Omit<AreaInput, 'slug'>>) => apiRequest<PracticeAreaDto>(`/admin/practice-areas/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
export const deleteArea = (id: string) => apiRequest<void>(`/admin/practice-areas/${id}`, { method: 'DELETE' });

export interface FaqInput { questionEn: string; questionHi: string; answerEn: string; answerHi: string; sortOrder: number; isPublished: boolean }
export const listFaqs = () => apiRequest<FaqItemDto[]>('/admin/faqs');
export const createFaq = (d: FaqInput) => apiRequest<FaqItemDto>('/admin/faqs', { method: 'POST', body: JSON.stringify(d) });
export const updateFaq = (id: string, d: Partial<FaqInput>) => apiRequest<FaqItemDto>(`/admin/faqs/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
export const deleteFaq = (id: string) => apiRequest<void>(`/admin/faqs/${id}`, { method: 'DELETE' });

export type AdminPost = BlogPost & { status: 'DRAFT' | 'PUBLISHED' };
export interface PostInput { slug: string; categorySlug: string; titleEn: string; titleHi: string; excerptEn: string; excerptHi: string; bodyEn: string[]; bodyHi: string[]; authorName: string; authorTitleEn: string; authorTitleHi: string; readingMinutes: number; coverUrl: string; status: 'DRAFT' | 'PUBLISHED' }
export const listAdminPosts = (page = 1) => apiRequest<Paginated<AdminPost>>('/admin/blog-posts', { query: { page, pageSize: 20 } });
export const createPost = (d: PostInput) => apiRequest<AdminPost>('/admin/blog-posts', { method: 'POST', body: JSON.stringify(d) });
export const updatePost = (id: string, d: Partial<Omit<PostInput, 'slug' | 'authorName' | 'authorTitleEn' | 'authorTitleHi'>>) => apiRequest<AdminPost>(`/admin/blog-posts/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
export const deletePost = (id: string) => apiRequest<void>(`/admin/blog-posts/${id}`, { method: 'DELETE' });

export type RequestStatus = 'NEW' | 'CONTACTED' | 'SCHEDULED' | 'CLOSED';
export interface InboxRow { id: string; name: string; email: string; phoneE164?: string | null; issue: string; text: string; status: RequestStatus; adminNotes: string | null; createdAt: string; extra?: string; files?: { id: string; name: string; sizeBytes: number }[] }
interface RawConsultation { id: string; name: string; email: string; phoneE164: string; issue: string; description: string; contactMethod: string; status: RequestStatus; adminNotes: string | null; createdAt: string }
interface RawQuery { id: string; name: string; email: string; phoneE164: string | null; issue: string; question: string; status: RequestStatus; adminNotes: string | null; createdAt: string; files: { id: string; originalName: string; sizeBytes: number; uploaded: boolean }[] }
export type InboxKind = 'consultation-requests' | 'legal-queries';
export async function listInbox(kind: InboxKind, q: { page: number; status?: string; q?: string }): Promise<Paginated<InboxRow>> {
  const r = await apiRequest<Paginated<RawConsultation | RawQuery>>(`/admin/${kind}`, { query: { page: q.page, pageSize: 15, status: q.status, q: q.q } });
  const items = r.items.map((x): InboxRow => 'description' in x
    ? { id: x.id, name: x.name, email: x.email, phoneE164: x.phoneE164, issue: x.issue, text: x.description, status: x.status, adminNotes: x.adminNotes, createdAt: x.createdAt, extra: `Prefers: ${x.contactMethod.toLowerCase()}` }
    : { id: x.id, name: x.name, email: x.email, phoneE164: x.phoneE164, issue: x.issue, text: x.question, status: x.status, adminNotes: x.adminNotes, createdAt: x.createdAt, files: x.files.filter((f) => f.uploaded).map((f) => ({ id: f.id, name: f.originalName, sizeBytes: f.sizeBytes })) });
  return { ...r, items };
}
export const updateInbox = (kind: InboxKind, id: string, d: { status?: RequestStatus; adminNotes?: string }) => apiRequest<unknown>(`/admin/${kind}/${id}`, { method: 'PATCH', body: JSON.stringify(d) });
export const countInbox = async (kind: InboxKind, status?: string) => (await apiRequest<Paginated<unknown>>(`/admin/${kind}`, { query: { page: 1, pageSize: 1, status } })).total;

/** GET /admin/files/:id/download-url -> short-lived (5 min) signed URL. Private documents are never reachable by a permanent link. */
export const getFileDownloadUrl = (id: string) => apiRequest<{ url: string }>(`/admin/files/${id}/download-url`);
