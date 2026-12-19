import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { pagesDict } from '@/i18n/pages';
import { loc } from '@/lib/site';
import { getSiteContent } from '@/services/site';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: pagesDict[locale].about.title } : {}; }
export default async function Page({ params }: P) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const c = await getSiteContent(); const s = c.settings; const fb = pagesDict[locale].about;
  const paragraphs = loc(c.about?.body, locale).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const values = (s?.values ?? []).map((v) => loc(v, locale)).filter(Boolean);
  return (<><PageHero title={loc(c.about?.title, locale, fb.title)} lead={loc(s?.name, locale) ? `${loc(s?.name, locale)} — ${loc(s?.title, locale)}` : undefined} />
    <Container className="max-w-4xl space-y-6 py-10 sm:py-14">
      <section className="card p-6 sm:p-8"><div className="space-y-4 leading-relaxed text-muted">{paragraphs.length ? paragraphs.map((p) => <p key={p}>{p}</p>) : <p>{fb.lead}</p>}</div></section>
      {values.length > 0 && <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{values.map((v) => <li key={v} className="card p-4 text-center text-gold">{v}</li>)}</ul>}
    </Container></>);
}
