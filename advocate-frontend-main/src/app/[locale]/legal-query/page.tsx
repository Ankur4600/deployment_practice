import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { ui } from '@/i18n/ui-strings';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { getPracticeAreas } from '@/services/site';
import { LegalQueryForm } from '@/components/forms/legal-query-form';

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: ui[locale].query.title } : {}; }
export default async function Page({ params }: P) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const areas = await getPracticeAreas();
  return (<><PageHero title={ui[locale].query.title} lead={ui[locale].query.lead} /><Container className="max-w-3xl py-10 sm:py-14"><LegalQueryForm areas={areas} /></Container></>);
}
