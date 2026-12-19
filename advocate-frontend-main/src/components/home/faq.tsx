import { ChevronDown } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { Section, SectionHeading } from '@/components/ui/container';

export function Faq({ dict, items }: { dict: Dictionary; items: { q: string; a: string }[] }) {
  const d = dict.home.faq;
  if (items.length === 0) return null;
  return (
    <Section labelledBy="faq-title">
      <SectionHeading id="faq-title" eyebrow={d.eyebrow} title={d.title} align="center" />
      <div className="mx-auto max-w-3xl space-y-3">
        {items.map((item) => (
          <details key={item.q} className="card group open:border-gold/40">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-medium">
              <span>{item.q}</span>
              <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-gold transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
