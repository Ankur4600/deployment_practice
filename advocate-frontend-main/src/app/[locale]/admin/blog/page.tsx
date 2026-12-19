'use client';

import { useState, type FormEvent } from 'react';
import { createPost, deletePost, listAdminPosts, updatePost, type AdminPost, type PostInput } from '@/services/admin';
import { listCategories } from '@/services/blog';
import type { BlogCategory } from '@/types/api';
import { Async, Card, ImageField, LocField, SaveBar, slugify, useLoad, useSaver } from '@/components/admin/kit';
import { Button } from '@/components/ui/button';
import { inputCls } from '@/components/forms/field';

const paras = (s: string) => s.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
const minutes = (s: string) => Math.max(1, Math.round(s.split(/\s+/).filter(Boolean).length / 200));

interface Form { coverUrl: string; titleEn: string; titleHi: string; excerptEn: string; excerptHi: string; bodyEn: string; bodyHi: string; categorySlug: string; status: 'DRAFT' | 'PUBLISHED' }

function Editor({ post, cats, onDone }: { post: AdminPost | null; cats: BlogCategory[]; onDone: () => void }) {
  const [f, setF] = useState<Form>(post
    ? { coverUrl: post.coverUrl ?? '', titleEn: post.title.en, titleHi: post.title.hi, excerptEn: post.excerpt.en, excerptHi: post.excerpt.hi, bodyEn: post.body.en.join('\n\n'), bodyHi: post.body.hi.join('\n\n'), categorySlug: post.categorySlug, status: post.status }
    : { coverUrl: '', titleEn: '', titleHi: '', excerptEn: '', excerptHi: '', bodyEn: '', bodyHi: '', categorySlug: cats[0]?.slug ?? '', status: 'DRAFT' });
  const saver = useSaver();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const common = { titleEn: f.titleEn, titleHi: f.titleHi, excerptEn: f.excerptEn, excerptHi: f.excerptHi, bodyEn: paras(f.bodyEn), bodyHi: paras(f.bodyHi), categorySlug: f.categorySlug, status: f.status, coverUrl: f.coverUrl, readingMinutes: minutes(f.bodyEn) };
    const ok = await saver.run(() => (post ? updatePost(post.id, common) : createPost({ ...common, slug: slugify(f.titleEn) || `post-${Date.now()}`, authorName: 'Advocate', authorTitleEn: 'Advocate', authorTitleHi: 'अधिवक्ता' } as PostInput)));
    if (ok) onDone();
  };
  return (
    <form onSubmit={submit}><Card title={post ? 'Edit post' : 'New post'} hint="Write a blank line between paragraphs. Draft posts are not shown on the website.">
      <ImageField label="Cover picture (optional)" value={f.coverUrl} onChange={(coverUrl) => setF({ ...f, coverUrl })} />
      <LocField label="Title" value={{ en: f.titleEn, hi: f.titleHi }} onChange={(v) => setF({ ...f, titleEn: v.en, titleHi: v.hi })} />
      <LocField label="Short summary" value={{ en: f.excerptEn, hi: f.excerptHi }} onChange={(v) => setF({ ...f, excerptEn: v.en, excerptHi: v.hi })} rows={2} />
      <LocField label="Article text" value={{ en: f.bodyEn, hi: f.bodyHi }} onChange={(v) => setF({ ...f, bodyEn: v.en, bodyHi: v.hi })} rows={12} />
      <div className="grid gap-4 md:grid-cols-2">
        <div><label htmlFor="cat" className="mb-2 block text-sm font-medium">Category</label><select id="cat" value={f.categorySlug} onChange={(e) => setF({ ...f, categorySlug: e.target.value })} className={inputCls}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name.en}</option>)}</select></div>
        <div><label htmlFor="st" className="mb-2 block text-sm font-medium">Status</label><select id="st" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Form['status'] })} className={inputCls}><option value="DRAFT">Draft (hidden)</option><option value="PUBLISHED">Published</option></select></div>
      </div>
      <div className="flex flex-wrap items-center gap-3"><SaveBar state={saver.state} /><Button type="button" variant="ghost" onClick={onDone}>Cancel</Button></div>
    </Card></form>
  );
}

export default function BlogAdmin() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useLoad(async () => ({ posts: await listAdminPosts(page), cats: await listCategories() }), [page]);
  const [edit, setEdit] = useState<{ post: AdminPost | null } | null>(null);
  const [msg, setMsg] = useState('');
  const remove = async (p: AdminPost) => { if (!window.confirm(`Delete "${p.title.en}"?`)) return; try { await deletePost(p.id); setMsg(''); reload(); } catch { setMsg('Delete failed. Please try again.'); } };
  if (edit && data) return <Editor key={edit.post?.id ?? 'new'} post={edit.post} cats={data.cats} onDone={() => { setEdit(null); reload(); }} />;
  return (
    <div><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Blog</h1><Button disabled={!data} onClick={() => setEdit({ post: null })}>New post</Button></div><div className="gold-rule mt-3" />
      {msg && <p role="alert" className="mt-4 text-sm text-[#e08a7a]">{msg}</p>}
      <div className="mt-6"><Async loading={loading} error={error} onRetry={reload}>
        {data?.posts.items.length === 0 && <p className="card p-8 text-center text-muted">No posts yet. Click “New post”.</p>}
        <ul className="space-y-3">{data?.posts.items.map((p) => (
          <li key={p.id} className="card flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{p.title.en}</p><p className="text-sm text-muted">{p.status === 'PUBLISHED' ? 'Published' : 'Draft'} · {p.readingMinutes} min</p></div>
            <Button variant="outline" onClick={() => setEdit({ post: p })}>Edit</Button><Button variant="ghost" onClick={() => void remove(p)}>Delete</Button>
          </li>))}</ul>
        {data && data.posts.totalPages > 1 && <div className="mt-6 flex items-center justify-between"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm text-muted">Page {page} of {data.posts.totalPages}</span><Button variant="outline" disabled={page >= data.posts.totalPages} onClick={() => setPage(page + 1)}>Next</Button></div>}
      </Async></div>
    </div>
  );
}
