'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Languages } from 'lucide-react';
import { locales, LOCALE_COOKIE, type Locale } from '@/i18n/config';
import { useLocale } from '@/i18n/locale-provider';
import { cn } from '@/lib/cn';

const labels: Record<Locale, string> = { en: 'EN', hi: 'हिं' };
const names: Record<Locale, string> = { en: 'English', hi: 'हिन्दी' };

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, dict } = useLocale();
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/(en|hi)/, '') || '/';

  return (
    <div role="group" aria-label={dict.common.language}
      className={cn('inline-flex items-center rounded-full border border-line p-1', className)}>
      <Languages aria-hidden className="mx-1.5 h-4 w-4 text-gold" />
      {locales.map((l) => (
        <Link key={l} href={`/${l}${rest === '/' ? '' : rest}`} hrefLang={l} lang={l}
          aria-label={names[l]} aria-current={l === locale ? 'true' : undefined}
          onClick={() => { document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`; }}
          className={cn('inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors',
            l === locale ? 'bg-gold text-bg' : 'text-muted hover:text-ink')}>
          {labels[l]}
        </Link>
      ))}
    </div>
  );
}
