import Link from 'next/link';
import { Mail, MapPin, Phone, Scale } from 'lucide-react';
import { mainNav } from '@/config/site';
import { localePath, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/en';
import { Container } from '@/components/ui/container';

export function Footer({ locale, dict, siteName, phone, email, address }: { locale: Locale; dict: Dictionary; siteName: string; phone?: string; email?: string; address?: string }) {
  const linkCls = 'inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-gold';
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <Scale aria-hidden className="h-6 w-6 text-gold" />
              <span className="font-heading text-lg">{siteName}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{dict.footer.tagline}</p>
          </div>
          <div>
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">{dict.footer.explore}</h2>
            <ul className="mt-4 space-y-1">
              {mainNav.map((n) => (
                <li key={n.key}><Link className={linkCls} href={localePath(locale, n.path)}>{dict.nav[n.key]}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">{dict.footer.legal}</h2>
            <ul className="mt-4 space-y-1">
              <li><Link className={linkCls} href={localePath(locale, '/privacy-policy')}>{dict.footer.privacy}</Link></li>
              <li><Link className={linkCls} href={localePath(locale, '/terms')}>{dict.footer.terms}</Link></li>
              <li><Link className={linkCls} href={localePath(locale, '/disclaimer')}>{dict.footer.disclaimer}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">{dict.footer.contact}</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex gap-3"><MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{address || dict.footer.addressPlaceholder}</li>
              <li className="flex gap-3"><Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{phone ? <a className="hover:text-gold" href={`tel:${phone}`}>{phone}</a> : dict.footer.phonePlaceholder}</li>
              <li className="flex gap-3"><Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{email ? <a className="break-all hover:text-gold" href={`mailto:${email}`}>{email}</a> : dict.footer.emailPlaceholder}</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-line pt-6">
          <p className="max-w-3xl text-xs leading-relaxed text-muted">{dict.footer.disclaimerShort}</p>
          <p className="mt-4 text-xs text-muted">© {new Date().getFullYear()} {siteName}. {dict.footer.rights}</p>
        </div>
      </Container>
    </footer>
  );
}
