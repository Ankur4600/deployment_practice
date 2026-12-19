'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Gavel, HelpCircle, Home, Inbox, KeyRound, LayoutDashboard, LogOut, Menu, Newspaper, ScrollText, X, type LucideIcon } from 'lucide-react';
import { localePath } from '@/i18n/config';
import { useLocale } from '@/i18n/locale-provider';
import { cn } from '@/lib/cn';
import { logout } from '@/services/auth';
import { useAuth } from '@/components/auth/auth-provider';

const NAV: { path: string; en: string; hi: string; icon: LucideIcon }[] = [
  { path: '/admin', en: 'Overview', hi: 'सारांश', icon: LayoutDashboard },
  { path: '/admin/inbox', en: 'Inbox', hi: 'अनुरोध', icon: Inbox },
  { path: '/admin/site', en: 'Site & Home', hi: 'साइट और होम', icon: Home },
  { path: '/admin/services', en: 'Services', hi: 'सेवाएँ', icon: Gavel },
  { path: '/admin/faqs', en: 'FAQs', hi: 'प्रश्नोत्तर', icon: HelpCircle },
  { path: '/admin/blog', en: 'Blog', hi: 'ब्लॉग', icon: Newspaper },
  { path: '/admin/legal', en: 'Legal Pages', hi: 'विधिक पृष्ठ', icon: ScrollText },
  { path: '/admin/account', en: 'Account', hi: 'खाता', icon: KeyRound },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { locale } = useLocale(); const pathname = usePathname() ?? ''; const router = useRouter(); const { user, setSession } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  const active = (p: string) => (p === '/admin' ? pathname === localePath(locale, p) : pathname.startsWith(localePath(locale, p)));
  const signOut = async () => { await logout(); setSession(null); router.push(localePath(locale, '/login')); };

  const links = (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {NAV.map(({ path, en, hi, icon: Icon }) => (
        <Link key={path} href={localePath(locale, path)} aria-current={active(path) ? 'page' : undefined}
          className={cn('flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors', active(path) ? 'bg-gold-soft text-gold' : 'text-muted hover:bg-white/5 hover:text-ink')}>
          <Icon aria-hidden className="h-4 w-4 shrink-0" />{locale === 'hi' ? hi : en}
        </Link>
      ))}
      <button type="button" onClick={signOut} className="mt-4 flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm text-muted hover:bg-white/5 hover:text-ink"><LogOut aria-hidden className="h-4 w-4" />{locale === 'hi' ? 'साइन आउट' : 'Sign out'}</button>
    </nav>
  );
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-6 xs:px-5 sm:px-8 lg:flex-row lg:gap-10 lg:px-10 lg:py-10">
      <div className="flex items-center justify-between lg:hidden">
        <p className="text-sm text-muted">{user?.email}</p>
        <button type="button" aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen((v) => !v)} className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm">{open ? <X aria-hidden className="h-4 w-4" /> : <Menu aria-hidden className="h-4 w-4" />}Menu</button>
      </div>
      {open && <div id="admin-menu" className="card p-3 lg:hidden">{links}</div>}
      <aside className="hidden w-56 shrink-0 lg:block"><div className="sticky top-24"><p className="mb-4 truncate px-3 text-xs text-muted">{user?.email}</p>{links}</div></aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
