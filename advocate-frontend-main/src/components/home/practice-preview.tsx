import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { localePath, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { loc } from '@/lib/site';
import type { PracticeAreaDto } from '@/types/api';
import { Section, SectionHeading } from '@/components/ui/container';
import { PracticeIcon } from '@/components/ui/practice-icon';

export function PracticePreview({ locale, dict, areas }: { locale: Locale; dict: Dictionary; areas: PracticeAreaDto[] }) {
  const d = dict.home.practice;
  if (areas.length === 0) return null;
  return (
    <Section labelledBy="practice-title">
      <SectionHeading id="practice-title" eyebrow={d.eyebrow} title={d.title} subtitle={d.subtitle} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {areas.slice(0, 9).map((area) => (
          <li key={area.id}>
            <Link href={localePath(locale, `/practice-areas/${area.slug}`)} className="card card-hover group flex h-full flex-col p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-soft text-gold"><PracticeIcon name={area.icon} className="h-5 w-5" /></span>
              <h3 className="mt-5 text-fluid-h3">{loc(area.title, locale)}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{loc(area.summary, locale)}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm text-gold">{dict.common.learnMore}<ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 text-center sm:mt-10">
        <Link href={localePath(locale, '/practice-areas')} className="inline-flex min-h-11 items-center text-sm font-semibold text-gold hover:underline">{dict.common.viewAll} →</Link>
      </div>
    </Section>
  );
}
