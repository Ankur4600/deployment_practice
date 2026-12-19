import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale } from '@/i18n/config';
import { ui } from '@/i18n/ui-strings';
import { VerifyPanel } from '@/components/auth/auth-forms';

type P = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | undefined>> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { locale } = await params; return isLocale(locale) ? { title: ui[locale].auth.verifyTitle, robots: { index: false } } : {}; }
export default async function Page({ params, searchParams }: P) {
  const { locale } = await params; const sp = await searchParams; if (!isLocale(locale)) notFound();
  return <VerifyPanel email={sp.email} />;
}
