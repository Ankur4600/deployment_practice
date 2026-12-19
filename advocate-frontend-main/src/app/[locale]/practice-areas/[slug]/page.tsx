import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, localePath } from '@/i18n/config';
import { pagesDict } from '@/i18n/pages';
import { loc } from '@/lib/site';
import { assetUrl } from '@/lib/api-client';
import { getPracticeArea } from '@/services/site';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { ButtonLink } from '@/components/ui/button';

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params; const a = await getPracticeArea(slug).catch(() => null);
  return isLocale(locale) && a ? { title: loc(a.title, locale), description: loc(a.summary, locale) } : {};
}
export default async function Page({ params }: P) {
  const { locale, slug } = await params; if (!isLocale(locale)) notFound();
  const a = await getPracticeArea(slug); if (!a) notFound();
  const t = pagesDict[locale].practice; const c = pagesDict[locale].consult;
  const paragraphs = loc(a.body, locale).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  return (<><PageHero title={loc(a.title, locale)} lead={loc(a.summary, locale)} />
    <Container className="max-w-3xl py-10 sm:py-14">
      {a.imageUrl && <img src={assetUrl(a.imageUrl)} alt="" loading="lazy" className="mb-8 aspect-[16/9] w-full rounded-lg border border-line object-cover" />}
      {paragraphs.length > 0
        ? <div className="space-y-5 text-base leading-relaxed text-ink/90 sm:text-lg">{paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        : <p className="text-sm italic text-muted">{locale === 'hi' ? 'विस्तृत जानकारी जल्द जोड़ी जाएगी।' : 'Detailed information will be added soon.'}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={`${localePath(locale, '/consultation')}?issue=${a.slug}`}>{c.title}</ButtonLink>
        <Link href={localePath(locale, '/practice-areas')} className="inline-flex min-h-12 items-center text-sm text-gold hover:underline">← {t.back}</Link>
      </div></Container></>);
}
