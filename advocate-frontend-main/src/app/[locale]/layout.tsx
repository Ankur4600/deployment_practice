import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans_Devanagari, Playfair_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { LocaleProvider } from '@/i18n/locale-provider';
import { siteConfig } from '@/config/site';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { getSiteContent } from '@/services/site';
import { loc } from '@/lib/site';
import { assetUrl } from '@/lib/api-client';
import type { SiteContentMap } from '@/types/api';
import { AuthProvider } from '@/components/auth/auth-provider';

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', display: 'swap' });

export const viewport: Viewport = { themeColor: siteConfig.themeColor, width: 'device-width', initialScale: 1 };


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: dict.meta.siteName, template: `%s | ${siteConfig.name}` },
    description: dict.meta.description,
    alternates: { canonical: `/${locale}`, languages: { en: '/en', hi: '/hi' } },
    openGraph: { title: dict.meta.siteName, description: dict.meta.description, locale: locale === 'hi' ? 'hi_IN' : 'en_IN', type: 'website' },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l: Locale = locale;
  // Fetched in parallel. The shell degrades gracefully if the API is down; individual pages still show their own error.
  const [dict, content] = await Promise.all([getDictionary(l), getSiteContent().catch((): SiteContentMap => ({}))]);
  const st = content.settings;
  const siteName = loc(st?.name, l, siteConfig.name);

  return (
    <html lang={l} className={`${playfair.variable} ${inter.variable} ${devanagari.variable}`}>
      <body>
        <LocaleProvider locale={l} dict={dict}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-bg">
            {dict.common.skipToContent}
          </a>
          <AuthProvider>
          <Header siteName={siteName} logoUrl={assetUrl(st?.logoUrl)} />
          <main id="main">{children}</main>
          <Footer locale={l} dict={dict} siteName={siteName} phone={st?.phone} email={st?.email} address={loc(st?.address, l)} />
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
