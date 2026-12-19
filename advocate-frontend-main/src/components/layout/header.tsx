'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, Scale, X } from 'lucide-react';
import { mainNav } from '@/config/site';
import { localePath } from '@/i18n/config';
import { useLocale } from '@/i18n/locale-provider';
import { cn } from '@/lib/cn';
import { ButtonLink } from '@/components/ui/button';
import { LanguageSwitcher } from './language-switcher';

export function Header({ siteName, logoUrl }: { siteName: string; logoUrl?: string }) {
  const { locale, dict } = useLocale();
  const pathname = usePathname() ?? '';
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  const isActive = (path: string) => {
    const full = localePath(locale, path);
    return path === '/' ? pathname === full : pathname.startsWith(full);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-4 px-4 xs:px-5 sm:px-8 lg:h-20 lg:px-10">
        <Link href={localePath(locale)} className="flex min-h-11 items-center gap-2.5" aria-label={siteName}>
          {logoUrl ? <img src={logoUrl} alt="" className="h-8 w-8 rounded object-contain" /> : <Scale aria-hidden className="h-6 w-6 text-gold" />}
          <span className="font-heading text-lg tracking-wide text-ink">{siteName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {mainNav.map((item) => (
              <li key={item.key}>
                <Link href={localePath(locale, item.path)} aria-current={isActive(item.path) ? 'page' : undefined}
                  className={cn('text-sm transition-colors hover:text-gold', isActive(item.path) ? 'text-gold' : 'text-muted')}>
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <ButtonLink href={localePath(locale, '/consultation')} className="hidden min-h-11 xl:inline-flex">
            {dict.common.bookConsultation}
          </ButtonLink>
          <button ref={toggleRef} type="button" aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? dict.common.closeMenu : dict.common.openMenu}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:border-gold lg:hidden">
            {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-30 overflow-y-auto bg-bg px-4 pb-10 pt-6 xs:px-5 sm:px-8 lg:hidden">
          <nav aria-label="Mobile">
            <ul className="divide-y divide-line border-y border-line">
              {mainNav.map((item) => (
                <li key={item.key}>
                  <Link href={localePath(locale, item.path)} aria-current={isActive(item.path) ? 'page' : undefined}
                    className={cn('flex min-h-14 items-center font-heading text-xl', isActive(item.path) ? 'text-gold' : 'text-ink')}>
                    {dict.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 flex flex-col gap-3">
            <ButtonLink href={localePath(locale, '/consultation')}>{dict.common.bookConsultation}</ButtonLink>
            <ButtonLink href={localePath(locale, '/legal-query')} variant="outline">{dict.common.submitQuery}</ButtonLink>
            <ButtonLink href={localePath(locale, '/login')} variant="ghost">{dict.nav.login}</ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
