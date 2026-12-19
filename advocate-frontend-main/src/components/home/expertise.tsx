import { Check } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { Section, SectionHeading } from '@/components/ui/container';

export function Expertise({ dict }: { dict: Dictionary }) {
  const d = dict.home.expertise;
  return (
    <Section labelledBy="expertise-title">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
        <div>
          <SectionHeading id="expertise-title" eyebrow={d.eyebrow} title={d.title} />
          <p className="-mt-4 text-base leading-relaxed text-muted sm:-mt-6">{d.body}</p>
          <p className="mt-4 text-xs italic text-muted">{dict.common.placeholderNote}</p>
        </div>
        <ul className="space-y-3">
          {d.points.map((p) => (
            <li key={p} className="card flex items-center gap-4 px-5 py-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold"><Check aria-hidden className="h-4 w-4" /></span>
              <span className="text-sm sm:text-base">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
