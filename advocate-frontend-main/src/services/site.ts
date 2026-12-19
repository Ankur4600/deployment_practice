import { ApiError, apiRequest, USE_MOCKS } from '@/lib/api-client';
import { practiceAreas as mockAreas } from '@/mocks/practice-areas';
import type { FaqItemDto, PracticeAreaDto, SiteContentMap } from '@/types/api';

/** GET /api/v1/site-content */
export async function getSiteContent(): Promise<SiteContentMap> { return USE_MOCKS ? {} : apiRequest('/site-content'); }

/** GET /api/v1/faqs */
export async function getFaqs(): Promise<FaqItemDto[]> { return USE_MOCKS ? [] : apiRequest('/faqs'); }

const fromMock = (): PracticeAreaDto[] => mockAreas.map((a, i) => ({ ...a, body: { en: '', hi: '' }, isPublished: true, sortOrder: i }));

/** GET /api/v1/practice-areas */
export async function getPracticeAreas(): Promise<PracticeAreaDto[]> { return USE_MOCKS ? fromMock() : apiRequest('/practice-areas'); }

/** GET /api/v1/practice-areas/:slug (null when 404) */
export async function getPracticeArea(slug: string): Promise<PracticeAreaDto | null> {
  if (USE_MOCKS) return fromMock().find((a) => a.slug === slug) ?? null;
  try { return await apiRequest<PracticeAreaDto>(`/practice-areas/${encodeURIComponent(slug)}`); }
  catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; }
}
