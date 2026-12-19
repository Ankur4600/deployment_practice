import { Eye, Lock, MessageSquareText, Landmark } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { Section, SectionHeading } from '@/components/ui/container';

const icons = [Eye, MessageSquareText, Lock, Landmark];

export function WhyChoose({ dict }: { dict: Dictionary }) {
  const d = dict.home.why;
  return (
    <Section tone="surface" labelledBy="why-title">
      <SectionHeading id="why-title" eyebrow={d.eyebrow} title={d.title} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {d.items.map((item, i) => {
          const Icon = icons[i] ?? Eye;
          return (
            <li key={item.title} className="rounded-card border border-line bg-bg p-6">
              <Icon aria-hidden className="h-6 w-6 text-gold" />
              <h3 className="mt-4 text-fluid-h3">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
