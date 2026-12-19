import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, localePath } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { assetUrl } from '@/lib/api-client';
import { getPost, getRelatedPosts, listCategories } from '@/services/blog';
import { Container } from '@/components/ui/container';
import { ButtonLink } from '@/components/ui/button';

const L = {
  en: { back: '← All insights', by: 'By', related: 'Related articles', disclaimer: 'General information only. Not legal advice; no advocate–client relationship is created.', cta: 'Discuss your matter' },
  hi: { back: '← सभी लेख', by: 'लेखक:', related: 'संबंधित लेख', disclaimer: 'केवल सामान्य जानकारी। कानूनी सलाह नहीं; अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता।', cta: 'अपने मामले पर चर्चा करें' },
};
type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params; const p = await getPost(slug);
  return isLocale(locale) && p ? { title: p.title[locale], description: p.excerpt[locale], alternates: { canonical: `/${locale}/insights/${slug}` } } : {};
}
export default async function Page({ params }: P) {
  const { locale, slug } = await params; if (!isLocale(locale)) notFound();
  const post = await getPost(slug); if (!post) notFound();
  const [related, cats, d] = await Promise.all([getRelatedPosts(slug), listCategories(), getDictionary(locale)]);
  const t = L[locale]; const cat = cats.find((c) => c.slug === post.categorySlug);
  const date = new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'long' }).format(new Date(post.publishedAt));
  return (<Container className="max-w-3xl py-10 sm:py-16">
    <Link href={localePath(locale, '/insights')} className="inline-flex min-h-11 items-center text-sm text-gold hover:underline">{t.back}</Link>
    <article>
      <header className="mt-4">
        <p className="text-xs uppercase tracking-[0.2em] text-gold">{cat?.name[locale]}</p>
        <h1 className="mt-3 text-[clamp(1.75rem,1.2rem+2.4vw,3rem)] leading-tight">{post.title[locale]}</h1>
        <p className="mt-4 text-sm text-muted">{t.by} {post.author.name}, {post.author.title[locale]} · <time dateTime={post.publishedAt}>{date}</time> · {post.readingMinutes} {d.common.minRead}</p>
        <div className="gold-rule mt-5" />
      </header>
      {post.coverUrl && <img src={assetUrl(post.coverUrl)} alt="" loading="lazy" className="mt-8 aspect-[16/9] w-full rounded-lg border border-line object-cover" />}
      <div className="mt-8 space-y-5 text-base leading-relaxed text-ink/90 sm:text-lg">{post.body[locale].map((para) => <p key={para}>{para}</p>)}</div>
    </article>
    <p className="mt-10 rounded-card border border-line bg-surface p-4 text-sm text-muted">{t.disclaimer}</p>
    <ButtonLink href={localePath(locale, '/consultation')} className="mt-6 w-full sm:w-auto">{t.cta}</ButtonLink>
    {related.length > 0 && <section aria-labelledby="rel" className="mt-14"><h2 id="rel" className="text-fluid-h3 text-gold">{t.related}</h2>
      <ul className="mt-4 grid gap-3">{related.map((r) => <li key={r.id}><Link href={localePath(locale, `/insights/${r.slug}`)} className="card card-hover block p-4 hover:text-gold">{r.title[locale]}</Link></li>)}</ul></section>}
  </Container>);
}
