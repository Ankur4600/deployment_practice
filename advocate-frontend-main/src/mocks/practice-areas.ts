import type { LocalizedText } from '@/types/common';

export interface PracticeArea {
  id: string;
  slug: string;
  icon: string;
  title: LocalizedText;
  summary: LocalizedText;
}

// MOCK DATA — will be served by GET /api/v1/practice-areas
export const practiceAreas: PracticeArea[] = [
  { id: 'pa-1', slug: 'criminal-defence', icon: 'shield',
    title: { en: 'Criminal Defence', hi: 'आपराधिक बचाव' },
    summary: { en: 'Comprehensive defence strategy across all stages of a criminal case.', hi: 'आपराधिक मामले के हर चरण में व्यापक बचाव रणनीति।' } },
  { id: 'pa-2', slug: 'bail-matters', icon: 'key',
    title: { en: 'Bail Matters', hi: 'जमानत संबंधी मामले' },
    summary: { en: 'Timely, well-prepared applications for release from custody.', hi: 'हिरासत से रिहाई के लिए समय पर और सुव्यवस्थित आवेदन।' } },
  { id: 'pa-3', slug: 'anticipatory-bail', icon: 'lock',
    title: { en: 'Anticipatory Bail', hi: 'अग्रिम जमानत' },
    summary: { en: 'Protection against apprehended arrest, prepared on the facts of your case.', hi: 'संभावित गिरफ़्तारी से सुरक्षा, आपके मामले के तथ्यों के आधार पर।' } },
  { id: 'pa-4', slug: 'regular-bail', icon: 'scale',
    title: { en: 'Regular Bail', hi: 'नियमित जमानत' },
    summary: { en: 'Representation for bail after arrest before competent courts.', hi: 'गिरफ़्तारी के बाद सक्षम न्यायालयों में जमानत हेतु प्रतिनिधित्व।' } },
  { id: 'pa-5', slug: 'criminal-appeals', icon: 'gavel',
    title: { en: 'Criminal Appeals', hi: 'आपराधिक अपील' },
    summary: { en: 'Appeals, revisions and challenges to convictions and orders.', hi: 'दोषसिद्धि और आदेशों के विरुद्ध अपील व पुनरीक्षण।' } },
  { id: 'pa-6', slug: 'fir-investigation', icon: 'file-search',
    title: { en: 'FIR & Investigation Matters', hi: 'एफ़आईआर और जाँच संबंधी मामले' },
    summary: { en: 'Guidance on FIRs, notices and the investigation process.', hi: 'एफ़आईआर, नोटिस और जाँच प्रक्रिया पर मार्गदर्शन।' } },
  { id: 'pa-7', slug: 'ndps-matters', icon: 'pill',
    title: { en: 'NDPS Matters', hi: 'एनडीपीएस मामले' },
    summary: { en: 'Defence in matters under the Narcotic Drugs and Psychotropic Substances Act.', hi: 'स्वापक औषधि और मन:प्रभावी पदार्थ अधिनियम से जुड़े मामलों में बचाव।' } },
  { id: 'pa-8', slug: 'cyber-crime', icon: 'cpu',
    title: { en: 'Cyber Crime', hi: 'साइबर अपराध' },
    summary: { en: 'Representation in online fraud, data and digital-offence matters.', hi: 'ऑनलाइन धोखाधड़ी, डेटा और डिजिटल अपराधों में प्रतिनिधित्व।' } },
  { id: 'pa-9', slug: 'white-collar-crime', icon: 'briefcase',
    title: { en: 'White Collar Crime', hi: 'व्हाइट कॉलर अपराध' },
    summary: { en: 'Economic offence and financial-allegation matters handled with precision.', hi: 'आर्थिक अपराध और वित्तीय आरोपों के मामलों में सटीक पैरवी।' } },
  { id: 'pa-10', slug: 'trial-litigation', icon: 'file-text',
    title: { en: 'Trial & Litigation', hi: 'विचारण और मुकदमेबाज़ी' },
    summary: { en: 'Trial preparation, evidence analysis and courtroom advocacy.', hi: 'विचारण की तैयारी, साक्ष्य विश्लेषण और न्यायालय में पैरवी।' } },
];
