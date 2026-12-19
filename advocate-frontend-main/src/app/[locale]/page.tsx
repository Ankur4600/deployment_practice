import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { loc } from '@/lib/site';
import { assetUrl } from '@/lib/api-client';
import { listPosts } from '@/services/blog';
import { getFaqs, getPracticeAreas, getSiteContent } from '@/services/site';
import { Hero } from '@/components/home/hero';
import { PracticePreview } from '@/components/home/practice-preview';
import { WhyChoose } from '@/components/home/why-choose';
import { Expertise } from '@/components/home/expertise';
import { ConsultCta } from '@/components/home/consult-cta';
import { InsightsPreview } from '@/components/home/insights-preview';
import { Faq } from '@/components/home/faq';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [dict, content, areas, faqs, posts] = await Promise.all([getDictionary(locale), getSiteContent(), getPracticeAreas(), getFaqs(), listPosts({ pageSize: 3 })]);
  const faqItems = faqs.length ? faqs.map((f) => ({ q: loc(f.question, locale), a: loc(f.answer, locale) })) : dict.home.faq.items;
  const s = content.settings;
  return (
    <>
      <Hero locale={locale} dict={dict} imageUrl={assetUrl(content.home?.heroImageUrl)} eyebrow={loc(s?.title, locale, dict.home.hero.eyebrow)}
        title={loc(content.home?.heroTitle, locale, dict.home.hero.title)} subtitle={loc(content.home?.heroSubtitle, locale, dict.home.hero.subtitle)} />
      <PracticePreview locale={locale} dict={dict} areas={areas} />
      <WhyChoose dict={dict} />
      <Expertise dict={dict} />
      <ConsultCta locale={locale} dict={dict} />
      <InsightsPreview locale={locale} dict={dict} posts={posts.items} />
      <Faq dict={dict} items={faqItems} />
    </>
  );
}
