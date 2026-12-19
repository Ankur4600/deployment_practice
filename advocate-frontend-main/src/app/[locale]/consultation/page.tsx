import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { pagesDict } from '@/i18n/pages';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { getPracticeAreas } from '@/services/site';
import { ConsultationForm } from '@/components/forms/consultation-form';

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ issue?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params; return isLocale(locale) ? { title: pagesDict[locale].consult.title } : {};
}
export default async function Page({ params, searchParams }: P) {
  const { locale } = await params; const { issue } = await searchParams;
  if (!isLocale(locale)) notFound();
  const t = pagesDict[locale].consult; const areas = await getPracticeAreas();
  return (<><PageHero title={t.title} lead={t.lead} /><Container className="max-w-3xl py-10 sm:py-14"><ConsultationForm defaultIssue={issue} areas={areas} /></Container></>);
}
