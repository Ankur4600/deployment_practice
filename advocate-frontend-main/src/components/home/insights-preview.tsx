import Link from 'next/link';
import { localePath, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/en';
import type { BlogPost } from '@/types/api';
import { Section, SectionHeading } from '@/components/ui/container';

export function InsightsPreview({ locale, dict, posts }: { locale: Locale; dict: Dictionary; posts: BlogPost[] }) {
  const d = dict.home.insights;
  if (posts.length === 0) return null;
  return (
    <Section tone="surface" labelledBy="insights-title">
      <SectionHeading id="insights-title" eyebrow={d.eyebrow} title={d.title} subtitle={d.subtitle} />
      <ul className="grid gap-4 md:grid-cols-3 lg:gap-5">
        {posts.map((post) => (
          <li key={post.id}>
            <article className="card card-hover relative flex h-full flex-col bg-bg p-6">
              <h3 className="text-fluid-h3"><Link href={localePath(locale, `/insights/${post.slug}`)} className="after:absolute after:inset-0 hover:text-gold">{post.title[locale]}</Link></h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{post.excerpt[locale]}</p>
              <p className="mt-5 text-xs text-muted">{post.readingMinutes} {dict.common.minRead}</p>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}
