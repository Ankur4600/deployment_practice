import { ApiError, apiRequest, mockDelay, USE_MOCKS } from '@/lib/api-client';
import { blogCategories, blogPosts } from '@/mocks/blog';
import type { BlogCategory, BlogListQuery, BlogPost, Paginated } from '@/types/api';

/** GET /api/v1/blog-posts?q=&category=&page=&pageSize= */
export async function listPosts(query: BlogListQuery = {}): Promise<Paginated<BlogPost>> {
  if (!USE_MOCKS) return apiRequest('/blog-posts', { query: { ...query } });
  await mockDelay(50);
  const { q = '', category, page = 1, pageSize = 9 } = query;
  const needle = q.trim().toLowerCase();
  const all = blogPosts.filter((p) =>
    (!category || p.categorySlug === category) &&
    (!needle || [p.title.en, p.title.hi, p.excerpt.en, p.excerpt.hi].some((s) => s.toLowerCase().includes(needle))));
  const items = all.slice((page - 1) * pageSize, page * pageSize);
  return { items, page, pageSize, total: all.length, totalPages: Math.max(1, Math.ceil(all.length / pageSize)) };
}

/** GET /api/v1/blog-posts/:slug  -> BlogPost | 404 */
export async function getPost(slug: string): Promise<BlogPost | null> {
  if (!USE_MOCKS) { try { return await apiRequest<BlogPost>(`/blog-posts/${encodeURIComponent(slug)}`); } catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; } }
  await mockDelay(30);
  return blogPosts.find((p) => p.slug === slug) ?? null;
}

/** GET /api/v1/blog-posts/:slug/related */
export async function getRelatedPosts(slug: string, limit = 3): Promise<BlogPost[]> {
  if (!USE_MOCKS) return apiRequest(`/blog-posts/${slug}/related`, { query: { limit } });
  const base = blogPosts.find((p) => p.slug === slug);
  return blogPosts.filter((p) => p.slug !== slug).sort((a) => (a.categorySlug === base?.categorySlug ? -1 : 1)).slice(0, limit);
}

/** GET /api/v1/blog-categories */
export async function listCategories(): Promise<BlogCategory[]> {
  if (!USE_MOCKS) return apiRequest('/blog-categories');
  return blogCategories;
}
