'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { localePath } from '@/i18n/config';
import { useLocale } from '@/i18n/locale-provider';
import { ui } from '@/i18n/ui-strings';
import type { UserRole } from '@/types/api';
import { useAuth } from './auth-provider';

/** UI-only guard for Phase 1. Real authorization is enforced by the backend in Phase 2 — hiding UI is never security. */
export function RequireAuth({ roles, children }: { roles?: UserRole[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const { locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = ui[locale].auth;
  useEffect(() => { if (ready && !user) router.replace(`${localePath(locale, '/login')}?next=${encodeURIComponent(pathname)}`); }, [ready, user, router, locale, pathname]);

  if (!ready || !user) return <p role="status" className="px-5 py-24 text-center text-muted">{t.checking}</p>;
  if (roles && !roles.includes(user.role)) {
    return (<div role="alert" className="mx-auto max-w-md px-5 py-24 text-center"><p className="text-muted">{t.denied}</p>
      <Link href={localePath(locale)} className="mt-4 inline-flex min-h-11 items-center text-gold hover:underline">←</Link></div>);
  }
  return <>{children}</>;
}
