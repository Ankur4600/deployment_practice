/* Seed. Admin credentials come ONLY from env (never from source). Run once: npm run seed
   Everything seeded here is editable afterwards from the admin dashboard / admin APIs. */
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const db = new PrismaClient();
const t = (en: string, hi: string) => ({ en, hi });

// [slug, icon, titleEn, titleHi, summaryEn, summaryHi] — from the client's services catalogue
const services: [string, string, string, string, string, string][] = [
  ['contract-drafting', 'file-text', 'National & International Contract Drafting', 'राष्ट्रीय और अंतर्राष्ट्रीय अनुबंध प्रारूपण', 'Drafting and review of contracts for domestic and international dealings.', 'घरेलू और अंतर्राष्ट्रीय लेन-देन के लिए अनुबंधों का प्रारूपण और समीक्षा।'],
  ['intellectual-property', 'copyright', 'Intellectual Property Law Matters', 'बौद्धिक संपदा कानून संबंधी मामले', 'Trademark, copyright and patent matters.', 'ट्रेडमार्क, कॉपीराइट और पेटेंट संबंधी मामले।'],
  ['banking-law', 'landmark', 'Banking Law Matters', 'बैंकिंग कानून संबंधी मामले', 'Legal assistance in banking and finance-related matters.', 'बैंकिंग और वित्त से जुड़े मामलों में कानूनी सहायता।'],
  ['legal-research', 'search', 'Legal Research', 'कानूनी शोध', 'Research on statutes, case law and legal questions.', 'कानूनों, निर्णयों और कानूनी प्रश्नों पर शोध।'],
  ['career-counselling', 'graduation-cap', 'Career Counselling in Legal Field', 'विधि क्षेत्र में करियर परामर्श', 'Guidance for students and professionals planning a career in law.', 'विधि में करियर बनाने वाले विद्यार्थियों और पेशेवरों के लिए मार्गदर्शन।'],
  ['legal-compliance', 'clipboard-check', 'Legal Compliance Services', 'विधिक अनुपालन सेवाएँ', 'Support in meeting legal and regulatory requirements.', 'कानूनी और नियामक आवश्यकताओं के अनुपालन में सहायता।'],
  ['startup-msme', 'building', 'Legal Guidance to Start-ups, Companies, MSME etc.', 'स्टार्ट-अप, कंपनियों, एमएसएमई आदि के लिए कानूनी मार्गदर्शन', 'Practical legal guidance for businesses at every stage.', 'हर चरण पर व्यवसायों के लिए व्यावहारिक कानूनी मार्गदर्शन।'],
  ['civil-criminal-matters', 'scale', 'Civil & Criminal Matters', 'दीवानी और आपराधिक मामले', 'Representation in civil and criminal proceedings.', 'दीवानी और आपराधिक कार्यवाहियों में प्रतिनिधित्व।'],
  ['family-law', 'users', 'Family Law Matters', 'पारिवारिक कानून संबंधी मामले', 'Legal assistance in family-related disputes and matters.', 'पारिवारिक विवादों और मामलों में कानूनी सहायता।'],
];

