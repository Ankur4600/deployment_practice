import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, localePath } from '@/i18n/config';
import { pagesDict } from '@/i18n/pages';
import { loc } from '@/lib/site';
import { assetUrl } from '@/lib/api-client';
import { getPracticeAreas } from '@/services/site';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { PracticeIcon } from '@/components/ui/practice-icon';

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: pagesDict[locale].practice.title } : {}; }
export default async function Page({ params }: P) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const t = pagesDict[locale].practice; const areas = await getPracticeAreas();
  return (<><PageHero title={t.title} lead={t.lead} />
    <Container className="py-10 sm:py-14"><ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {areas.map((a) => (<li key={a.id}><Link href={localePath(locale, `/practice-areas/${a.slug}`)} className="card card-hover flex h-full flex-col p-6">
        {a.imageUrl && <img src={assetUrl(a.imageUrl)} alt="" loading="lazy" className="mb-5 aspect-[16/9] w-full rounded-lg border border-line object-cover" />}
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-soft text-gold"><PracticeIcon name={a.icon} className="h-5 w-5" /></span>
        <h2 className="mt-5 text-fluid-h3">{loc(a.title, locale)}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{loc(a.summary, locale)}</p></Link></li>))}
    </ul></Container></>);
}
