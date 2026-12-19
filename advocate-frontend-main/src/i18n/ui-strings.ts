import type { Locale } from './config';

const en = {
  auth: {
    email: 'Email', password: 'Password', name: 'Full name', confirm: 'Confirm password', show: 'Show', hide: 'Hide',
    loginTitle: 'Sign in', loginLead: 'Access your account.', loginBtn: 'Sign in', forgot: 'Forgot password?', noAcct: 'No account?', register: 'Create one',
    regTitle: 'Create account', regLead: 'Register to track requests and access learning content.', regBtn: 'Create account', haveAcct: 'Already registered?', signIn: 'Sign in',
    regConsent: 'I agree to the Terms of Use and Privacy Policy.', pwHint: 'At least 8 characters, with letters and numbers.',
    forgotTitle: 'Reset your password', forgotLead: 'Enter your email and we will send reset instructions.', forgotBtn: 'Send reset link',
    forgotDone: 'If an account exists for that email, reset instructions have been sent. (Mock — nothing was sent.)',
    resetTitle: 'Choose a new password', resetLead: 'Enter a new password for your account.', resetBtn: 'Update password', resetDone: 'Your password was updated. You can now sign in.',
    verifyTitle: 'Verify your email', verifyLead: 'We sent a verification link to your email.', verifyBtn: 'Simulate clicking the link', resend: 'Resend email', resent: 'Verification email resent (mock).', verified: 'Email verified. You can now sign in.',
    mockNote: 'Demo mode: no real authentication. Use any valid email; "admin@…" opens the admin area, "student@…" the student area.',
    error: 'Something went wrong. Please try again.', loading: 'Please wait…', loggedAs: 'Signed in as', logout: 'Sign out', toLogin: 'Go to sign in', denied: 'You do not have access to this area.', checking: 'Checking access…',
    v: { email: 'Enter a valid email address.', password: 'Use at least 8 characters with letters and numbers.', name: 'Please enter your full name.', match: 'Passwords do not match.', consent: 'You must agree to continue.' },
  },
  query: {
    title: 'Submit a Legal Query', lead: 'Describe your question. Submitting it does not create an advocate–client relationship.',
    name: 'Full name', email: 'Email', phone: 'Phone (optional)', issue: 'Legal issue', select: 'Select an issue', other: 'Other', question: 'Your question',
    attach: 'Attachments (optional)', choose: 'Choose files', limits: 'Allowed: PDF, JPG, PNG, DOCX · up to {n} files · {s} each',
    remove: 'Remove', privTitle: 'Privacy of your documents', priv: 'Files are sent over an encrypted connection and kept in private storage, never on public links. Upload only what is necessary and avoid originals of sensitive IDs.',
    consent: 'I understand this does not create an advocate–client relationship and I consent to being contacted about my query.',
    submit: 'Submit query', sending: 'Submitting…', okTitle: 'Query received', ok: 'Thank you. We will review your query and respond. (Mock submission — nothing was sent.)', files: 'file(s) attached', partial: 'Your query was received, but these files could not be uploaded:', again: 'Submit another query', error: 'Something went wrong. Please try again.',
    problems: { type: 'is not an allowed file type.', size: 'is larger than the size limit.', count: 'Maximum number of files reached.', duplicate: 'was already added.' },
    v: { name: 'Please enter your full name.', email: 'Enter a valid email address.', phone: 'Enter a valid 10-digit mobile number.', issue: 'Please select a legal issue.', question: 'Please write at least 20 characters.', consent: 'Consent is required to proceed.' },
  },
};
const hi: typeof en = {
  auth: {
    email: 'ईमेल', password: 'पासवर्ड', name: 'पूरा नाम', confirm: 'पासवर्ड की पुष्टि करें', show: 'दिखाएँ', hide: 'छिपाएँ',
    loginTitle: 'साइन इन', loginLead: 'अपने खाते में प्रवेश करें।', loginBtn: 'साइन इन करें', forgot: 'पासवर्ड भूल गए?', noAcct: 'खाता नहीं है?', register: 'नया खाता बनाएँ',
    regTitle: 'खाता बनाएँ', regLead: 'अनुरोध ट्रैक करने और सीखने की सामग्री के लिए पंजीकरण करें।', regBtn: 'खाता बनाएँ', haveAcct: 'पहले से पंजीकृत हैं?', signIn: 'साइन इन करें',
    regConsent: 'मैं उपयोग की शर्तों और गोपनीयता नीति से सहमत हूँ।', pwHint: 'कम से कम 8 अक्षर, जिनमें अक्षर और अंक हों।',
    forgotTitle: 'पासवर्ड रीसेट करें', forgotLead: 'अपना ईमेल दें, हम रीसेट निर्देश भेजेंगे।', forgotBtn: 'रीसेट लिंक भेजें',
    forgotDone: 'यदि उस ईमेल का खाता है तो रीसेट निर्देश भेज दिए गए हैं। (मॉक — कुछ नहीं भेजा गया।)',
    resetTitle: 'नया पासवर्ड चुनें', resetLead: 'अपने खाते के लिए नया पासवर्ड दर्ज करें।', resetBtn: 'पासवर्ड बदलें', resetDone: 'आपका पासवर्ड बदल दिया गया है। अब साइन इन करें।',
    verifyTitle: 'ईमेल सत्यापित करें', verifyLead: 'हमने आपके ईमेल पर सत्यापन लिंक भेजा है।', verifyBtn: 'लिंक क्लिक करने का अनुकरण करें', resend: 'ईमेल दोबारा भेजें', resent: 'सत्यापन ईमेल दोबारा भेजा गया (मॉक)।', verified: 'ईमेल सत्यापित हो गया। अब साइन इन करें।',
    mockNote: 'डेमो मोड: असली प्रमाणीकरण नहीं है। कोई भी सही ईमेल चलेगा; "admin@…" से एडमिन और "student@…" से स्टूडेंट क्षेत्र खुलता है।',
    error: 'कुछ गड़बड़ हो गई। कृपया फिर प्रयास करें।', loading: 'कृपया प्रतीक्षा करें…', loggedAs: 'साइन इन:', logout: 'साइन आउट', toLogin: 'साइन इन पर जाएँ', denied: 'आपको इस क्षेत्र की अनुमति नहीं है।', checking: 'अनुमति जाँची जा रही है…',
    v: { email: 'सही ईमेल पता दें।', password: 'कम से कम 8 अक्षर, अक्षर और अंक सहित।', name: 'कृपया पूरा नाम लिखें।', match: 'पासवर्ड मेल नहीं खाते।', consent: 'आगे बढ़ने के लिए सहमति आवश्यक है।' },
  },
  query: {
    title: 'कानूनी प्रश्न भेजें', lead: 'अपना प्रश्न लिखें। इसे भेजने से अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता।',
    name: 'पूरा नाम', email: 'ईमेल', phone: 'फ़ोन (वैकल्पिक)', issue: 'कानूनी विषय', select: 'विषय चुनें', other: 'अन्य', question: 'आपका प्रश्न',
    attach: 'अटैचमेंट (वैकल्पिक)', choose: 'फ़ाइलें चुनें', limits: 'अनुमत: PDF, JPG, PNG, DOCX · अधिकतम {n} फ़ाइलें · प्रत्येक {s} तक',
    remove: 'हटाएँ', privTitle: 'आपके दस्तावेज़ों की गोपनीयता', priv: 'फ़ाइलें एन्क्रिप्टेड कनेक्शन से भेजी जाती हैं और निजी स्टोरेज में रहती हैं, सार्वजनिक लिंक पर नहीं। केवल आवश्यक दस्तावेज़ भेजें और संवेदनशील पहचान-पत्रों की मूल प्रति से बचें।',
    consent: 'मैं समझता/समझती हूँ कि इससे अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता और अपने प्रश्न के संबंध में संपर्क की सहमति देता/देती हूँ।',
    submit: 'प्रश्न भेजें', sending: 'भेजा जा रहा है…', okTitle: 'प्रश्न प्राप्त हुआ', ok: 'धन्यवाद। हम आपका प्रश्न देखकर उत्तर देंगे। (मॉक सबमिशन — कुछ नहीं भेजा गया।)', files: 'फ़ाइल संलग्न', partial: 'आपका प्रश्न मिल गया, लेकिन ये फ़ाइलें अपलोड नहीं हो सकीं:', again: 'एक और प्रश्न भेजें', error: 'कुछ गड़बड़ हो गई। कृपया फिर प्रयास करें।',
    problems: { type: 'अनुमत फ़ाइल प्रकार नहीं है।', size: 'आकार सीमा से बड़ी है।', count: 'फ़ाइलों की अधिकतम संख्या पूरी हो गई।', duplicate: 'पहले ही जोड़ी जा चुकी है।' },
    v: { name: 'कृपया पूरा नाम लिखें।', email: 'सही ईमेल पता दें।', phone: 'सही 10 अंकों का मोबाइल नंबर दें।', issue: 'कृपया कानूनी विषय चुनें।', question: 'कृपया कम से कम 20 अक्षर लिखें।', consent: 'आगे बढ़ने के लिए सहमति आवश्यक है।' },
  },
};
export const ui: Record<Locale, typeof en> = { en, hi };