const legal = (title: [string, string], sections: [[string, string], [string, string]][]) => ({ title: t(...title), sections: sections.map(([h, p]) => ({ h: t(...h), p: t(...p) })) });
const content: Record<string, unknown> = {
  settings: {
    name: t('Anupam Dwivedi', 'अनुपम द्विवेदी'), title: t('High Court Advocate', 'उच्च न्यायालय अधिवक्ता'), tagline: t('Your Trusted Legal Partner', 'आपका विश्वसनीय कानूनी साथी'),
    values: [t('Integrity', 'ईमानदारी'), t('Knowledge', 'ज्ञान'), t('Commitment', 'प्रतिबद्धता'), t('Results', 'परिणाम')],
    phone: '7755876395', email: 'aanupamdubey96@gmail.com', address: t('', ''), mapUrl: '', social: {},
  },
  home: {
    heroTitle: t('Your Trusted Legal Partner', 'आपका विश्वसनीय कानूनी साथी'),
    heroSubtitle: t('Providing reliable, result-oriented and practical legal solutions tailored to your personal, business and professional needs.', 'आपकी व्यक्तिगत, व्यावसायिक और पेशेवर आवश्यकताओं के अनुरूप विश्वसनीय, परिणामोन्मुखी और व्यावहारिक कानूनी समाधान।'),
  },
  about: { title: t('About the Advocate', 'अधिवक्ता के बारे में'), body: t('[To be added by the advocate from the admin dashboard]', '[अधिवक्ता द्वारा एडमिन डैशबोर्ड से जोड़ा जाएगा]') },
  privacy: legal(['Privacy Policy', 'गोपनीयता नीति'], [[['Information we collect', 'हम कौन-सी जानकारी लेते हैं'], ['Only what you choose to submit. [Placeholder]', 'केवल वही जो आप भेजते हैं। [प्लेसहोल्डर]']], [['How it is used', 'उपयोग'], ['To respond to your request. [Placeholder]', 'आपके अनुरोध का उत्तर देने के लिए। [प्लेसहोल्डर]']]]),
  terms: legal(['Terms of Use', 'उपयोग की शर्तें'], [[['General information only', 'केवल सामान्य जानकारी'], ['Content is informational. [Placeholder]', 'सामग्री सूचनात्मक है। [प्लेसहोल्डर]']], [['No advocate–client relationship', 'अधिवक्ता–मुवक्किल संबंध नहीं'], ['Using this site does not create one. [Placeholder]', 'साइट के उपयोग से यह संबंध स्थापित नहीं होता। [प्लेसहोल्डर]']]]),
  disclaimer: legal(['Disclaimer', 'अस्वीकरण'], [[['Not legal advice', 'कानूनी सलाह नहीं'], ['Nothing here is legal advice.', 'यहाँ कुछ भी कानूनी सलाह नहीं है।']], [['No solicitation', 'याचना नहीं'], ['[Confirm against applicable Bar Council rules]', '[लागू बार काउंसिल नियमों से मिलान करें]']]]),
};

const faqs: [string, string, string, string][] = [
  ['Does submitting a query make you my advocate?', 'क्या प्रश्न भेजने से आप मेरे अधिवक्ता बन जाते हैं?', 'No. Submitting a query or consultation request does not by itself create an advocate–client relationship.', 'नहीं। प्रश्न या परामर्श अनुरोध भेजने मात्र से अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता।'],
  ['Is the information on this website legal advice?', 'क्या इस वेबसाइट की जानकारी कानूनी सलाह है?', 'No. Content here is general information. Every case depends on its own facts.', 'नहीं। यहाँ की सामग्री सामान्य जानकारी है। हर मामला अपने तथ्यों पर निर्भर करता है।'],
  ['Can I contact you in Hindi?', 'क्या मैं हिंदी में संपर्क कर सकता/सकती हूँ?', 'Yes. This website and consultations support both English and Hindi.', 'हाँ। यह वेबसाइट और परामर्श अंग्रेज़ी तथा हिंदी दोनों में उपलब्ध हैं।'],
];

async function main() {
  const prod = process.env.NODE_ENV === 'production';
  const email = process.env.SEED_ADMIN_EMAIL; const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the admin.');
  if (password.length < (prod ? 12 : 8)) throw new Error(`SEED_ADMIN_PASSWORD too short (min ${prod ? 12 : 8}).`);
  if (!prod) console.warn('[dev] Weak seed passwords are allowed in development only. Change it before going live.');
  await db.user.upsert({ where: { email: email.toLowerCase() }, update: {}, create: { name: 'Anupam Dwivedi', email: email.toLowerCase(), passwordHash: await argon2.hash(password, { type: argon2.argon2id }), role: 'ADMIN', emailVerified: true, preferences: { create: {} } } });
  for (const [i, s] of services.entries()) await db.practiceArea.upsert({ where: { slug: s[0] }, update: {}, create: { slug: s[0], icon: s[1], titleEn: s[2], titleHi: s[3], summaryEn: s[4], summaryHi: s[5], sortOrder: i } });
  for (const [key, value] of Object.entries(content)) await db.siteContent.upsert({ where: { key }, update: {}, create: { key, value: value as object } });
  if ((await db.faqItem.count()) === 0) for (const [i, f] of faqs.entries()) await db.faqItem.create({ data: { questionEn: f[0], questionHi: f[1], answerEn: f[2], answerHi: f[3], sortOrder: i } });
  for (const c of [['legal-updates', 'Legal Updates', 'कानूनी अपडेट'], ['guidance', 'Guidance', 'मार्गदर्शन']] as const) await db.blogCategory.upsert({ where: { slug: c[0] }, update: {}, create: { slug: c[0], nameEn: c[1], nameHi: c[2] } });
  console.log('Seed complete.');
}
main().finally(() => db.$disconnect());
