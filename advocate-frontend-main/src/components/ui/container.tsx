import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-content px-4 xs:px-5 sm:px-8 lg:px-10', className)}>{children}</div>;
}

export function Section({ children, className, id, tone = 'base', labelledBy }:
  { children: ReactNode; className?: string; id?: string; tone?: 'base' | 'surface'; labelledBy?: string }) {
  return (
    <section id={id} aria-labelledby={labelledBy}
      className={cn('py-14 sm:py-20 lg:py-28', tone === 'surface' && 'border-y border-line bg-surface/60', className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, id, align = 'left' }:
  { eyebrow: string; title: string; subtitle?: string; id?: string; align?: 'left' | 'center' }) {
  return (
    <div className={cn('mb-10 max-w-2xl sm:mb-14', align === 'center' && 'mx-auto text-center')}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">{eyebrow}</p>
      <h2 id={id} className="text-fluid-h2 text-ink">{title}</h2>
      <div className={cn('gold-rule mt-5', align === 'center' && 'mx-auto')} />
      {subtitle && <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>}
    </div>
  );
}
