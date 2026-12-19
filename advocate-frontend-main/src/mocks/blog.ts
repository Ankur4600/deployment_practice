import type { BlogCategory, BlogPost } from '@/types/api';

const author = { name: 'Advocate [Name]', title: { en: 'Criminal Law Advocate', hi: 'आपराधिक विधि अधिवक्ता' } };
const note = { en: 'This is placeholder general information, not legal advice.', hi: 'यह प्लेसहोल्डर सामान्य जानकारी है, कानूनी सलाह नहीं।' };

// MOCK DATA — served later by GET /api/v1/blog-categories and /api/v1/blog-posts
export const blogCategories: BlogCategory[] = [
  { slug: 'bail', name: { en: 'Bail', hi: 'जमानत' } },
  { slug: 'fir-investigation', name: { en: 'FIR & Investigation', hi: 'एफ़आईआर और जाँच' } },
  { slug: 'cyber-crime', name: { en: 'Cyber Crime', hi: 'साइबर अपराध' } },
];

export const blogPosts: BlogPost[] = [
  { id: 'b-1', slug: 'understanding-anticipatory-bail', categorySlug: 'bail', readingMinutes: 5, publishedAt: '2026-01-10', author,
    title: { en: 'Understanding anticipatory bail: a general overview', hi: 'अग्रिम जमानत को समझना: एक सामान्य परिचय' },
    excerpt: { en: 'A plain-language look at what anticipatory bail is and when people commonly consider it.', hi: 'अग्रिम जमानत क्या है और लोग इसे कब अपनाते हैं, इसकी सरल भाषा में जानकारी।' },
    body: { en: ['Anticipatory bail is a legal remedy sought by a person who fears arrest in connection with an allegation. Whether it is suitable depends entirely on the facts and the court.', note.en],
            hi: ['अग्रिम जमानत वह उपाय है जिसे वह व्यक्ति माँगता है जिसे किसी आरोप के संबंध में गिरफ़्तारी की आशंका हो। यह उपयुक्त है या नहीं, यह पूरी तरह तथ्यों और न्यायालय पर निर्भर करता है।', note.hi] } },
  { id: 'b-2', slug: 'what-to-do-when-fir-is-registered', categorySlug: 'fir-investigation', readingMinutes: 6, publishedAt: '2026-02-02', author,
    title: { en: 'When an FIR is registered: first things to understand', hi: 'जब एफ़आईआर दर्ज हो: सबसे पहले क्या समझें' },
    excerpt: { en: 'General information about the early stages of a criminal complaint.', hi: 'आपराधिक शिकायत के शुरुआती चरणों की सामान्य जानकारी।' },
    body: { en: ['An FIR records information about an alleged offence and starts the investigation. Keeping calm and preserving documents are common first steps.', note.en],
            hi: ['एफ़आईआर किसी कथित अपराध की जानकारी दर्ज करती है और जाँच शुरू करती है। शांत रहना और दस्तावेज़ सुरक्षित रखना आम शुरुआती कदम हैं।', note.hi] } },
  { id: 'b-3', slug: 'cyber-crime-basics', categorySlug: 'cyber-crime', readingMinutes: 4, publishedAt: '2026-03-05', author,
    title: { en: 'Cyber crime complaints: basic awareness', hi: 'साइबर अपराध की शिकायतें: बुनियादी जागरूकता' },
    excerpt: { en: 'An informational primer on reporting and responding to digital offences.', hi: 'डिजिटल अपराधों की रिपोर्टिंग और प्रतिक्रिया पर सूचनात्मक परिचय।' },
    body: { en: ['Online fraud and digital offences are often reported through official cyber-crime channels. Save screenshots and transaction details early.', note.en],
            hi: ['ऑनलाइन धोखाधड़ी और डिजिटल अपराध अक्सर आधिकारिक साइबर-अपराध माध्यमों से रिपोर्ट किए जाते हैं। स्क्रीनशॉट और लेन-देन का विवरण जल्दी सुरक्षित करें।', note.hi] } },
  { id: 'b-4', slug: 'regular-bail-basics', categorySlug: 'bail', readingMinutes: 4, publishedAt: '2026-04-01', author,
    title: { en: 'Regular bail after arrest: what the process generally involves', hi: 'गिरफ़्तारी के बाद नियमित जमानत: प्रक्रिया में आम तौर पर क्या होता है' },
    excerpt: { en: 'A short, general explanation of bail applications after arrest.', hi: 'गिरफ़्तारी के बाद जमानत आवेदनों की संक्षिप्त सामान्य व्याख्या।' },
    body: { en: ['After arrest, a person may apply for bail before the competent court. The outcome depends on the offence, the facts and the court\u2019s assessment.', note.en],
            hi: ['गिरफ़्तारी के बाद व्यक्ति सक्षम न्यायालय में जमानत के लिए आवेदन कर सकता है। परिणाम अपराध, तथ्यों और न्यायालय के आकलन पर निर्भर करता है।', note.hi] } },
];
