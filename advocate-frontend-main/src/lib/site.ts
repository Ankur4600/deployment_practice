import type { Locale } from '@/i18n/config';
import type { LegalPageContent } from '@/types/api';
import type { LocalizedText } from '@/types/common';

export const loc = (t: LocalizedText | undefined, locale: Locale, fallback = ''): string => t?.[locale] || t?.en || fallback;

export function legalView(c: LegalPageContent | undefined, fallback: { title: string; sections: { h: string; p: string }[] }, locale: Locale) {
  if (!c) return fallback;
  return { title: loc(c.title, locale, fallback.title), sections: c.sections.map((s) => ({ h: loc(s.h, locale), p: loc(s.p, locale) })) };
}
