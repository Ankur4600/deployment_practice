import { localePath, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

export function ConsultCta({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const d = dict.home.cta;
  return (
    <section aria-labelledby="cta-title" className="py-14 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-card border border-gold/40 bg-gradient-to-br from-surface to-bg px-6 py-12 text-center sm:px-12 sm:py-16">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(197,164,109,0.12),transparent_60%)]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 id="cta-title" className="text-fluid-h2">{d.title}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">{d.body}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={localePath(locale, '/consultation')}>{dict.common.bookConsultation}</ButtonLink>
              <ButtonLink href={localePath(locale, '/contact')} variant="outline">{dict.nav.contact}</ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
