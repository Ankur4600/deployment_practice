import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { pagesDict } from '@/i18n/pages';
import { legalView } from '@/lib/site';
import { getSiteContent } from '@/services/site';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: pagesDict[locale].legal.disclaimer.title } : {}; }
export default async function Page({ params }: P) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const t = legalView((await getSiteContent()).disclaimer, pagesDict[locale].legal.disclaimer, locale);
  return (<><PageHero title={t.title} /><Container className="max-w-3xl space-y-8 py-10 sm:py-14">
    {t.sections.map((s) => (<section key={s.h}><h2 className="text-fluid-h3 text-gold">{s.h}</h2><p className="mt-2 leading-relaxed text-muted">{s.p}</p></section>))}
  </Container></>);
}
