import type { Locale } from './config';

export interface PagesDict {
  about: { title: string; lead: string; sections: { h: string; p: string }[] };
  practice: { title: string; lead: string; ctaTitle: string; back: string };
  consult: { title: string; lead: string; fields: Record<'name' | 'phone' | 'email' | 'issue' | 'description' | 'contactMethod' | 'consent', string>;
    methods: Record<'phone' | 'email' | 'whatsapp', string>; consentText: string; submit: string; sending: string;
    successTitle: string; successBody: string; error: string; again: string; select: string;
    v: Record<'name' | 'phone' | 'email' | 'issue' | 'description' | 'consent', string> };
  contact: { title: string; lead: string; office: string; map: string };
  legal: Record<'privacy' | 'terms' | 'disclaimer', { title: string; sections: { h: string; p: string }[] }>;
}

const en: PagesDict = {
  about: { title: 'About the Advocate', lead: 'Placeholder profile — replace with verified details supplied by the advocate.',
    sections: [
      { h: 'Professional profile', p: '[Name] is a criminal law advocate. Enrolment details, bar council and court admissions will be added here. [Placeholder]' },
      { h: 'Experience and qualifications', p: 'Education, years in practice and notable roles will be listed here once verified. [Placeholder]' },
      { h: 'Practice philosophy', p: 'Careful preparation, honest advice and clear communication at every stage. [Placeholder]' },
    ] },
  practice: { title: 'Practice Areas', lead: 'Representation across every stage of a criminal matter.', ctaTitle: 'Discuss your matter', back: 'All practice areas' },
  consult: { title: 'Request a Consultation', lead: 'Share a brief summary. Submitting this form does not create an advocate–client relationship.',
    fields: { name: 'Full name', phone: 'Phone number', email: 'Email', issue: 'Legal issue', description: 'Brief description', contactMethod: 'Preferred contact method', consent: 'Consent' },
    methods: { phone: 'Phone call', email: 'Email', whatsapp: 'WhatsApp' },
    consentText: 'I understand this does not create an advocate–client relationship and I consent to being contacted about my request.',
    submit: 'Send request', sending: 'Sending…', successTitle: 'Request received', successBody: 'Thank you. You will be contacted using your preferred method. (Mock submission — no data was sent.)',
    error: 'Something went wrong. Please try again.', again: 'Submit another request', select: 'Select an issue',
    v: { name: 'Please enter your full name (min 2 characters).', phone: 'Enter a valid 10-digit mobile number.', email: 'Enter a valid email address.', issue: 'Please select a legal issue.', description: 'Please write at least 20 characters.', consent: 'Consent is required to proceed.' } },
  contact: { title: 'Contact', lead: 'Reach out to arrange a confidential discussion.', office: 'Office', map: 'Map placeholder — embed will be added later' },
  legal: {
    privacy: { title: 'Privacy Policy', sections: [
      { h: 'Information we collect', p: 'Only the details you choose to submit (such as name, phone, email and your message). [Placeholder policy]' },
      { h: 'How it is used', p: 'To respond to your request. We do not sell personal data. [Placeholder policy]' },
      { h: 'Documents', p: 'Share only what is necessary. Sensitive documents should be sent only after a consultation is confirmed. [Placeholder policy]' } ] },
    terms: { title: 'Terms of Use', sections: [
      { h: 'General information only', p: 'Website content is informational and may not reflect the latest law. [Placeholder terms]' },
      { h: 'No advocate–client relationship', p: 'Using this site or submitting a query does not create an advocate–client relationship. [Placeholder terms]' } ] },
    disclaimer: { title: 'Disclaimer', sections: [
      { h: 'Not legal advice', p: 'Nothing here is legal advice. Please obtain advice specific to your facts.' },
      { h: 'No solicitation', p: 'This website is not an advertisement or solicitation. [Confirm against applicable Bar Council rules]' } ] },
  },
};

