"""Rule-based warning patterns for the SilverClick scam checker.

English (ASCII) keywords are matched on word boundaries so that "coffee" does not
match "fee" and "wonderful" does not match "won". A few common inflections
(s, es, ed, ing) are allowed. Keywords in Indian scripts are matched as plain
substrings because those scripts have no reliable word boundaries.
Romanised Hindi (Hinglish) keywords are ASCII and use the same word-boundary rule.
"""
import re

RULES = [
 ("urgent", ["urgent", "immediately", "right now", "tonight", "within 24 hours", "last warning", "limited time", "blocked", "suspended", "turant", "abhi", "jaldi", "band ho jayega", "khata band", "account band",
             "तुरंत", "अभी", "बंद हो जाएगा", "ब्लॉक", "आज रात",
             "ಈಗಲೇ", "ತಕ್ಷಣ", "ಬಂದ್ ಆಗುತ್ತದೆ", "ಇಂದು ರಾತ್ರಿ", "ನಿಷ್ಕ್ರಿಯ",
             "உடனே", "இப்போதே", "முடக்கப்படும்", "செயலிழக்கும்", "இன்று இரவு", "துண்டிக்கப்படும்"],
  "It creates pressure to act quickly."),
 ("private", ["share your otp", "send otp", "tell me your otp", "enter your otp", "provide otp", "verify otp", "share otp", "otp immediately", "share your pin", "send your pin", "enter your pin", "atm pin", "bank details", "card details", "cvv", "password to claim", "kyc", "otp batao", "otp bhejo", "pin batao", "pin bhejo", "otp bata", "card number bhejo",
              "ओटीपी बताएं", "ओटीपी भेजें", "ओटीपी साझा करें", "पिन बताएं", "पिन भेजें", "पासवर्ड बताएं", "कार्ड नंबर भेजें", "केवाईसी लिंक",
              "ಒಟಿಪಿ ಹೇಳಿ", "ಒಟಿಪಿ ಕಳುಹಿಸಿ", "ಒಟಿಪಿ ಹಂಚಿಕೊಳ್ಳಿ", "ಪಿನ್ ಹೇಳಿ", "ಪಿನ್ ಕಳುಹಿಸಿ", "ಪಾಸ್‌ವರ್ಡ್ ಹೇಳಿ", "ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಕಳುಹಿಸಿ",
              "ஓடிபி சொல்லுங்கள்", "ஓடிபி அனுப்புங்கள்", "பின் நம்பரை சொல்லுங்கள்", "பின் எண்ணை அனுப்புங்கள்", "கடவுச்சொல்லை சொல்லுங்கள்", "கார்டு எண்ணை அனுப்புங்கள்"],
  "It asks for private or financial information."),
 ("prize", ["won", "winner", "prize", "lottery", "free", "congratulations", "inaam", "lottery lagi", "jeet gaye",
            "इनाम", "लॉटरी", "बधाई हो", "जीता है", "जीते हैं",
            "ಬಹುಮಾನ", "ಲಾಟರಿ", "ಅಭಿನಂದನೆಗಳು", "ಗೆದ್ದಿದ್ದೀರಿ",
            "பரிசு", "லாட்டரி", "வென்றுள்ளீர்கள்", "வென்றீர்கள்"],
  "It promises an unexpected prize or reward."),
 ("link", ["click", "link", "http", "www", "click karein", "link par click", "link pe click", "link par", "लिंक", "क्लिक", "ಲಿಂಕ್", "லிங்க்", "லிங்கை"],
  "It asks you to follow a link."),
 ("fee", ["fee", "pay now", "processing fee", "customs", "fees bharo", "paise bhejo", "charge bharo",
          "शुल्क", "फ़ीस", "फीस", "जमा करें", "ಶುಲ್ಕ", "ಪಾವತಿಸಿ", "கட்டணம்", "செலுத்துங்கள்"],
  "It asks you to pay money first."),
 ("upi", ["upi collect", "collect request", "approve collect", "request money", "scan qr to receive", "enter upi pin to receive", "upi pin to receive", "refund pending", "receive cashback", "scan this qr to get money",
          "यूपीआई पिन डालें", "पैसे पाने के लिए पिन", "क्यूआर स्कैन करके पैसे पाएं", "कलेक्ट रिक्वेस्ट स्वीकार करें",
          "ಯುಪಿಐ ಪಿನ್ ನಮೂದಿಸಿ", "ಹಣ ಪಡೆಯಲು ಪಿನ್", "ಹಣ ಪಡೆಯಲು ಕ್ಯೂಆರ್ ಸ್ಕ್ಯಾನ್", "ಕಲೆಕ್ಟ್ ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಿ",
          "பணம் பெற UPI PIN", "பணம் பெற பின் எண்ணை உள்ளிடுங்கள்", "பணம் பெற QR ஸ்கேன்", "கலெக்ட் கோரிக்கையை ஏற்கவும்"],
  "It may be using a payment or refund request to trick you."),
 ("impersonation", ["customer care", "bank officer", "police officer", "customs officer", "digital arrest", "mumbai police", "cyber police", "cbi officer", "narcotics bureau",
          "बैंक अधिकारी", "पुलिस अधिकारी", "बैंक कर्मचारी", "ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ", "ಪೊಲೀಸ್ ಅಧಿಕಾರಿ",
          "வங்கி அதிகாரி", "காவல் அதிகாரி"],
  "It may be pretending to be an official or trusted organisation."),
 ("remote_access", ["install anydesk", "install teamviewer", "download remote access", "screen sharing app", "share your screen", "give remote access", "install apk", "customer care apk", "anydesk", "teamviewer", "quicksupport", "apk file",
          "एनीडेस्क इंस्टॉल", "टीमव्यूअर इंस्टॉल", "स्क्रीन शेयर करें", "रिमोट एक्सेस दें",
          "ಅನಿಡೆಸ್ಕ್ ಇನ್‌ಸ್ಟಾಲ್", "ಟೀಮ್ ವ್ಯೂವರ್ ಇನ್‌ಸ್ಟಾಲ್", "ಸ್ಕ್ರೀನ್ ಹಂಚಿಕೊಳ್ಳಿ", "ರಿಮೋಟ್ ಪ್ರವೇಶ ನೀಡಿ",
          "anydesk நிறுவுங்கள்", "teamviewer நிறுவுங்கள்", "திரையை பகிருங்கள்", "தொலைநிலை அணுகல் கொடுங்கள்"],
  "It asks you to install a remote-access tool or share your screen."),
]

WEIGHTS = {"urgent": 15, "private": 35, "prize": 22, "link": 10,
           "fee": 25, "upi": 40, "impersonation": 30, "remote_access": 45}


def _compile(words):
    ascii_words, other = [], []
    for w in words:
        w = w.strip().lower()
        if not w:
            continue
        (ascii_words if w.isascii() else other).append(w)
    pat = None
    if ascii_words:
        alt = "|".join(re.escape(w) for w in sorted(set(ascii_words), key=len, reverse=True))
        pat = re.compile(r"(?<![a-z0-9])(?:" + alt + r")(?:s|es|ed|ing)?(?![a-z0-9])")
    return pat, other


_COMPILED = [(code, _compile(words), reason) for code, words, reason in RULES]


def match_rules(text):
    """Return [(code, reason)] for each rule category with at least one keyword hit."""
    low = (text or "").lower()
    hits = []
    for code, (pat, other), reason in _COMPILED:
        if (pat and pat.search(low)) or any(w in low for w in other):
            hits.append((code, reason))
    return hits
