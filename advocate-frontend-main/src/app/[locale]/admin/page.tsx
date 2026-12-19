'use client';

import Link from 'next/link';
import { localePath } from '@/i18n/config';
import { useLocale } from '@/i18n/locale-provider';
import { listAdminPosts, listAreas, countInbox } from '@/services/admin';
import { Async, useLoad } from '@/components/admin/kit';

export default function Overview() {
  const { locale } = useLocale();
  const { data, error, loading, reload } = useLoad(async () => {
    const [c, q, areas, posts] = await Promise.all([countInbox('consultation-requests', 'NEW'), countInbox('legal-queries', 'NEW'), listAreas(), listAdminPosts(1)]);
    return { c, q, areas: areas.length, posts: posts.total };
  });
  const cards = data ? [
    { label: 'New consultation requests', n: data.c, to: '/admin/inbox' }, { label: 'New legal queries', n: data.q, to: '/admin/inbox' },
    { label: 'Services', n: data.areas, to: '/admin/services' }, { label: 'Blog posts', n: data.posts, to: '/admin/blog' },
  ] : [];
  return (
    <div>
      <h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Dashboard</h1>
      <div className="gold-rule mt-3" />
      <div className="mt-8"><Async loading={loading} error={error} onRetry={reload}>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => <li key={c.label}><Link href={localePath(locale, c.to)} className="card card-hover block p-5"><p className="font-heading text-4xl text-gold">{c.n}</p><p className="mt-2 text-sm text-muted">{c.label}</p></Link></li>)}
        </ul>
        <p className="mt-8 text-sm text-muted">Use the menu to edit your website text, services, FAQs, blog posts and images. Changes appear on the public site within a few seconds.</p>
      </Async></div>
    </div>
  );
}