const hi: PagesDict = {
  about: { title: 'अधिवक्ता के बारे में', lead: 'प्लेसहोल्डर प्रोफ़ाइल — अधिवक्ता द्वारा दी गई सत्यापित जानकारी से बदलें।',
    sections: [
      { h: 'व्यावसायिक परिचय', p: '[नाम] आपराधिक विधि के अधिवक्ता हैं। नामांकन, बार काउंसिल और न्यायालयों का विवरण यहाँ जोड़ा जाएगा। [प्लेसहोल्डर]' },
      { h: 'अनुभव और योग्यता', p: 'शिक्षा, प्रैक्टिस के वर्ष और प्रमुख भूमिकाएँ सत्यापन के बाद यहाँ दी जाएँगी। [प्लेसहोल्डर]' },
      { h: 'कार्य-दर्शन', p: 'हर चरण में सावधानीपूर्ण तैयारी, ईमानदार सलाह और स्पष्ट संवाद। [प्लेसहोल्डर]' },
    ] },
  practice: { title: 'कार्य क्षेत्र', lead: 'आपराधिक मामले के हर चरण में प्रतिनिधित्व।', ctaTitle: 'अपने मामले पर चर्चा करें', back: 'सभी कार्य क्षेत्र' },
  consult: { title: 'परामर्श का अनुरोध', lead: 'संक्षिप्त विवरण दें। यह फ़ॉर्म भेजने से अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता।',
    fields: { name: 'पूरा नाम', phone: 'फ़ोन नंबर', email: 'ईमेल', issue: 'कानूनी विषय', description: 'संक्षिप्त विवरण', contactMethod: 'पसंदीदा संपर्क माध्यम', consent: 'सहमति' },
    methods: { phone: 'फ़ोन कॉल', email: 'ईमेल', whatsapp: 'व्हाट्सऐप' },
    consentText: 'मैं समझता/समझती हूँ कि इससे अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता, और अपने अनुरोध के संबंध में संपर्क किए जाने की सहमति देता/देती हूँ।',
    submit: 'अनुरोध भेजें', sending: 'भेजा जा रहा है…', successTitle: 'अनुरोध प्राप्त हुआ', successBody: 'धन्यवाद। आपके पसंदीदा माध्यम से संपर्क किया जाएगा। (मॉक सबमिशन — कोई डेटा नहीं भेजा गया।)',
    error: 'कुछ गड़बड़ हो गई। कृपया फिर प्रयास करें।', again: 'एक और अनुरोध भेजें', select: 'विषय चुनें',
    v: { name: 'कृपया पूरा नाम लिखें (कम से कम 2 अक्षर)।', phone: 'सही 10 अंकों का मोबाइल नंबर दें।', email: 'सही ईमेल पता दें।', issue: 'कृपया कानूनी विषय चुनें।', description: 'कृपया कम से कम 20 अक्षर लिखें।', consent: 'आगे बढ़ने के लिए सहमति आवश्यक है।' } },
  contact: { title: 'संपर्क', lead: 'गोपनीय चर्चा तय करने के लिए संपर्क करें।', office: 'कार्यालय', map: 'मैप प्लेसहोल्डर — एम्बेड बाद में जोड़ा जाएगा' },
  legal: {
    privacy: { title: 'गोपनीयता नीति', sections: [
      { h: 'हम कौन-सी जानकारी लेते हैं', p: 'केवल वही जो आप स्वयं भेजते हैं (जैसे नाम, फ़ोन, ईमेल और संदेश)। [प्लेसहोल्डर नीति]' },
      { h: 'उपयोग', p: 'आपके अनुरोध का उत्तर देने के लिए। हम व्यक्तिगत डेटा बेचते नहीं हैं। [प्लेसहोल्डर नीति]' },
      { h: 'दस्तावेज़', p: 'केवल आवश्यक जानकारी साझा करें। संवेदनशील दस्तावेज़ परामर्श की पुष्टि के बाद ही भेजें। [प्लेसहोल्डर नीति]' } ] },
    terms: { title: 'उपयोग की शर्तें', sections: [
      { h: 'केवल सामान्य जानकारी', p: 'वेबसाइट की सामग्री सूचनात्मक है और नवीनतम कानून को प्रतिबिंबित न करे, यह संभव है। [प्लेसहोल्डर शर्तें]' },
      { h: 'अधिवक्ता–मुवक्किल संबंध नहीं', p: 'साइट का उपयोग या प्रश्न भेजने से अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता। [प्लेसहोल्डर शर्तें]' } ] },
    disclaimer: { title: 'अस्वीकरण', sections: [
      { h: 'कानूनी सलाह नहीं', p: 'यहाँ कुछ भी कानूनी सलाह नहीं है। अपने तथ्यों के अनुसार सलाह लें।' },
      { h: 'विज्ञापन/याचना नहीं', p: 'यह वेबसाइट विज्ञापन या याचना नहीं है। [लागू बार काउंसिल नियमों से मिलान करें]' } ] },
  },
};

export const pagesDict: Record<Locale, PagesDict> = { en, hi };
