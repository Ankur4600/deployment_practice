import type { LocalizedText } from '@/types/common';

export interface FinderOption { label: LocalizedText; next: string }
export interface FinderNode {
  id: string; question?: LocalizedText; options?: FinderOption[];
  result?: { title: LocalizedText; info: LocalizedText; issueSlug: string };
}
const t = (en: string, hi: string): LocalizedText => ({ en, hi });
const info = t('General information only, not advice. A court or advocate will consider your specific facts, documents and timelines.', 'केवल सामान्य जानकारी, सलाह नहीं। न्यायालय या अधिवक्ता आपके विशिष्ट तथ्यों, दस्तावेज़ों और समय-सीमाओं पर विचार करेगा।');

// MOCK/STATIC CONTENT — may later come from GET /api/v1/problem-finder
export const finderStart = 'start';
export const finderNodes: Record<string, FinderNode> = {
  start: { id: 'start', question: t('What best describes your situation?', 'आपकी स्थिति सबसे अच्छी तरह क्या बताती है?'), options: [
    { label: t('Someone I know has been arrested', 'मेरे किसी परिचित को गिरफ़्तार किया गया है'), next: 'arrested' },
    { label: t('I fear arrest or an FIR may be registered', 'मुझे गिरफ़्तारी या एफ़आईआर दर्ज होने का डर है'), next: 'fear' },
    { label: t('I was cheated or targeted online', 'मेरे साथ ऑनलाइन धोखाधड़ी हुई है'), next: 'cyber' } ] },
  arrested: { id: 'arrested', question: t('Has the person already been produced before a court?', 'क्या व्यक्ति को न्यायालय में पेश किया जा चुका है?'), options: [
    { label: t('Yes', 'हाँ'), next: 'r-regular' }, { label: t('Not yet / not sure', 'अभी नहीं / पता नहीं'), next: 'r-regular' } ] },
  fear: { id: 'fear', question: t('Has an FIR already been registered?', 'क्या एफ़आईआर दर्ज हो चुकी है?'), options: [
    { label: t('Yes, an FIR exists', 'हाँ, एफ़आईआर दर्ज है'), next: 'r-anticipatory' }, { label: t('No, only a complaint or notice', 'नहीं, केवल शिकायत या नोटिस है'), next: 'r-fir' } ] },
  cyber: { id: 'cyber', question: t('Is money or personal data involved?', 'क्या पैसा या व्यक्तिगत डेटा शामिल है?'), options: [
    { label: t('Yes', 'हाँ'), next: 'r-cyber' }, { label: t('No / not sure', 'नहीं / पता नहीं'), next: 'r-cyber' } ] },
  'r-regular': { id: 'r-regular', result: { issueSlug: 'regular-bail', title: t('Bail after arrest may be relevant', 'गिरफ़्तारी के बाद जमानत प्रासंगिक हो सकती है'), info } },
  'r-anticipatory': { id: 'r-anticipatory', result: { issueSlug: 'anticipatory-bail', title: t('Anticipatory bail is commonly considered here', 'ऐसी स्थिति में अग्रिम जमानत पर अक्सर विचार किया जाता है'), info } },
  'r-fir': { id: 'r-fir', result: { issueSlug: 'fir-investigation', title: t('Guidance on notices and investigation may help', 'नोटिस और जाँच पर मार्गदर्शन उपयोगी हो सकता है'), info } },
  'r-cyber': { id: 'r-cyber', result: { issueSlug: 'cyber-crime', title: t('Cyber crime matters have specific reporting steps', 'साइबर अपराध मामलों में रिपोर्टिंग के विशेष चरण होते हैं'), info } },
};
