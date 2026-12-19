import type { LocalizedText } from './common';

/** Standard error envelope returned by every /api/v1 endpoint (contract for Phase 2). */
export interface ApiErrorBody { statusCode: number; error: string; message: string; details?: Record<string, string[]> }

export interface Paginated<T> { items: T[]; page: number; pageSize: number; total: number; totalPages: number }

export interface BlogCategory { slug: string; name: LocalizedText }
export interface BlogAuthor { name: string; title: LocalizedText }
export interface BlogPost {
  id: string; slug: string; categorySlug: string;
  title: LocalizedText; excerpt: LocalizedText; body: Record<'en' | 'hi', string[]>;
  author: BlogAuthor; readingMinutes: number; coverUrl?: string; publishedAt: string; // ISO date
}
export interface BlogListQuery { q?: string; category?: string; page?: number; pageSize?: number }

export type UserRole = 'ADMIN' | 'ADVOCATE' | 'STUDENT' | 'USER';
export interface AuthUser { id: string; name: string; email: string; role: UserRole; emailVerified: boolean }
export interface LegalQueryInput { name: string; email: string; phone?: string; issue: string; question: string; consent: true }
export interface UploadConstraints { maxFiles: number; maxSizeBytes: number; allowedMimeTypes: string[] }
export interface LegalQueryResponse { id: string; status: 'RECEIVED'; uploadedFileCount: number; failedFiles?: string[] }

// ---- Dynamic site content (served by GET /api/v1/site-content, /practice-areas, /faqs; edited from the admin dashboard) ----
export interface PracticeAreaDto { id: string; slug: string; icon: string; imageUrl?: string; title: LocalizedText; summary: LocalizedText; body: LocalizedText; isPublished: boolean; sortOrder: number }
export interface FaqItemDto { id: string; question: LocalizedText; answer: LocalizedText; sortOrder: number; isPublished: boolean }
export interface LegalSection { h: LocalizedText; p: LocalizedText }
export interface LegalPageContent { title: LocalizedText; sections: LegalSection[] }
export interface SiteSettings { name: LocalizedText; title: LocalizedText; tagline: LocalizedText; values: LocalizedText[]; phone: string; email: string; address: LocalizedText; mapUrl: string; social: Record<string, string>; logoUrl?: string }
export interface HomeContent { heroTitle: LocalizedText; heroSubtitle: LocalizedText; heroImageUrl?: string }
export interface AboutContent { title: LocalizedText; body: LocalizedText }
export interface SiteContentMap { settings?: SiteSettings; home?: HomeContent; about?: AboutContent; privacy?: LegalPageContent; terms?: LegalPageContent; disclaimer?: LegalPageContent }
