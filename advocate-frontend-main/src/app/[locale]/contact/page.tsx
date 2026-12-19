import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { isLocale, localePath } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { pagesDict } from '@/i18n/pages';
import { loc } from '@/lib/site';
import { getSiteContent } from '@/services/site';
import { PageHero } from '@/components/ui/page-hero';
import { Container } from '@/components/ui/container';
import { ButtonLink } from '@/components/ui/button';

type P = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: pagesDict[locale].contact.title } : {}; }
export default async function Page({ params }: P) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const t = pagesDict[locale].contact; const d = await getDictionary(locale); const s = (await getSiteContent()).settings;
  const address = loc(s?.address, locale);
  return (<><PageHero title={t.title} lead={t.lead} />
    <Container className="grid gap-6 py-10 sm:py-14 lg:grid-cols-2">
      <div className="card space-y-5 p-6 sm:p-8">
        <h2 className="text-fluid-h3 text-gold">{t.office}</h2>
        <p className="flex gap-3 text-muted"><MapPin aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" />{address || d.footer.addressPlaceholder}</p>
        <p className="flex gap-3 text-muted"><Phone aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" />{s?.phone ? <a className="hover:text-gold" href={`tel:${s.phone}`}>{s.phone}</a> : d.footer.phonePlaceholder}</p>
        <p className="flex gap-3 text-muted"><Mail aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" />{s?.email ? <a className="break-all hover:text-gold" href={`mailto:${s.email}`}>{s.email}</a> : d.footer.emailPlaceholder}</p>
        <ButtonLink href={localePath(locale, '/consultation')} className="w-full sm:w-auto">{d.common.bookConsultation}</ButtonLink>
      </div>
      <div role="img" aria-label={t.map} className="card flex min-h-64 items-center justify-center p-6 text-center text-sm text-muted">{t.map}</div>
    </Container></>);
}
