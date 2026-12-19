import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Search } from 'lucide-react';
import { isLocale, localePath } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { listCategories, listPosts } from '@/services/blog';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { cn } from '@/lib/cn';
import { assetUrl } from '@/lib/api-client';

const L = {
  en: { title: 'Legal Insights', lead: 'Plain-language, general information on criminal law — not legal advice.', all: 'All', search: 'Search articles', go: 'Search', none: 'No articles match your search.', reset: 'Clear filters' },
  hi: { title: 'विधिक लेख', lead: 'आपराधिक विधि पर सरल भाषा में सामान्य जानकारी — कानूनी सलाह नहीं।', all: 'सभी', search: 'लेख खोजें', go: 'खोजें', none: 'आपकी खोज से कोई लेख नहीं मिला।', reset: 'फ़िल्टर हटाएँ' },
};
type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; category?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params; return isLocale(locale) ? { title: L[locale].title } : {};
}
export default async function Page({ params, searchParams }: P) {
  const { locale } = await params; const { q, category } = await searchParams;
  if (!isLocale(locale)) notFound();
  const t = L[locale]; const d = await getDictionary(locale);
  const [{ items }, cats] = await Promise.all([listPosts({ q, category }), listCategories()]);
  const chip = (active: boolean) => cn('inline-flex min-h-11 items-center rounded-full border px-4 text-sm', active ? 'border-gold bg-gold text-bg' : 'border-line text-muted hover:border-gold hover:text-ink');
  const base = localePath(locale, '/insights');
  return (<><PageHero title={t.title} lead={t.lead} />
    <Container className="py-10 sm:py-14">
      <form action={base} role="search" className="mb-6 flex flex-col gap-3 sm:flex-row">
        {category && <input type="hidden" name="category" value={category} />}
        <label htmlFor="q" className="sr-only">{t.search}</label>
        <input id="q" name="q" defaultValue={q} placeholder={t.search} className="min-h-12 flex-1 rounded-lg border border-line bg-bg px-4 text-base placeholder:text-muted/60 focus:border-gold" />
        <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-bg"><Search aria-hidden className="h-4 w-4" />{t.go}</button>
      </form>
      <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
        <Link href={base} className={chip(!category)}>{t.all}</Link>
        {cats.map((c) => <Link key={c.slug} href={`${base}?category=${c.slug}`} className={chip(category === c.slug)}>{c.name[locale]}</Link>)}
      </nav>
      {items.length === 0 ? (
        <div className="card p-10 text-center"><p className="text-muted">{t.none}</p><Link href={base} className="mt-4 inline-flex min-h-11 items-center text-gold hover:underline">{t.reset}</Link></div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {items.map((p) => (
            <li key={p.id}><article className="card card-hover relative flex h-full flex-col p-6">
              {p.coverUrl && <img src={assetUrl(p.coverUrl)} alt="" loading="lazy" className="mb-5 aspect-[16/9] w-full rounded-lg border border-line object-cover" />}
              <p className="text-xs uppercase tracking-[0.18em] text-gold">{cats.find((c) => c.slug === p.categorySlug)?.name[locale]}</p>
              <h2 className="mt-3 text-fluid-h3"><Link href={localePath(locale, `/insights/${p.slug}`)} className="after:absolute after:inset-0 hover:text-gold">{p.title[locale]}</Link></h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.excerpt[locale]}</p>
              <p className="mt-5 text-xs text-muted">{p.readingMinutes} {d.common.minRead}</p>
            </article></li>))}
        </ul>)}
    </Container></>);
}
