import type { Locale } from '@/i18n/config';

/** Content that will be managed dynamically (admin-editable) in both languages. */
export type LocalizedText = Record<Locale, string>;
