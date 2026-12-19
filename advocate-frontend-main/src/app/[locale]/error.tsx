'use client';

import { useLocale } from '@/i18n/locale-provider';
import { ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';

const L = {
  en: { title: 'Something went wrong', network: 'We could not reach the server. Please check your connection and try again.', generic: 'An unexpected error occurred. Please try again in a moment.', retry: 'Try again' },
  hi: { title: 'कुछ गड़बड़ हो गई', network: 'सर्वर से संपर्क नहीं हो सका। कृपया अपना कनेक्शन जाँचें और फिर प्रयास करें।', generic: 'कोई अनपेक्षित त्रुटि हुई। कृपया थोड़ी देर बाद फिर प्रयास करें।', retry: 'फिर प्रयास करें' },
};

/** Route-level boundary: shows a calm message instead of a crash page. Technical details are never shown to visitors. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useLocale();
  const t = L[locale];
  const network = (error instanceof ApiError && error.isNetwork) || /Cannot reach the server/i.test(error.message);
  return (
    <div role="alert" className="mx-auto max-w-xl px-5 py-28 text-center">
      <h1 className="text-2xl">{t.title}</h1>
      <p className="mt-3 text-muted">{network ? t.network : t.generic}</p>
      <Button className="mt-8" onClick={reset}>{t.retry}</Button>
    </div>
  );
}
