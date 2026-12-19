import type { LocalizedText } from '@/types/common';

export interface InsightPreview {
  id: string; slug: string; category: LocalizedText; title: LocalizedText; excerpt: LocalizedText; readingMinutes: number;
}

// MOCK DATA — will be served by GET /api/v1/blog-posts
export const insightPreviews: InsightPreview[] = [
  { id: 'b-1', slug: 'understanding-anticipatory-bail', readingMinutes: 5,
    category: { en: 'Bail', hi: 'जमानत' },
    title: { en: 'Understanding anticipatory bail: a general overview', hi: 'अग्रिम जमानत को समझना: एक सामान्य परिचय' },
    excerpt: { en: 'A plain-language look at what anticipatory bail is and when people commonly consider it. [Placeholder article]', hi: 'अग्रिम जमानत क्या है और लोग इसे कब अपनाते हैं, इसकी सरल भाषा में जानकारी। [प्लेसहोल्डर लेख]' } },
  { id: 'b-2', slug: 'what-to-do-when-fir-is-registered', readingMinutes: 6,
    category: { en: 'FIR & Investigation', hi: 'एफ़आईआर और जाँच' },
    title: { en: 'When an FIR is registered: first things to understand', hi: 'जब एफ़आईआर दर्ज हो: सबसे पहले क्या समझें' },
    excerpt: { en: 'General information about the early stages of a criminal complaint. [Placeholder article]', hi: 'आपराधिक शिकायत के शुरुआती चरणों की सामान्य जानकारी। [प्लेसहोल्डर लेख]' } },
  { id: 'b-3', slug: 'cyber-crime-basics', readingMinutes: 4,
    category: { en: 'Cyber Crime', hi: 'साइबर अपराध' },
    title: { en: 'Cyber crime complaints: basic awareness', hi: 'साइबर अपराध की शिकायतें: बुनियादी जागरूकता' },
    excerpt: { en: 'An informational primer on reporting and responding to digital offences. [Placeholder article]', hi: 'डिजिटल अपराधों की रिपोर्टिंग और प्रतिक्रिया पर सूचनात्मक परिचय। [प्लेसहोल्डर लेख]' } },
];
