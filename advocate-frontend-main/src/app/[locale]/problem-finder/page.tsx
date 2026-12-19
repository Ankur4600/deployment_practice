import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { ProblemFinder } from '@/components/finder/problem-finder';

const L = { en: { title: 'Legal Problem Finder', lead: 'Answer a few questions to see general information relevant to your situation.' }, hi: { title: 'कानूनी समस्या खोजक', lead: 'कुछ प्रश्नों के उत्तर देकर अपनी स्थिति से जुड़ी सामान्य जानकारी देखें।' } };
type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: L[locale].title } : {}; }
export default async function Page({ params }: P) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  return (<><PageHero title={L[locale].title} lead={L[locale].lead} /><Container className="max-w-2xl py-10 sm:py-14"><ProblemFinder /></Container></>);
}
