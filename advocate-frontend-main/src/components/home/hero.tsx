import { ArrowRight } from 'lucide-react';
import { localePath, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

/** Decorative courtroom-inspired columns, kept at ~8% opacity. Replace with licensed photography later. */
function CourtroomBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(197,164,109,0.14),transparent_55%)]" />
      <svg className="absolute -right-10 bottom-0 h-[110%] w-auto text-gold opacity-[0.08] sm:right-0" viewBox="0 0 400 600" fill="none" stroke="currentColor" strokeWidth="1.5">
        {[40, 140, 240, 340].map((x) => (
          <g key={x}>
            <rect x={x} y="90" width="44" height="440" /><rect x={x - 8} y="70" width="60" height="20" /><rect x={x - 8} y="530" width="60" height="20" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={x + 11 * (i + 0.5)} y1="100" x2={x + 11 * (i + 0.5)} y2="520" />)}
          </g>
        ))}
        <path d="M0 70 L200 0 L400 70 Z" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg to-transparent" />
    </div>
  );
}

export function Hero({ locale, dict, title, subtitle, eyebrow, imageUrl }: { locale: Locale; dict: Dictionary; title: string; subtitle: string; eyebrow: string; imageUrl?: string }) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line">
      {imageUrl && <img src={imageUrl} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15" />}
      <CourtroomBackdrop />
      <Container className="relative py-14 sm:py-20 lg:py-28">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-gold">{eyebrow}</p>
        <h1 id="hero-title" className="max-w-3xl text-fluid-hero text-ink">{title}</h1>
        <div className="gold-rule mt-6" />
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={localePath(locale, '/consultation')}>{dict.common.bookConsultation}<ArrowRight aria-hidden className="h-4 w-4" /></ButtonLink>
          <ButtonLink href={localePath(locale, '/legal-query')} variant="outline">{dict.common.submitQuery}</ButtonLink>
        </div>
        <p className="mt-4 text-xs text-muted">{dict.home.hero.note}</p>
      </Container>
    </section>
  );
}
