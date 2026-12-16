export type Lang = "en" | "kn" | "ta" | "hi";

export const SPEECH_LOCALES: Record<Lang, string> = {
  "en": "en-IN",
  "kn": "kn-IN",
  "ta": "ta-IN",
  "hi": "hi-IN"
};

export const LANG_NATIVE: Record<Lang, string> = {
  "en": "English",
  "kn": "ಕನ್ನಡ",
  "ta": "தமிழ்",
  "hi": "हिन्दी"
};

export interface ReadAloudLanguageOption {
  code: string;
  label: string;
  englishName: string;
}

export const READ_ALOUD_LANGUAGES: ReadAloudLanguageOption[] = [
  {
    "code": "en-IN",
    "label": "English (India)",
    "englishName": "English"
  },
  {
    "code": "en-US",
    "label": "English (US)",
    "englishName": "English"
  },
  {
    "code": "en-GB",
    "label": "English (UK)",
    "englishName": "English"
  },
  {
    "code": "hi-IN",
    "label": "हिन्दी (Hindi)",
    "englishName": "Hindi"
  },
  {
    "code": "kn-IN",
    "label": "ಕನ್ನಡ (Kannada)",
    "englishName": "Kannada"
  },
  {
    "code": "ta-IN",
    "label": "தமிழ் (Tamil)",
    "englishName": "Tamil"
  },
  {
    "code": "te-IN",
    "label": "తెలుగు (Telugu)",
    "englishName": "Telugu"
  },
  {
    "code": "ml-IN",
    "label": "മലയാളം (Malayalam)",
    "englishName": "Malayalam"
  },
  {
    "code": "mr-IN",
    "label": "मराठी (Marathi)",
    "englishName": "Marathi"
  },
  {
    "code": "bn-IN",
    "label": "বাংলা (Bengali)",
    "englishName": "Bengali"
  },
  {
    "code": "gu-IN",
    "label": "ગુજરાતી (Gujarati)",
    "englishName": "Gujarati"
  },
  {
    "code": "pa-IN",
    "label": "ਪੰਜਾਬੀ (Punjabi)",
    "englishName": "Punjabi"
  },
  {
    "code": "ur-IN",
    "label": "اردو (Urdu)",
    "englishName": "Urdu"
  },
  {
    "code": "es-ES",
    "label": "Español (Spanish)",
    "englishName": "Spanish"
  },
  {
    "code": "fr-FR",
    "label": "Français (French)",
    "englishName": "French"
  },
  {
    "code": "de-DE",
    "label": "Deutsch (German)",
    "englishName": "German"
  },
  {
    "code": "ar-SA",
    "label": "العربية (Arabic)",
    "englishName": "Arabic"
  },
  {
    "code": "ja-JP",
    "label": "日本語 (Japanese)",
    "englishName": "Japanese"
  },
  {
    "code": "ko-KR",
    "label": "한국어 (Korean)",
    "englishName": "Korean"
  },
  {
    "code": "pt-PT",
    "label": "Português (Portuguese)",
    "englishName": "Portuguese"
  },
  {
    "code": "zh-CN",
    "label": "中文 (Chinese)",
    "englishName": "Chinese"
  }
];

export interface LessonQuizItem {
  q: string;
  o: string[];
  a: number;
}

export interface LessonItem {
  id: "phone" | "net" | "wa" | "pay" | "safe";
  icon: string;
  title: string;
  steps: string[];
  quiz: LessonQuizItem[];
}

export const LESSONS: LessonItem[] = [
  {
    "id": "phone",
    "icon": "📱",
    "title": "Smartphone Basics",
    "steps": [
      "Press the side button to wake your phone.",
      "Swipe up to unlock it.",
      "Tap the green phone icon to make a call.",
      "Use the volume buttons on the side to change sound.",
      "To connect Wi-Fi: open Settings, tap Wi-Fi, choose your network, type the password."
    ],
    "quiz": [
      {
        "q": "Where do you connect to Wi-Fi?",
        "o": [
          "Settings",
          "Camera",
          "Calculator"
        ],
        "a": 0
      },
      {
        "q": "What do the side buttons change?",
        "o": [
          "Volume",
          "Wallpaper",
          "Time"
        ],
        "a": 0
      },
      {
        "q": "How do you wake up your phone screen when it is dark?",
        "o": [
          "Press the side power button",
          "Shake the phone hard",
          "Plug in earphones"
        ],
        "a": 0
      },
      {
        "q": "Which icon do you tap to make a voice phone call?",
        "o": [
          "Green phone icon",
          "Settings gear icon",
          "Gallery icon"
        ],
        "a": 0
      },
      {
        "q": "Why should you avoid connecting to unknown open Wi-Fi for banking?",
        "o": [
          "Unsafe public Wi-Fi can let strangers watch your data",
          "It turns off the speaker",
          "It deletes your photos"
        ],
        "a": 0
      }
    ]
  },
  {
    "id": "net",
    "icon": "🌐",
    "title": "Using the Internet",
    "steps": [
      "Open the Chrome or browser icon.",
      "Tap the search bar at the top.",
      "Type what you want to find, e.g. 'weather today'.",
      "Tap Search and read the results.",
      "Tap the back arrow to return."
    ],
    "quiz": [
      {
        "q": "Where do you type a search?",
        "o": [
          "Search bar",
          "Volume key",
          "Camera"
        ],
        "a": 0
      },
      {
        "q": "How do you go back?",
        "o": [
          "Back arrow",
          "Power off",
          "Rotate"
        ],
        "a": 0
      },
      {
        "q": "Which app icon opens websites on your phone?",
        "o": [
          "Chrome or browser icon",
          "Clock icon",
          "Calculator icon"
        ],
        "a": 0
      },
      {
        "q": "What sign shows a website connection is encrypted?",
        "o": [
          "https:// and a padlock icon",
          "Flashing prize banner",
          "Red warning triangle"
        ],
        "a": 0
      },
      {
        "q": "Where should you get your bank's helpline number instead of random search ads?",
        "o": [
          "From the back of your debit card or official bank website",
          "From the first phone number in a WhatsApp forward",
          "From a pop-up message"
        ],
        "a": 0
      }
    ]
  },
  {
    "id": "wa",
    "icon": "💬",
    "title": "WhatsApp",
    "steps": [
      "Open WhatsApp.",
      "Tap the person's name to open the chat.",
      "Type your message and tap the green send arrow.",
      "To send a photo, tap the paperclip or plus icon.",
      "Choose Gallery, pick the photo, tap Send."
    ],
    "quiz": [
      {
        "q": "How do you send a photo?",
        "o": [
          "Tap the plus or paperclip icon",
          "Shake the phone",
          "Call them"
        ],
        "a": 0
      },
      {
        "q": "What sends a message?",
        "o": [
          "Green arrow",
          "Red button",
          "Home button"
        ],
        "a": 0
      },
      {
        "q": "How do you open a chat with your family member?",
        "o": [
          "Tap their name in the chat list",
          "Uninstall WhatsApp",
          "Turn off Wi-Fi"
        ],
        "a": 0
      },
      {
        "q": "If a stranger sends an '.apk' file on WhatsApp, what should you do?",
        "o": [
          "Do not open or install it; delete and block the sender",
          "Install it immediately",
          "Forward it to all contacts"
        ],
        "a": 0
      },
      {
        "q": "Someone messages from a new number pretending to be your relative needing urgent money. You should...",
        "o": [
          "Call their old saved phone number directly to check",
          "Send money right away",
          "Share your bank OTP"
        ],
        "a": 0
      }
    ]
  },
  {
    "id": "pay",
    "icon": "💳",
    "title": "Digital Payments",
    "steps": [
      "Open a trusted payment app (UPI app).",
      "Choose Scan QR or Pay to contact.",
      "Check the name of the person you are paying.",
      "Enter the amount carefully.",
      "Enter your PIN. Never share your PIN or OTP with anyone."
    ],
    "quiz": [
      {
        "q": "Should you share your PIN?",
        "o": [
          "Never",
          "With friends",
          "If someone calls"
        ],
        "a": 0
      },
      {
        "q": "Before paying you should...",
        "o": [
          "Check the name",
          "Close your eyes",
          "Pay twice"
        ],
        "a": 0
      },
      {
        "q": "Do you need to enter your UPI PIN to RECEIVE money into your account?",
        "o": [
          "No, receiving money never requires a PIN",
          "Yes, every time",
          "Only for cashback"
        ],
        "a": 0
      },
      {
        "q": "What happens if you scan a stranger's QR code and type your UPI PIN?",
        "o": [
          "Money goes OUT of your account to them",
          "Free reward money enters your account",
          "Your phone charges faster"
        ],
        "a": 0
      },
      {
        "q": "What two details must you double-check before entering your UPI PIN?",
        "o": [
          "Receiver's name and exact amount",
          "Battery level and wallpaper",
          "Phone color and time"
        ],
        "a": 0
      }
    ]
  },
  {
    "id": "safe",
    "icon": "🛡️",
    "title": "Stay Safe from Scams",
    "steps": [
      "Banks never ask for your OTP or PIN on a call or message.",
      "Do not click links in unexpected messages.",
      "'You won a prize' messages are almost always scams.",
      "If unsure, call your bank using the number on your card.",
      "Use the Scam Checker on the home page."
    ],
    "quiz": [
      {
        "q": "A message says 'You won Rs 50,000, click now'. It is...",
        "o": [
          "Probably a scam",
          "Real",
          "A gift from the bank"
        ],
        "a": 0
      },
      {
        "q": "Will a bank ask for your OTP?",
        "o": [
          "No, never",
          "Yes",
          "Sometimes"
        ],
        "a": 0
      },
      {
        "q": "A caller asks you to install AnyDesk or TeamViewer to fix KYC. You should...",
        "o": [
          "Hang up immediately—screen-share apps let scammers steal your money",
          "Install the app quickly",
          "Read your debit card number aloud"
        ],
        "a": 0
      },
      {
        "q": "Someone on a video call claims you are under 'Digital Arrest' for a fake parcel. What is true?",
        "o": [
          "Police never do digital arrest or demand money transfers—hang up and dial 1930",
          "You must pay a verification fee immediately",
          "You should stay on the call all night"
        ],
        "a": 0
      },
      {
        "q": "If you suspect cyber fraud or lost money in India, which helpline should you dial first?",
        "o": [
          "1930 (and alert your bank immediately)",
          "Wait one week to see",
          "Reply to the scammer's message"
        ],
        "a": 0
      }
    ]
  }
];

const LESSON_I18N: Record<
  Lang,
  {
    titles: Record<string, string>;
    steps: Record<string, string[]>;
    quiz?: Record<string, Array<[string, string[]]>>;
  }
> = {
  "en": {
    "titles": {
      "phone": "Smartphone Basics",
      "net": "Using the Internet",
      "wa": "WhatsApp",
      "pay": "Digital Payments",
      "safe": "Stay Safe from Scams"
    },
    "steps": {}
  },
  "kn": {
    "titles": {
      "phone": "ಸ್ಮಾರ್ಟ್‌ಫೋನ್ ಮೂಲಗಳು",
      "net": "ಇಂಟರ್ನೆಟ್ ಬಳಕೆ",
      "wa": "ವಾಟ್ಸಾಪ್",
      "pay": "ಡಿಜಿಟಲ್ ಪಾವತಿಗಳು",
      "safe": "ವಂಚನೆಗಳಿಂದ ಸುರಕ್ಷಿತರಾಗಿರಿ"
    },
    "steps": {
      "phone": [
        "ಫೋನ್ ಎಚ್ಚರಗೊಳಿಸಲು ಬದಿಯ ಬಟನ್ ಒತ್ತಿ.",
        "ಅನ್‌ಲಾಕ್ ಮಾಡಲು ಮೇಲಕ್ಕೆ ಸ್ವೈಪ್ ಮಾಡಿ.",
        "ಕರೆ ಮಾಡಲು ಹಸಿರು ಫೋನ್ ಐಕಾನ್ ಮೇಲೆ ಒತ್ತಿ.",
        "ಶಬ್ದ ಬದಲಾಯಿಸಲು ಬದಿಯ ವಾಲ್ಯೂಮ್ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.",
        "ವೈ-ಫೈ ಸಂಪರ್ಕಿಸಲು: ಸೆಟ್ಟಿಂಗ್ಸ್ ತೆರೆಯಿರಿ, ವೈ-ಫೈ ಒತ್ತಿ, ನಿಮ್ಮ ನೆಟ್‌ವರ್ಕ್ ಆರಿಸಿ, ಪಾಸ್‌ವರ್ಡ್ ಟೈಪ್ ಮಾಡಿ."
      ],
      "net": [
        "ಕ್ರೋಮ್ ಅಥವಾ ಬ್ರೌಸರ್ ಐಕಾನ್ ತೆರೆಯಿರಿ.",
        "ಮೇಲಿರುವ ಹುಡುಕಾಟ ಪಟ್ಟಿಯನ್ನು ಒತ್ತಿ.",
        "ನೀವು ಹುಡುಕಬೇಕಾದದ್ದನ್ನು ಟೈಪ್ ಮಾಡಿ, ಉದಾ. 'ಇಂದಿನ ಹವಾಮಾನ'.",
        "ಹುಡುಕಿ ಒತ್ತಿ ಮತ್ತು ಫಲಿತಾಂಶಗಳನ್ನು ಓದಿ.",
        "ಹಿಂತಿರುಗಲು ಹಿಂದಿನ ಬಾಣವನ್ನು ಒತ್ತಿ."
      ],
      "wa": [
        "ವಾಟ್ಸಾಪ್ ತೆರೆಯಿರಿ.",
        "ಚಾಟ್ ತೆರೆಯಲು ವ್ಯಕ್ತಿಯ ಹೆಸರನ್ನು ಒತ್ತಿ.",
        "ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ ಮತ್ತು ಹಸಿರು ಕಳುಹಿಸುವ ಬಾಣವನ್ನು ಒತ್ತಿ.",
        "ಫೋಟೋ ಕಳುಹಿಸಲು ಪೇಪರ್‌ಕ್ಲಿಪ್ ಅಥವಾ ಪ್ಲಸ್ ಐಕಾನ್ ಒತ್ತಿ.",
        "ಗ್ಯಾಲರಿ ಆರಿಸಿ, ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ, ಕಳುಹಿಸಿ ಒತ್ತಿ."
      ],
      "pay": [
        "ವಿಶ್ವಾಸಾರ್ಹ ಪಾವತಿ ಆ್ಯಪ್ (UPI ಆ್ಯಪ್) ತೆರೆಯಿರಿ.",
        "ಸ್ಕ್ಯಾನ್ QR ಅಥವಾ ಸಂಪರ್ಕಕ್ಕೆ ಪಾವತಿಸಿ ಆರಿಸಿ.",
        "ನೀವು ಹಣ ಪಾವತಿಸುತ್ತಿರುವ ವ್ಯಕ್ತಿಯ ಹೆಸರನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "ಮೊತ್ತವನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ನಮೂದಿಸಿ.",
        "ನಿಮ್ಮ ಪಿನ್ ನಮೂದಿಸಿ. ನಿಮ್ಮ ಪಿನ್ ಅಥವಾ OTP ಯನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ."
      ],
      "safe": [
        "ಬ್ಯಾಂಕ್‌ಗಳು ಕರೆ ಅಥವಾ ಸಂದೇಶದಲ್ಲಿ ನಿಮ್ಮ OTP ಅಥವಾ ಪಿನ್ ಕೇಳುವುದಿಲ್ಲ.",
        "ಅನಿರೀಕ್ಷಿತ ಸಂದೇಶಗಳಲ್ಲಿರುವ ಲಿಂಕ್‌ಗಳನ್ನು ಒತ್ತಬೇಡಿ.",
        "'ನೀವು ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ' ಎಂಬ ಸಂದೇಶಗಳು ಬಹುತೇಕ ಯಾವಾಗಲೂ ವಂಚನೆ.",
        "ಸಂದೇಹವಿದ್ದರೆ, ನಿಮ್ಮ ಕಾರ್ಡ್‌ನಲ್ಲಿರುವ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಬ್ಯಾಂಕ್ ಜೊತೆ ಮಾತನಾಡಿ.",
        "ಮುಖಪುಟದಲ್ಲಿರುವ ವಂಚನೆ ಪರೀಕ್ಷಕವನ್ನು ಬಳಸಿ."
      ]
    },
    "quiz": {
      "phone": [
        [
          "ವೈ-ಫೈ ಎಲ್ಲಿ ಸಂಪರ್ಕಿಸುತ್ತೀರಿ?",
          [
            "ಸೆಟ್ಟಿಂಗ್ಸ್",
            "ಕ್ಯಾಮೆರಾ",
            "ಕ್ಯಾಲ್ಕುಲೇಟರ್"
          ]
        ],
        [
          "ಬದಿಯ ಬಟನ್‌ಗಳು ಯಾವುದನ್ನು ಬದಲಾಯಿಸುತ್ತವೆ?",
          [
            "ಶಬ್ದ (ವಾಲ್ಯೂಮ್)",
            "ವಾಲ್‌ಪೇಪರ್",
            "ಸಮಯ"
          ]
        ],
        [
          "ಫೋನ್ ಪರದೆ ಕತ್ತಲೆಯಾಗಿದ್ದಾಗ ಎಚ್ಚರಗೊಳಿಸುವುದು ಹೇಗೆ?",
          [
            "ಬದಿಯ ಪವರ್ ಬಟನ್ ಒತ್ತಿ",
            "ಫೋನ್ ಅನ್ನು ಜೋರಾಗಿ ಅಲುಗಾಡಿಸಿ",
            "ಇಯರ್‌ಫೋನ್ ಹಾಕಿ"
          ]
        ],
        [
          "ಧ್ವನಿ ಕರೆ ಮಾಡಲು ಯಾವ ಐಕಾನ್ ಒತ್ತಬೇಕು?",
          [
            "ಹಸಿರು ಫೋನ್ ಐಕಾನ್",
            "ಸೆಟ್ಟಿಂಗ್ಸ್ ಗೇರ್ ಐಕಾನ್",
            "ಗ್ಯಾಲರಿ ಐಕಾನ್"
          ]
        ],
        [
          "ಬ್ಯಾಂಕಿಂಗ್‌ಗಾಗಿ ತೆರೆದ ಸಾರ್ವಜನಿಕ ವೈ-ಫೈ ಏಕೆ ಬಳಸಬಾರದು?",
          [
            "ಅಸುರಕ್ಷಿತ ವೈ-ಫೈ ಮೂಲಕ ಇತರರು ನಿಮ್ಮ ಡೇಟಾ ನೋಡಬಹುದು",
            "ಇದು ಸ್ಪೀಕರ್ ನಿಲ್ಲಿಸುತ್ತದೆ",
            "ಇದು ಫೋಟೋಗಳನ್ನು ಅಳಿಸುತ್ತದೆ"
          ]
        ]
      ],
      "net": [
        [
          "ಹುಡುಕಾಟವನ್ನು ಎಲ್ಲಿ ಟೈಪ್ ಮಾಡುತ್ತೀರಿ?",
          [
            "ಹುಡುಕಾಟ ಪಟ್ಟಿ",
            "ವಾಲ್ಯೂಮ್ ಕೀ",
            "ಕ್ಯಾಮೆರಾ"
          ]
        ],
        [
          "ಹಿಂದೆ ಹೋಗುವುದು ಹೇಗೆ?",
          [
            "ಹಿಂದಿನ ಬಾಣ",
            "ಪವರ್ ಆಫ್",
            "ತಿರುಗಿಸಿ"
          ]
        ],
        [
          "ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ತೆರೆಯಲು ಯಾವ ಆ್ಯಪ್ ಬಳಸುತ್ತೀರಿ?",
          [
            "ಕ್ರೋಮ್ ಅಥವಾ ಬ್ರೌಸರ್ ಐಕಾನ್",
            "ಗಡಿಯಾರ ಐಕಾನ್",
            "ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಐಕಾನ್"
          ]
        ],
        [
          "ವೆಬ್‌ಸೈಟ್ ಸಂಪರ್ಕ ಸುರಕ್ಷಿತವಾಗಿದೆ ಎಂದು ಯಾವ ಚಿಹ್ನೆ ತೋರಿಸುತ್ತದೆ?",
          [
            "https:// ಮತ್ತು ಬೀಗದ (ಲಾಕ್) ಚಿಹ್ನೆ",
            "ಬಹುಮಾನದ ಬ್ಯಾನರ್",
            "ಕೆಂಪು ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆ"
          ]
        ],
        [
          "ಬ್ಯಾಂಕ್ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆಯನ್ನು ಎಲ್ಲಿಂದ ಪಡೆಯುವುದು ಅತ್ಯಂತ ಸುರಕ್ಷಿತ?",
          [
            "ನಿಮ್ಮ ಡೆಬಿಟ್ ಕಾರ್ಡ್ ಹಿಂಭಾಗ ಅಥವಾ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್‌ನಿಂದ",
            "ವಾಟ್ಸಾಪ್ ಫಾರ್ವರ್ಡ್ ಸಂದೇಶದಿಂದ",
            "ಪಾಪ್-ಅಪ್ ಜಾಹೀರಾತಿನಿಂದ"
          ]
        ]
      ],
      "wa": [
        [
          "ಫೋಟೋ ಕಳುಹಿಸುವುದು ಹೇಗೆ?",
          [
            "ಪ್ಲಸ್ ಅಥವಾ ಪೇಪರ್‌ಕ್ಲಿಪ್ ಐಕಾನ್ ಒತ್ತಿ",
            "ಫೋನ್ ಅಲುಗಾಡಿಸಿ",
            "ಅವರಿಗೆ ಕರೆ ಮಾಡಿ"
          ]
        ],
        [
          "ಸಂದೇಶವನ್ನು ಯಾವುದು ಕಳುಹಿಸುತ್ತದೆ?",
          [
            "ಹಸಿರು ಬಾಣ",
            "ಕೆಂಪು ಬಟನ್",
            "ಹೋಮ್ ಬಟನ್"
          ]
        ],
        [
          "ಕುಟುಂಬದವರ ಚಾಟ್ ತೆರೆಯುವುದು ಹೇಗೆ?",
          [
            "ಚಾಟ್ ಪಟ್ಟಿಯಲ್ಲಿ ಅವರ ಹೆಸರನ್ನು ಒತ್ತಿ",
            "ವಾಟ್ಸಾಪ್ ಅಳಿಸಿ",
            "ವೈ-ಫೈ ಆಫ್ ಮಾಡಿ"
          ]
        ],
        [
          "ಅಪರಿಚಿತರು ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ '.apk' ಫೈಲ್ ಕಳುಹಿಸಿದರೆ ಏನು ಮಾಡಬೇಕು?",
          [
            "ತೆರೆಯಬೇಡಿ ಅಥವಾ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ; ಅಳಿಸಿ ಮತ್ತು ಬ್ಲಾಕ್ ಮಾಡಿ",
            "ತಕ್ಷಣ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ",
            "ಎಲ್ಲರಿಗೂ ಫಾರ್ವರ್ಡ್ ಮಾಡಿ"
          ]
        ],
        [
          "ಹೊಸ ಸಂಖ್ಯೆಯಿಂದ ಸಂಬಂಧಿಕರಂತೆ ನಟಿಸಿ ತುರ್ತು ಹಣ ಕೇಳಿದರೆ ನೀವು...",
          [
            "ನಿಮ್ಮಲ್ಲಿ ಸೇವ್ ಆಗಿರುವ ಅವರ ಹಳೆಯ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ",
            "ತಕ್ಷಣ ಹಣ ಕಳುಹಿಸಿ",
            "ಬ್ಯಾಂಕ್ OTP ಹಂಚಿಕೊಳ್ಳಿ"
          ]
        ]
      ],
      "pay": [
        [
          "ನಿಮ್ಮ ಪಿನ್ ಹಂಚಿಕೊಳ್ಳಬೇಕೇ?",
          [
            "ಎಂದಿಗೂ ಇಲ್ಲ",
            "ಸ್ನೇಹಿತರೊಂದಿಗೆ",
            "ಯಾರಾದರೂ ಕರೆ ಮಾಡಿದರೆ"
          ]
        ],
        [
          "ಪಾವತಿಸುವ ಮೊದಲು ನೀವು...",
          [
            "ಹೆಸರನ್ನು ಪರಿಶೀಲಿಸಬೇಕು",
            "ಕಣ್ಣು ಮುಚ್ಚಬೇಕು",
            "ಎರಡು ಬಾರಿ ಪಾವತಿಸಬೇಕು"
          ]
        ],
        [
          "ನಿಮ್ಮ ಖಾತೆಗೆ ಹಣ ಪಡೆಯಲು UPI ಪಿನ್ ನಮೂದಿಸಬೇಕೇ?",
          [
            "ಇಲ್ಲ, ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ ಪಿನ್ ಬೇಕಾಗಿಲ್ಲ",
            "ಹೌದು, ಪ್ರತಿ ಬಾರಿ",
            "ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್‌ಗೆ ಮಾತ್ರ"
          ]
        ],
        [
          "ಅಪರಿಚಿತರ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ UPI ಪಿನ್ ಹಾಕಿದರೆ ಏನಾಗುತ್ತದೆ?",
          [
            "ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೊರಗೆ ಹೋಗುತ್ತದೆ",
            "ಉಚಿತ ಬಹುಮಾನದ ಹಣ ಬರುತ್ತದೆ",
            "ಫೋನ್ ವೇಗವಾಗಿ ಚಾರ್ಜ್ ಆಗುತ್ತದೆ"
          ]
        ],
        [
          "UPI ಪಿನ್ ಹಾಕುವ ಮೊದಲು ಯಾವ ಎರಡು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಬೇಕು?",
          [
            "ಪಡೆಯುವವರ ಹೆಸರು ಮತ್ತು ಸರಿಯಾದ ಮೊತ್ತ",
            "ಬ್ಯಾಟರಿ ಮಟ್ಟ ಮತ್ತು ವಾಲ್‌ಪೇಪರ್",
            "ಫೋನ್ ಬಣ್ಣ ಮತ್ತು ಸಮಯ"
          ]
        ]
      ],
      "safe": [
        [
          "ಸಂದೇಶ: 'ನೀವು ₹50,000 ಗೆದ್ದಿದ್ದೀರಿ, ಈಗಲೇ ಒತ್ತಿ'. ಇದು...",
          [
            "ಬಹುಶಃ ವಂಚನೆ",
            "ನಿಜ",
            "ಬ್ಯಾಂಕ್‌ನ ಉಡುಗೊರೆ"
          ]
        ],
        [
          "ಬ್ಯಾಂಕ್ ನಿಮ್ಮ OTP ಕೇಳುತ್ತದೆಯೇ?",
          [
            "ಇಲ್ಲ, ಎಂದಿಗೂ ಇಲ್ಲ",
            "ಹೌದು",
            "ಕೆಲವೊಮ್ಮೆ"
          ]
        ],
        [
          "KYC ಸರಿಪಡಿಸಲು AnyDesk ಅಥವಾ TeamViewer ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಕರೆ ಬಂದರೆ...",
          [
            "ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ—ಇವು ವಂಚಕರಿಗೆ ನಿಮ್ಮ ಫೋನ್ ನಿಯಂತ್ರಣ ನೀಡುತ್ತವೆ",
            "ತಕ್ಷಣ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ",
            "ಡೆಬಿಟ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಹೇಳಿ"
          ]
        ],
        [
          "ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್' ಎಂದು ಹಣ ಕೇಳಿದರೆ ನಿಜವೇನು?",
          [
            "ಪೊಲೀಸರು ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಮಾಡುವುದಿಲ್ಲ—ಕರೆ ಕತ್ತರಿಸಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ",
            "ತಕ್ಷಣ ಪರಿಶೀಲನಾ ಶುಲ್ಕ ಕಟ್ಟಬೇಕು",
            "ರಾತ್ರಿ ಪೂರ್ತಿ ಕರೆಯಲ್ಲಿರಬೇಕು"
          ]
        ],
        [
          "ಭಾರತದಲ್ಲಿ ಸೈಬರ್ ವಂಚನೆ ನಡೆದರೆ ಮೊದಲು ಯಾವ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಬೇಕು?",
          [
            "1930 (ಮತ್ತು ತಕ್ಷಣ ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸಿ)",
            "ಒಂದು ವಾರ ಕಾಯಿರಿ",
            "ವಂಚಕರಿಗೆ ಉತ್ತರಿಸಿ"
          ]
        ]
      ]
    }
  },
  "ta": {
    "titles": {
      "phone": "ஸ்மார்ட்போன் அடிப்படைகள்",
      "net": "இன்டர்நெட் பயன்படுத்துவது",
      "wa": "வாட்ஸ்அப்",
      "pay": "போனில் பணம் அனுப்புவது",
      "safe": "மோசடியிலிருந்து பாதுகாப்பு"
    },
    "steps": {
      "phone": [
        "போனை ஆன் செய்ய, போனின் பக்கத்தில் உள்ள பட்டனை அழுத்துங்கள்.",
        "திரையை கீழிருந்து மேலே இழுங்கள். போன் திறக்கும்.",
        "போனில் பேச, பச்சை நிற போன் படத்தைத் தொடுங்கள்.",
        "சத்தத்தைக் கூட்ட அல்லது குறைக்க, பக்கத்தில் உள்ள வால்யூம் பட்டனை அழுத்துங்கள்.",
        "வைஃபை இணைக்க: முதலில் செட்டிங்ஸ் படத்தைத் தொடுங்கள். பிறகு வைஃபையைத் தொடுங்கள். உங்கள் வைஃபை பெயரைத் தொடுங்கள். பாஸ்வேர்டு டைப் செய்யுங்கள்."
      ],
      "net": [
        "குரோம் அல்லது இன்டர்நெட் படத்தைத் தொடுங்கள்.",
        "திரையின் மேலே உள்ள தேடல் பெட்டியைத் தொடுங்கள்.",
        "தேட வேண்டியதை டைப் செய்யுங்கள். உதாரணம்: இன்றைய வானிலை.",
        "பிறகு தேடு பட்டனைத் தொடுங்கள். முடிவுகள் வரும். அவற்றைப் படியுங்கள்.",
        "முந்தைய பக்கத்துக்குப் போக, பின்னால் உள்ள அம்புக்குறியைத் தொடுங்கள்."
      ],
      "wa": [
        "வாட்ஸ்அப் படத்தைத் தொட்டுத் திறக்கவும்.",
        "யாருக்கு அனுப்ப வேண்டுமோ, அவர் பெயரைத் தொடுங்கள்.",
        "செய்தியை டைப் செய்யுங்கள். பிறகு பச்சை நிற அம்புக்குறியைத் தொடுங்கள்.",
        "போட்டோ அனுப்ப, பேப்பர் கிளிப் அல்லது + படத்தைத் தொடுங்கள்.",
        "கேலரியைத் தொடுங்கள். போட்டோவைத் தேர்ந்தெடுங்கள். அனுப்பு பட்டனைத் தொடுங்கள்."
      ],
      "pay": [
        "பணம் அனுப்பும் நம்பகமான ஆப்பைத் (UPI ஆப்) திறக்கவும்.",
        "QR ஸ்கேன் செய்யவும் அல்லது போன் எண்ணுக்கு பணம் அனுப்பவும் என்பதைத் தொடுங்கள்.",
        "பணம் பெறுபவரின் பெயர் சரியா என்று பாருங்கள்.",
        "தொகையைக் கவனமாக டைப் செய்யுங்கள்.",
        "பின் நம்பரை டைப் செய்யுங்கள். உங்கள் பின் நம்பர் மற்றும் OTP-ஐ யாரிடமும் சொல்லாதீர்கள்."
      ],
      "safe": [
        "வங்கி போனிலோ மெசேஜிலோ உங்கள் OTP அல்லது பின் நம்பரைக் கேட்காது.",
        "தெரியாத மெசேஜில் வரும் லிங்கைத் தொடாதீர்கள்.",
        "'உங்களுக்குப் பரிசு விழுந்துள்ளது' என்று வரும் மெசேஜ் பெரும்பாலும் மோசடி.",
        "சந்தேகம் இருந்தால், கார்டில் அச்சிட்டுள்ள எண்ணில் வங்கியை அழையுங்கள்.",
        "முகப்புப் பக்கத்தில் உள்ள மோசடி சரிபார்ப்பில் மெசேஜைச் சோதியுங்கள்."
      ]
    },
    "quiz": {
      "phone": [
        [
          "வைஃபையை எங்கே இணைப்பீர்கள்?",
          [
            "செட்டிங்ஸ்",
            "கேமரா",
            "கால்குலேட்டர்"
          ]
        ],
        [
          "பக்கவாட்டு பட்டன்கள் எதை மாற்றும்?",
          [
            "சத்தம் (வால்யூம்)",
            "வால்பேப்பர்",
            "நேரம்"
          ]
        ],
        [
          "திரை இருட்டாக இருக்கும்போது போனை எப்படி எழுப்புவீர்கள்?",
          [
            "பக்கத்தில் உள்ள பவர் பட்டனை அழுத்துவேன்",
            "போனை வேகமாகக் குலுக்குவேன்",
            "இயர்போன் மாட்டுவேன்"
          ]
        ],
        [
          "குரல் அழைப்பு (Call) செய்ய எந்த படத்தைத் தொடுவீர்கள்?",
          [
            "பச்சை போன் படம்",
            "செட்டிங்ஸ் சக்கர படம்",
            "கேலரி படம்"
          ]
        ],
        [
          "வங்கிப் பணப் பரிமாற்றத்திற்கு பாதுகாப்பற்ற பொது வைஃபையை ஏன் தவிர்க்க வேண்டும்?",
          [
            "பாதுகாப்பற்ற பொது வைஃபை மூலம் பிறர் உங்கள் தகவலைத் திருடலாம்",
            "அது ஸ்பீக்கரை நிறுத்தும்",
            "அது போட்டோக்களை அழிக்கும்"
          ]
        ]
      ],
      "net": [
        [
          "தேடுவதை எங்கே டைப் செய்வீர்கள்?",
          [
            "தேடல் பெட்டி",
            "வால்யூம் பட்டன்",
            "கேமரா"
          ]
        ],
        [
          "பின்னால் செல்ல என்ன செய்வீர்கள்?",
          [
            "பின் அம்புக்குறியைத் தொடுவேன்",
            "போனை ஆஃப் செய்வேன்",
            "போனைச் சுழற்றுவேன்"
          ]
        ],
        [
          "இணையதளங்களைத் திறக்க எந்த செயலியைப் பயன்படுத்துவீர்கள்?",
          [
            "குரோம் அல்லது பிரவுசர் படம்",
            "கடிகார படம்",
            "கால்குலேட்டர் படம்"
          ]
        ],
        [
          "இணையதள இணைப்பு பாதுகாப்பாக மறைகுறியாக்கப்பட்டது என்பதை எது காட்டும்?",
          [
            "https:// மற்றும் பூட்டு (Lock) சின்னம்",
            "பரிசு விளம்பர பேனர்",
            "சிவப்பு எச்சரிக்கை முக்கோணம்"
          ]
        ],
        [
          "வங்கி உதவி எண்ணை எங்கிருந்து எடுப்பது பாதுகாப்பானது?",
          [
            "உங்கள் டெபிட் கார்டின் பின்புறம் அல்லது அதிகாரப்பூர்வ வங்கி இணையதளம்",
            "வாட்ஸ்அப் ஃபார்வர்ட் மெசேஜில் இருந்து",
            "பாப்-அப் விளம்பரத்தில் இருந்து"
          ]
        ]
      ],
      "wa": [
        [
          "போட்டோவை எப்படி அனுப்புவீர்கள்?",
          [
            "'+' அல்லது பேப்பர் கிளிப் படத்தைத் தொடுவேன்",
            "போனைக் குலுக்குவேன்",
            "அவருக்கு போன் செய்வேன்"
          ]
        ],
        [
          "மெசேஜை எது அனுப்பும்?",
          [
            "பச்சை அம்புக்குறி",
            "சிவப்பு பட்டன்",
            "ஹோம் பட்டன்"
          ]
        ],
        [
          "குடும்ப உறுப்பினரின் அரட்டையை எப்படித் திறப்பீர்கள்?",
          [
            "அரட்டைப் பட்டியலில் அவர் பெயரைத் தொடுவேன்",
            "வாட்ஸ்அப்பை நீக்குவேன்",
            "வைஃபையை அணைப்பேன்"
          ]
        ],
        [
          "அறிமுகமில்லாதவர் வாட்ஸ்அப்பில் '.apk' கோப்பு அனுப்பினால் என்ன செய்ய வேண்டும்?",
          [
            "திறக்கவோ நிறுவவோ கூடாது; நீக்கிவிட்டு பிளாக் செய்ய வேண்டும்",
            "உடனே நிறுவ வேண்டும்",
            "அனைவருக்கும் பகிர வேண்டும்"
          ]
        ],
        [
          "புதிய எண்ணிலிருந்து உறவினர் போல அவசரப் பணம் கேட்டால் என்ன செய்ய வேண்டும்?",
          [
            "நீங்கள் சேமித்து வைத்துள்ள பழைய எண்ணில் நேரடியாக அழைத்துச் சரிபார்க்கவும்",
            "உடனே பணம் அனுப்பவும்",
            "வங்கி OTP-ஐப் பகிரவும்"
          ]
        ]
      ],
      "pay": [
        [
          "பின் நம்பரை மற்றவர்களிடம் சொல்லலாமா?",
          [
            "ஒருபோதும் கூடாது",
            "நண்பர்களிடம் சொல்லலாம்",
            "யாராவது போனில் கேட்டால் சொல்லலாம்"
          ]
        ],
        [
          "பணம் அனுப்பும் முன் என்ன செய்ய வேண்டும்?",
          [
            "பெயரைச் சரிபார்க்க வேண்டும்",
            "கண்களை மூட வேண்டும்",
            "இரண்டு முறை அனுப்ப வேண்டும்"
          ]
        ],
        [
          "உங்கள் கணக்கிற்குப் பணம் பெற UPI பின் நம்பரை உள்ளிட வேண்டுமா?",
          [
            "இல்லை, பணம் பெற ஒருபோதும் பின் தேவையில்லை",
            "ஆம், ஒவ்வொரு முறையும்",
            "கேஷ்பேக்கிற்கு மட்டும்"
          ]
        ],
        [
          "அறிமுகமில்லாதவரின் QR குறியீட்டை ஸ்கேன் செய்து UPI பின் போட்டால் என்ன ஆகும்?",
          [
            "உங்கள் கணக்கிலிருந்து பணம் வெளியே செல்லும்",
            "இலவசப் பரிசுப் பணம் கணக்கில் சேரும்",
            "போன் வேகமாக சார்ஜ் ஆகும்"
          ]
        ],
        [
          "UPI பின் போடும் முன் எந்த இரண்டு விவரங்களைச் சரிபார்க்க வேண்டும்?",
          [
            "பணம் பெறுபவர் பெயர் மற்றும் சரியான தொகை",
            "பேட்டரி அளவு மற்றும் வால்பேப்பர்",
            "போன் நிறம் மற்றும் நேரம்"
          ]
        ]
      ],
      "safe": [
        [
          "'உங்களுக்கு ₹50,000 பரிசு! உடனே தொடுங்கள்' என்று மெசேஜ் வந்தால், அது...",
          [
            "பெரும்பாலும் மோசடி",
            "உண்மையானது",
            "வங்கி தரும் பரிசு"
          ]
        ],
        [
          "வங்கி உங்கள் OTP-ஐக் கேட்குமா?",
          [
            "இல்லை, ஒருபோதும் கேட்காது",
            "ஆம், கேட்கும்",
            "சில நேரங்களில் கேட்கும்"
          ]
        ],
        [
          "KYC சரிசெய்ய AnyDesk அல்லது TeamViewer நிறுவச் சொன்னால் என்ன செய்ய வேண்டும்?",
          [
            "உடனே அழைப்பைத் துண்டிக்கவும்—திரை பகிர்வு செயலிகள் பணத்தைத் திருட உதவும்",
            "உடனே செயலியை நிறுவவும்",
            "டெபிட் கார்டு எண்ணைச் சொல்லவும்"
          ]
        ],
        [
          "வீடியோ அழைப்பில் 'டிஜிட்டல் அரெஸ்ட்' எனப் பயமுறுத்தி பணம் கேட்டால் உண்மை என்ன?",
          [
            "காவல்துறை டிஜிட்டல் அரெஸ்ட் செய்வதில்லை—அழைப்பைத் துண்டித்து 1930-ஐ அழையுங்கள்",
            "உடனே சரிபார்ப்புக் கட்டணம் செலுத்த வேண்டும்",
            "இரவு முழுவதும் அழைப்பில் இருக்க வேண்டும்"
          ]
        ],
        [
          "இந்தியாவில் சைபர் மோசடி நடந்தால் முதலில் எந்த உதவி எண்ணை அழைக்க வேண்டும்?",
          [
            "1930 (உடனே உங்கள் வங்கிக்கும் தெரிவிக்கவும்)",
            "ஒரு வாரம் காத்திருக்கவும்",
            "மோசடிக்காரருக்குப் பதில் அனுப்பவும்"
          ]
        ]
      ]
    }
  },
  "hi": {
    "titles": {
      "phone": "स्मार्टफ़ोन की बुनियादी बातें",
      "net": "इंटरनेट का उपयोग",
      "wa": "व्हाट्सऐप",
      "pay": "डिजिटल भुगतान",
      "safe": "धोखाधड़ी से सुरक्षित रहें"
    },
    "steps": {
      "phone": [
        "फ़ोन चालू करने के लिए साइड का बटन दबाएँ।",
        "अनलॉक करने के लिए ऊपर की ओर स्वाइप करें।",
        "कॉल करने के लिए हरे फ़ोन आइकन पर टैप करें।",
        "आवाज़ बदलने के लिए साइड के वॉल्यूम बटन इस्तेमाल करें।",
        "वाई-फ़ाई जोड़ने के लिए: सेटिंग्स खोलें, वाई-फ़ाई पर टैप करें, अपना नेटवर्क चुनें, पासवर्ड लिखें।"
      ],
      "net": [
        "क्रोम या ब्राउज़र का आइकन खोलें।",
        "ऊपर की सर्च बार पर टैप करें।",
        "जो खोजना है वह लिखें, जैसे 'आज का मौसम'।",
        "सर्च पर टैप करें और नतीजे पढ़ें।",
        "वापस जाने के लिए पीछे वाले तीर पर टैप करें।"
      ],
      "wa": [
        "व्हाट्सऐप खोलें।",
        "चैट खोलने के लिए व्यक्ति के नाम पर टैप करें।",
        "संदेश लिखें और हरे भेजें-तीर पर टैप करें।",
        "फ़ोटो भेजने के लिए पेपरक्लिप या प्लस आइकन पर टैप करें।",
        "गैलरी चुनें, फ़ोटो चुनें, भेजें पर टैप करें।"
      ],
      "pay": [
        "भरोसेमंद पेमेंट ऐप (UPI ऐप) खोलें।",
        "QR स्कैन या संपर्क को भुगतान चुनें।",
        "जिसे भुगतान कर रहे हैं, उसका नाम जाँच लें।",
        "राशि ध्यान से लिखें।",
        "अपना पिन डालें। अपना पिन या OTP किसी को न बताएँ।"
      ],
      "safe": [
        "बैंक कभी कॉल या संदेश पर आपका OTP या पिन नहीं माँगते।",
        "अनजाने संदेशों में आए लिंक पर टैप न करें।",
        "'आपने इनाम जीता है' वाले संदेश लगभग हमेशा धोखाधड़ी होते हैं।",
        "संदेह हो तो कार्ड पर छपे नंबर से बैंक को फ़ोन करें।",
        "मुख्य पृष्ठ पर धोखाधड़ी जाँच का उपयोग करें।"
      ]
    },
    "quiz": {
      "phone": [
        [
          "वाई-फ़ाई कहाँ जोड़ते हैं?",
          [
            "सेटिंग्स",
            "कैमरा",
            "कैलकुलेटर"
          ]
        ],
        [
          "साइड के बटन क्या बदलते हैं?",
          [
            "आवाज़ (वॉल्यूम)",
            "वॉलपेपर",
            "समय"
          ]
        ],
        [
          "फ़ोन की स्क्रीन बंद होने पर उसे कैसे जगाते हैं?",
          [
            "साइड का पावर बटन दबाएँ",
            "फ़ोन को ज़ोर से हिलाएँ",
            "ईयरफ़ोन लगाएँ"
          ]
        ],
        [
          "फ़ोन कॉल करने के लिए किस आइकन पर टैप करते हैं?",
          [
            "हरा फ़ोन आइकन",
            "सेटिंग्स गियर आइकन",
            "गैलरी आइकन"
          ]
        ],
        [
          "बैंकिंग के लिए अनजान खुले वाई-फ़ाई से क्यों बचना चाहिए?",
          [
            "असुरक्षित पब्लिक वाई-फ़ाई पर दूसरे लोग आपका डेटा देख सकते हैं",
            "इससे स्पीकर बंद हो जाता है",
            "इससे फ़ोटो हट जाती हैं"
          ]
        ]
      ],
      "net": [
        [
          "सर्च कहाँ लिखते हैं?",
          [
            "सर्च बार",
            "वॉल्यूम कुंजी",
            "कैमरा"
          ]
        ],
        [
          "वापस कैसे जाते हैं?",
          [
            "पीछे वाला तीर",
            "पावर ऑफ़",
            "घुमाएँ"
          ]
        ],
        [
          "वेबसाइट खोलने के लिए किस ऐप पर टैप करते हैं?",
          [
            "क्रोम या ब्राउज़र आइकन",
            "घड़ी का आइकन",
            "कैलकुलेटर आइकन"
          ]
        ],
        [
          "कौन-सा निशान दिखाता है कि वेबसाइट का कनेक्शन सुरक्षित है?",
          [
            "https:// और ताले (लॉक) का निशान",
            "चमकता इनाम बैनर",
            "लाल चेतावनी त्रिकोण"
          ]
        ],
        [
          "बैंक हेल्पलाइन नंबर खोजने का सबसे सुरक्षित तरीका क्या है?",
          [
            "डेबिट कार्ड के पीछे छपा नंबर या बैंक की आधिकारिक वेबसाइट",
            "व्हाट्सऐप फ़ॉरवर्ड संदेश से",
            "पॉप-अप विज्ञापन से"
          ]
        ]
      ],
      "wa": [
        [
          "फ़ोटो कैसे भेजते हैं?",
          [
            "प्लस या पेपरक्लिप आइकन पर टैप करें",
            "फ़ोन हिलाएँ",
            "उन्हें फ़ोन करें"
          ]
        ],
        [
          "संदेश कौन भेजता है?",
          [
            "हरा तीर",
            "लाल बटन",
            "होम बटन"
          ]
        ],
        [
          "परिवार के सदस्य से चैट कैसे खोलते हैं?",
          [
            "चैट सूची में उनके नाम पर टैप करें",
            "व्हाट्सऐप हटा दें",
            "वाई-फ़ाई बंद कर दें"
          ]
        ],
        [
          "कोई अनजान व्यक्ति व्हाट्सऐप पर '.apk' फ़ाइल भेजे तो क्या करें?",
          [
            "उसे न खोलें और न इंस्टॉल करें; हटाएँ और ब्लॉक करें",
            "तुरंत इंस्टॉल करें",
            "सभी को भेजें"
          ]
        ],
        [
          "नए नंबर से रिश्तेदार बनकर कोई तुरंत पैसे माँगे तो आपको...",
          [
            "फ़ोन में सेव उनके पुराने नंबर पर सीधे कॉल करके जाँच करें",
            "तुरंत पैसे भेज दें",
            "अपना बैंक OTP बता दें"
          ]
        ]
      ],
      "pay": [
        [
          "क्या पिन किसी को बताना चाहिए?",
          [
            "कभी नहीं",
            "दोस्तों को",
            "अगर कोई फ़ोन करे"
          ]
        ],
        [
          "भुगतान से पहले आपको...",
          [
            "नाम जाँचना चाहिए",
            "आँखें बंद करनी चाहिए",
            "दो बार भुगतान करना चाहिए"
          ]
        ],
        [
          "क्या खाते में पैसे पाने (Receive) के लिए UPI पिन डालना पड़ता है?",
          [
            "नहीं, पैसे पाने के लिए कभी पिन नहीं डालना पड़ता",
            "हाँ, हर बार",
            "केवल कैशबैक के लिए"
          ]
        ],
        [
          "किसी अनजान QR कोड को स्कैन करके UPI पिन डालने पर क्या होता है?",
          [
            "आपके खाते से पैसे बाहर चले जाते हैं",
            "मुफ़्त इनाम के पैसे आते हैं",
            "फ़ोन तेज़ी से चार्ज होता है"
          ]
        ],
        [
          "UPI पिन डालने से पहले कौन-सी दो बातें जरूर जाँचें?",
          [
            "पाने वाले का नाम और सही राशि",
            "बैटरी स्तर और वॉलपेपर",
            "फ़ोन का रंग और समय"
          ]
        ]
      ],
      "safe": [
        [
          "संदेश आता है 'आपने ₹50,000 जीते, अभी टैप करें'। यह...",
          [
            "शायद धोखाधड़ी है",
            "असली है",
            "बैंक का तोहफ़ा है"
          ]
        ],
        [
          "क्या बैंक आपका OTP माँगेगा?",
          [
            "नहीं, कभी नहीं",
            "हाँ",
            "कभी-कभी"
          ]
        ],
        [
          "KYC के लिए कोई AnyDesk या TeamViewer इंस्टॉल करने को कहे तो...",
          [
            "तुरंत कॉल काट दें—स्क्रीन-शेयर ऐप ठगों को आपके फ़ोन का नियंत्रण देते हैं",
            "तुरंत ऐप इंस्टॉल करें",
            "डेबिट कार्ड नंबर पढ़कर सुनाएँ"
          ]
        ],
        [
          "वीडियो कॉल पर कोई 'डिजिटल अरेस्ट' बताकर पैसे माँगे तो सच क्या है?",
          [
            "पुलिस डिजिटल अरेस्ट नहीं करती—कॉल काटें और 1930 पर कॉल करें",
            "तुरंत वेरिफिकेशन शुल्क भरें",
            "रात भर कॉल पर बने रहें"
          ]
        ],
        [
          "भारत में साइबर ठगी होने पर सबसे पहले किस हेल्पलाइन पर कॉल करना चाहिए?",
          [
            "1930 (और तुरंत अपने बैंक को सूचित करें)",
            "एक सप्ताह इंतज़ार करें",
            "ठग के नंबर पर जवाब दें"
          ]
        ]
      ]
    }
  }
};

export function getLessonTitle(lesson: LessonItem, lang: Lang): string {
  return LESSON_I18N[lang]?.titles[lesson.id] || lesson.title;
}

export function getLessonSteps(lesson: LessonItem, lang: Lang): string[] {
  return LESSON_I18N[lang]?.steps[lesson.id] || lesson.steps;
}

export function getLessonQuiz(lesson: LessonItem, lang: Lang): LessonQuizItem[] {
  const tr = LESSON_I18N[lang]?.quiz?.[lesson.id];
  return lesson.quiz.map((q, idx) => ({
    q: tr?.[idx]?.[0] || q.q,
    o: tr?.[idx]?.[1] || q.o,
    a: q.a,
  }));
}

const UI: Record<Lang, Record<string, string>> = {
  "en": {
    "tagline": "One Click Towards Digital Independence.",
    "sub": "Learn Technology. Stay Connected. Stay Safe.",
    "title": "Learn Your Phone, Step by Step",
    "helper": "SilverBot",
    "helperTagline": "Your friendly digital safety companion.",
    "scam": "Scam Checker",
    "practice": "Practice Phone",
    "sos": "Emergency Help",
    "home": "Home",
    "back": "Back",
    "read": "Read aloud",
    "quiz": "Take the quiz",
    "quizT": "Quiz",
    "submit": "Submit",
    "score": "Your score",
    "well": "Well done!",
    "tryagain": "Good try! Please read the lesson once more.",
    "nHome": "Home",
    "nLearn": "Learn",
    "nPractice": "Practice",
    "nScam": "Scam Check",
    "nHelper": "SilverBot",
    "nSos": "Help!",
    "welcome": "Welcome",
    "startLearning": "Start learning",
    "myDash": "My dashboard",
    "account": "Account",
    "mission": "Today's mission",
    "missionNew": "Start with this lesson",
    "missionRetry": "Improve your score here",
    "missionDone": "All lessons tried! Keep practising on the Practice Phone.",
    "lessonsAtt": "Lessons tried",
    "avgScore": "Average score",
    "practiceDone": "Practice tasks done",
    "learnTitle": "Learn step by step",
    "learnSub": "Choose a topic. Read the steps, listen, and try a short quiz.",
    "toolsTitle": "Helpful tools",
    "toolHelperSub": "Your friendly digital safety companion",
    "toolScamSub": "Paste a message or link to check",
    "toolPracticeSub": "12 safe pretend-phone & scam drills",
    "toolSosSub": "Do this now if money was lost",
    "dashTitle": "My learning dashboard",
    "yourName": "Your name",
    "saveProfile": "Save",
    "lessonProgress": "Your lesson progress",
    "notAttempted": "Not tried yet",
    "latestScore": "latest quiz score",
    "badgesT": "Your badges",
    "earned": "Earned",
    "notEarned": "Not yet",
    "recent": "Recent activity",
    "noActivity": "No activity yet.",
    "synced": "Progress is saved to your account.",
    "localOnly": "Progress is saved only in this browser. Sign in to keep it safe.",
    "bFirst": "First Lesson",
    "bNet": "Internet Explorer",
    "bWa": "WhatsApp Beginner",
    "bPay": "Payments Learner",
    "bSafe": "Scam Champion",
    "bMaster": "SilverClick Master",
    "bPractice": "Practice Explorer",
    "accTitle": "SilverClick account",
    "signedAs": "Signed in as",
    "signOut": "Sign out",
    "createAcc": "Create an account",
    "accHint": "Use a unique password. Never reuse your banking password.",
    "nameL": "Name",
    "userL": "Username",
    "passL": "Password",
    "createBtn": "Create account",
    "haveAcc": "Already registered?",
    "signIn": "Sign in",
    "wait": "Please wait…",
    "exportData": "Download my data",
    "deleteAccount": "Delete account",
    "deletePassword": "Password to confirm deletion",
    "deleteWarning": "This permanently deletes your SilverClick account and server-saved learning progress.",
    "deleteConfirm": "Delete my account permanently",
    "deleteSuccess": "Your account and server-saved progress were deleted.",
    "chatIntro": "Ask SilverBot any question—general knowledge, daily life, recipes, science, your phone, or online safety. Never type passwords, PINs, or OTPs.",
    "chatPh": "Ask SilverBot any question...",
    "send": "Send",
    "voiceIn": "Speak",
    "chatEx": "Hello! I am SilverBot, your friendly AI assistant. Ask me anything—everyday questions, general knowledge, recipes, technology, or staying safe online.",
    "chip1": "Explain AI simply",
    "q1": "What is artificial intelligence in simple words?",
    "chip2": "Connect Wi-Fi",
    "q2": "How do I connect to Wi-Fi?",
    "chip3": "Healthy breakfast",
    "q3": "Give me 3 quick and healthy Indian breakfast ideas.",
    "report": "Report wrong answer",
    "reportAsk": "What was incorrect or confusing? Do not include passwords, PINs or OTPs.",
    "reportThanks": "Thank you. Your feedback was submitted.",
    "reportFail": "Could not submit feedback. Please try again later.",
    "thinking": "Thinking…",
    "listenAns": "Listen",
    "helperOffline": "SilverBot could not reach the server right now. Please try again shortly.",
    "micNo": "Voice input is not supported in this browser. Please type.",
    "micDenied": "Please allow microphone access in your browser.",
    "micFail": "Voice input failed. Please try again or type your question.",
    "listening": "Listening… speak now",
    "scamTitle": "Scam Checker",
    "scamHero": "Got a strange message? Check it before you click.",
    "exTry": "Try an example",
    "exKyc": "Fake KYC SMS",
    "exPrize": "Prize scam",
    "exSafe": "Normal bank alert",
    "exKycText": "Dear customer, your SBI account will be blocked today. Update KYC now at http://sbi-kyc-update.xyz/login",
    "exPrizeText": "Congratulations! You won Rs 50,000. Pay a small processing fee to claim your prize.",
    "exSafeText": "Rs 450 debited from A/c XX1234 on 03-Dec via UPI. Avl bal Rs 9,400. -SBI",
    "paste": "Paste",
    "clear": "Clear",
    "retry": "Retry",
    "lessonTick": "Tap a step to tick it off.",
    "quizAnswerAll": "Please answer every question first.",
    "vGroup": "Voice controls",
    "vPlay": "Play",
    "vPause": "Pause",
    "vResume": "Resume",
    "vStop": "Stop",
    "vSpeed": "Speed",
    "vSlow": "Slow",
    "vNormal": "Normal",
    "vFast": "Fast",
    "vVoice": "Voice",
    "vAutoVoice": "Automatic voice",
    "vLang": "Read-aloud language",
    "vAutoLang": "App language",
    "vAuto": "Read aloud automatically",
    "vSpeaking": "Speaking…",
    "vPaused": "Paused",
    "vLoading": "Getting ready…",
    "vNothing": "There is nothing to read on this screen.",
    "vNoVoice": "This device has no {lang} voice, so it cannot read this aloud. Add a {lang} voice in your device settings, or read the text on screen.",
    "vNoSupport": "This browser cannot read text aloud. Try the latest Chrome or Edge.",
    "homeSpeak": "Welcome to SilverClick. Choose a lesson, the Practice Phone, the Scam Checker, or SilverBot.",
    "quizSpeak": "Answer the questions and press Submit.",
    "seniorMode": "Senior Citizen Mode",
    "seniorOn": "Senior mode is on",
    "seniorOff": "Senior mode is off",
    "contrastMode": "High Contrast",
    "explainSimple": "Explain simply",
    "stepByStep": "Step by step",
    "normal": "Normal answer",
    "liveChecks": "Threat-intelligence URL checks",
    "noLive": "No live reputation source responded",
    "checkedAt": "Checked at",
    "scamFeedback": "Report a wrong result",
    "scamFeedbackAsk": "What was incorrect? Do not paste the message, phone number, OTP or account details.",
    "sosTitle": "Think you were scammed? Do this now",
    "s1": "Stop. Do not send any more money, and never share your OTP or PIN.",
    "s2": "Call your bank now, using the number on your card. Ask them to block your card or account.",
    "s3": "Call the National Cyber Crime Helpline: 1930. It is open 24 hours.",
    "s4": "Also report online at cybercrime.gov.in. Keep screenshots and payment details ready.",
    "s5": "Tell a family member you trust. Scams can happen to anyone.",
    "callBtn": "Call 1930 Helpline",
    "webBtn": "Report at cybercrime.gov.in",
    "sosNote": "Calling 1930 does not replace telling your bank.",
    "wrongTap": "Not that one. Try again.",
    "trOpen": "Speech & text translator",
    "trTitle": "Translate speech or text",
    "trSource": "Text language",
    "trTarget": "Translate into",
    "trTranslate": "Translate",
    "trListen": "Speak text",
    "trPlaceholder": "Type or speak the text to translate...",
    "trResult": "Translation",
    "trRepeat": "Listen to translation",
    "trBack": "Back to SilverBot",
    "trBusy": "Translating…",
    "trError": "Translation is unavailable right now.",
    "trVoiceHelp": "Voice recognition and spoken voices depend on your browser and device.",
    "pwaInstallBtn": "Install App",
    "pwaGuideTitle": "Install SilverClick on Your Device",
    "pwaGuideIos": "Tap the Share icon at the bottom of Safari, then choose Add to Home Screen.",
    "pwaGuideBrowser": "Open your browser menu and choose 'Install app' or 'Add to Home screen' for instant offline SOS access.",
    "offlineBannerText": "You are offline. Emergency 1930 SOS and your saved family contact still work.",
    "offlineOpenSos": "Open Offline SOS",
    "offlineSosReady": "Available offline anytime — 1930 helpline, checklist & family contact work without internet.",
    "scamUploadBtn": "Upload Screenshot / Photo",
    "scamPhotoReady": "Screenshot attached — ready to scan",
    "scamPhotoClear": "Remove photo",
    "scamExtracted": "Text read from your screenshot",
    "askFamilyBtn": "Ask a Family Member to Check This",
    "familyCardTitle": "Trusted Family Contact",
    "familyCardSub": "Save a son, daughter, or trusted relative on this device so you can reach or alert them in one tap — even offline.",
    "familyNameL": "Family member's name",
    "familyPhoneL": "Phone / WhatsApp number",
    "familySave": "Save Contact",
    "familySaved": "Trusted family contact saved on this device.",
    "familyCall": "Call",
    "familyWa": "WhatsApp Alert",
    "familySms": "Send SMS Alert",
    "familyShareNative": "Share with App",
    "familyCopy": "Copy Summary",
    "familyCopied": "Copied!",
    "familyQuickSetup": "Save a family member's name & number here so you can share results in one tap:",
    "familyAddBtn": "Add Family Member",
    "familyRelationL": "Relation (e.g. Son, Daughter)",
    "familyRemoveBtn": "Remove",
    "familyPrimaryBadge": "Primary",
    "familyLimitNote": "You can save up to 6 trusted family members on this device.",
    "familyInvalidError": "Please enter a name and a valid phone number (7–15 digits).",
    "familyDuplicateError": "This phone number is already in your family list.",
    "familySelectMember": "Choose family member to alert",
    "seniorHeroBadge": "Senior Citizen Quick Mode Active",
    "seniorQuickSub": "Large easy-tap buttons, calm voice pace, and essential safety tools.",
    "seniorShowFull": "Show all lessons & tools",
    "seniorShowSimple": "Back to large simple buttons",
    "alertsTitle": "Verified Scam-Awareness Alerts",
    "alertsSub": "Latest official fraud warnings in plain language so you know what to watch out for.",
    "alertsSource": "Source",
    "alertsRedFlag": "Red Flag",
    "alertsAction": "What To Do",
    "alertsRead": "Listen to Alert",
    "scamEngineLabel": "AI Engine",
    "scamEngineAuto": "Auto (Gemini + Fallback)",
    "scamEngineGemini": "Gemini Cloud AI",
    "scamEngineOllama": "Ollama Local AI",
    "scamBreakdownTitle": "Safety Score Breakdown",
    "scamRuleScore": "Pattern Check",
    "scamUrlScore": "Website Risk",
    "scamPhoneScore": "Contact Risk",
    "scamAiScore": "AI Review",
    "scamWebsiteProbe": "Live Website Inspection",
    "safetyReportTitle": "Personal Safety Report",
    "safetyReportSub": "Your overall readiness across digital safety lessons, Scam Phone drills, and checks.",
    "safetyReadiness": "Digital Safety Readiness",
    "safetyScansLabel": "Scam Checks Done",
    "safetyThreatsBlocked": "Suspicious Items Flagged",
    "safetyDownloadReport": "Download Safety Report",
    "safetyNextRec": "Recommended Next Step",
    "privacyTitle": "Privacy Policy & Consent Controls",
    "privacyBtn": "Privacy & Consent",
    "privacyIntro": "SilverClick respects your privacy. Choose which optional features are active on this device and account.",
    "privacyOptSync": "Save anonymized scam scan counts for my Personal Safety Report",
    "privacyOptVoice": "Allow Gemini Voice Assistant & multilingual cloud read-aloud",
    "privacyOptUrl": "Check pasted website links against live phishing feeds & web verification",
    "privacySave": "Save Preferences",
    "privacySaved": "Privacy preferences saved.",
    "privacyClose": "Close",
    "privacyCommitmentsTitle": "Core Privacy Commitments",
    "privacyCommit1": "SilverClick does not sell personal data or store raw OTPs, passwords, or uploaded scam screenshots after analysis.",
    "privacyCommit2": "You can export or permanently delete your account data anytime from the Account screen.",
    "vSettings": "Voice settings",
    "vGender": "Voice Type",
    "vGenderAny": "Any",
    "vGenderFemale": "Female",
    "vGenderMale": "Male",
    "vTest": "Test Voice",
    "vEnableCloud": "Enable AI Voice",
    "vNeedsCloudConsent": "No local {lang} voice on device. Tap Enable AI Voice for clear speech.",
    "vNoVoiceForLang": "No {lang} voice installed on this device.",
    "vDeviceVoices": "Device Voices",
    "vAiVoices": "AI Neural Voices (All Languages)",
    "vOtherVoices": "Other Device Voices",
    "skipToContent": "Skip to content",
    "darkMode": "Dark Mode",
    "reducedMotion": "Reduce Motion",
    "decreaseFont": "Decrease text size",
    "increaseFont": "Increase text size",
    "stepsLabel": "steps",
    "voiceStudioBadge": "Voice & Audio Studio",
    "voiceStudioTitle": "Live Speech Translation & Audio Transcription",
    "voiceStudioSub": "Speak naturally for real-time voice translation, live dictation, or audio clip transcription across 15+ languages.",
    "voiceStudioBtn": "Open Voice Translator",
    "sbTabText": "Text & Voice Chat",
    "sbTabLive": "Live Voice Conversation",
    "sbLiveTitle": "Talk directly with SilverBot",
    "sbLiveSub": "Speak naturally in real time. You can interrupt anytime by speaking.",
    "sbLiveVoiceLabel": "Voice:",
    "sbLiveStart": "Start Voice Conversation",
    "sbLiveConnecting": "Connecting…",
    "sbLiveEnd": "End Voice Conversation",
    "sbLiveActive": "Live Audio Active",
    "sbLiveListening": "Listening… ask SilverBot anything!",
    "sbLiveIdlePrompt": "Press Start Voice Conversation above to talk with SilverBot.",
    "sbLiveTypePh": "Or type a message during your voice call...",
    "sbYou": "You",
    "sbLiveConnectErr": "Unable to connect live voice session. Please try again.",
    "trStudioTitle": "Voice Translation & Audio Studio",
    "trStudioSub": "Translate live spoken conversations, transcribe voice in real time or from audio files, and translate written text.",
    "trTabLive": "Live Translation",
    "trTabTranscribe": "Transcribe Audio",
    "trLiveTitle": "Real-Time Speech Translation",
    "trLiveSub": "Speak naturally into your microphone and hear instant spoken translation in your chosen language.",
    "trLiveTargetLabel": "Translate Speech Into",
    "trLiveVoiceLabel": "Output Voice Style",
    "trLiveMirrorVoice": "Mirror Speaker Voice",
    "trLiveStart": "Start Live Translation",
    "trLiveStop": "Stop Live Translation",
    "trLiveListeningBadge": "Listening & Translating",
    "trLiveSpeakNow": "Speak now—your words and their spoken translation will appear here.",
    "trLiveIdlePrompt": "Pick a target language and press Start Live Translation.",
    "trSpokenLabel": "Spoken",
    "trTranslationLabel": "Translation",
    "trSpeechLangTitle": "Speech Language",
    "trSpeechLangSub": "Leave on Auto-detect or choose a spoken language for higher accuracy.",
    "trAutoDetect": "Auto-detect language",
    "trLiveMicTitle": "Live Microphone Transcription",
    "trLiveMicSub": "Turns speech into clear readable text as you talk.",
    "trStartDictation": "Start Live Dictation",
    "trStopDictation": "Stop Dictation",
    "trTranscribing": "Transcribing…",
    "trDictationListening": "Listening closely—start speaking…",
    "trDictationIdle": "Press Start Live Dictation to convert speech into text automatically.",
    "trCopy": "Copy",
    "trClear": "Clear",
    "trFileTitle": "Transcribe Audio File or Voice Clip",
    "trFileSub": "Upload a saved voice message or record a short clip to read what was said.",
    "trUploadAudio": "Upload Audio File",
    "trRecordClip": "Record Voice Clip",
    "trStopClip": "Stop & Transcribe Clip",
    "trTranscriptLabel": "Transcript",
    "scamSubtitleBadges": "Screenshot & QR Scan · APK Safety Check · Threat DB · Unified Risk Engine",
    "scamQrBtn": "Scan QR Image",
    "scamQrCameraBtn": "Camera QR",
    "scamApkBtn": "Check APK File",
    "scamQrTitle": "QR Destination Pre-Open Warning",
    "scamQrSafeNote": "Never scan a QR code or approve a prompt to RECEIVE money.",
    "scamQrOpenWarn": "Do not open unverified QR links blindly. Review the domain and risk score first.",
    "scamQrOpenLink": "Open Verified Link",
    "scamApkTitle": "APK Safety Check (Static Only — Never Installed)",
    "scamApkCertPresent": "Signing certificate found (banking apps outside Play Store remain unsafe)",
    "scamApkCertMissing": "No valid Android signing certificate found",
    "scamApkPerms": "Risky Permissions",
    "scamConfidence": "Confidence",
    "scamEvidenceTitle": "Why This Score Was Given (Evidence)",
    "scamActionsTitle": "Recommended Actions",
    "scamDownloadReport": "Download Report",
    "scamThreatDbTitle": "Threat Database",
    "scamThreatDbRefresh": "Update Feeds",
    "scamRemoteOffBanner": "Live threat-feed web checks are off per your privacy preferences.",
    "scamRemoteEnableBtn": "Enable Live Feeds",
    "scamRedirectChain": "Redirect chain",
    "editBtn": "Edit",
    "cancelBtn": "Cancel",
    "savedBtn": "Saved",
    "retryBtn": "Retry",
    "totalLabel": "total",
    "dashReportError": "Could not load synced safety report right now. Showing local progress.",
    "quizQuestionsLabel": "questions",
    "quizCorrectOf": "correct",
    "quizReviewTitle": "Answer Review",
    "quizYourChoice": "Your choice",
    "quizCorrectChoice": "Correct answer",
    "scamGuideTitle": "Detailed Guide: How Common Scams Work",
    "scamGuideSub": "Understand each major fraud method in detail so you can spot tricks before tapping or paying.",
    "scamGuideHowItWorks": "How this scam works",
    "scamGuideRedFlags": "Warning signs",
    "scamGuideStaySafe": "How to stay safe",
    "scamGuideTryBtn": "Try Example",
    "quizReadQuestion": "Read question",
    "quizOptionPrefix": "Option",
    "quizReadReview": "Read score & review",
    "scamOcrLangLabel": "Screenshot script",
    "scamReadExtracted": "Read extracted text",
    "familyLoopTitle": "Family & Caregiver Review Loop",
    "familyLoopSub": "Track alerts shared with your trusted family contact and mark whether they confirmed it safe or told you to block it.",
    "familyLogBtn": "Save to Family Review",
    "familyPending": "Waiting for family review",
    "familyConfirmedSafe": "Confirmed Safe by Family",
    "familyBlockNow": "Block & Report Immediately",
    "familyConfirmSafeBtn": "Mark Safe",
    "familyBlockNowBtn": "Block Now",
    "familyNotePlaceholder": "Optional family note (e.g., Called Amma, real bank message)",
    "familyBlockGuidance": "Do not reply or tap any link. Block the sender now, avoid entering any UPI PIN, and dial 1930 if money was moved.",
    "familyClearResolved": "Clear resolved",
    "sosChecklistProgress": "Quick-Lock Progress",
    "sos1930ScriptTitle": "1930 Cybercrime Call Script",
    "sos1930ScriptSub": "Keep calm and read these exact details when calling 1930 to speed up freezing stolen money:",
    "sosReadScript": "Read Script Aloud",
    "sosCopyScript": "Copy Script",
    "sosScriptCopied": "Script copied",
    "sosQuickFreezeTitle": "Immediate Digital Quick-Lock Actions",
    "sosQuickFreezeBank": "Call your bank's official card/account freeze helpline from the back of your card.",
    "sosQuickFreezeUpi": "Open your UPI app → Profile/Settings → Disable AutoPay mandates & reset UPI PIN.",
    "sosQuickFreezeApps": "Check Settings → Apps and immediately uninstall AnyDesk, TeamViewer, QuickSupport, or unknown APKs.",
    "caregiverPageTitle": "Family Caregiver Safety Review",
    "caregiverPageSub": "A family member shared this suspicious item with you for quick verification. Choose whether it is safe or should be blocked immediately.",
    "caregiverLoading": "Loading shared safety alert…",
    "caregiverExpired": "This caregiver review link has expired or is no longer valid.",
    "caregiverSavedConfirm": "Your decision has been synced to the SilverClick Family Review Loop.",
    "caregiverBackApp": "Open SilverClick Home",
    "caregiverSyncRefresh": "Refresh Status",
    "caregiverSyncUpdated": "Synced with caregiver",
    "caregiverShareLinkLabel": "Remote caregiver sync link",
    "offlinePackTitle": "Offline Regional OCR & Font Pack",
    "offlinePackSub": "Download Kannada, Tamil, Hindi & English reading fonts and screenshot OCR language packs once for offline use.",
    "offlinePackBtn": "Cache Offline OCR & Fonts",
    "offlinePackDownloading": "Caching fonts & OCR packs…",
    "offlinePackReady": "Offline fonts & regional OCR ready",
    "offlinePackFailed": "Some offline files could not be cached yet. Check your internet and try again."
  },
  "kn": {
    "tagline": "ಡಿಜಿಟಲ್ ಸ್ವಾವಲಂಬನೆಯತ್ತ ಒಂದು ಕ್ಲಿಕ್.",
    "sub": "ತಂತ್ರಜ್ಞಾನ ಕಲಿಯಿರಿ. ಸಂಪರ್ಕದಲ್ಲಿರಿ. ಸುರಕ್ಷಿತರಾಗಿರಿ.",
    "title": "ಹಂತ ಹಂತವಾಗಿ ನಿಮ್ಮ ಫೋನ್ ಕಲಿಯಿರಿ",
    "helper": "SilverBot",
    "helperTagline": "ನಿಮ್ಮ ಸ್ನೇಹಮಯ ಡಿಜಿಟಲ್ ಸುರಕ್ಷತಾ ಸಂಗಾತಿ.",
    "scam": "ವಂಚನೆ ಪರೀಕ್ಷಕ",
    "practice": "ಅಭ್ಯಾಸ ಫೋನ್",
    "sos": "ತುರ್ತು ಸಹಾಯ",
    "home": "ಮುಖಪುಟ",
    "back": "ಹಿಂದೆ",
    "read": "ಓದಿ ಹೇಳಿ",
    "quiz": "ರಸಪ್ರಶ್ನೆ ತೆಗೆದುಕೊಳ್ಳಿ",
    "quizT": "ರಸಪ್ರಶ್ನೆ",
    "submit": "ಸಲ್ಲಿಸಿ",
    "score": "ನಿಮ್ಮ ಅಂಕ",
    "well": "ಚೆನ್ನಾಗಿದೆ!",
    "tryagain": "ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ! ದಯವಿಟ್ಟು ಪಾಠವನ್ನು ಮತ್ತೊಮ್ಮೆ ಓದಿ.",
    "nHome": "ಮುಖಪುಟ",
    "nLearn": "ಕಲಿಕೆ",
    "nPractice": "ಅಭ್ಯಾಸ",
    "nScam": "ವಂಚನೆ",
    "nHelper": "SilverBot",
    "nSos": "ತುರ್ತು",
    "welcome": "ಸ್ವಾಗತ",
    "startLearning": "ಕಲಿಯಲು ಪ್ರಾರಂಭಿಸಿ",
    "myDash": "ನನ್ನ ಪ್ರಗತಿ",
    "account": "ಖಾತೆ",
    "mission": "ಇಂದಿನ ಕಾರ್ಯ",
    "missionNew": "ಈ ಪಾಠದಿಂದ ಪ್ರಾರಂಭಿಸಿ",
    "missionRetry": "ಇಲ್ಲಿ ನಿಮ್ಮ ಅಂಕ ಹೆಚ್ಚಿಸಿ",
    "missionDone": "ಎಲ್ಲಾ ಪಾಠಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿದ್ದೀರಿ! ಅಭ್ಯಾಸ ಫೋನ್‌ನಲ್ಲಿ ಅಭ್ಯಾಸ ಮುಂದುವರಿಸಿ.",
    "lessonsAtt": "ಪ್ರಯತ್ನಿಸಿದ ಪಾಠಗಳು",
    "avgScore": "ಸರಾಸರಿ ಅಂಕ",
    "practiceDone": "ಮುಗಿದ ಅಭ್ಯಾಸಗಳು",
    "learnTitle": "ಹಂತ ಹಂತವಾಗಿ ಕಲಿಯಿರಿ",
    "learnSub": "ಒಂದು ವಿಷಯ ಆರಿಸಿ. ಹಂತಗಳನ್ನು ಓದಿ, ಕೇಳಿ, ಚಿಕ್ಕ ರಸಪ್ರಶ್ನೆ ಮಾಡಿ.",
    "toolsTitle": "ಸಹಾಯಕ ಸಾಧನಗಳು",
    "toolHelperSub": "ನಿಮ್ಮ ಸ್ನೇಹಮಯ ಡಿಜಿಟಲ್ ಸುರಕ್ಷತಾ ಸಂಗಾತಿ",
    "toolScamSub": "ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿ",
    "toolPracticeSub": "12 ಸುರಕ್ಷಿತ ಫೋನ್ ಮತ್ತು ವಂಚನೆ ಅಭ್ಯಾಸಗಳು",
    "toolSosSub": "ಹಣ ಹೋದರೆ ಈಗಲೇ ಇದನ್ನು ಮಾಡಿ",
    "dashTitle": "ನನ್ನ ಕಲಿಕೆಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    "yourName": "ನಿಮ್ಮ ಹೆಸರು",
    "saveProfile": "ಉಳಿಸಿ",
    "lessonProgress": "ನಿಮ್ಮ ಪಾಠ ಪ್ರಗತಿ",
    "notAttempted": "ಇನ್ನೂ ಪ್ರಯತ್ನಿಸಿಲ್ಲ",
    "latestScore": "ಇತ್ತೀಚಿನ ರಸಪ್ರಶ್ನೆ ಅಂಕ",
    "badgesT": "ನಿಮ್ಮ ಬ್ಯಾಡ್ಜ್‌ಗಳು",
    "earned": "ಗಳಿಸಿದ್ದೀರಿ",
    "notEarned": "ಇನ್ನೂ ಇಲ್ಲ",
    "recent": "ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ",
    "noActivity": "ಇನ್ನೂ ಚಟುವಟಿಕೆ ಇಲ್ಲ.",
    "synced": "ಪ್ರಗತಿ ನಿಮ್ಮ ಖಾತೆಗೆ ಉಳಿಸಲಾಗಿದೆ.",
    "localOnly": "ಪ್ರಗತಿ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿದಿದೆ. ಸುರಕ್ಷಿತವಾಗಿಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
    "bFirst": "ಮೊದಲ ಪಾಠ",
    "bNet": "ಇಂಟರ್ನೆಟ್ ಅನ್ವೇಷಕ",
    "bWa": "ವಾಟ್ಸಾಪ್ ಆರಂಭಿಕ",
    "bPay": "ಪಾವತಿ ಕಲಿಯುವವರು",
    "bSafe": "ವಂಚನೆ ಚಾಂಪಿಯನ್",
    "bMaster": "ಸಿಲ್ವರ್‌ಕ್ಲಿಕ್ ಮಾಸ್ಟರ್",
    "bPractice": "ಅಭ್ಯಾಸ ಅನ್ವೇಷಕ",
    "accTitle": "ಸಿಲ್ವರ್‌ಕ್ಲಿಕ್ ಖಾತೆ",
    "signedAs": "ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ:",
    "signOut": "ಸೈನ್ ಔಟ್",
    "createAcc": "ಖಾತೆ ರಚಿಸಿ",
    "accHint": "ವಿಶಿಷ್ಟ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ. ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತೆ ಬಳಸಬೇಡಿ.",
    "nameL": "ಹೆಸರು",
    "userL": "ಬಳಕೆದಾರ ಹೆಸರು",
    "passL": "ಪಾಸ್‌ವರ್ಡ್",
    "createBtn": "ಖಾತೆ ರಚಿಸಿ",
    "haveAcc": "ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ್ದೀರಾ?",
    "signIn": "ಸೈನ್ ಇನ್",
    "wait": "ದಯವಿಟ್ಟು ಕಾಯಿರಿ…",
    "exportData": "ನನ್ನ ಡೇಟಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "deleteAccount": "ಖಾತೆ ಅಳಿಸಿ",
    "deletePassword": "ಅಳಿಸಲು ದೃಢೀಕರಿಸುವ ಪಾಸ್‌ವರ್ಡ್",
    "deleteWarning": "ಇದು ನಿಮ್ಮ SilverClick ಖಾತೆ ಮತ್ತು ಸರ್ವರ್‌ನಲ್ಲಿ ಉಳಿಸಿದ ಕಲಿಕಾ ಪ್ರಗತಿಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸುತ್ತದೆ.",
    "deleteConfirm": "ನನ್ನ ಖಾತೆಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ",
    "deleteSuccess": "ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಸರ್ವರ್‌ನಲ್ಲಿನ ಪ್ರಗತಿ ಅಳಿಸಲಾಗಿದೆ.",
    "chatIntro": "SilverBot ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ—ಸಾಮಾನ್ಯ ಜ್ಞಾನ, ದೈನಂದಿನ ಸಲಹೆಗಳು, ಅಡುಗೆ, ವಿಜ್ಞಾನ, ಫೋನ್ ಅಥವಾ ಆನ್‌ಲೈನ್ ಸುರಕ್ಷತೆ. ಪಾಸ್‌ವರ್ಡ್, ಪಿನ್ ಅಥವಾ OTP ಎಂದಿಗೂ ಟೈಪ್ ಮಾಡಬೇಡಿ.",
    "chatPh": "SilverBot ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ...",
    "send": "ಕಳುಹಿಸಿ",
    "voiceIn": "ಮಾತನಾಡಿ",
    "chatEx": "ನಮಸ್ಕಾರ! ನಾನು SilverBot, ನಿಮ್ಮ ಸ್ನೇಹಮಯ AI ಸಹಾಯಕ. ಸಾಮಾನ್ಯ ಜ್ಞಾನ, ದೈನಂದಿನ ಜೀವನ, ಅಡುಗೆ, ತಂತ್ರಜ್ಞಾನ ಅಥವಾ ಆನ್‌ಲೈನ್ ಸುರಕ್ಷತೆ ಬಗ್ಗೆ ಏನು ಬೇಕಾದರೂ ಕೇಳಿ.",
    "chip1": "AI ಸರಳ ವಿವರಣೆ",
    "q1": "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (AI) ಎಂದರೇನು? ಸರಳವಾಗಿ ವಿವರಿಸಿ.",
    "chip2": "ವೈ-ಫೈ ಸಂಪರ್ಕ",
    "q2": "ವೈ-ಫೈ ಸಂಪರ್ಕಿಸುವುದು ಹೇಗೆ?",
    "chip3": "ಆರೋಗ್ಯಕರ ತಿಂಡಿ",
    "q3": "3 ಸರಳ ಮತ್ತು ಆರೋಗ್ಯಕರ ಉಪಹಾರದ ಕಲ್ಪನೆಗಳನ್ನು ಕೊಡಿ.",
    "report": "ತಪ್ಪು ಉತ್ತರ ವರದಿ ಮಾಡಿ",
    "reportAsk": "ಏನು ತಪ್ಪಾಗಿತ್ತು ಅಥವಾ ಗೊಂದಲಕಾರಿಯಾಗಿತ್ತು? ಪಾಸ್‌ವರ್ಡ್, ಪಿನ್ ಅಥವಾ OTP ಬರೆಯಬೇಡಿ.",
    "reportThanks": "ಧನ್ಯವಾದ. ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಸಲ್ಲಿಸಲಾಗಿದೆ.",
    "reportFail": "ಅಭಿಪ್ರಾಯ ಸಲ್ಲಿಸಲಾಗಲಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "thinking": "ಯೋಚಿಸುತ್ತಿದೆ…",
    "listenAns": "ಕೇಳಿ",
    "helperOffline": "ಸಹಾಯಕ ಈಗ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
    "micNo": "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಬೆಂಬಲವಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.",
    "micDenied": "ದಯವಿಟ್ಟು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನೀಡಿ.",
    "micFail": "ಧ್ವನಿ ಇನ್‌ಪುಟ್ ವಿಫಲವಾಯಿತು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.",
    "listening": "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ… ಈಗ ಮಾತನಾಡಿ",
    "scamTitle": "ವಂಚನೆ ಪರಿಶೀಲಕ",
    "scamHero": "ವಿಚಿತ್ರ ಸಂದೇಶ ಬಂದಿದೆಯೇ? ಒತ್ತುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.",
    "exTry": "ಉದಾಹರಣೆ ಪ್ರಯತ್ನಿಸಿ",
    "exKyc": "ನಕಲಿ KYC SMS",
    "exPrize": "ಬಹುಮಾನದ ವಂಚನೆ",
    "exSafe": "ಸಾಮಾನ್ಯ ಬ್ಯಾಂಕ್ ಸಂದೇಶ",
    "exKycText": "Dear customer, your SBI account will be blocked today. Update KYC now at http://sbi-kyc-update.xyz/login",
    "exPrizeText": "Congratulations! You won Rs 50,000. Pay a small processing fee to claim your prize.",
    "exSafeText": "Rs 450 debited from A/c XX1234 on 03-Dec via UPI. Avl bal Rs 9,400. -SBI",
    "paste": "ಅಂಟಿಸಿ",
    "clear": "ಅಳಿಸಿ",
    "retry": "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "lessonTick": "ಹಂತವನ್ನು ಒತ್ತಿ ಗುರುತು ಹಾಕಿ.",
    "quizAnswerAll": "ದಯವಿಟ್ಟು ಮೊದಲು ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.",
    "vGroup": "ಧ್ವನಿ ನಿಯಂತ್ರಣ",
    "vPlay": "ಪ್ಲೇ",
    "vPause": "ವಿರಾಮ",
    "vResume": "ಮುಂದುವರಿಸಿ",
    "vStop": "ನಿಲ್ಲಿಸಿ",
    "vSpeed": "ವೇಗ",
    "vSlow": "ನಿಧಾನ",
    "vNormal": "ಸಾಮಾನ್ಯ",
    "vFast": "ವೇಗವಾಗಿ",
    "vVoice": "ಧ್ವನಿ",
    "vAutoVoice": "ಸ್ವಯಂಚಾಲಿತ ಧ್ವನಿ",
    "vLang": "ಓದುವ ಭಾಷೆ",
    "vAutoLang": "ಆ್ಯಪ್ ಭಾಷೆ",
    "vAuto": "ತಾನಾಗಿ ಓದಿ",
    "vSpeaking": "ಓದುತ್ತಿದೆ…",
    "vPaused": "ವಿರಾಮದಲ್ಲಿದೆ",
    "vLoading": "ಸಿದ್ಧವಾಗುತ್ತಿದೆ…",
    "vNothing": "ಈ ಪರದೆಯಲ್ಲಿ ಓದಲು ಏನೂ ಇಲ್ಲ.",
    "vNoVoice": "ಈ ಸಾಧನದಲ್ಲಿ {lang} ಧ್ವನಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಓದಲು ಸಾಧ್ಯವಿಲ್ಲ.",
    "vNoSupport": "ಈ ಬ್ರೌಸರ್ ಪಠ್ಯವನ್ನು ಓದಲು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.",
    "homeSpeak": "ಸಿಲ್ವರ್‌ಕ್ಲಿಕ್‌ಗೆ ಸ್ವಾಗತ. ಒಂದು ಪಾಠ, ಅಭ್ಯಾಸ ಫೋನ್, ವಂಚನೆ ಪರಿಶೀಲಕ ಅಥವಾ SilverBot ಆರಿಸಿ.",
    "quizSpeak": "ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ ಒತ್ತಿ.",
    "seniorMode": "ಹಿರಿಯ ನಾಗರಿಕರ ಮೋಡ್",
    "seniorOn": "ಹಿರಿಯರ ಮೋಡ್ ಆನ್ ಆಗಿದೆ",
    "seniorOff": "ಹಿರಿಯರ ಮೋಡ್ ಆಫ್ ಆಗಿದೆ",
    "contrastMode": "ಹೆಚ್ಚಿನ ಕಾಂಟ್ರಾಸ್ಟ್",
    "explainSimple": "ಸರಳವಾಗಿ ವಿವರಿಸಿ",
    "stepByStep": "ಹಂತ ಹಂತವಾಗಿ",
    "normal": "ಸಾಮಾನ್ಯ ಉತ್ತರ",
    "liveChecks": "ಬೆದರಿಕೆ-ಮಾಹಿತಿ ಲಿಂಕ್ ಪರಿಶೀಲನೆ",
    "noLive": "ಲೈವ್ ಖ್ಯಾತಿ ಮೂಲದಿಂದ ಉತ್ತರ ಸಿಗಲಿಲ್ಲ",
    "checkedAt": "ಪರಿಶೀಲಿಸಿದ ಸಮಯ",
    "scamFeedback": "ತಪ್ಪಾದ ಫಲಿತಾಂಶ ವರದಿ ಮಾಡಿ",
    "scamFeedbackAsk": "ಯಾವುದು ತಪ್ಪಾಗಿದೆ? ಸಂದೇಶ, ಫೋನ್ ಸಂಖ್ಯೆ, OTP ಅಥವಾ ಖಾತೆ ವಿವರಗಳನ್ನು ಅಂಟಿಸಬೇಡಿ.",
    "sosTitle": "ವಂಚನೆಯಾಗಿದೆ ಎನಿಸುತ್ತಿದೆಯೇ? ಈಗಲೇ ಇದನ್ನು ಮಾಡಿ",
    "s1": "ನಿಲ್ಲಿಸಿ. ಇನ್ನು ಹಣ ಕಳುಹಿಸಬೇಡಿ, ಮತ್ತು ನಿಮ್ಮ OTP ಅಥವಾ ಪಿನ್ ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.",
    "s2": "ನಿಮ್ಮ ಕಾರ್ಡ್‌ನಲ್ಲಿರುವ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಬ್ಯಾಂಕ್‌ಗೆ ಈಗಲೇ ತಿಳಿಸಿ. ಕಾರ್ಡ್ ಅಥವಾ ಖಾತೆಯನ್ನು ನಿರ್ಬಂಧಿಸಲು ಹೇಳಿ.",
    "s3": "ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಅಪರಾಧ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ. ಇದು 24 ಗಂಟೆಯೂ ತೆರೆದಿರುತ್ತದೆ.",
    "s4": "cybercrime.gov.in ನಲ್ಲಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿಯೂ ದೂರು ನೀಡಿ. ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಮತ್ತು ಪಾವತಿಯ ವಿವರಗಳನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.",
    "s5": "ನಂಬಿಕಸ್ಥ ಕುಟುಂಬದವರಿಗೆ ತಿಳಿಸಿ. ವಂಚನೆ ಯಾರಿಗಾದರೂ ಆಗಬಹುದು.",
    "callBtn": "1930 ಗೆ ಕರೆ ಮಾಡಿ",
    "webBtn": "cybercrime.gov.in ನಲ್ಲಿ ದೂರು ನೀಡಿ",
    "sosNote": "1930 ಗೆ ಕರೆ ಮಾಡಿದರೂ ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸುವುದು ಅಗತ್ಯ.",
    "wrongTap": "ಅದಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "trOpen": "ಮಾತು ಮತ್ತು ಪಠ್ಯ ಅನುವಾದ",
    "trTitle": "ಮಾತು ಅಥವಾ ಪಠ್ಯ ಅನುವಾದಿಸಿ",
    "trSource": "ಪಠ್ಯದ ಭಾಷೆ",
    "trTarget": "ಅನುವಾದದ ಭಾಷೆ",
    "trTranslate": "ಅನುವಾದಿಸಿ",
    "trListen": "ಮಾತನಾಡಿ",
    "trPlaceholder": "ಅನುವಾದಿಸಲು ಪಠ್ಯ ಬರೆಯಿರಿ ಅಥವಾ ಮಾತನಾಡಿ...",
    "trResult": "ಅನುವಾದ",
    "trRepeat": "ಅನುವಾದವನ್ನು ಕೇಳಿ",
    "trBack": "SilverBot ಗೆ ಹಿಂತಿರುಗಿ",
    "trBusy": "ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ…",
    "trError": "ಅನುವಾದ ಈಗ ಲಭ್ಯವಿಲ್ಲ.",
    "trVoiceHelp": "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಮತ್ತು ಓದುವ ಧ್ವನಿಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್ ಹಾಗೂ ಸಾಧನವನ್ನು ಅವಲಂಬಿಸಿವೆ.",
    "pwaInstallBtn": "ಆ್ಯಪ್ ಸ್ಥಾಪಿಸಿ",
    "pwaGuideTitle": "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ SilverClick ಸ್ಥಾಪಿಸಿ",
    "pwaGuideIos": "Safari ಕೆಳಭಾಗದಲ್ಲಿರುವ Share ಬಟನ್ ಒತ್ತಿ, ನಂತರ Add to Home Screen ಆರಿಸಿ.",
    "pwaGuideBrowser": "ಬ್ರೌಸರ್ ಮೆನು ತೆರೆದು 'Install app' ಅಥವಾ 'Add to Home screen' ಒತ್ತಿ — ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ SOS ಲಭ್ಯವಾಗುತ್ತದೆ.",
    "offlineBannerText": "ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ತುರ್ತು 1930 SOS ಮತ್ತು ಕುಟುಂಬದ ಸಂಪರ್ಕ ಈಗಲೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
    "offlineOpenSos": "ಆಫ್‌ಲೈನ್ SOS ತೆರೆಯಿರಿ",
    "offlineSosReady": "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ 1930 ಸಹಾಯವಾಣಿ, ಕ್ರಮಗಳು ಮತ್ತು ಕುಟುಂಬದ ಸಂಪರ್ಕ ಲಭ್ಯ.",
    "scamUploadBtn": "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ / ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "scamPhotoReady": "ಚಿತ್ರ ಸೇರಿಸಲಾಗಿದೆ — ಪರಿಶೀಲಿಸಲು ಸಿದ್ಧವಾಗಿದೆ",
    "scamPhotoClear": "ಫೋಟೋ ತೆಗೆದುಹಾಕಿ",
    "scamExtracted": "ನಿಮ್ಮ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ನಿಂದ ಓದಿದ ಪಠ್ಯ",
    "askFamilyBtn": "ಪರಿಶೀಲಿಸಲು ಕುಟುಂಬದವರನ್ನು ಕೇಳಿ",
    "familyCardTitle": "ವಿಶ್ವಾಸಾರ್ಹ ಕುಟುಂಬದ ಸಂಪರ್ಕ",
    "familyCardSub": "ಅನುಮಾನ ಬಂದಾಗ ಒಂದೇ ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಕರೆ ಮಾಡಲು ಅಥವಾ ಸಂದೇಶ ಕಳುಹಿಸಲು ನಿಮ್ಮ ಮಗ/ಮಗಳು ಅಥವಾ ಸಂಬಂಧಿಕರ ವಿವರ ಉಳಿಸಿ.",
    "familyNameL": "ಕುಟುಂಬದ ಸದಸ್ಯರ ಹೆಸರು",
    "familyPhoneL": "ಫೋನ್ / ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ",
    "familySave": "ಸಂಪರ್ಕ ಉಳಿಸಿ",
    "familySaved": "ಕುಟುಂಬದ ಸಂಪರ್ಕ ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
    "familyCall": "ಕರೆ ಮಾಡಿ",
    "familyWa": "ವಾಟ್ಸಾಪ್ ಎಚ್ಚರಿಕೆ",
    "familySms": "SMS ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ",
    "familyShareNative": "ಹಂಚಿಕೊಳ್ಳಿ",
    "familyCopy": "ಸಾರಾಂಶ ನಕಲಿಸಿ",
    "familyCopied": "ನಕಲಿಸಲಾಗಿದೆ!",
    "familyQuickSetup": "ಒಂದೇ ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಲು ಕುಟುಂಬದವರ ಹೆಸರು ಮತ್ತು ಸಂಖ್ಯೆ ಸೇರಿಸಿ:",
    "familyAddBtn": "ಕುಟುಂಬದ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ",
    "familyRelationL": "ಸಂಬಂಧ (ಉದಾ: ಮಗ, ಮಗಳು)",
    "familyRemoveBtn": "ತೆಗೆದುಹಾಕಿ",
    "familyPrimaryBadge": "ಪ್ರಮುಖ",
    "familyLimitNote": "ಈ ಸಾಧನದಲ್ಲಿ ಗರಿಷ್ಠ 6 ವಿಶ್ವಾಸಾರ್ಹ ಕುಟುಂಬ ಸದಸ್ಯರನ್ನು ಉಳಿಸಬಹುದು.",
    "familyInvalidError": "ದಯವಿಟ್ಟು ಹೆಸರು ಮತ್ತು ಮಾನ್ಯ ಫೋನ್ ಸಂಖ್ಯೆ (7–15 ಅಂಕಿಗಳು) ನಮೂದಿಸಿ.",
    "familyDuplicateError": "ಈ ಫೋನ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ನಿಮ್ಮ ಕುಟುಂಬ ಪಟ್ಟಿಯಲ್ಲಿದೆ.",
    "familySelectMember": "ಸಂದೇಶ ಕಳುಹಿಸಲು ಕುಟುಂಬದ ಸದಸ್ಯರನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "seniorHeroBadge": "ಹಿರಿಯ ನಾಗರಿಕರ ಸುಲಭ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ",
    "seniorQuickSub": "ದೊಡ್ಡ ಬಟನ್‌ಗಳು, ನಿಧಾನ ಸ್ಪಷ್ಟ ಧ್ವನಿ ಮತ್ತು ಮುಖ್ಯ ಸುರಕ್ಷತಾ ಸಾಧನಗಳು.",
    "seniorShowFull": "ಎಲ್ಲಾ ಪಾಠಗಳು ಮತ್ತು ಸಾಧನಗಳನ್ನು ತೋರಿಸಿ",
    "seniorShowSimple": "ದೊಡ್ಡ ಸುಲಭ ಬಟನ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ",
    "alertsTitle": "ಪರಿಶೀಲಿತ ವಂಚನೆ ಎಚ್ಚರಿಕೆಗಳು",
    "alertsSub": "ನೀವು ಎಚ್ಚರದಿಂದಿರಲು ಇತ್ತೀಚಿನ ಅಧಿಕೃತ ಸೈಬರ್ ವಂಚನೆ ಎಚ್ಚರಿಕೆಗಳು.",
    "alertsSource": "ಮೂಲ",
    "alertsRedFlag": "ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆ",
    "alertsAction": "ಏನು ಮಾಡಬೇಕು",
    "alertsRead": "ಎಚ್ಚರಿಕೆ ಕೇಳಿ",
    "scamEngineLabel": "AI ಎಂಜಿನ್",
    "scamEngineAuto": "ಸ್ವಯಂ (Gemini + ಬ್ಯಾಕಪ್)",
    "scamEngineGemini": "Gemini ಕ್ಲೌಡ್ AI",
    "scamEngineOllama": "Ollama ಲೋಕಲ್ AI",
    "scamBreakdownTitle": "ಸುರಕ್ಷತಾ ಅಂಕಗಳ ವಿವರ",
    "scamRuleScore": "ಪದ ಪರಿಶೀಲನೆ",
    "scamUrlScore": "ವೆಬ್‌ಸೈಟ್ ಅಪಾಯ",
    "scamPhoneScore": "ಸಂಪರ್ಕ ಅಪಾಯ",
    "scamAiScore": "AI ವಿಶ್ಲೇಷಣೆ",
    "scamWebsiteProbe": "ಲೈವ್ ವೆಬ್‌ಸೈಟ್ ತಪಾಸಣೆ",
    "safetyReportTitle": "ವೈಯಕ್ತಿಕ ಸುರಕ್ಷತಾ ವರದಿ",
    "safetyReportSub": "ಪಾಠಗಳು, ಅಭ್ಯಾಸ ಫೋನ್ ಮತ್ತು ವಂಚನೆ ಪರೀಕ್ಷೆಗಳ ಆಧಾರದ ಮೇಲೆ ನಿಮ್ಮ ಸುರಕ್ಷತಾ ಸಿದ್ಧತೆ.",
    "safetyReadiness": "ಡಿಜಿಟಲ್ ಸುರಕ್ಷತಾ ಸಿದ್ಧತೆ",
    "safetyScansLabel": "ನಡೆಸಿದ ಪರೀಕ್ಷೆಗಳು",
    "safetyThreatsBlocked": "ಪತ್ತೆಯಾದ ಅನುಮಾನಗಳು",
    "safetyDownloadReport": "ಸುರಕ್ಷತಾ ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "safetyNextRec": "ಮುಂದಿನ ಶಿಫಾರಸು",
    "privacyTitle": "ಗೌಪ್ಯತಾ ನೀತಿ ಮತ್ತು ಸಮ್ಮತಿ ನಿಯಂತ್ರಣ",
    "privacyBtn": "ಗೌಪ್ಯತೆ ಮತ್ತು ಸಮ್ಮತಿ",
    "privacyIntro": "SilverClick ನಿಮ್ಮ ಗೌಪ್ಯತೆಯನ್ನು ಗೌರವಿಸುತ್ತದೆ. ಯಾವ ಸೇವೆಗಳು ಸಕ್ರಿಯವಾಗಿರಬೇಕೆಂದು ಆರಿಸಿ.",
    "privacyOptSync": "ವೈಯಕ್ತಿಕ ಸುರಕ್ಷತಾ ವರದಿಗಾಗಿ ಅನಾಮಧೇಯ ಪರೀಕ್ಷಾ ಸಂಖ್ಯೆ ಉಳಿಸಿ",
    "privacyOptVoice": "Gemini ಧ್ವನಿ ಸಹಾಯಕ ಮತ್ತು ಬಹುಭಾಷಾ ಓದುವಿಕೆಗೆ ಅನುಮತಿ ನೀಡಿ",
    "privacyOptUrl": "ಲೈವ್ ಫಿಶಿಂಗ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ವೆಬ್‌ಸೈಟ್ ಲಿಂಕ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
    "privacySave": "ಆಯ್ಕೆ ಉಳಿಸಿ",
    "privacySaved": "ಗೌಪ್ಯತಾ ಆಯ್ಕೆಗಳು ಉಳಿಸಲಾಗಿದೆ.",
    "privacyClose": "ಮುಚ್ಚಿ",
    "privacyCommitmentsTitle": "ಮುಖ್ಯ ಗೌಪ್ಯತಾ ಬದ್ಧತೆಗಳು",
    "privacyCommit1": "SilverClick ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ ಮತ್ತು OTP, ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
    "privacyCommit2": "ಖಾತೆ ಪುಟದಿಂದ ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು ಅಥವಾ ಅಳಿಸಬಹುದು.",
    "vSettings": "ಧ್ವನಿ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    "vGender": "ಧ್ವನಿ ಪ್ರಕಾರ",
    "vGenderAny": "ಯಾವುದಾದರೂ",
    "vGenderFemale": "ಮಹಿಳಾ ಧ್ವನಿ",
    "vGenderMale": "ಪುರುಷ ಧ್ವನಿ",
    "vTest": "ಧ್ವನಿ ಪರೀಕ್ಷಿಸಿ",
    "vEnableCloud": "AI ಧ್ವನಿ ಚಾಲನೆ",
    "vNeedsCloudConsent": "ಸಾಧನದಲ್ಲಿ {lang} ಧ್ವನಿ ಇಲ್ಲ. ಸ್ಪಷ್ಟ ಉಚ್ಚಾರಣೆಗಾಗಿ 'AI ಧ್ವನಿ ಚಾಲನೆ' ಒತ್ತಿ.",
    "vNoVoiceForLang": "ಈ ಸಾಧನದಲ್ಲಿ {lang} ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.",
    "vDeviceVoices": "ಸಾಧನದ ಧ್ವನಿಗಳು",
    "vAiVoices": "AI ನ್ಯೂರಲ್ ಧ್ವನಿಗಳು (ಎಲ್ಲಾ ಭಾಷೆಗಳು)",
    "vOtherVoices": "ಇತರೆ ಧ್ವನಿಗಳು",
    "skipToContent": "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ",
    "darkMode": "ಡಾರ್ಕ್ ಮೋಡ್",
    "reducedMotion": "ಕಡಿಮೆ ಚಲನೆ",
    "decreaseFont": "ಅಕ್ಷರ ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ",
    "increaseFont": "ಅಕ್ಷರ ಗಾತ್ರ ಹೆಚ್ಚಿಸಿ",
    "stepsLabel": "ಹಂತಗಳು",
    "voiceStudioBadge": "ಧ್ವನಿ ಮತ್ತು ಆಡಿಯೋ ಸ್ಟುಡಿಯೋ",
    "voiceStudioTitle": "ನೇರ ಧ್ವನಿ ಅನುವಾದ ಮತ್ತು ಆಡಿಯೋ ಬರವಣಿಗೆ",
    "voiceStudioSub": "15+ ಭಾಷೆಗಳಲ್ಲಿ ನೈಜ ಸಮಯದ ಧ್ವನಿ ಅನುವಾದ, ಲೈವ್ ಡಿಕ್ಟೇಶನ್ ಅಥವಾ ಆಡಿಯೋ ಕ್ಲಿಪ್ ಬರವಣಿಗೆಗಾಗಿ ಮಾತನಾಡಿ.",
    "voiceStudioBtn": "ಧ್ವನಿ ಅನುವಾದಕ ತೆರೆಯಿರಿ",
    "sbTabText": "ಪಠ್ಯ ಮತ್ತು ಧ್ವನಿ ಚಾಟ್",
    "sbTabLive": "ಲೈವ್ ಧ್ವನಿ ಸಂಭಾಷಣೆ",
    "sbLiveTitle": "SilverBot ಜೊತೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ",
    "sbLiveSub": "ಸಹಜವಾಗಿ ಮಾತನಾಡಿ. ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ಮಾತನಾಡಿ ತಡೆಯಬಹುದು.",
    "sbLiveVoiceLabel": "ಧ್ವನಿ:",
    "sbLiveStart": "ಧ್ವನಿ ಸಂಭಾಷಣೆ ಆರಂಭಿಸಿ",
    "sbLiveConnecting": "ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ…",
    "sbLiveEnd": "ಧ್ವನಿ ಸಂಭಾಷಣೆ ಮುಗಿಸಿ",
    "sbLiveActive": "ಲೈವ್ ಆಡಿಯೋ ಸಕ್ರಿಯ",
    "sbLiveListening": "ಕೇಳುತ್ತಿದೆ… SilverBot ಗೆ ಏನಾದರೂ ಕೇಳಿ!",
    "sbLiveIdlePrompt": "ಮಾತನಾಡಲು ಮೇಲಿನ 'ಧ್ವನಿ ಸಂಭಾಷಣೆ ಆರಂಭಿಸಿ' ಒತ್ತಿ.",
    "sbLiveTypePh": "ಅಥವಾ ಕರೆಯ ಸಮಯದಲ್ಲಿ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ...",
    "sbYou": "ನೀವು",
    "sbLiveConnectErr": "ಲೈವ್ ಧ್ವನಿ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "trStudioTitle": "ಧ್ವನಿ ಅನುವಾದ ಮತ್ತು ಆಡಿಯೋ ಸ್ಟುಡಿಯೋ",
    "trStudioSub": "ಮಾತನಾಡುವ ಸಂಭಾಷಣೆಗಳನ್ನು ಅನುವಾದಿಸಿ, ನೇರವಾಗಿ ಅಥವಾ ಆಡಿಯೋ ಫೈಲ್‌ಗಳಿಂದ ಪಠ್ಯ ಬರೆಯಿರಿ.",
    "trTabLive": "ನೇರ ಅನುವಾದ",
    "trTabTranscribe": "ಆಡಿಯೋ ಬರವಣಿಗೆ",
    "trLiveTitle": "ನೈಜ ಸಮಯದ ಧ್ವನಿ ಅನುವಾದ",
    "trLiveSub": "ಮೈಕ್ರೊಫೋನ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಆಯ್ಕೆಯ ಭಾಷೆಯಲ್ಲಿ ತಕ್ಷಣದ ಧ್ವನಿ ಅನುವಾದ ಕೇಳಿ.",
    "trLiveTargetLabel": "ಈ ಭಾಷೆಗೆ ಅನುವಾದಿಸಿ",
    "trLiveVoiceLabel": "ಧ್ವನಿ ಶೈಲಿ",
    "trLiveMirrorVoice": "ಮಾತನಾಡುವವರ ಧ್ವನಿ",
    "trLiveStart": "ನೇರ ಅನುವಾದ ಆರಂಭಿಸಿ",
    "trLiveStop": "ಅನುವಾದ ನಿಲ್ಲಿಸಿ",
    "trLiveListeningBadge": "ಕೇಳುತ್ತಿದೆ ಮತ್ತು ಅನುವಾದಿಸುತ್ತಿದೆ",
    "trLiveSpeakNow": "ಈಗ ಮಾತನಾಡಿ—ನಿಮ್ಮ ಮಾತು ಮತ್ತು ಅನುವಾದ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
    "trLiveIdlePrompt": "ಭಾಷೆಯನ್ನು ಆರಿಸಿ 'ನೇರ ಅನುವಾದ ಆರಂಭಿಸಿ' ಒತ್ತಿ.",
    "trSpokenLabel": "ಹೇಳಿದ್ದು",
    "trTranslationLabel": "ಅನುವಾದ",
    "trSpeechLangTitle": "ಮಾತನಾಡುವ ಭಾಷೆ",
    "trSpeechLangSub": "ಸ್ವಯಂ-ಪತ್ತೆ ಇರಿಸಿ ಅಥವಾ ಸ್ಪಷ್ಟತೆಗೆ ಭಾಷೆಯನ್ನು ಆರಿಸಿ.",
    "trAutoDetect": "ಭಾಷೆ ಸ್ವಯಂ-ಪತ್ತೆ",
    "trLiveMicTitle": "ಲೈವ್ ಮೈಕ್ರೊಫೋನ್ ಬರವಣಿಗೆ",
    "trLiveMicSub": "ನೀವು ಮಾತನಾಡಿದಂತೆ ಪಠ್ಯವಾಗಿ ಪರಿವರ್ತಿಸುತ್ತದೆ.",
    "trStartDictation": "ಲೈವ್ ಬರವಣಿಗೆ ಆರಂಭಿಸಿ",
    "trStopDictation": "ಬರವಣಿಗೆ ನಿಲ್ಲಿಸಿ",
    "trTranscribing": "ಬರೆಯಲಾಗುತ್ತಿದೆ…",
    "trDictationListening": "ಕೇಳುತ್ತಿದೆ—ಮಾತನಾಡಲು ಆರಂಭಿಸಿ…",
    "trDictationIdle": "ಮಾತನ್ನು ಪಠ್ಯವಾಗಿಸಲು 'ಲೈವ್ ಬರವಣಿಗೆ ಆರಂಭಿಸಿ' ಒತ್ತಿ.",
    "trCopy": "ನಕಲಿಸಿ",
    "trClear": "ತೆರವುಗೊಳಿಸಿ",
    "trFileTitle": "ಆಡಿಯೋ ಫೈಲ್ ಅಥವಾ ಕ್ಲಿಪ್ ಬರವಣಿಗೆ",
    "trFileSub": "ಧ್ವನಿ ಸಂದೇಶವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸಣ್ಣ ಕ್ಲಿಪ್ ರೆಕಾರ್ಡ್ ಮಾಡಿ.",
    "trUploadAudio": "ಆಡಿಯೋ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "trRecordClip": "ಧ್ವನಿ ಕ್ಲಿಪ್ ರೆಕಾರ್ಡ್ ಮಾಡಿ",
    "trStopClip": "ನಿಲ್ಲಿಸಿ ಮತ್ತು ಬರೆಯಿರಿ",
    "trTranscriptLabel": "ಬರವಣಿಗೆ",
    "scamSubtitleBadges": "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಮತ್ತು QR ಸ್ಕ್ಯಾನ್ · APK ಸುರಕ್ಷತೆ · ಬೆದರಿಕೆ ಡೇಟಾಬೇಸ್ · ಏಕೀಕೃತ ಅಪಾಯ ಎಂಜಿನ್",
    "scamQrBtn": "QR ಚಿತ್ರ ಸ್ಕ್ಯಾನ್",
    "scamQrCameraBtn": "ಕ್ಯಾಮೆರಾ QR",
    "scamApkBtn": "APK ಫೈಲ್ ಪರೀಕ್ಷಿಸಿ",
    "scamQrTitle": "QR ಲಿಂಕ್ ತೆರೆಯುವ ಮುನ್ನ ಎಚ್ಚರಿಕೆ",
    "scamQrSafeNote": "ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ.",
    "scamQrOpenWarn": "ಪರಿಶೀಲಿಸದ QR ಲಿಂಕ್‌ಗಳನ್ನು ತಕ್ಷಣ ತೆರೆಯಬೇಡಿ. ಮೊದಲು ಡೊಮೇನ್ ಪರಿಶೀಲಿಸಿ.",
    "scamQrOpenLink": "ಪರಿಶೀಲಿತ ಲಿಂಕ್ ತೆರೆಯಿರಿ",
    "scamApkTitle": "APK ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ (ಸ್ಥಿರ ಪರೀಕ್ಷೆ — ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲಾಗುವುದಿಲ್ಲ)",
    "scamApkCertPresent": "ಸಹಿ ಪ್ರಮಾಣಪತ್ರ ಕಂಡುಬಂದಿದೆ (ಆದರೆ Play Store ಹೊರತಾದ ಬ್ಯಾಂಕ್ APK ಸುರಕ್ಷಿತವಲ್ಲ)",
    "scamApkCertMissing": "ಮಾನ್ಯವಾದ Android ಸಹಿ ಪ್ರಮಾಣಪತ್ರ ಕಂಡುಬಂದಿಲ್ಲ",
    "scamApkPerms": "ಅಪಾಯಕಾರಿ ಅನುಮತಿಗಳು",
    "scamConfidence": "ವಿಶ್ವಾಸ ಮಟ್ಟ",
    "scamEvidenceTitle": "ಈ ಅಂಕಕ್ಕೆ ಕಾರಣಗಳು (ಪುರಾವೆ)",
    "scamActionsTitle": "ಮುಂದಿನ ಸುರಕ್ಷಿತ ಕ್ರಮಗಳು",
    "scamDownloadReport": "ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "scamThreatDbTitle": "ಬೆದರಿಕೆ ಡೇಟಾಬೇಸ್",
    "scamThreatDbRefresh": "ಡೇಟಾ ನವೀಕರಿಸಿ",
    "scamRemoteOffBanner": "ನಿಮ್ಮ ಗೌಪ್ಯತಾ ಆಯ್ಕೆಯಿಂದ ಲೈವ್ ವೆಬ್ ಫಿಶಿಂಗ್ ಪರೀಕ್ಷೆ ನಿಂತಿದೆ.",
    "scamRemoteEnableBtn": "ಲೈವ್ ಪರೀಕ್ಷೆ ಸಕ್ರಿಯಗೊಳಿಸಿ",
    "scamRedirectChain": "ಮರುನಿರ್ದೇಶನ ಸರಪಳಿ",
    "editBtn": "ತಿದ್ದುಪಡಿ",
    "cancelBtn": "ರದ್ದುಮಾಡಿ",
    "savedBtn": "ಉಳಿಸಲಾಗಿದೆ",
    "retryBtn": "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "totalLabel": "ಒಟ್ಟು",
    "dashReportError": "ಸರ್ವರ್ ಸುರಕ್ಷತಾ ವರದಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಸ್ಥಳೀಯ ಪ್ರಗತಿ ತೋರಿಸಲಾಗುತ್ತಿದೆ.",
    "quizQuestionsLabel": "ಪ್ರಶ್ನೆಗಳು",
    "quizCorrectOf": "ಸರಿ",
    "quizReviewTitle": "ಉತ್ತರಗಳ ಪರಿಶೀಲನೆ",
    "quizYourChoice": "ನಿಮ್ಮ ಆಯ್ಕೆ",
    "quizCorrectChoice": "ಸರಿಯಾದ ಉತ್ತರ",
    "scamGuideTitle": "ವಿವರವಾದ ಮಾರ್ಗದರ್ಶಿ: ಸಾಮಾನ್ಯ ವಂಚನೆಗಳು ಹೇಗೆ ನಡೆಯುತ್ತವೆ",
    "scamGuideSub": "ಲಿಂಕ್ ಒತ್ತುವ ಅಥವಾ ಹಣ ಪಾವತಿಸುವ ಮೊದಲು ಪ್ರತಿಯೊಂದು ವಂಚನೆಯನ್ನು ವಿವರವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.",
    "scamGuideHowItWorks": "ಈ ವಂಚನೆ ಹೇಗೆ ನಡೆಯುತ್ತದೆ",
    "scamGuideRedFlags": "ಎಚ್ಚರಿಕೆಯ ಚಿಹ್ನೆಗಳು",
    "scamGuideStaySafe": "ಸುರಕ್ಷಿತವಾಗಿರುವುದು ಹೇಗೆ",
    "scamGuideTryBtn": "ಉದಾಹರಣೆ ಪರೀಕ್ಷಿಸಿ",
    "quizReadQuestion": "ಪ್ರಶ್ನೆಯನ್ನು ಓದಿ",
    "quizOptionPrefix": "ಆಯ್ಕೆ",
    "quizReadReview": "ಅಂಕ ಮತ್ತು ವಿಮರ್ಶೆ ಓದಿ",
    "scamOcrLangLabel": "ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಲಿಪಿ",
    "scamReadExtracted": "ತೆಗೆದ ಪಠ್ಯ ಓದಿ",
    "familyLoopTitle": "ಕುಟುಂಬ ಮತ್ತು ಆರೈಕೆದಾರರ ಪರಿಶೀಲನೆ",
    "familyLoopSub": "ನಿಮ್ಮ ನಂಬಿಕಸ್ಥ ಕುಟುಂಬದವರೊಂದಿಗೆ ಹಂಚಿಕೊಂಡ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ — ಸುರಕ್ಷಿತವೇ ಅಥವಾ ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಬೇಕೇ ಎಂದು ಗುರುತಿಸಿ.",
    "familyLogBtn": "ಕುಟುಂಬ ಪರಿಶೀಲನೆಗೆ ಉಳಿಸಿ",
    "familyPending": "ಕುಟುಂಬದ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ ಇದೆ",
    "familyConfirmedSafe": "ಕುಟುಂಬದಿಂದ ಸುರಕ್ಷಿತ ಎಂದು ದೃಢೀಕರಿಸಲಾಗಿದೆ",
    "familyBlockNow": "ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು ವರದಿ ಮಾಡಿ",
    "familyConfirmSafeBtn": "ಸುರಕ್ಷಿತ ಎಂದು ಗುರುತಿಸಿ",
    "familyBlockNowBtn": "ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಿ",
    "familyNotePlaceholder": "ಐಚ್ಛಿಕ ಕುಟುಂಬ ಟಿಪ್ಪಣಿ (ಉದಾ: ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಲಾಗಿದೆ)",
    "familyBlockGuidance": "ಉತ್ತರಿಸಬೇಡಿ ಅಥವಾ ಯಾವುದೇ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ. ಕಳುಹಿಸಿದವರನ್ನು ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಿ, UPI ಪಿನ್ ಹಾಕಬೇಡಿ ಮತ್ತು ಹಣ ಹೋಗಿದ್ದರೆ 1930 ಗೆ ಕರೆ ಮಾಡಿ.",
    "familyClearResolved": "ಮುಗಿದವುಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ",
    "sosChecklistProgress": "ತುರ್ತು ಲಾಕ್ ಪ್ರಗತಿ",
    "sos1930ScriptTitle": "1930 ಸೈಬರ್ ಅಪರಾಧ ಕರೆ ಮಾರ್ಗಸೂಚಿ",
    "sos1930ScriptSub": "ಹಣವನ್ನು ತಕ್ಷಣ ತಡೆಹಿಡಿಯಲು 1930 ಗೆ ಕರೆ ಮಾಡಿದಾಗ ಶಾಂತವಾಗಿ ಈ ವಿವರಗಳನ್ನು ಓದಿ ಹೇಳಿ:",
    "sosReadScript": "ಮಾರ್ಗಸೂಚಿ ಓದಿ ಹೇಳಿ",
    "sosCopyScript": "ಪಠ್ಯ ನಕಲಿಸಿ",
    "sosScriptCopied": "ನಕಲಿಸಲಾಗಿದೆ",
    "sosQuickFreezeTitle": "ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ಲಾಕ್ ಕ್ರಮಗಳು",
    "sosQuickFreezeBank": "ನಿಮ್ಮ ಕಾರ್ಡ್ ಹಿಂಭಾಗದಲ್ಲಿರುವ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ ಕಾರ್ಡ್/ಖಾತೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಿಸಿ.",
    "sosQuickFreezeUpi": "UPI ಆ್ಯಪ್ → ಸೆಟ್ಟಿಂಗ್ಸ್ ತೆರೆದು ಅನುಮಾನಾಸ್ಪದ AutoPay ರದ್ದುಗೊಳಿಸಿ ಮತ್ತು UPI ಪಿನ್ ಬದಲಿಸಿ.",
    "sosQuickFreezeApps": "Settings → Apps ಪರಿಶೀಲಿಸಿ AnyDesk, TeamViewer, QuickSupport ಅಥವಾ ಅಪರಿಚಿತ APK ಗಳನ್ನು ತಕ್ಷಣ ಅಳಿಸಿ.",
    "caregiverPageTitle": "ಕುಟುಂಬ ಆರೈಕೆದಾರರ ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ",
    "caregiverPageSub": "ಕುಟುಂಬದ ಸದಸ್ಯರು ಈ ಸಂಶಯಾಸ್ಪದ ಸಂದೇಶವನ್ನು ಪರಿಶೀಲಿಸಲು ಹಂಚಿಕೊಂಡಿದ್ದಾರೆ. ಇದು ಸುರಕ್ಷಿತವೇ ಅಥವಾ ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಬೇಕೇ ಎಂದು ಆಯ್ಕೆಮಾಡಿ.",
    "caregiverLoading": "ಹಂಚಿಕೊಂಡ ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
    "caregiverExpired": "ಈ ಆರೈಕೆದಾರರ ಪರಿಶೀಲನಾ ಲಿಂಕ್ ಅವಧಿ ಮುಗಿದಿದೆ ಅಥವಾ ಮಾನ್ಯವಾಗಿಲ್ಲ.",
    "caregiverSavedConfirm": "ನಿಮ್ಮ ನಿರ್ಧಾರವನ್ನು SilverClick ಕುಟುಂಬ ಪರಿಶೀಲನೆಗೆ ಸಿಂಕ್ ಮಾಡಲಾಗಿದೆ.",
    "caregiverBackApp": "SilverClick ಮುಖಪುಟ ತೆರೆಯಿರಿ",
    "caregiverSyncRefresh": "ಸ್ಥಿತಿ ನವೀಕರಿಸಿ",
    "caregiverSyncUpdated": "ಆರೈಕೆದಾರರೊಂದಿಗೆ ಸಿಂಕ್ ಆಗಿದೆ",
    "caregiverShareLinkLabel": "ರಿಮೋಟ್ ಆರೈಕೆದಾರರ ಸಿಂಕ್ ಲಿಂಕ್",
    "offlinePackTitle": "ಆಫ್‌ಲೈನ್ ಪ್ರಾದೇಶಿಕ OCR ಮತ್ತು ಫಾಂಟ್ ಪ್ಯಾಕ್",
    "offlinePackSub": "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆ ಬಳಸಲು ಕನ್ನಡ, ತಮಿಳು, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಫಾಂಟ್‌ಗಳು ಹಾಗೂ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ OCR ಪ್ಯಾಕ್‌ಗಳನ್ನು ಒಮ್ಮೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
    "offlinePackBtn": "ಆಫ್‌ಲೈನ್ OCR ಮತ್ತು ಫಾಂಟ್ ಕ್ಯಾಶ್ ಮಾಡಿ",
    "offlinePackDownloading": "ಫಾಂಟ್ ಮತ್ತು OCR ಪ್ಯಾಕ್ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತಿದೆ…",
    "offlinePackReady": "ಆಫ್‌ಲೈನ್ ಫಾಂಟ್‌ಗಳು ಮತ್ತು OCR ಸಿದ್ಧವಾಗಿದೆ",
    "offlinePackFailed": "ಕೆಲವು ಆಫ್‌ಲೈನ್ ಫೈಲ್‌ಗಳನ್ನು ಕ್ಯಾಶ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
  },
  "ta": {
    "tagline": "டிஜிட்டல் சுயசார்பை நோக்கி ஒரு கிளிக்.",
    "sub": "தொழில்நுட்பம் கற்போம். இணைந்திருப்போம். பாதுகாப்பாக இருப்போம்.",
    "title": "படிப்படியாக போன் கற்றுக்கொள்ளுங்கள்",
    "helper": "SilverBot",
    "helperTagline": "உங்கள் நட்பான டிஜிட்டல் பாதுகாப்புத் துணைவர்.",
    "scam": "மோசடி சரிபார்ப்பு",
    "practice": "பயிற்சி போன்",
    "sos": "அவசர உதவி",
    "home": "முகப்பு",
    "back": "திரும்பு",
    "read": "படித்துக் காட்டுங்கள்",
    "quiz": "சிறு தேர்வு எழுதுங்கள்",
    "quizT": "சிறு தேர்வு",
    "submit": "சமர்ப்பிக்கவும்",
    "score": "உங்கள் மதிப்பெண்",
    "well": "அருமை!",
    "tryagain": "நல்ல முயற்சி! பாடத்தை இன்னொரு முறை படியுங்கள்.",
    "nHome": "முகப்பு",
    "nLearn": "கற்க",
    "nPractice": "பயிற்சி",
    "nScam": "மோசடி",
    "nHelper": "SilverBot",
    "nSos": "உதவி!",
    "welcome": "வரவேற்கிறோம்",
    "startLearning": "கற்கத் தொடங்குங்கள்",
    "myDash": "என் முன்னேற்றம்",
    "account": "கணக்கு",
    "mission": "இன்றைய இலக்கு",
    "missionNew": "இந்தப் பாடத்தில் தொடங்குங்கள்",
    "missionRetry": "இங்கே மதிப்பெண்ணை உயர்த்துங்கள்",
    "missionDone": "எல்லா பாடங்களையும் முயன்றுவிட்டீர்கள்! பயிற்சி போனில் தொடர்ந்து பயிலுங்கள்.",
    "lessonsAtt": "முயன்ற பாடங்கள்",
    "avgScore": "சராசரி மதிப்பெண்",
    "practiceDone": "முடிந்த பயிற்சிகள்",
    "learnTitle": "படிப்படியாகக் கற்போம்",
    "learnSub": "ஒரு தலைப்பைத் தேர்ந்தெடுங்கள். படியுங்கள், கேளுங்கள், சிறு தேர்வு எழுதுங்கள்.",
    "toolsTitle": "உதவிக் கருவிகள்",
    "toolHelperSub": "உங்கள் நட்பான டிஜிட்டல் பாதுகாப்புத் துணைவர்",
    "toolScamSub": "செய்தி அல்லது இணைப்பைச் சோதியுங்கள்",
    "toolPracticeSub": "12 பாதுகாப்பான போன் மற்றும் மோசடி பயிற்சிகள்",
    "toolSosSub": "பணம் போனால் உடனே இதைச் செய்யுங்கள்",
    "dashTitle": "என் கற்றல் பலகை",
    "yourName": "உங்கள் பெயர்",
    "saveProfile": "சேமி",
    "lessonProgress": "உங்கள் பாட முன்னேற்றம்",
    "notAttempted": "இன்னும் முயலவில்லை",
    "latestScore": "சமீபத்திய தேர்வு மதிப்பெண்",
    "badgesT": "உங்கள் பேட்ஜ்கள்",
    "earned": "பெற்றது",
    "notEarned": "இன்னும் இல்லை",
    "recent": "சமீபத்திய செயல்பாடு",
    "noActivity": "இன்னும் செயல்பாடு இல்லை.",
    "synced": "முன்னேற்றம் உங்கள் கணக்கில் சேமிக்கப்படுகிறது.",
    "localOnly": "முன்னேற்றம் இந்த உலாவியில் மட்டும் சேமிக்கப்படுகிறது. பாதுகாக்க உள்நுழையுங்கள்.",
    "bFirst": "முதல் பாடம்",
    "bNet": "இணைய ஆய்வாளர்",
    "bWa": "வாட்ஸ்அப் தொடக்கநிலை",
    "bPay": "பணம் செலுத்தல் கற்பவர்",
    "bSafe": "மோசடி சாம்பியன்",
    "bMaster": "சில்வர்கிளிக் மாஸ்டர்",
    "bPractice": "பயிற்சி ஆய்வாளர்",
    "accTitle": "சில்வர்கிளிக் கணக்கு",
    "signedAs": "உள்நுழைந்தவர்:",
    "signOut": "வெளியேறு",
    "createAcc": "கணக்கை உருவாக்கு",
    "accHint": "தனித்துவமான கடவுச்சொல் பயன்படுத்துங்கள். வங்கி கடவுச்சொல்லை மீண்டும் பயன்படுத்தாதீர்கள்.",
    "nameL": "பெயர்",
    "userL": "பயனர் பெயர்",
    "passL": "கடவுச்சொல்",
    "createBtn": "கணக்கை உருவாக்கு",
    "haveAcc": "ஏற்கெனவே பதிவு செய்துள்ளீர்களா?",
    "signIn": "உள்நுழை",
    "wait": "தயவுசெய்து காத்திருங்கள்…",
    "exportData": "எனது தரவைப் பதிவிறக்கவும்",
    "deleteAccount": "கணக்கை நீக்கு",
    "deletePassword": "நீக்கத்தை உறுதிப்படுத்த கடவுச்சொல்",
    "deleteWarning": "இது உங்கள் SilverClick கணக்கையும் சேவையகத்தில் சேமித்த கற்றல் முன்னேற்றத்தையும் நிரந்தரமாக நீக்கும்.",
    "deleteConfirm": "எனது கணக்கை நிரந்தரமாக நீக்கு",
    "deleteSuccess": "உங்கள் கணக்கும் சேவையக முன்னேற்றமும் நீக்கப்பட்டன.",
    "chatIntro": "SilverBot-இடம் எந்தக் கேள்வியையும் கேளுங்கள்—பொது அறிவு, அன்றாடத் தகவல்கள், சமையல், அறிவியல், போன் அல்லது இணையப் பாதுகாப்பு. கடவுச்சொல், PIN, OTP ஆகியவற்றை ஒருபோதும் தட்டச்சு செய்யாதீர்கள்.",
    "chatPh": "SilverBot-இடம் எந்தக் கேள்வியையும் கேளுங்கள்...",
    "send": "அனுப்பு",
    "voiceIn": "பேசுங்கள்",
    "chatEx": "வணக்கம்! நான் SilverBot, உங்கள் நட்பான AI உதவியாளர். பொது அறிவு, சமையல், அறிவியல், தொழில்நுட்பம் அல்லது இணையப் பாதுகாப்பு என எதைப் பற்றியும் கேளுங்கள்.",
    "chip1": "AI எளிய விளக்கம்",
    "q1": "செயற்கை நுண்ணறிவு (AI) என்றால் என்ன? எளிமையாக விளக்குங்கள்.",
    "chip2": "வைஃபை இணைப்பு",
    "q2": "வைஃபையை எப்படி இணைப்பது?",
    "chip3": "ஆரோக்கிய உணவு",
    "q3": "3 எளிய, ஆரோக்கியமான காலை உணவு யோசனைகள் சொல்லுங்கள்.",
    "report": "தவறான பதிலைப் புகாரளி",
    "reportAsk": "எது தவறு அல்லது குழப்பமாக இருந்தது? கடவுச்சொல், PIN, OTP எழுதாதீர்கள்.",
    "reportThanks": "நன்றி. உங்கள் கருத்து சமர்ப்பிக்கப்பட்டது.",
    "reportFail": "கருத்தைச் சமர்ப்பிக்க முடியவில்லை. பிறகு முயலுங்கள்.",
    "thinking": "யோசிக்கிறது…",
    "listenAns": "கேளுங்கள்",
    "helperOffline": "உதவியாளர் இப்போது கிடைக்கவில்லை. பிறகு முயலுங்கள்.",
    "micNo": "இந்த உலாவியில் குரல் உள்ளீடு இல்லை. தட்டச்சு செய்யுங்கள்.",
    "micDenied": "உலாவியில் மைக்ரோஃபோன் அனுமதி கொடுங்கள்.",
    "micFail": "குரல் உள்ளீடு தோல்வியடைந்தது. மீண்டும் முயலுங்கள் அல்லது தட்டச்சு செய்யுங்கள்.",
    "listening": "கேட்கிறது… இப்போது பேசுங்கள்",
    "scamTitle": "மோசடி சோதனை",
    "scamHero": "விசித்திரமான செய்தி வந்ததா? தொடும் முன் சோதியுங்கள்.",
    "exTry": "ஓர் உதாரணம் முயலுங்கள்",
    "exKyc": "போலி KYC SMS",
    "exPrize": "பரிசு மோசடி",
    "exSafe": "சாதாரண வங்கிச் செய்தி",
    "exKycText": "Dear customer, your SBI account will be blocked today. Update KYC now at http://sbi-kyc-update.xyz/login",
    "exPrizeText": "Congratulations! You won Rs 50,000. Pay a small processing fee to claim your prize.",
    "exSafeText": "Rs 450 debited from A/c XX1234 on 03-Dec via UPI. Avl bal Rs 9,400. -SBI",
    "paste": "ஒட்டு",
    "clear": "அழி",
    "retry": "மீண்டும் முயல்க",
    "lessonTick": "படியைத் தொட்டு டிக் செய்யுங்கள்.",
    "quizAnswerAll": "முதலில் எல்லாக் கேள்விகளுக்கும் பதிலளியுங்கள்.",
    "vGroup": "குரல் கட்டுப்பாடுகள்",
    "vPlay": "இயக்கு",
    "vPause": "இடைநிறுத்து",
    "vResume": "தொடர்",
    "vStop": "நிறுத்து",
    "vSpeed": "வேகம்",
    "vSlow": "மெதுவாக",
    "vNormal": "சாதாரணம்",
    "vFast": "வேகமாக",
    "vVoice": "குரல்",
    "vAutoVoice": "தானியங்கி குரல்",
    "vLang": "வாசிக்கும் மொழி",
    "vAutoLang": "செயலி மொழி",
    "vAuto": "தானாகப் படி",
    "vSpeaking": "படிக்கிறது…",
    "vPaused": "இடைநிறுத்தப்பட்டது",
    "vLoading": "தயாராகிறது…",
    "vNothing": "இந்தத் திரையில் படிக்க எதுவும் இல்லை.",
    "vNoVoice": "இந்தச் சாதனத்தில் {lang} குரல் இல்லை, அதனால் சத்தமாகப் படிக்க முடியாது.",
    "vNoSupport": "இந்த உலாவி உரையைச் சத்தமாகப் படிக்காது.",
    "homeSpeak": "சில்வர்கிளிக்கிற்கு வரவேற்கிறோம். ஒரு பாடம், பயிற்சி போன், மோசடி சோதனை அல்லது SilverBot-ஐத் தேர்ந்தெடுங்கள்.",
    "quizSpeak": "கேள்விகளுக்குப் பதிலளித்து சமர்ப்பிக்கவும் என்பதைத் தொடுங்கள்.",
    "seniorMode": "மூத்த குடிமக்கள் முறை",
    "seniorOn": "மூத்தோர் முறை இயக்கத்தில் உள்ளது",
    "seniorOff": "மூத்தோர் முறை முடக்கப்பட்டுள்ளது",
    "contrastMode": "உயர் மாறுபாடு",
    "explainSimple": "எளிமையாக விளக்கவும்",
    "stepByStep": "படிப்படியாக",
    "normal": "சாதாரண பதில்",
    "liveChecks": "அச்சுறுத்தல் தகவல் இணைப்பு சோதனை",
    "noLive": "நேரடி நற்பெயர் சேவை பதிலளிக்கவில்லை",
    "checkedAt": "சோதித்த நேரம்",
    "scamFeedback": "தவறான முடிவைப் புகாரளிக்கவும்",
    "scamFeedbackAsk": "எது தவறு? செய்தி, தொலைபேசி எண், OTP அல்லது கணக்கு விவரங்களை ஒட்ட வேண்டாம்.",
    "sosTitle": "மோசடி நடந்துவிட்டது என்று தோன்றுகிறதா? இப்போதே இதைச் செய்யுங்கள்",
    "s1": "நிறுத்துங்கள். மேலும் பணம் அனுப்பாதீர்கள். OTP அல்லது பின் நம்பரை யாரிடமும் சொல்லாதீர்கள்.",
    "s2": "கார்டில் உள்ள எண்ணில் உடனே வங்கியை அழையுங்கள். கார்டு அல்லது கணக்கை முடக்கச் சொல்லுங்கள்.",
    "s3": "தேசிய சைபர் குற்ற உதவி எண் 1930-ஐ அழையுங்கள். இது 24 மணி நேரமும் இயங்கும்.",
    "s4": "cybercrime.gov.in-இலும் புகார் செய்யுங்கள். ஸ்கிரீன்ஷாட் மற்றும் பணம் செலுத்திய விவரங்களை தயாராக வைத்திருங்கள்.",
    "s5": "நம்பிக்கையான குடும்ப உறுப்பினரிடம் சொல்லுங்கள். மோசடி யாருக்கும் நடக்கலாம்.",
    "callBtn": "1930-ஐ அழைக்கவும்",
    "webBtn": "cybercrime.gov.in-இல் புகார் செய்யவும்",
    "sosNote": "1930-ஐ அழைத்தாலும் வங்கிக்குத் தெரிவிப்பது அவசியம்.",
    "wrongTap": "அது இல்லை. மீண்டும் முயற்சி செய்யுங்கள்.",
    "trOpen": "பேச்சு மற்றும் உரை மொழிபெயர்ப்பு",
    "trTitle": "பேச்சு அல்லது உரையை மொழிபெயர்க்கவும்",
    "trSource": "உரையின் மொழி",
    "trTarget": "மொழிபெயர்க்க வேண்டிய மொழி",
    "trTranslate": "மொழிபெயர்க்கவும்",
    "trListen": "பேசுங்கள்",
    "trPlaceholder": "மொழிபெயர்க்க உரையை எழுதவும் அல்லது பேசவும்...",
    "trResult": "மொழிபெயர்ப்பு",
    "trRepeat": "மொழிபெயர்ப்பைக் கேளுங்கள்",
    "trBack": "SilverBot-க்குத் திரும்பு",
    "trBusy": "மொழிபெயர்க்கிறது…",
    "trError": "மொழிபெயர்ப்பு இப்போது கிடைக்கவில்லை.",
    "trVoiceHelp": "குரல் அடையாளமும் வாசிக்கும் குரலும் உங்கள் உலாவி மற்றும் சாதனத்தைப் பொறுத்தது.",
    "pwaInstallBtn": "ஆப்பை நிறுவுக",
    "pwaGuideTitle": "உங்கள் சாதனத்தில் SilverClick நிறுவவும்",
    "pwaGuideIos": "Safari கீழே உள்ள Share ஐகானைத் தொட்டு, Add to Home Screen என்பதைத் தேர்ந்தெடுக்கவும்.",
    "pwaGuideBrowser": "உலாவி மெனுவைத் திறந்து 'Install app' அல்லது 'Add to Home screen' என்பதைத் தொடவும்.",
    "offlineBannerText": "நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். அவசர 1930 SOS & குடும்பத் தொடர்பு இப்போதும் வேலை செய்யும்.",
    "offlineOpenSos": "ஆஃப்லைன் SOS திற",
    "offlineSosReady": "இணையம் இல்லாவிட்டாலும் 1930 உதவி எண், வழிமுறைகள் & குடும்பத் தொடர்பு வேலை செய்யும்.",
    "scamUploadBtn": "ஸ்கிரீன்ஷாட் / போட்டோ பதிவேற்றவும்",
    "scamPhotoReady": "படம் இணைக்கப்பட்டது — சோதிக்கத் தயார்",
    "scamPhotoClear": "படத்தை நீக்கு",
    "scamExtracted": "ஸ்கிரீன்ஷாட்டிலிருந்து படித்த உரை",
    "askFamilyBtn": "குடும்பத்தாரிடம் சரிபார்க்கக் கேட்கவும்",
    "familyCardTitle": "நம்பகமான குடும்பத் தொடர்பு",
    "familyCardSub": "சந்தேகம் வரும்போது ஒரே தட்டலில் அழைக்க அல்லது செய்தி அனுப்ப குடும்ப உறுப்பினர் விவரத்தைச் சேமிக்கவும்.",
    "familyNameL": "குடும்ப உறுப்பினர் பெயர்",
    "familyPhoneL": "போன் / வாட்ஸ்அப் எண்",
    "familySave": "தொடர்பைச் சேமி",
    "familySaved": "குடும்பத் தொடர்பு இந்தச் சாதனத்தில் சேமிக்கப்பட்டது.",
    "familyCall": "அழைக்க",
    "familyWa": "வாட்ஸ்அப் எச்சரிக்கை",
    "familySms": "SMS எச்சரிக்கை அனுப்பு",
    "familyShareNative": "பகிர்க",
    "familyCopy": "சுருக்கத்தை நகலெடு",
    "familyCopied": "நகலெடுக்கப்பட்டது!",
    "familyQuickSetup": "ஒரே தட்டலில் பகிர குடும்ப உறுப்பினர் பெயர் மற்றும் எண்ணைச் சேர்க்கவும்:",
    "familyAddBtn": "குடும்ப உறுப்பினரைச் சேர்",
    "familyRelationL": "உறவு (எ.கா. மகன், மகள்)",
    "familyRemoveBtn": "நீக்கு",
    "familyPrimaryBadge": "முதன்மை",
    "familyLimitNote": "இந்தச் சாதனத்தில் அதிகபட்சம் 6 நம்பகமான குடும்ப உறுப்பினர்களைச் சேமிக்கலாம்.",
    "familyInvalidError": "தயவுசெய்து பெயர் மற்றும் சரியான போன் எண்ணை (7–15 இலக்கங்கள்) உள்ளிடவும்.",
    "familyDuplicateError": "இந்த போன் எண் ஏற்கனவே உங்கள் குடும்பப் பட்டியலில் உள்ளது.",
    "familySelectMember": "அலர்ட் அனுப்ப குடும்ப உறுப்பினரைத் தேர்ந்தெடுக்கவும்",
    "seniorHeroBadge": "மூத்த குடிமக்கள் எளிய முறை இயக்கத்தில் உள்ளது",
    "seniorQuickSub": "பெரிய பொத்தான்கள், மெதுவான தெளிவான குரல் மற்றும் முக்கிய பாதுகாப்புக் கருவிகள்.",
    "seniorShowFull": "அனைத்துப் பாடங்களும் கருவிகளும் காட்டு",
    "seniorShowSimple": "பெரிய எளிய பொத்தான்களுக்குத் திரும்பு",
    "alertsTitle": "சரிபார்க்கப்பட்ட மோசடி எச்சரிக்கைகள்",
    "alertsSub": "நீங்கள் கவனமாக இருக்க சமீபத்திய அதிகாரப்பூர்வ பாதுகாப்பு எச்சரிக்கைகள்.",
    "alertsSource": "ஆதாரம்",
    "alertsRedFlag": "ஆபத்து அறிகுறி",
    "alertsAction": "என்ன செய்ய வேண்டும்",
    "alertsRead": "எச்சரிக்கையைக் கேளுங்கள்",
    "scamEngineLabel": "AI இயந்திரம்",
    "scamEngineAuto": "தானியங்கி (Gemini + மாற்று)",
    "scamEngineGemini": "Gemini கிளவுட் AI",
    "scamEngineOllama": "Ollama உள்ளூர் AI",
    "scamBreakdownTitle": "பாதுகாப்பு மதிப்பெண் விவரம்",
    "scamRuleScore": "சொல் ஆய்வு",
    "scamUrlScore": "இணையதள ஆபத்து",
    "scamPhoneScore": "எண் ஆபத்து",
    "scamAiScore": "AI மதிப்பாய்வு",
    "scamWebsiteProbe": "நேரலை இணையதள ஆய்வு",
    "safetyReportTitle": "தனிப்பட்ட பாதுகாப்பு அறிக்கை",
    "safetyReportSub": "பாடங்கள், பயிற்சி போன் மற்றும் சோதனைகளின் அடிப்படையில் உங்கள் பாதுகாப்பு நிலை.",
    "safetyReadiness": "டிஜிட்டல் பாதுகாப்புத் தயார்நிலை",
    "safetyScansLabel": "செய்த சோதனைகள்",
    "safetyThreatsBlocked": "கண்டறியப்பட்ட சந்தேகங்கள்",
    "safetyDownloadReport": "பாதுகாப்பு அறிக்கை பதிவிறக்குக",
    "safetyNextRec": "அடுத்த பரிந்துரை",
    "privacyTitle": "தனியுரிமைக் கொள்கை & ஒப்புதல் கட்டுப்பாடுகள்",
    "privacyBtn": "தனியுரிமை & ஒப்புதல்",
    "privacyIntro": "SilverClick உங்கள் தனியுரிமையை மதிக்கிறது. எந்த வசதிகள் செயல்பட வேண்டும் என்பதைத் தேர்ந்தெடுக்கவும்.",
    "privacyOptSync": "தனிப்பட்ட பாதுகாப்பு அறிக்கைக்காக பெயரற்ற சோதனை எண்ணிக்கையைச் சேமி",
    "privacyOptVoice": "Gemini குரல் உதவியாளர் மற்றும் பல மொழி வாசிப்பை அனுமதி",
    "privacyOptUrl": "நேரலை மோசடி தரவுகளில் இணையதள இணைப்புகளைச் சோதிக்கவும்",
    "privacySave": "விருப்பங்களைச் சேமி",
    "privacySaved": "தனியுரிமை விருப்பங்கள் சேமிக்கப்பட்டன.",
    "privacyClose": "மூடு",
    "privacyCommitmentsTitle": "முக்கிய தனியுரிமை உறுதிமொழிகள்",
    "privacyCommit1": "SilverClick உங்கள் தனிப்பட்ட தரவை விற்காது; OTP, கடவுச்சொல் அல்லது ஸ்கிரீன்ஷாட்களை சேமிக்காது.",
    "privacyCommit2": "கணக்கு பக்கத்திலிருந்து எப்போது வேண்டுமானாலும் உங்கள் தரவைப் பதிவிறக்கலாம் அல்லது அழிக்கலாம்.",
    "vSettings": "குரல் அமைப்புகள்",
    "vGender": "குரல் வகை",
    "vGenderAny": "ஏதேனும்",
    "vGenderFemale": "பெண் குரல்",
    "vGenderMale": "ஆண் குரல்",
    "vTest": "குரலைச் சோதி",
    "vEnableCloud": "AI குரலை இயக்கு",
    "vNeedsCloudConsent": "சாதனத்தில் {lang} குரல் இல்லை. தெளிவான வாசிப்புக்கு 'AI குரலை இயக்கு' அழுத்தவும்.",
    "vNoVoiceForLang": "இந்தச் சாதனத்தில் {lang} குரல் இல்லை.",
    "vDeviceVoices": "சாதனக் குரல்கள்",
    "vAiVoices": "AI நரம்பியல் குரல்கள் (அனைத்து மொழிகளும்)",
    "vOtherVoices": "பிற குரல்கள்",
    "skipToContent": "முதன்மைப் பகுதிக்குச் செல்",
    "darkMode": "இருண்ட பயன்முறை",
    "reducedMotion": "குறைந்த அசைவு",
    "decreaseFont": "எழுத்து அளவைக் குறை",
    "increaseFont": "எழுத்து அளவைக் கூட்டு",
    "stepsLabel": "படிகள்",
    "voiceStudioBadge": "குரல் & ஆடியோ ஸ்டுடியோ",
    "voiceStudioTitle": "நேரலைப் பேச்சு மொழிபெயர்ப்பு & ஆடியோ எழுத்துமாற்றி",
    "voiceStudioSub": "15+ மொழிகளில் நேரலைக் குரல் மொழிபெயர்ப்பு, நேரலை எழுத்துமாற்றம் அல்லது ஆடியோ கிளிப் படியெடுப்பிற்குப் பேசுங்கள்.",
    "voiceStudioBtn": "குரல் மொழிபெயர்ப்பைத் திற",
    "sbTabText": "உரை & குரல் உரையாடல்",
    "sbTabLive": "நேரலைக் குரல் உரையாடல்",
    "sbLiveTitle": "SilverBot உடன் நேரடியாகப் பேசுங்கள்",
    "sbLiveSub": "இயல்பாகப் பேசுங்கள். எப்போது வேண்டுமானாலும் இடைமறித்துப் பேசலாம்.",
    "sbLiveVoiceLabel": "குரல்:",
    "sbLiveStart": "குரல் உரையாடலைத் தொடங்கு",
    "sbLiveConnecting": "இணைகிறது…",
    "sbLiveEnd": "உரையாடலை முடி",
    "sbLiveActive": "நேரலை ஆடியோ இயக்கத்தில்",
    "sbLiveListening": "கேட்கிறது… SilverBot-இடம் எதையும் கேளுங்கள்!",
    "sbLiveIdlePrompt": "பேச மேலே உள்ள 'குரல் உரையாடலைத் தொடங்கு' என்பதை அழுத்தவும்.",
    "sbLiveTypePh": "அல்லது அழைப்பின் போது செய்தியைத் தட்டச்சு செய்யவும்...",
    "sbYou": "நீங்கள்",
    "sbLiveConnectErr": "நேரலைக் குரல் அமர்வை இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    "trStudioTitle": "குரல் மொழிபெயர்ப்பு & ஆடியோ ஸ்டுடியோ",
    "trStudioSub": "நேரலைப் பேச்சை மொழிபெயர்க்கவும், குரல் அல்லது ஆடியோ கோப்புகளை எழுத்தாக மாற்றவும்.",
    "trTabLive": "நேரலை மொழிபெயர்ப்பு",
    "trTabTranscribe": "ஆடியோ எழுத்துமாற்றம்",
    "trLiveTitle": "நிகழ்நேரப் பேச்சு மொழிபெயர்ப்பு",
    "trLiveSub": "மைக்ரோஃபோனில் பேசுங்கள்; உங்கள் விருப்ப மொழியில் உடனடி குரல் மொழிபெயர்ப்பைக் கேளுங்கள்.",
    "trLiveTargetLabel": "மொழிபெயர்க்க வேண்டிய மொழி",
    "trLiveVoiceLabel": "வெளியீட்டுக் குரல் பாணி",
    "trLiveMirrorVoice": "பேசுபவரின் குரல் போல",
    "trLiveStart": "நேரலை மொழிபெயர்ப்பைத் தொடங்கு",
    "trLiveStop": "மொழிபெயர்ப்பை நிறுத்து",
    "trLiveListeningBadge": "கேட்டு மொழிபெயர்க்கிறது",
    "trLiveSpeakNow": "இப்போது பேசுங்கள்—உங்கள் பேச்சும் மொழிபெயர்ப்பும் இங்கே தோன்றும்.",
    "trLiveIdlePrompt": "மொழியைத் தேர்ந்தெடுத்து 'நேரலை மொழிபெயர்ப்பைத் தொடங்கு' அழுத்தவும்.",
    "trSpokenLabel": "பேசியது",
    "trTranslationLabel": "மொழிபெயர்ப்பு",
    "trSpeechLangTitle": "பேச்சு மொழி",
    "trSpeechLangSub": "தானியங்கியில் விடவும் அல்லது துல்லியத்திற்கு மொழியைத் தேர்ந்தெடுக்கவும்.",
    "trAutoDetect": "மொழியைத் தானாகக் கண்டறி",
    "trLiveMicTitle": "நேரலை மைக்ரோஃபோன் எழுத்துமாற்றம்",
    "trLiveMicSub": "நீங்கள் பேசும்போது உரையாக மாற்றும்.",
    "trStartDictation": "நேரலைப் பேச்சு-எழுத்தைத் தொடங்கு",
    "trStopDictation": "நிறுத்து",
    "trTranscribing": "எழுத்தாகிறது…",
    "trDictationListening": "கவனமாகக் கேட்கிறது—பேசத் தொடங்குங்கள்…",
    "trDictationIdle": "பேச்சை உரையாக மாற்ற மேலே உள்ள பொத்தானை அழுத்தவும்.",
    "trCopy": "நகலெடு",
    "trClear": "அழி",
    "trFileTitle": "ஆடியோ கோப்பு அல்லது குரல் கிளிப் எழுத்துமாற்றம்",
    "trFileSub": "சேமித்த குரல் செய்தியைப் பதிவேற்றவும் அல்லது குறுகிய கிளிப் பதிவு செய்யவும்.",
    "trUploadAudio": "ஆடியோ கோப்பைப் பதிவேற்று",
    "trRecordClip": "குரல் கிளிப் பதிவு செய்",
    "trStopClip": "நிறுத்தி எழுத்தாக மாற்று",
    "trTranscriptLabel": "எழுத்து வடிவம்",
    "scamSubtitleBadges": "ஸ்கிரீன்ஷாட் & QR ஸ்கேன் · APK பாதுகாப்பு · அச்சுறுத்தல் தரவு · ஒருங்கிணைந்த ஆபத்து மதிப்பீடு",
    "scamQrBtn": "QR படம் ஸ்கேன்",
    "scamQrCameraBtn": "கேமரா QR",
    "scamApkBtn": "APK கோப்பைச் சோதி",
    "scamQrTitle": "QR இணைப்பைத் திறக்கும் முன் எச்சரிக்கை",
    "scamQrSafeNote": "பணம் பெற ஒருபோதும் QR குறியீட்டை ஸ்கேன் செய்யாதீர்கள்.",
    "scamQrOpenWarn": "சரிபார்க்கப்படாத QR இணைப்புகளை உடனே திறக்க வேண்டாம். முதலில் டொமைனைச் சரிபார்க்கவும்.",
    "scamQrOpenLink": "சரிபார்த்த இணைப்பைத் திற",
    "scamApkTitle": "APK பாதுகாப்பு சோதனை (பகுப்பாய்வு மட்டும் — நிறுவப்படாது)",
    "scamApkCertPresent": "கையொப்பச் சான்றிதழ் உள்ளது (Play Store-க்கு வெளியே வங்கி APK பாதுகாப்பானது அல்ல)",
    "scamApkCertMissing": "சரியான Android கையொப்பச் சான்றிதழ் இல்லை",
    "scamApkPerms": "ஆபத்தான அனுமதிகள்",
    "scamConfidence": "நம்பகத்தன்மை",
    "scamEvidenceTitle": "இந்த மதிப்பெண்ணுக்கான ஆதாரங்கள்",
    "scamActionsTitle": "பரிந்துரைக்கப்படும் அடுத்த நடவடிக்கைகள்",
    "scamDownloadReport": "அறிக்கையைப் பதிவிறக்கு",
    "scamThreatDbTitle": "அச்சுறுத்தல் தரவுத்தளம்",
    "scamThreatDbRefresh": "தரவைப் புதுப்பி",
    "scamRemoteOffBanner": "உங்கள் தனியுரிமை அமைப்பால் நேரலை இணைய மோசடி சோதனை நிறுத்தப்பட்டுள்ளது.",
    "scamRemoteEnableBtn": "நேரலை சோதனையை இயக்கு",
    "scamRedirectChain": "வழிமாற்றுப் பாதை",
    "editBtn": "திருத்து",
    "cancelBtn": "ரத்து செய்",
    "savedBtn": "சேமிக்கப்பட்டது",
    "retryBtn": "மீண்டும் முயற்சி",
    "totalLabel": "மொத்தம்",
    "dashReportError": "சேவையக பாதுகாப்பு அறிக்கையை ஏற்ற முடியவில்லை. உள்ளூர் முன்னேற்றம் காட்டப்படுகிறது.",
    "quizQuestionsLabel": "கேள்விகள்",
    "quizCorrectOf": "சரி",
    "quizReviewTitle": "பதில் சரிபார்ப்பு",
    "quizYourChoice": "உங்கள் தேர்வு",
    "quizCorrectChoice": "சரியான பதில்",
    "scamGuideTitle": "விரிவான வழிகாட்டி: பொதுவான மோசடிகள் எப்படி நடக்கின்றன",
    "scamGuideSub": "லிங்கைத் தொடும் முன் அல்லது பணம் அனுப்பும் முன் ஒவ்வொரு மோசடியையும் விரிவாகப் புரிந்துகொள்ளுங்கள்.",
    "scamGuideHowItWorks": "இந்த மோசடி எப்படி செயல்படுகிறது",
    "scamGuideRedFlags": "எச்சரிக்கை அறிகுறிகள்",
    "scamGuideStaySafe": "பாதுகாப்பாக இருப்பது எப்படி",
    "scamGuideTryBtn": "உதாரணம் சோதி",
    "quizReadQuestion": "கேள்வியை வாசிக்கவும்",
    "quizOptionPrefix": "விருப்பம்",
    "quizReadReview": "மதிப்பெண் & சரிபார்ப்பை வாசிக்கவும்",
    "scamOcrLangLabel": "திரைப்பட எழுத்து",
    "scamReadExtracted": "எடுத்த உரையை வாசிக்கவும்",
    "familyLoopTitle": "குடும்பம் & பராமரிப்பாளர் சரிபார்ப்பு",
    "familyLoopSub": "நம்பகமான குடும்பத்தினருடன் பகிர்ந்த எச்சரிக்கைகளைப் பின்தொடர்ந்து, பாதுகாப்பானதா அல்லது உடனே தடுக்க வேண்டுமா என்பதைக் குறிக்கவும்.",
    "familyLogBtn": "குடும்ப சரிபார்ப்பில் சேமி",
    "familyPending": "குடும்ப சரிபார்ப்பிற்காக காத்திருக்கிறது",
    "familyConfirmedSafe": "குடும்பத்தினரால் பாதுகாப்பானது என உறுதி செய்யப்பட்டது",
    "familyBlockNow": "உடனே தடுக்கவும் & புகாரளிக்கவும்",
    "familyConfirmSafeBtn": "பாதுகாப்பானது",
    "familyBlockNowBtn": "உடனே தடு",
    "familyNotePlaceholder": "விருப்பக் குறிப்பு (எ.கா: போன் செய்து உறுதிப்படுத்தப்பட்டது)",
    "familyBlockGuidance": "பதிலளிக்கவோ லிங்கைத் தொடவோ வேண்டாம். அனுப்புநரை உடனே தடுக்கவும், UPI PIN போட வேண்டாம், பணம் சென்றிருந்தால் 1930 அழைக்கவும்.",
    "familyClearResolved": "முடிந்தவற்றை நீக்கு",
    "sosChecklistProgress": "அவசர பாதுகாப்பு முன்னேற்றம்",
    "sos1930ScriptTitle": "1930 சைபர் குற்ற உதவி அழைப்பு உரை",
    "sos1930ScriptSub": "பணத்தை விரைவாக முடக்க 1930-க்கு அழைக்கும்போது பதற்றமின்றி இந்த விவரங்களைக் கூறவும்:",
    "sosReadScript": "உரையை வாசித்துக் காட்டு",
    "sosCopyScript": "உரையை நகலெடு",
    "sosScriptCopied": "நகலெடுக்கப்பட்டது",
    "sosQuickFreezeTitle": "உடனடி டிஜிட்டல் பாதுகாப்பு நடவடிக்கைகள்",
    "sosQuickFreezeBank": "உங்கள் கார்டின் பின்புறம் உள்ள அதிகாரப்பூர்வ வங்கி உதவி எண்ணை அழைத்து கார்டு/கணக்கை முடக்கவும்.",
    "sosQuickFreezeUpi": "UPI செயலி → அமைப்புகள் சென்று தெரியாத AutoPay நிறுத்தி UPI PIN-ஐ மாற்றவும்.",
    "sosQuickFreezeApps": "Settings → Apps சென்று AnyDesk, TeamViewer, QuickSupport அல்லது தெரியாத APK செயலிகளை உடனே நீக்கவும்.",
    "caregiverPageTitle": "குடும்ப பராமரிப்பாளர் பாதுகாப்பு சரிபார்ப்பு",
    "caregiverPageSub": "சந்தேகமான இந்தச் செய்தியை சரிபார்க்க குடும்பத்தினர் பகிர்ந்துள்ளனர். பாதுகாப்பானதா அல்லது உடனே தடுக்க வேண்டுமா என்பதைத் தேர்ந்தெடுக்கவும்.",
    "caregiverLoading": "பகிரப்பட்ட எச்சரிக்கையை ஏற்றுகிறது…",
    "caregiverExpired": "இந்தப் பராமரிப்பாளர் சரிபார்ப்பு இணைப்பு காலாவதியாகிவிட்டது அல்லது செல்லாதது.",
    "caregiverSavedConfirm": "உங்கள் முடிவு SilverClick குடும்ப சரிபார்ப்புக்கு ஒத்திசைக்கப்பட்டது.",
    "caregiverBackApp": "SilverClick முகப்புக்குச் செல்",
    "caregiverSyncRefresh": "நிலையைப் புதுப்பி",
    "caregiverSyncUpdated": "பராமரிப்பாளருடன் ஒத்திசைக்கப்பட்டது",
    "caregiverShareLinkLabel": "தொலைநிலை பராமரிப்பாளர் இணைப்பு",
    "offlinePackTitle": "ஆஃப்லைன் பிராந்திய OCR & எழுத்துரு தொகுப்பு",
    "offlinePackSub": "இணையம் இல்லாமல் பயன்படுத்த தமிழ், கன்னடம், இந்தி, ஆங்கில எழுத்துருக்கள் மற்றும் திரை OCR தொகுப்புகளை ஒருமுறை சேமிக்கவும்.",
    "offlinePackBtn": "ஆஃப்லைன் OCR & எழுத்துருக்களைச் சேமி",
    "offlinePackDownloading": "எழுத்துரு & OCR கோப்புகள் சேமிக்கப்படுகின்றன…",
    "offlinePackReady": "ஆஃப்லைன் எழுத்துரு & OCR தயார்",
    "offlinePackFailed": "சில ஆஃப்லைன் கோப்புகளைச் சேமிக்க முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயலவும்."
  },
  "hi": {
    "tagline": "डिजिटल आत्मनिर्भरता की ओर एक क्लिक।",
    "sub": "तकनीक सीखें। जुड़े रहें। सुरक्षित रहें।",
    "title": "कदम दर कदम अपना फ़ोन सीखें",
    "helper": "SilverBot",
    "helperTagline": "आपका मित्रवत डिजिटल सुरक्षा साथी।",
    "scam": "धोखाधड़ी जाँच",
    "practice": "प्रैक्टिस फ़ोन",
    "sos": "आपातकालीन मदद",
    "home": "होम",
    "back": "वापस",
    "read": "पढ़कर सुनाएँ",
    "quiz": "प्रश्नोत्तरी दें",
    "quizT": "प्रश्नोत्तरी",
    "submit": "जमा करें",
    "score": "आपका स्कोर",
    "well": "शाबाश!",
    "tryagain": "अच्छा प्रयास! कृपया पाठ एक बार फिर पढ़ें।",
    "nHome": "होम",
    "nLearn": "सीखें",
    "nPractice": "अभ्यास",
    "nScam": "स्कैम जाँच",
    "nHelper": "SilverBot",
    "nSos": "मदद",
    "welcome": "स्वागत है",
    "startLearning": "सीखना शुरू करें",
    "myDash": "मेरी प्रगति",
    "account": "खाता",
    "mission": "आज का मिशन",
    "missionNew": "इस पाठ से शुरू करें",
    "missionRetry": "यहाँ अपना स्कोर बढ़ाएँ",
    "missionDone": "सभी पाठ आज़मा लिए! प्रैक्टिस फ़ोन पर अभ्यास जारी रखें।",
    "lessonsAtt": "आज़माए पाठ",
    "avgScore": "औसत स्कोर",
    "practiceDone": "पूरे किए अभ्यास",
    "learnTitle": "कदम दर कदम सीखें",
    "learnSub": "एक विषय चुनें। चरण पढ़ें, सुनें और छोटी प्रश्नोत्तरी करें।",
    "toolsTitle": "उपयोगी साधन",
    "toolHelperSub": "आपका मित्रवत डिजिटल सुरक्षा साथी",
    "toolScamSub": "संदेश या लिंक जाँचें",
    "toolPracticeSub": "12 सुरक्षित नकली फ़ोन व स्कैम अभ्यास",
    "toolSosSub": "पैसे गए हों तो अभी यह करें",
    "dashTitle": "मेरा सीखने का डैशबोर्ड",
    "yourName": "आपका नाम",
    "saveProfile": "सहेजें",
    "lessonProgress": "आपके पाठ की प्रगति",
    "notAttempted": "अभी आज़माया नहीं",
    "latestScore": "ताज़ा प्रश्नोत्तरी स्कोर",
    "badgesT": "आपके बैज",
    "earned": "मिल गया",
    "notEarned": "अभी नहीं",
    "recent": "हाल की गतिविधि",
    "noActivity": "अभी कोई गतिविधि नहीं।",
    "synced": "प्रगति आपके खाते में सहेजी गई है।",
    "localOnly": "प्रगति सिर्फ़ इस ब्राउज़र में सहेजी है। सुरक्षित रखने के लिए साइन इन करें।",
    "bFirst": "पहला पाठ",
    "bNet": "इंटरनेट खोजी",
    "bWa": "व्हाट्सऐप शुरुआती",
    "bPay": "भुगतान सीखने वाले",
    "bSafe": "स्कैम चैंपियन",
    "bMaster": "सिल्वरक्लिक मास्टर",
    "bPractice": "प्रैक्टिस खोजी",
    "accTitle": "सिल्वरक्लिक खाता",
    "signedAs": "साइन इन किया है:",
    "signOut": "साइन आउट",
    "createAcc": "खाता बनाएँ",
    "accHint": "अलग पासवर्ड रखें। बैंक वाला पासवर्ड दोबारा न रखें।",
    "nameL": "नाम",
    "userL": "यूज़रनेम",
    "passL": "पासवर्ड",
    "createBtn": "खाता बनाएँ",
    "haveAcc": "पहले से पंजीकृत हैं?",
    "signIn": "साइन इन",
    "wait": "कृपया प्रतीक्षा करें…",
    "exportData": "मेरा डेटा डाउनलोड करें",
    "deleteAccount": "खाता हटाएँ",
    "deletePassword": "हटाने की पुष्टि के लिए पासवर्ड",
    "deleteWarning": "इससे आपका SilverClick खाता और सर्वर पर सहेजी गई सीखने की प्रगति स्थायी रूप से हट जाएगी।",
    "deleteConfirm": "मेरा खाता स्थायी रूप से हटाएँ",
    "deleteSuccess": "आपका खाता और सर्वर पर सहेजी गई प्रगति हटा दी गई है।",
    "chatIntro": "SilverBot से कोई भी सवाल पूछें—सामान्य ज्ञान, रोज़मर्रा की बातें, रेसिपी, विज्ञान, फ़ोन या ऑनलाइन सुरक्षा। पासवर्ड, पिन या OTP कभी न लिखें।",
    "chatPh": "SilverBot से कोई भी सवाल पूछें...",
    "send": "भेजें",
    "voiceIn": "बोलें",
    "chatEx": "नमस्ते! मैं SilverBot हूँ, आपका मित्रवत AI सहायक। मुझसे कुछ भी पूछें—सामान्य ज्ञान, सेहत और रेसिपी, विज्ञान, तकनीक या ऑनलाइन सुरक्षा।",
    "chip1": "AI सरल भाषा में",
    "q1": "आर्टिफिशियल इंटेलिजेंस (AI) क्या है? सरल शब्दों में समझाएँ।",
    "chip2": "वाई-फ़ाई जोड़ें",
    "q2": "वाई-फ़ाई कैसे जोड़ें?",
    "chip3": "हेल्दी नाश्ता",
    "q3": "3 आसान और सेहतमंद भारतीय नाश्ते के सुझाव बताइए।",
    "report": "गलत जवाब की रिपोर्ट करें",
    "reportAsk": "क्या गलत या उलझाने वाला था? पासवर्ड, पिन या OTP न लिखें।",
    "reportThanks": "धन्यवाद। आपकी प्रतिक्रिया भेज दी गई।",
    "reportFail": "प्रतिक्रिया नहीं भेजी जा सकी। बाद में फिर कोशिश करें।",
    "thinking": "सोच रहा है…",
    "listenAns": "सुनें",
    "helperOffline": "सहायक अभी उपलब्ध नहीं है। कृपया बाद में कोशिश करें।",
    "micNo": "इस ब्राउज़र में आवाज़ से लिखना उपलब्ध नहीं है। कृपया टाइप करें।",
    "micDenied": "कृपया ब्राउज़र में माइक्रोफ़ोन की अनुमति दें।",
    "micFail": "आवाज़ से लिखना विफल रहा। फिर कोशिश करें या टाइप करें।",
    "listening": "सुन रहा है… अब बोलें",
    "scamTitle": "स्कैम जाँच",
    "scamHero": "कोई अजीब संदेश आया? क्लिक करने से पहले जाँचें।",
    "exTry": "एक उदाहरण आज़माएँ",
    "exKyc": "नकली KYC SMS",
    "exPrize": "इनाम वाला स्कैम",
    "exSafe": "सामान्य बैंक संदेश",
    "exKycText": "Dear customer, your SBI account will be blocked today. Update KYC now at http://sbi-kyc-update.xyz/login",
    "exPrizeText": "Congratulations! You won Rs 50,000. Pay a small processing fee to claim your prize.",
    "exSafeText": "Rs 450 debited from A/c XX1234 on 03-Dec via UPI. Avl bal Rs 9,400. -SBI",
    "paste": "चिपकाएँ",
    "clear": "मिटाएँ",
    "retry": "फिर कोशिश करें",
    "lessonTick": "चरण पर टैप करके टिक लगाएँ।",
    "quizAnswerAll": "कृपया पहले सभी सवालों के जवाब दें।",
    "vGroup": "आवाज़ नियंत्रण",
    "vPlay": "चलाएँ",
    "vPause": "रोकें",
    "vResume": "जारी रखें",
    "vStop": "बंद करें",
    "vSpeed": "गति",
    "vSlow": "धीमा",
    "vNormal": "सामान्य",
    "vFast": "तेज़",
    "vVoice": "आवाज़",
    "vAutoVoice": "स्वचालित आवाज़",
    "vLang": "पढ़ने की भाषा",
    "vAutoLang": "ऐप की भाषा",
    "vAuto": "अपने आप पढ़ें",
    "vSpeaking": "पढ़ रहा है…",
    "vPaused": "रुका हुआ",
    "vLoading": "तैयार हो रहा है…",
    "vNothing": "इस स्क्रीन पर पढ़ने के लिए कुछ नहीं है।",
    "vNoVoice": "इस डिवाइस में {lang} आवाज़ नहीं है, इसलिए यह बोलकर नहीं पढ़ सकता।",
    "vNoSupport": "यह ब्राउज़र बोलकर पढ़ने की सुविधा नहीं देता।",
    "homeSpeak": "सिल्वरक्लिक में आपका स्वागत है। कोई पाठ, प्रैक्टिस फ़ोन, स्कैम जाँच या SilverBot चुनें।",
    "quizSpeak": "सवालों के जवाब दें और जमा करें दबाएँ।",
    "seniorMode": "वरिष्ठ नागरिक मोड",
    "seniorOn": "वरिष्ठ मोड चालू है",
    "seniorOff": "वरिष्ठ मोड बंद है",
    "contrastMode": "उच्च कंट्रास्ट",
    "explainSimple": "आसान भाषा में समझाएँ",
    "stepByStep": "कदम-दर-कदम",
    "normal": "सामान्य जवाब",
    "liveChecks": "खतरा-सूचना लिंक जाँच",
    "noLive": "लाइव प्रतिष्ठा सेवा से जवाब नहीं मिला",
    "checkedAt": "जाँच का समय",
    "scamFeedback": "गलत परिणाम की रिपोर्ट करें",
    "scamFeedbackAsk": "क्या गलत था? संदेश, फ़ोन नंबर, OTP या खाता विवरण न डालें।",
    "sosTitle": "क्या आपको लगता है धोखाधड़ी हुई? अभी यह करें",
    "s1": "रुकिए। और पैसे न भेजें, और OTP या पिन किसी को न बताएँ।",
    "s2": "कार्ड पर छपे नंबर से अभी बैंक को फ़ोन करें। कार्ड या खाता ब्लॉक करने को कहें।",
    "s3": "राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर फ़ोन करें। यह 24 घंटे खुली रहती है।",
    "s4": "cybercrime.gov.in पर ऑनलाइन भी शिकायत करें। स्क्रीनशॉट और भुगतान का ब्योरा तैयार रखें।",
    "s5": "किसी भरोसेमंद परिवार वाले को बताएँ। धोखाधड़ी किसी के भी साथ हो सकती है।",
    "callBtn": "1930 पर कॉल करें",
    "webBtn": "cybercrime.gov.in पर शिकायत करें",
    "sosNote": "1930 पर फ़ोन करने के बाद भी बैंक को बताना ज़रूरी है।",
    "wrongTap": "यह नहीं। फिर से कोशिश करें।",
    "trOpen": "बोली और पाठ का अनुवाद",
    "trTitle": "बोली या पाठ का अनुवाद करें",
    "trSource": "पाठ की भाषा",
    "trTarget": "अनुवाद की भाषा",
    "trTranslate": "अनुवाद करें",
    "trListen": "बोलें",
    "trPlaceholder": "अनुवाद के लिए लिखें या बोलें...",
    "trResult": "अनुवाद",
    "trRepeat": "अनुवाद सुनें",
    "trBack": "SilverBot पर वापस जाएँ",
    "trBusy": "अनुवाद हो रहा है…",
    "trError": "अनुवाद अभी उपलब्ध नहीं है।",
    "trVoiceHelp": "आवाज़ पहचान और बोलने वाली आवाज़ आपके ब्राउज़र और डिवाइस पर निर्भर करती है।",
    "pwaInstallBtn": "ऐप इंस्टॉल करें",
    "pwaGuideTitle": "अपने फ़ोन पर SilverClick इंस्टॉल करें",
    "pwaGuideIos": "Safari के नीचे Share आइकन दबाएँ, फिर 'Add to Home Screen' चुनें।",
    "pwaGuideBrowser": "ब्राउज़र मेनू खोलकर 'Install app' या 'Add to Home screen' चुनें ताकि ऑफ़लाइन SOS हमेशा एक टैप दूर रहे।",
    "offlineBannerText": "आप ऑफ़लाइन हैं। आपातकालीन 1930 SOS और परिवार संपर्क अभी भी काम करते हैं।",
    "offlineOpenSos": "ऑफ़लाइन SOS खोलें",
    "offlineSosReady": "बिना इंटरनेट के भी 1930 हेल्पलाइन, सुरक्षा कदम और परिवार संपर्क काम करते हैं।",
    "scamUploadBtn": "स्क्रीनशॉट / फ़ोटो अपलोड करें",
    "scamPhotoReady": "फ़ोटो जुड़ गई — जाँच के लिए तैयार",
    "scamPhotoClear": "फ़ोटो हटाएँ",
    "scamExtracted": "आपके स्क्रीनशॉट से पढ़ा गया पाठ",
    "askFamilyBtn": "परिवार के सदस्य से जाँचने को कहें",
    "familyCardTitle": "भरोसेमंद परिवार संपर्क",
    "familyCardSub": "शक होने पर एक टैप में कॉल या संदेश भेजने के लिए अपने बेटे, बेटी या रिश्तेदार का नंबर यहीं सहेजें।",
    "familyNameL": "परिवार के सदस्य का नाम",
    "familyPhoneL": "फ़ोन / व्हाट्सऐप नंबर",
    "familySave": "संपर्क सहेजें",
    "familySaved": "भरोसेमंद परिवार संपर्क इस फ़ोन में सहेजा गया।",
    "familyCall": "कॉल करें",
    "familyWa": "व्हाट्सऐप अलर्ट",
    "familySms": "SMS अलर्ट भेजें",
    "familyShareNative": "ऐप से साझा करें",
    "familyCopy": "सारांश कॉपी करें",
    "familyCopied": "कॉपी हो गया!",
    "familyQuickSetup": "एक टैप में नतीजे साझा करने के लिए परिवार के सदस्य का नाम व नंबर लिखें:",
    "familyAddBtn": "परिवार का सदस्य जोड़ें",
    "familyRelationL": "रिश्ता (जैसे: बेटा, बेटी)",
    "familyRemoveBtn": "हटाएँ",
    "familyPrimaryBadge": "मुख्य",
    "familyLimitNote": "आप इस फ़ोन में अधिकतम 6 भरोसेमंद परिवार सदस्यों के नंबर सहेज सकते हैं।",
    "familyInvalidError": "कृपया नाम और सही फ़ोन नंबर (7–15 अंक) लिखें।",
    "familyDuplicateError": "यह फ़ोन नंबर पहले से आपकी परिवार सूची में है।",
    "familySelectMember": "अलर्ट भेजने के लिए परिवार का सदस्य चुनें",
    "seniorHeroBadge": "वरिष्ठ नागरिक आसान मोड चालू है",
    "seniorQuickSub": "बड़े बटन, शांत व स्पष्ट आवाज़ और ज़रूरी सुरक्षा साधन एक जगह।",
    "seniorShowFull": "सभी पाठ और साधन दिखाएँ",
    "seniorShowSimple": "बड़े आसान बटनों पर वापस जाएँ",
    "alertsTitle": "सत्यापित साइबर सुरक्षा अलर्ट",
    "alertsSub": "नए फ़्रॉड तरीक़ों से बचने के लिए आसान भाषा में आधिकारिक सावधानियाँ।",
    "alertsSource": "स्रोत",
    "alertsRedFlag": "ख़तरे का संकेत",
    "alertsAction": "क्या करें",
    "alertsRead": "अलर्ट सुनें",
    "scamEngineLabel": "AI इंजन",
    "scamEngineAuto": "ऑटो (Gemini + बैकअप)",
    "scamEngineGemini": "Gemini क्लाउड AI",
    "scamEngineOllama": "Ollama लोकल AI",
    "scamBreakdownTitle": "सुरक्षा स्कोर विवरण",
    "scamRuleScore": "शब्द जाँच",
    "scamUrlScore": "वेबसाइट ख़तरा",
    "scamPhoneScore": "फ़ोन नंबर ख़तरा",
    "scamAiScore": "AI समीक्षा",
    "scamWebsiteProbe": "लाइव वेबसाइट जाँच",
    "safetyReportTitle": "व्यक्तिगत सुरक्षा रिपोर्ट",
    "safetyReportSub": "आपके पाठ, अभ्यास फ़ोन और स्कैम जाँच के आधार पर आपकी सुरक्षा तैयारी।",
    "safetyReadiness": "डिजिटल सुरक्षा तैयारी",
    "safetyScansLabel": "की गई जाँच",
    "safetyThreatsBlocked": "संदिग्ध संदेश पकड़े गए",
    "safetyDownloadReport": "सुरक्षा रिपोर्ट डाउनलोड करें",
    "safetyNextRec": "अगला सुझाव",
    "privacyTitle": "गोपनीयता नीति और सहमति नियंत्रण",
    "privacyBtn": "गोपनीयता व सहमति",
    "privacyIntro": "SilverClick आपकी गोपनीयता का सम्मान करता है। चुनें कि कौन-सी सुविधाएँ चालू रहें।",
    "privacyOptSync": "व्यक्तिगत सुरक्षा रिपोर्ट के लिए बिना नाम के जाँच आँकड़े सहेजें",
    "privacyOptVoice": "Gemini वॉइस असिस्टेंट और बहुभाषी पढ़कर सुनाने की अनुमति दें",
    "privacyOptUrl": "लाइव फ़िशिंग फ़ीड व वेब जाँच से वेबसाइट लिंक की जाँच करें",
    "privacySave": "प्राथमिकताएँ सहेजें",
    "privacySaved": "गोपनीयता प्राथमिकताएँ सहेजी गईं।",
    "privacyClose": "बंद करें",
    "privacyCommitmentsTitle": "मुख्य गोपनीयता प्रतिबद्धताएँ",
    "privacyCommit1": "SilverClick आपका व्यक्तिगत डेटा नहीं बेचता और न ही जाँच के बाद OTP, पासवर्ड या स्क्रीनशॉट सहेजता है।",
    "privacyCommit2": "आप खाता स्क्रीन से कभी भी अपना डेटा डाउनलोड या स्थायी रूप से हटा सकते हैं।",
    "vSettings": "आवाज़ सेटिंग्स",
    "vGender": "आवाज़ प्रकार",
    "vGenderAny": "कोई भी",
    "vGenderFemale": "महिला आवाज़",
    "vGenderMale": "पुरुष आवाज़",
    "vTest": "आवाज़ जांचें",
    "vEnableCloud": "AI आवाज़ चालू करें",
    "vNeedsCloudConsent": "डिवाइस पर {lang} आवाज़ उपलब्ध नहीं है। स्पष्ट उच्चारण के लिए 'AI आवाज़ चालू करें' दबाएं।",
    "vNoVoiceForLang": "इस डिवाइस पर {lang} आवाज़ इंस्टॉल नहीं है।",
    "vDeviceVoices": "डिवाइस की आवाज़ें",
    "vAiVoices": "AI न्यूरल आवाज़ें (सभी भाषाएँ)",
    "vOtherVoices": "अन्य डिवाइस आवाज़ें",
    "skipToContent": "मुख्य सामग्री पर जाएँ",
    "darkMode": "डार्क मोड",
    "reducedMotion": "कम एनीमेशन",
    "decreaseFont": "फ़ॉन्ट छोटा करें",
    "increaseFont": "फ़ॉन्ट बड़ा करें",
    "stepsLabel": "कदम",
    "voiceStudioBadge": "आवाज़ और ऑडियो स्टूडियो",
    "voiceStudioTitle": "लाइव बोलकर अनुवाद और ऑडियो लेखन",
    "voiceStudioSub": "15+ भाषाओं में रीयल-टाइम आवाज़ अनुवाद, लाइव डिक्टेशन या ऑडियो क्लिप लिखवाने के लिए बोलें।",
    "voiceStudioBtn": "वॉइस अनुवादक खोलें",
    "sbTabText": "टेक्स्ट और वॉइस चैट",
    "sbTabLive": "लाइव आवाज़ बातचीत",
    "sbLiveTitle": "SilverBot से सीधे बात करें",
    "sbLiveSub": "स्वाभाविक रूप से बोलें। आप कभी भी बीच में बोलकर रोक सकते हैं।",
    "sbLiveVoiceLabel": "आवाज़:",
    "sbLiveStart": "आवाज़ बातचीत शुरू करें",
    "sbLiveConnecting": "कनेक्ट हो रहा है…",
    "sbLiveEnd": "बातचीत समाप्त करें",
    "sbLiveActive": "लाइव ऑडियो सक्रिय",
    "sbLiveListening": "सुन रहा है… SilverBot से कुछ भी पूछें!",
    "sbLiveIdlePrompt": "बात करने के लिए ऊपर 'आवाज़ बातचीत शुरू करें' दबाएँ।",
    "sbLiveTypePh": "या कॉल के दौरान संदेश लिखें...",
    "sbYou": "आप",
    "sbLiveConnectErr": "लाइव आवाज़ सत्र जुड़ नहीं सका। कृपया फिर प्रयास करें।",
    "trStudioTitle": "वॉइस अनुवाद और ऑडियो स्टूडियो",
    "trStudioSub": "सीधी बातचीत का अनुवाद करें, लाइव या ऑडियो फ़ाइल से बोलकर लिखवाएँ, और लिखित पाठ का अनुवाद करें।",
    "trTabLive": "लाइव अनुवाद",
    "trTabTranscribe": "ऑडियो लेखन",
    "trLiveTitle": "रीयल-टाइम बोलकर अनुवाद",
    "trLiveSub": "माइक्रोफ़ोन में बोलें और अपनी चुनी भाषा में तुरंत आवाज़ अनुवाद सुनें।",
    "trLiveTargetLabel": "इस भाषा में अनुवाद करें",
    "trLiveVoiceLabel": "आवाज़ शैली",
    "trLiveMirrorVoice": "बोलने वाले जैसी आवाज़",
    "trLiveStart": "लाइव अनुवाद शुरू करें",
    "trLiveStop": "लाइव अनुवाद रोकें",
    "trLiveListeningBadge": "सुन और अनुवाद कर रहा है",
    "trLiveSpeakNow": "अब बोलें—आपके शब्द और उनका अनुवाद यहाँ दिखेगा।",
    "trLiveIdlePrompt": "भाषा चुनें और 'लाइव अनुवाद शुरू करें' दबाएँ।",
    "trSpokenLabel": "बोला गया",
    "trTranslationLabel": "अनुवाद",
    "trSpeechLangTitle": "बोलने की भाषा",
    "trSpeechLangSub": "ऑटो-पहचान पर रखें या बेहतर सटीकता के लिए भाषा चुनें।",
    "trAutoDetect": "भाषा अपने आप पहचानें",
    "trLiveMicTitle": "लाइव माइक्रोफ़ोन लेखन",
    "trLiveMicSub": "बोलते समय आपकी आवाज़ को साफ़ शब्दों में लिखता है।",
    "trStartDictation": "लाइव लिखना शुरू करें",
    "trStopDictation": "लिखना रोकें",
    "trTranscribing": "लिख रहा है…",
    "trDictationListening": "ध्यान से सुन रहा है—बोलना शुरू करें…",
    "trDictationIdle": "बोली को पाठ में बदलने के लिए ऊपर बटन दबाएँ।",
    "trCopy": "कॉपी करें",
    "trClear": "साफ़ करें",
    "trFileTitle": "ऑडियो फ़ाइल या क्लिप लिखवाएँ",
    "trFileSub": "कोई वॉइस संदेश अपलोड करें या छोटा क्लिप रिकॉर्ड कर पढ़ें।",
    "trUploadAudio": "ऑडियो फ़ाइल अपलोड करें",
    "trRecordClip": "आवाज़ क्लिप रिकॉर्ड करें",
    "trStopClip": "रोकें और लिखें",
    "trTranscriptLabel": "लिखा हुआ पाठ",
    "scamSubtitleBadges": "स्क्रीनशॉट और QR स्कैन · APK सुरक्षा · ख़तरा डेटाबेस · एकीकृत जोखिम इंजन",
    "scamQrBtn": "QR छवि स्कैन",
    "scamQrCameraBtn": "कैमरा QR",
    "scamApkBtn": "APK फ़ाइल जाँचें",
    "scamQrTitle": "QR लिंक खोलने से पहले सुरक्षा चेतावनी",
    "scamQrSafeNote": "पैसे पाने के लिए कभी भी QR कोड स्कैन या स्वीकार न करें।",
    "scamQrOpenWarn": "असत्यापित QR लिंक तुरंत न खोलें। पहले डोमेन और जोखिम स्कोर जाँचें।",
    "scamQrOpenLink": "जाँचा गया लिंक खोलें",
    "scamApkTitle": "APK सुरक्षा जाँच (केवल निरीक्षण — इंस्टॉल नहीं किया जाएगा)",
    "scamApkCertPresent": "हस्ताक्षर प्रमाणपत्र मौजूद है (Play Store के बाहर के बैंकिंग APK असुरक्षित हैं)",
    "scamApkCertMissing": "कोई मान्य Android हस्ताक्षर प्रमाणपत्र नहीं मिला",
    "scamApkPerms": "जोखिम भरी अनुमतियाँ",
    "scamConfidence": "विश्वसनीयता",
    "scamEvidenceTitle": "इस स्कोर के कारण (साक्ष्य)",
    "scamActionsTitle": "सुझाए गए अगले कदम",
    "scamDownloadReport": "रिपोर्ट डाउनलोड करें",
    "scamThreatDbTitle": "ख़तरा डेटाबेस",
    "scamThreatDbRefresh": "फ़ीड अपडेट करें",
    "scamRemoteOffBanner": "आपकी गोपनीयता सेटिंग के अनुसार लाइव फ़िशिंग वेब जाँच बंद है।",
    "scamRemoteEnableBtn": "लाइव जाँच चालू करें",
    "scamRedirectChain": "रीडायरेक्ट श्रृंखला",
    "editBtn": "बदलें",
    "cancelBtn": "रद्द करें",
    "savedBtn": "सहेजा गया",
    "retryBtn": "फिर प्रयास करें",
    "totalLabel": "कुल",
    "dashReportError": "सर्वर सुरक्षा रिपोर्ट लोड नहीं हो सकी। स्थानीय प्रगति दिखाई जा रही है।",
    "quizQuestionsLabel": "प्रश्न",
    "quizCorrectOf": "सही",
    "quizReviewTitle": "उत्तर समीक्षा",
    "quizYourChoice": "आपका उत्तर",
    "quizCorrectChoice": "सही उत्तर",
    "scamGuideTitle": "विस्तृत गाइड: आम ऑनलाइन ठगी कैसे होती है",
    "scamGuideSub": "लिंक दबाने या पैसे भेजने से पहले हर प्रमुख धोखाधड़ी के तरीके को विस्तार से समझें।",
    "scamGuideHowItWorks": "यह ठगी कैसे काम करती है",
    "scamGuideRedFlags": "चेतावनी के संकेत",
    "scamGuideStaySafe": "सुरक्षित कैसे रहें",
    "scamGuideTryBtn": "उदाहरण जाँचें",
    "quizReadQuestion": "प्रश्न सुनें",
    "quizOptionPrefix": "विकल्प",
    "quizReadReview": "स्कोर और समीक्षा सुनें",
    "scamOcrLangLabel": "स्क्रीनशॉट लिपि",
    "scamReadExtracted": "निकाला गया पाठ सुनें",
    "familyLoopTitle": "परिवार और देखभालकर्ता जाँच लूप",
    "familyLoopSub": "भरोसेमंद परिवारजन को भेजे गए अलर्ट देखें और दर्ज करें कि उन्होंने इसे सुरक्षित बताया या तुरंत ब्लॉक करने को कहा।",
    "familyLogBtn": "परिवार जाँच में सहेजें",
    "familyPending": "परिवार की जाँच बाकी है",
    "familyConfirmedSafe": "परिवार द्वारा सुरक्षित पुष्टि",
    "familyBlockNow": "तुरंत ब्लॉक और रिपोर्ट करें",
    "familyConfirmSafeBtn": "सुरक्षित चिह्नित करें",
    "familyBlockNowBtn": "अभी ब्लॉक करें",
    "familyNotePlaceholder": "वैकल्पिक पारिवारिक नोट (जैसे: फ़ोन पर पुष्टि हो गई)",
    "familyBlockGuidance": "जवाब न दें और किसी लिंक पर टैप न करें। भेजने वाले को तुरंत ब्लॉक करें, UPI पिन न डालें और पैसे कटने पर 1930 डायल करें।",
    "familyClearResolved": "पूर्ण हटाएँ",
    "sosChecklistProgress": "त्वरित-लॉक प्रगति",
    "sos1930ScriptTitle": "1930 साइबर अपराध कॉल स्क्रिप्ट",
    "sos1930ScriptSub": "कटे हुए पैसे को तुरंत रोकने के लिए 1930 पर कॉल करते समय शांत रहकर ये विवरण बताएँ:",
    "sosReadScript": "स्क्रिप्ट सुनें",
    "sosCopyScript": "स्क्रिप्ट कॉपी करें",
    "sosScriptCopied": "कॉपी हो गया",
    "sosQuickFreezeTitle": "तत्काल डिजिटल क्विक-लॉक कदम",
    "sosQuickFreezeBank": "अपने कार्ड के पीछे दिए आधिकारिक बैंक हेल्पलाइन नंबर पर कॉल करके कार्ड या खाता तुरंत फ्रीज़ करवाएँ।",
    "sosQuickFreezeUpi": "UPI ऐप → सेटिंग्स खोलकर संदिग्ध AutoPay बंद करें और UPI पिन तुरंत बदलें।",
    "sosQuickFreezeApps": "Settings → Apps में जाकर AnyDesk, TeamViewer, QuickSupport या अनजान APK ऐप्स तुरंत हटाएँ।",
    "caregiverPageTitle": "पारिवारिक देखभालकर्ता सुरक्षा जाँच",
    "caregiverPageSub": "परिवार के सदस्य ने तुरंत सत्यापन के लिए यह संदिग्ध संदेश साझा किया है। चुनें कि यह सुरक्षित है या इसे तुरंत ब्लॉक किया जाना चाहिए।",
    "caregiverLoading": "साझा किया गया सुरक्षा अलर्ट लोड हो रहा है…",
    "caregiverExpired": "यह देखभालकर्ता समीक्षा लिंक समाप्त हो गया है या अमान्य है।",
    "caregiverSavedConfirm": "आपका निर्णय SilverClick परिवार जाँच लूप में सिंक हो गया है।",
    "caregiverBackApp": "SilverClick होम खोलें",
    "caregiverSyncRefresh": "स्थिति ताज़ा करें",
    "caregiverSyncUpdated": "देखभालकर्ता से सिंक किया गया",
    "caregiverShareLinkLabel": "रिमोट देखभालकर्ता सिंक लिंक",
    "offlinePackTitle": "ऑफ़लाइन क्षेत्रीय OCR और फ़ॉन्ट पैक",
    "offlinePackSub": "बिना इंटरनेट उपयोग के लिए हिंदी, कन्नड़, तमिल और अंग्रेज़ी फ़ॉन्ट तथा स्क्रीनशॉट OCR भाषा पैक एक बार सेव करें।",
    "offlinePackBtn": "ऑफ़लाइन OCR और फ़ॉन्ट कैश करें",
    "offlinePackDownloading": "फ़ॉन्ट और OCR पैक सहेजे जा रहे हैं…",
    "offlinePackReady": "ऑफ़लाइन फ़ॉन्ट और OCR तैयार",
    "offlinePackFailed": "कुछ ऑफ़लाइन फ़ाइलें कैश नहीं हो सकीं। इंटरनेट जाँचकर फिर से प्रयास करें।"
  }
};

export function t(key: string, lang: Lang, vars?: Record<string, string | number>): string {
  let str = UI[lang]?.[key] || UI.en[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.split("{" + k + "}").join(String(v));
    }
  }
  return str;
}

export const SCAM_COPY: Record<Lang, Record<string, string>> = {
  "en": {
    "tips": "Do not click links or share OTP/PIN. Contact your bank using a number you already trust.",
    "ok": "No strong warning signs were identified. This does not prove that the message or link is safe.",
    "offline": "The checker is not available right now. Please try again later.",
    "prompt": "Paste a suspicious SMS, email, WhatsApp message or website link. Remove personal details first.",
    "input": "Message or link to check",
    "placeholder": "Paste a suspicious SMS, email, WhatsApp message, or URL here...",
    "scan": "Scan now",
    "disclaimer": "This is a screening aid, not a guarantee. Unknown means not verified, not safe. If live checks are enabled, only the extracted URL is sent to those providers.",
    "checking": "Scanning message and verifying link patterns…",
    "low": "Low warning signals (not a safety guarantee)",
    "medium": "Medium risk — verify independently",
    "high": "High risk — do not open or pay",
    "critical": "Critical — listed by a threat-intelligence provider",
    "unknown": "Unverified link — no reputation result",
    "unknownNote": "This link has not been verified by a configured reputation provider. Do not treat it as safe.",
    "noProvider": "No live reputation provider configured",
    "category": "Category",
    "urlScore": "URL structure indicator",
    "linkFound": "A web link was found. Do not open it until independently verified.",
    "review": "Review carefully"
  },
  "kn": {
    "tips": "ಲಿಂಕ್ ಒತ್ತಬೇಡಿ ಅಥವಾ OTP/PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ನಿಮಗೆ ತಿಳಿದಿರುವ ಸಂಖ್ಯೆಗೆ ಬ್ಯಾಂಕ್‌ಗೆ ಕರೆ ಮಾಡಿ.",
    "ok": "ಬಲವಾದ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಇದರಿಂದ ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್ ಸುರಕ್ಷಿತ ಎಂದು ಸಾಬೀತಾಗುವುದಿಲ್ಲ.",
    "offline": "ಪರಿಶೀಲಕ ಈಗ ಲಭ್ಯವಿಲ್ಲ. ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
    "prompt": "ಸಂದೇಹಾಸ್ಪದ SMS, ಇಮೇಲ್, ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಅಥವಾ ವೆಬ್ ಲಿಂಕ್ ಅಂಟಿಸಿ. ಮೊದಲು ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.",
    "input": "ಪರಿಶೀಲಿಸಬೇಕಾದ ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್",
    "placeholder": "ಸಂದೇಶ ಅಥವಾ URL ಇಲ್ಲಿ ಅಂಟಿಸಿ...",
    "scan": "ಈಗ ಪರಿಶೀಲಿಸಿ",
    "disclaimer": "ಇದು ಸಹಾಯಕ ಪರಿಶೀಲನೆ ಮಾತ್ರ. ತಿಳಿಯದ ಫಲಿತಾಂಶ ಎಂದರೆ ಪರಿಶೀಲಿಸಿಲ್ಲ, ಸುರಕ್ಷಿತ ಎಂದಲ್ಲ.",
    "checking": "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…",
    "low": "ಕಡಿಮೆ ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು (ಸುರಕ್ಷತೆಯ ಭರವಸೆ ಅಲ್ಲ)",
    "medium": "ಮಧ್ಯಮ ಅಪಾಯ — ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿ",
    "high": "ಹೆಚ್ಚಿನ ಅಪಾಯ — ತೆರೆಯಬೇಡಿ ಅಥವಾ ಹಣ ಕಳುಹಿಸಬೇಡಿ",
    "critical": "ತೀವ್ರ ಅಪಾಯ — ಬೆದರಿಕೆ ಮಾಹಿತಿ ಮೂಲದಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾಗಿದೆ",
    "unknown": "ಪರಿಶೀಲಿಸದ ಲಿಂಕ್ — ಖ್ಯಾತಿ ಫಲಿತಾಂಶ ಲಭ್ಯವಿಲ್ಲ",
    "unknownNote": "ಈ ಲಿಂಕ್ ಅನ್ನು ಖ್ಯಾತಿ ಪರಿಶೀಲನಾ ಮೂಲದಿಂದ ದೃಢೀಕರಿಸಲಾಗಿಲ್ಲ. ಸುರಕ್ಷಿತವೆಂದು ಭಾವಿಸಬೇಡಿ.",
    "noProvider": "ನೇರ ಖ್ಯಾತಿ ಪರಿಶೀಲನಾ ಮೂಲ ಹೊಂದಿಸಲಾಗಿಲ್ಲ",
    "category": "ವರ್ಗ",
    "urlScore": "URL ರಚನೆ ಸೂಚಕ",
    "linkFound": "ವೆಬ್ ಲಿಂಕ್ ಕಂಡುಬಂದಿದೆ. ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸುವವರೆಗೆ ತೆರೆಯಬೇಡಿ.",
    "review": "ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ"
  },
  "ta": {
    "tips": "இணைப்பைத் தொடாதீர்கள்; OTP/PIN பகிராதீர்கள். உங்களுக்குத் தெரிந்த எண்ணில் வங்கியைத் தொடர்புகொள்ளுங்கள்.",
    "ok": "வலுவான எச்சரிக்கை அறிகுறிகள் இல்லை. அதனால் செய்தி அல்லது இணைப்பு பாதுகாப்பானது என்று உறுதி செய்ய முடியாது.",
    "offline": "சரிபார்ப்பு இப்போது கிடைக்கவில்லை. பின்னர் முயற்சிக்கவும்.",
    "prompt": "சந்தேகமான SMS, மின்னஞ்சல், WhatsApp செய்தி அல்லது இணைய இணைப்பை ஒட்டவும். தனிப்பட்ட விவரங்களை முதலில் நீக்கவும்.",
    "input": "சரிபார்க்க வேண்டிய செய்தி அல்லது இணைப்பு",
    "placeholder": "செய்தி அல்லது URL-ஐ இங்கே ஒட்டவும்...",
    "scan": "இப்போது சரிபார்க்கவும்",
    "disclaimer": "இது ஒரு முன் சரிபார்ப்பு மட்டுமே. தெரியாதது என்றால் சரிபார்க்கப்படவில்லை; பாதுகாப்பானது அல்ல.",
    "checking": "சரிபார்க்கிறது…",
    "low": "குறைந்த எச்சரிக்கை அறிகுறிகள் (பாதுகாப்பு உத்தரவாதம் அல்ல)",
    "medium": "நடுத்தர ஆபத்து — தனியாக உறுதிப்படுத்தவும்",
    "high": "அதிக ஆபத்து — திறக்கவோ பணம் அனுப்பவோ வேண்டாம்",
    "critical": "மிக அதிக ஆபத்து — அச்சுறுத்தல் தரவுத்தளத்தில் உள்ளது",
    "unknown": "சரிபார்க்கப்படாத இணைப்பு — நற்பெயர் முடிவு இல்லை",
    "unknownNote": "இந்த இணைப்பு நற்பெயர் சேவையால் உறுதிப்படுத்தப்படவில்லை. இதைப் பாதுகாப்பானது எனக் கருதாதீர்கள்.",
    "noProvider": "நேரடி நற்பெயர் சேவை அமைக்கப்படவில்லை",
    "category": "வகை",
    "urlScore": "URL அமைப்பு குறியீடு",
    "linkFound": "இணைய இணைப்பு கண்டறியப்பட்டது. தனியாகச் சரிபார்க்கும் வரை திறக்காதீர்கள்.",
    "review": "கவனமாகச் சரிபார்க்கவும்"
  },
  "hi": {
    "tips": "लिंक न खोलें और OTP/PIN साझा न करें। अपने भरोसेमंद नंबर से बैंक से संपर्क करें।",
    "ok": "कोई बड़ा चेतावनी संकेत नहीं मिला। इससे संदेश या लिंक सुरक्षित साबित नहीं होता।",
    "offline": "जाँच अभी उपलब्ध नहीं है। बाद में कोशिश करें।",
    "prompt": "संदिग्ध SMS, ईमेल, WhatsApp संदेश या वेबसाइट लिंक यहाँ डालें। पहले निजी जानकारी हटा दें।",
    "input": "जाँचने के लिए संदेश या लिंक",
    "placeholder": "संदेश या URL यहाँ डालें...",
    "scan": "अभी जाँचें",
    "disclaimer": "यह केवल जाँच में मदद करता है, गारंटी नहीं। अज्ञात का मतलब जाँचा नहीं गया, सुरक्षित नहीं।",
    "checking": "जाँच हो रही है…",
    "low": "कम चेतावनी संकेत (सुरक्षा की गारंटी नहीं)",
    "medium": "मध्यम जोखिम — अलग से पुष्टि करें",
    "high": "ज़्यादा जोखिम — न खोलें और पैसे न भेजें",
    "critical": "गंभीर जोखिम — खतरे की सूची में मिला",
    "unknown": "अपुष्ट लिंक — प्रतिष्ठा जाँच उपलब्ध नहीं",
    "unknownNote": "इस लिंक की प्रतिष्ठा सेवा से पुष्टि नहीं हुई है। इसे सुरक्षित न मानें।",
    "noProvider": "लाइव प्रतिष्ठा सेवा सेट नहीं है",
    "category": "श्रेणी",
    "urlScore": "URL संरचना संकेतक",
    "linkFound": "वेब लिंक मिला। स्वतंत्र पुष्टि तक इसे न खोलें।",
    "review": "ध्यान से जाँचें"
  }
};

export const REASON_CODES: Record<Lang, Record<string, string>> = {
  "en": {
    "malicious": "Known malicious URL",
    "link": "Possible phishing or suspicious link",
    "upi": "Possible UPI or payment scam",
    "bank": "Possible banking or payment scam",
    "remote": "Possible remote-access scam",
    "phone": "Possible suspicious contact number",
    "prize": "Possible prize or impersonation scam",
    "none": "No strong pattern identified"
  },
  "kn": {
    "malicious": "ತಿಳಿದಿರುವ ದುರುದ್ದೇಶದ URL",
    "link": "ಸಂಭಾವ್ಯ ಫಿಶಿಂಗ್ ಅಥವಾ ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್",
    "upi": "ಸಂಭಾವ್ಯ UPI ಅಥವಾ ಪಾವತಿ ವಂಚನೆ",
    "bank": "ಸಂಭಾವ್ಯ ಬ್ಯಾಂಕ್ ಅಥವಾ ಪಾವತಿ ವಂಚನೆ",
    "remote": "ಸಂಭಾವ್ಯ ರಿಮೋಟ್ ಪ್ರವೇಶ ವಂಚನೆ",
    "phone": "ಸಂಭಾವ್ಯ ಅನುಮಾನಾಸ್ಪದ ಸಂಪರ್ಕ ಸಂಖ್ಯೆ",
    "prize": "ಸಂಭಾವ್ಯ ಬಹುಮಾನ ಅಥವಾ ನಕಲಿ ಗುರುತು ವಂಚನೆ",
    "none": "ಬಲವಾದ ಮಾದರಿ ಕಂಡುಬಂದಿಲ್ಲ"
  },
  "ta": {
    "malicious": "அறியப்பட்ட தீங்கிழைக்கும் URL",
    "link": "சந்தேகமான அல்லது போலி இணைப்பு இருக்கலாம்",
    "upi": "UPI அல்லது பணப்பரிவர்த்தனை மோசடி இருக்கலாம்",
    "bank": "வங்கி அல்லது பண மோசடி இருக்கலாம்",
    "remote": "தொலைநிலை அணுகல் மோசடி இருக்கலாம்",
    "phone": "சந்தேகமான தொடர்பு எண் இருக்கலாம்",
    "prize": "பரிசு அல்லது ஆள்மாறாட்ட மோசடி இருக்கலாம்",
    "none": "வலுவான அறிகுறி கண்டறியப்படவில்லை"
  },
  "hi": {
    "malicious": "ज्ञात हानिकारक URL",
    "link": "संभावित फ़िशिंग या संदिग्ध लिंक",
    "upi": "संभावित UPI या भुगतान धोखाधड़ी",
    "bank": "संभावित बैंक या भुगतान धोखाधड़ी",
    "remote": "संभावित रिमोट-एक्सेस धोखाधड़ी",
    "phone": "संभावित संदिग्ध संपर्क नंबर",
    "prize": "संभावित इनाम या पहचान की नकल वाली धोखाधड़ी",
    "none": "कोई मज़बूत संकेत नहीं मिला"
  }
};

export const SCAM_CATEGORIES: Record<Lang, Record<string, string>> = {
  "en": {
    "urgent": "It creates pressure to act quickly.",
    "private": "It asks for private or financial information.",
    "prize": "It promises an unexpected prize or reward.",
    "link": "It asks you to follow a link.",
    "fee": "It asks you to pay money first.",
    "similar": "The wording looks similar to known scam messages.",
    "ip": "The link uses a raw IP address instead of a normal domain.",
    "userinfo": "The link has misleading user-information before its domain.",
    "punycode": "The domain uses encoded characters that may imitate another name.",
    "shortener": "The shortened link hides its final destination.",
    "risky_tld": "The domain ending is sometimes seen in low-trust campaigns; this alone is not proof.",
    "subdomains": "The domain has an unusually large number of subdomains.",
    "long_domain": "The domain name is unusually long.",
    "sensitive_path": "The link path mentions sign-in, identity or payment activity.",
    "brand_mismatch": "The domain includes a brand name but does not look like its obvious official domain.",
    "no_https": "The link does not use HTTPS encryption.",
    "reputation_hit": "A configured threat-intelligence provider listed this URL.",
    "not_verified": "No live reputation provider is configured, so this URL remains unverified.",
    "remote_access": "It asks you to install a remote-access tool or share your screen.",
    "upi": "It may be using a payment or refund request to trick you.",
    "impersonation": "It may be pretending to be an official or trusted organisation."
  },
  "kn": {
    "urgent": "ತಕ್ಷಣ ಕ್ರಮ ಕೈಗೊಳ್ಳುವಂತೆ ಒತ್ತಡ ಹಾಕುತ್ತದೆ.",
    "private": "ಖಾಸಗಿ ಅಥವಾ ಹಣಕಾಸಿನ ಮಾಹಿತಿ ಕೇಳುತ್ತದೆ.",
    "prize": "ಅನಿರೀಕ್ಷಿತ ಬಹುಮಾನದ ಆಮಿಷ ತೋರಿಸುತ್ತದೆ.",
    "link": "ಲಿಂಕ್ ಒತ್ತುವಂತೆ ಹೇಳುತ್ತದೆ.",
    "fee": "ಮೊದಲು ಹಣ ಪಾವತಿಸುವಂತೆ ಕೇಳುತ್ತದೆ.",
    "similar": "ಪದಗಳು ತಿಳಿದಿರುವ ವಂಚನೆ ಸಂದೇಶಗಳಂತೆ ಇವೆ.",
    "ip": "ಲಿಂಕ್ ಸಾಮಾನ್ಯ ಡೊಮೇನ್ ಬದಲು IP ವಿಳಾಸ ಬಳಸುತ್ತದೆ.",
    "userinfo": "ಲಿಂಕ್‌ನಲ್ಲಿ ತಪ್ಪು ದಾರಿಗೆಳೆಯುವ ಬಳಕೆದಾರ ಮಾಹಿತಿ ಇದೆ.",
    "punycode": "ಡೊಮೇನ್ ಬೇರೆ ಹೆಸರಿನಂತೆ ಕಾಣುವ ಎನ್‌ಕೋಡ್ ಅಕ್ಷರಗಳನ್ನು ಬಳಸುತ್ತದೆ.",
    "shortener": "ಚಿಕ್ಕ ಲಿಂಕ್ ಅಂತಿಮ ವಿಳಾಸವನ್ನು ಮರೆಮಾಡುತ್ತದೆ.",
    "risky_tld": "ಈ ಡೊಮೇನ್ ಅಂತ್ಯ ಕಡಿಮೆ ನಂಬಿಕೆಯ ಅಭಿಯಾನಗಳಲ್ಲಿ ಕಾಣಬಹುದು.",
    "subdomains": "ಡೊಮೇನ್‌ನಲ್ಲಿ ಅಸಾಮಾನ್ಯವಾಗಿ ಹೆಚ್ಚು ಉಪ-ಡೊಮೇನ್‌ಗಳಿವೆ.",
    "long_domain": "ಡೊಮೇನ್ ಹೆಸರು ಅಸಾಮಾನ್ಯವಾಗಿ ಉದ್ದವಾಗಿದೆ.",
    "sensitive_path": "ಲಿಂಕ್‌ನಲ್ಲಿ ಲಾಗಿನ್, ಗುರುತು ಅಥವಾ ಪಾವತಿ ಪದಗಳಿವೆ.",
    "brand_mismatch": "ಡೊಮೇನ್ ಬ್ರ್ಯಾಂಡ್ ಹೆಸರನ್ನು ಹೊಂದಿದೆ, ಆದರೆ ಅಧಿಕೃತ ವಿಳಾಸದಂತೆ ಕಾಣುವುದಿಲ್ಲ.",
    "no_https": "ಲಿಂಕ್ HTTPS ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಬಳಸುವುದಿಲ್ಲ.",
    "reputation_hit": "ಹೊಂದಿಸಿದ ಬೆದರಿಕೆ ಮಾಹಿತಿ ಮೂಲವು ಈ URL ಅನ್ನು ಪಟ್ಟಿ ಮಾಡಿದೆ.",
    "not_verified": "ನೇರ ಖ್ಯಾತಿ ಪರಿಶೀಲನೆ ಹೊಂದಿಸಲಾಗಿಲ್ಲ; ಈ URL ಪರಿಶೀಲಿಸದಾಗಿದೆ.",
    "remote_access": "ರಿಮೋಟ್ ಪ್ರವೇಶ ಆಪ್ ಸ್ಥಾಪಿಸಲು ಅಥವಾ ಪರದೆಯನ್ನು ಹಂಚಿಕೊಳ್ಳಲು ಕೇಳುತ್ತದೆ.",
    "upi": "ಪಾವತಿ ಅಥವಾ ರಿಫಂಡ್ ವಿನಂತಿಯ ಮೂಲಕ ನಿಮ್ಮನ್ನು ಮೋಸಗೊಳಿಸಲು ಪ್ರಯತ್ನಿಸುತ್ತಿರಬಹುದು.",
    "impersonation": "ಅಧಿಕಾರಿ ಅಥವಾ ನಂಬಿಕಸ್ಥ ಸಂಸ್ಥೆಯಂತೆ ನಟಿಸುತ್ತಿರಬಹುದು."
  },
  "ta": {
    "urgent": "உடனே செயல்படும்படி அவசரப்படுத்துகிறது.",
    "private": "தனிப்பட்ட அல்லது பண விவரங்களைக் கேட்கிறது.",
    "prize": "எதிர்பாராத பரிசு தருவதாகச் சொல்கிறது.",
    "link": "லிங்கைத் தொடச் சொல்கிறது.",
    "fee": "முதலில் பணம் செலுத்தச் சொல்கிறது.",
    "similar": "வார்த்தைகள் தெரிந்த மோசடி மெசேஜ்களைப் போல உள்ளன.",
    "ip": "இணைப்பு வழக்கமான டொமைனுக்கு பதிலாக IP முகவரியைப் பயன்படுத்துகிறது.",
    "userinfo": "இணைப்பில் தவறாக வழிநடத்தும் பயனர் தகவல் உள்ளது.",
    "punycode": "டொமைன் வேறு பெயரைப் போலத் தோன்றும் குறியாக்க எழுத்துகளைப் பயன்படுத்துகிறது.",
    "shortener": "சுருக்கப்பட்ட இணைப்பு இறுதி முகவரியை மறைக்கிறது.",
    "risky_tld": "இந்த டொமைன் முடிவு குறைந்த நம்பகத்தன்மை பிரச்சாரங்களில் காணப்படலாம்.",
    "subdomains": "டொமைனில் வழக்கத்திற்கு மாறாக பல துணை டொமைன்கள் உள்ளன.",
    "long_domain": "டொமைன் பெயர் வழக்கத்திற்கு மாறாக நீளமாக உள்ளது.",
    "sensitive_path": "இணைப்புப் பாதையில் உள்நுழைவு, அடையாளம் அல்லது பணம் செலுத்துதல் குறிப்பு உள்ளது.",
    "brand_mismatch": "டொமைனில் பிராண்ட் பெயர் உள்ளது; ஆனால் அது அதிகாரப்பூர்வ முகவரிபோல் தெரியவில்லை.",
    "no_https": "இணைப்பு HTTPS குறியாக்கத்தைப் பயன்படுத்தவில்லை.",
    "reputation_hit": "அமைக்கப்பட்ட அச்சுறுத்தல் தகவல் வழங்குநர் இந்த URL-ஐப் பட்டியலிட்டுள்ளார்.",
    "not_verified": "நேரடி நற்பெயர் சேவை அமைக்கப்படவில்லை; இந்த URL சரிபார்க்கப்படவில்லை.",
    "remote_access": "தொலைநிலை அணுகல் செயலியை நிறுவ அல்லது திரையைப் பகிரச் சொல்கிறது.",
    "upi": "பணம் செலுத்தும் அல்லது பணத்திரும்பப் பெறும் கோரிக்கை மூலம் ஏமாற்ற முயலலாம்.",
    "impersonation": "அதிகாரி அல்லது நம்பகமான அமைப்பைப் போல நடிக்கலாம்."
  },
  "hi": {
    "urgent": "जल्दी करने का दबाव बनाता है।",
    "private": "निजी या पैसों की जानकारी माँगता है।",
    "prize": "अचानक इनाम का लालच देता है।",
    "link": "किसी लिंक पर जाने को कहता है।",
    "fee": "पहले पैसे भेजने को कहता है।",
    "similar": "शब्द जानी-पहचानी धोखाधड़ी वाले संदेशों जैसे हैं।",
    "ip": "लिंक सामान्य डोमेन के बजाय IP पते का उपयोग करता है।",
    "userinfo": "लिंक में भ्रामक उपयोगकर्ता जानकारी है।",
    "punycode": "डोमेन ऐसे कोडित अक्षर उपयोग करता है जो दूसरे नाम जैसे दिख सकते हैं।",
    "shortener": "छोटा लिंक अपना असली गंतव्य छिपाता है।",
    "risky_tld": "यह डोमेन अंत कम भरोसे वाले अभियानों में दिख सकता है।",
    "subdomains": "डोमेन में असामान्य रूप से कई सबडोमेन हैं।",
    "long_domain": "डोमेन नाम असामान्य रूप से लंबा है।",
    "sensitive_path": "लिंक में लॉगिन, पहचान या भुगतान से जुड़े शब्द हैं।",
    "brand_mismatch": "डोमेन में ब्रांड का नाम है, लेकिन यह स्पष्ट आधिकारिक पता नहीं दिखता।",
    "no_https": "लिंक HTTPS एन्क्रिप्शन का उपयोग नहीं करता।",
    "reputation_hit": "एक सेट किए गए खतरा-सूचना स्रोत ने इस URL को सूचीबद्ध किया है।",
    "not_verified": "लाइव प्रतिष्ठा सेवा सेट नहीं है, इसलिए यह URL अपुष्ट है।",
    "remote_access": "यह रिमोट एक्सेस ऐप इंस्टॉल करने या स्क्रीन साझा करने को कहता है।",
    "upi": "यह भुगतान या रिफ़ंड के अनुरोध से आपको धोखा देने की कोशिश हो सकती है।",
    "impersonation": "यह किसी अधिकारी या भरोसेमंद संस्था का रूप धरकर धोखा दे सकता है।"
  }
};

export const PRACTICE_IDS = ["wifi","contact","call","whatsapp","photo","video","maps","search","upi","sms","scamcall","upitrap","banklogin","fakewifi"] as const;

export type PracticeId = (typeof PRACTICE_IDS)[number];

export const PRACTICE_ICONS: Record<PracticeId, string> = {
  "wifi": "📶",
  "contact": "👤",
  "call": "📞",
  "whatsapp": "💬",
  "photo": "🖼️",
  "video": "🎥",
  "maps": "🗺️",
  "search": "🌐",
  "upi": "💳",
  "sms": "✉️",
  "scamcall": "☎️",
  "upitrap": "🚨",
  "banklogin": "🏦",
  "fakewifi": "🛜"
};

export const PRACTICE_LEVELS: Record<PracticeId, "beginner" | "intermediate" | "advanced"> = {
  "wifi": "beginner",
  "contact": "beginner",
  "call": "beginner",
  "whatsapp": "intermediate",
  "photo": "beginner",
  "video": "intermediate",
  "maps": "intermediate",
  "search": "intermediate",
  "upi": "advanced",
  "sms": "intermediate",
  "scamcall": "advanced",
  "upitrap": "advanced",
  "banklogin": "advanced",
  "fakewifi": "intermediate"
};

export interface PracticeLangPack {
  title: string;
  choose: string;
  back?: string;
  step: string;
  of: string;
  hint: string;
  hintPrefix: string;
  demo: string;
  doneTitle: string;
  done: string;
  again: string;
  home: string;
  upiWarning: string;
  tasks: Array<[string, string[], string[]]>;
}

export const PRACTICE_I18N: Record<Lang, PracticeLangPack> = {
  "en": {
    "title": "Practice Phone",
    "choose": "Choose one of the fourteen activities, including safe net-banking login, spotting fake Wi-Fi, scam calls & UPI drills. This is a safe simulation; it will not access your real phone or send anything.",
    "back": "All activities",
    "step": "Step",
    "of": "of",
    "demo": "SilverClick Practice Phone · DEMO",
    "hint": "Show me a hint",
    "hintPrefix": "Hint: ",
    "doneTitle": "Well done!",
    "done": "You completed this simulated activity:",
    "again": "Try another activity",
    "home": "Home",
    "upiWarning": "Payment safety: This is only a demonstration. No payment will happen. Never enter a real UPI PIN, OTP, card number or bank details.",
    "tasks": [
      [
        "Connect to Wi-Fi",
        [
          "Open Settings",
          "Tap Wi-Fi",
          "Choose the sample network “HomeNet”",
          "Tap Connect"
        ],
        [
          "Look for the gear icon.",
          "Choose the Wi-Fi row.",
          "Select HomeNet, not a neighbour’s network.",
          "Tap the Connect button."
        ]
      ],
      [
        "Save a contact",
        [
          "Open Contacts",
          "Tap Add contact",
          "Enter the sample name “Alex”",
          "Tap Save"
        ],
        [
          "Find the Contacts app.",
          "Look for the plus or Add button.",
          "Use only the sample name Alex.",
          "Save the sample contact."
        ]
      ],
      [
        "Make a phone call",
        [
          "Open Phone",
          "Choose the sample contact “Daughter”",
          "Tap the green Call button"
        ],
        [
          "Find the phone handset icon.",
          "Choose the sample contact, not a real number.",
          "Tap the green call control. This call is simulated."
        ]
      ],
      [
        "Send a WhatsApp message",
        [
          "Open WhatsApp",
          "Choose the sample chat “Grandson”",
          "Tap the message box and type “Hello!”",
          "Tap the Send arrow"
        ],
        [
          "Find the green WhatsApp icon.",
          "Choose the example chat.",
          "Type a harmless practice message.",
          "Tap the arrow to send inside this simulation."
        ]
      ],
      [
        "Share a photo",
        [
          "Open WhatsApp",
          "Choose the sample chat “Friend”",
          "Tap the attachment or plus icon",
          "Choose the sample photo",
          "Tap Send"
        ],
        [
          "Find WhatsApp.",
          "Open the example Friend chat.",
          "Look for the paperclip or plus icon.",
          "Choose one of the sample pictures.",
          "Tap Send in the simulation."
        ]
      ],
      [
        "Start a video call",
        [
          "Open WhatsApp",
          "Choose the sample chat “Daughter”",
          "Tap the video camera icon"
        ],
        [
          "Find WhatsApp.",
          "Open the example Daughter chat.",
          "Tap the video camera. No real call is placed."
        ]
      ],
      [
        "Find a place in Maps",
        [
          "Open Maps",
          "Tap the search box",
          "Choose the sample place “City Library”",
          "Tap Directions"
        ],
        [
          "Find the map icon.",
          "Tap the search field.",
          "Choose the example location only.",
          "Tap Directions to see the sample route."
        ]
      ],
      [
        "Search the web",
        [
          "Open Browser",
          "Tap the search bar",
          "Type “weather today”",
          "Tap Search"
        ],
        [
          "Find the browser icon.",
          "Tap the address or search bar.",
          "Use the sample words shown.",
          "Tap Search to view the sample result."
        ]
      ],
      [
        "Practise a UPI payment",
        [
          "Open the simulated payment app",
          "Choose the sample recipient “Demo Shop”",
          "Review the sample amount ₹10",
          "Review the demo confirmation"
        ],
        [
          "Look for the payment app marked DEMO.",
          "Choose Demo Shop only.",
          "The amount is fixed for practice; do not enter a PIN.",
          "Review the sample confirmation. No money moves."
        ]
      ],
      [
        "Identify a fake SMS",
        [
          "Open Messages",
          "Read the sample message: “You won a prize! Click this link now.”",
          "Choose Report as suspicious",
          "Remember: never share OTP or PIN"
        ],
        [
          "Find the Messages app.",
          "Notice the unexpected prize and link.",
          "Use the report option in this simulation.",
          "Never share your OTP, PIN or password."
        ]
      ],
      [
        "Hang up on a scam call",
        [
          "Tap Listen to Caller to hear an incoming unknown call",
          "The caller asks for your OTP — choose Hang Up & Block",
          "Choose Call Official Bank Card Number to verify safely"
        ],
        [
          "Tap the blue Listen button on the incoming call card.",
          "Real banks never demand an OTP by phone — tap Hang Up & Block.",
          "Always call the official number printed on the back of your card."
        ]
      ],
      [
        "Spot a fake UPI collect trap",
        [
          "Open Pay (DEMO) to check an incoming notification",
          "The prompt says 'Enter UPI PIN to RECEIVE ₹5,000'. Tap Decline & Block",
          "Remember: you NEVER enter a UPI PIN to receive money"
        ],
        [
          "Tap the violet Pay (DEMO) icon.",
          "You never enter a PIN to receive cashback — tap Decline & Block.",
          "Tap I understand to finish."
        ]
      ],
      [
        "Practise safe net-banking login",
        [
          "Open Browser to access your bank portal",
          "Spot the padlock & official bank URL (not a fake clone link)",
          "Enter demo User ID 'senior77' and never save passwords on shared devices",
          "Remember: real banks never ask for login OTP over phone calls"
        ],
        [
          "Look for the browser icon.",
          "Verify https:// and the secure bank padlock.",
          "Tap the sample User ID to proceed.",
          "Tap I understand & Log Out safely."
        ]
      ],
      [
        "Spot & avoid fake public Wi-Fi",
        [
          "Open Settings to view nearby Wi-Fi networks",
          "Inspect the list: spot the open unsecured fake hotspot asking for card details",
          "Tap Avoid & Disconnect — choose the password-protected verified network",
          "Remember: never open banking apps or type passwords on open public Wi-Fi"
        ],
        [
          "Look for the Settings gear icon.",
          "Notice the suspicious 'Free_WiFi_Enter_Card' trap network.",
          "Select the secure network with lock icon 🔒 instead.",
          "Tap I understand to complete."
        ]
      ]
    ]
  },
  "kn": {
    "title": "ಅಭ್ಯಾಸ ಫೋನ್",
    "choose": "ವಂಚನೆ ಕರೆ, ನಕಲಿ UPI, ಸುರಕ್ಷಿತ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ನಕಲಿ ವೈ-ಫೈ ಬಲೆ ಸೇರಿದಂತೆ ಹದಿನಾಲ್ಕು ಅಭ್ಯಾಸಗಳಲ್ಲಿ ಒಂದನ್ನು ಆರಿಸಿ. ಇದು ಸುರಕ್ಷಿತ ಮಾದರಿ; ನಿಮ್ಮ ನಿಜವಾದ ಫೋನ್ ಅಥವಾ ಆಪ್‌ಗಳನ್ನು ಬಳಸುವುದಿಲ್ಲ.",
    "back": "ಎಲ್ಲಾ ಅಭ್ಯಾಸಗಳು",
    "step": "ಹಂತ",
    "of": "ರಲ್ಲಿ",
    "demo": "ಸಿಲ್ವರ್‌ಕ್ಲಿಕ್ ಅಭ್ಯಾಸ ಫೋನ್ · ಮಾದರಿ",
    "hint": "ಸುಳಿವು ತೋರಿಸಿ",
    "hintPrefix": "ಸುಳಿವು: ",
    "doneTitle": "ಅದ್ಭುತ!",
    "done": "ನೀವು ಈ ಮಾದರಿ ಅಭ್ಯಾಸವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ:",
    "again": "ಇನ್ನೊಂದು ಅಭ್ಯಾಸ ಮಾಡಿ",
    "home": "ಮುಖಪುಟ",
    "upiWarning": "ಪಾವತಿ ಸುರಕ್ಷತೆ: ಇದು ಕೇವಲ ಮಾದರಿ. ಹಣ ವರ್ಗಾವಣೆ ಆಗುವುದಿಲ್ಲ. ನಿಜವಾದ UPI PIN, OTP, ಕಾರ್ಡ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸಬೇಡಿ.",
    "tasks": [
      [
        "ವೈ-ಫೈ ಸಂಪರ್ಕಿಸಿ",
        [
          "ಸೆಟ್ಟಿಂಗ್ಸ್ ತೆರೆಯಿರಿ",
          "ವೈ-ಫೈ ಒತ್ತಿ",
          "“HomeNet” ಮಾದರಿ ನೆಟ್‌ವರ್ಕ್ ಆರಿಸಿ",
          "ಸಂಪರ್ಕಿಸಿ ಒತ್ತಿ"
        ],
        [
          "ಗಿಯರ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "ವೈ-ಫೈ ಸಾಲನ್ನು ಆರಿಸಿ.",
          "ನೆರೆಹೊರೆಯವರ ನೆಟ್‌ವರ್ಕ್ ಅಲ್ಲ, HomeNet ಆರಿಸಿ.",
          "ಸಂಪರ್ಕಿಸಿ ಬಟನ್ ಒತ್ತಿ."
        ]
      ],
      [
        "ಸಂಪರ್ಕವನ್ನು ಉಳಿಸಿ",
        [
          "ಕಾಂಟ್ಯಾಕ್ಟ್ಸ್ ತೆರೆಯಿರಿ",
          "ಸಂಪರ್ಕ ಸೇರಿಸಿ ಒತ್ತಿ",
          "“Alex” ಎಂಬ ಮಾದರಿ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
          "ಉಳಿಸಿ ಒತ್ತಿ"
        ],
        [
          "ಕಾಂಟ್ಯಾಕ್ಟ್ಸ್ ಆಪ್ ಹುಡುಕಿ.",
          "ಪ್ಲಸ್ ಅಥವಾ ಸೇರಿಸಿ ಬಟನ್ ಹುಡುಕಿ.",
          "Alex ಎಂಬ ಮಾದರಿ ಹೆಸರನ್ನೇ ಬಳಸಿ.",
          "ಮಾದರಿ ಸಂಪರ್ಕವನ್ನು ಉಳಿಸಿ."
        ]
      ],
      [
        "ಫೋನ್ ಕರೆ ಮಾಡಿ",
        [
          "ಫೋನ್ ತೆರೆಯಿರಿ",
          "“Daughter” ಮಾದರಿ ಸಂಪರ್ಕ ಆರಿಸಿ",
          "ಹಸಿರು ಕರೆ ಬಟನ್ ಒತ್ತಿ"
        ],
        [
          "ಫೋನ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "ನಿಜವಾದ ಸಂಖ್ಯೆಯ ಬದಲು ಮಾದರಿ ಸಂಪರ್ಕ ಆರಿಸಿ.",
          "ಹಸಿರು ಕರೆ ನಿಯಂತ್ರಣ ಒತ್ತಿ. ಇದು ಮಾದರಿ ಕರೆ."
        ]
      ],
      [
        "ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಕಳುಹಿಸಿ",
        [
          "ವಾಟ್ಸಾಪ್ ತೆರೆಯಿರಿ",
          "“Grandson” ಮಾದರಿ ಚಾಟ್ ಆರಿಸಿ",
          "ಸಂದೇಶದ ಜಾಗದಲ್ಲಿ “Hello!” ಎಂದು ಬರೆಯಿರಿ",
          "ಕಳುಹಿಸುವ ಬಾಣ ಒತ್ತಿ"
        ],
        [
          "ವಾಟ್ಸಾಪ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "ಮಾದರಿ ಚಾಟ್ ತೆರೆಯಿರಿ.",
          "ಸರಳ ಅಭ್ಯಾಸ ಸಂದೇಶ ಬರೆಯಿರಿ.",
          "ಈ ಮಾದರಿಯಲ್ಲಿರುವ ಬಾಣ ಒತ್ತಿ."
        ]
      ],
      [
        "ಫೋಟೋ ಹಂಚಿಕೊಳ್ಳಿ",
        [
          "ವಾಟ್ಸಾಪ್ ತೆರೆಯಿರಿ",
          "“Friend” ಮಾದರಿ ಚಾಟ್ ಆರಿಸಿ",
          "ಅಟ್ಯಾಚ್ ಅಥವಾ ಪ್ಲಸ್ ಗುರುತನ್ನು ಒತ್ತಿ",
          "ಮಾದರಿ ಫೋಟೋ ಆರಿಸಿ",
          "ಕಳುಹಿಸಿ ಒತ್ತಿ"
        ],
        [
          "ವಾಟ್ಸಾಪ್ ಹುಡುಕಿ.",
          "ಮಾದರಿ Friend ಚಾಟ್ ತೆರೆಯಿರಿ.",
          "ಪೇಪರ್ ಕ್ಲಿಪ್ ಅಥವಾ ಪ್ಲಸ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "ಮಾದರಿ ಚಿತ್ರಗಳಲ್ಲಿ ಒಂದನ್ನು ಆರಿಸಿ.",
          "ಮಾದರಿಯಲ್ಲಿ ಕಳುಹಿಸಿ ಒತ್ತಿ."
        ]
      ],
      [
        "ವೀಡಿಯೊ ಕರೆ ಪ್ರಾರಂಭಿಸಿ",
        [
          "ವಾಟ್ಸಾಪ್ ತೆರೆಯಿರಿ",
          "“Daughter” ಮಾದರಿ ಚಾಟ್ ಆರಿಸಿ",
          "ವೀಡಿಯೊ ಕ್ಯಾಮೆರಾ ಗುರುತನ್ನು ಒತ್ತಿ"
        ],
        [
          "ವಾಟ್ಸಾಪ್ ಹುಡುಕಿ.",
          "ಮಾದರಿ Daughter ಚಾಟ್ ತೆರೆಯಿರಿ.",
          "ವೀಡಿಯೊ ಕ್ಯಾಮೆರಾ ಒತ್ತಿ. ನಿಜವಾದ ಕರೆ ಆಗುವುದಿಲ್ಲ."
        ]
      ],
      [
        "ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ಸ್ಥಳ ಹುಡುಕಿ",
        [
          "ಮ್ಯಾಪ್ಸ್ ತೆರೆಯಿರಿ",
          "ಹುಡುಕಾಟ ಜಾಗ ಒತ್ತಿ",
          "“City Library” ಮಾದರಿ ಸ್ಥಳ ಆರಿಸಿ",
          "ದಾರಿ ಸೂಚನೆ ಒತ್ತಿ"
        ],
        [
          "ಮ್ಯಾಪ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "ಹುಡುಕಾಟ ಜಾಗ ಒತ್ತಿ.",
          "ಮಾದರಿ ಸ್ಥಳವನ್ನೇ ಆರಿಸಿ.",
          "ಮಾದರಿ ದಾರಿಯನ್ನು ನೋಡಲು ದಾರಿ ಸೂಚನೆ ಒತ್ತಿ."
        ]
      ],
      [
        "ಇಂಟರ್ನೆಟ್‌ನಲ್ಲಿ ಹುಡುಕಿ",
        [
          "ಬ್ರೌಸರ್ ತೆರೆಯಿರಿ",
          "ಹುಡುಕಾಟ ಪಟ್ಟಿಯನ್ನು ಒತ್ತಿ",
          "“weather today” ಎಂದು ಬರೆಯಿರಿ",
          "ಹುಡುಕಿ ಒತ್ತಿ"
        ],
        [
          "ಬ್ರೌಸರ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "ವಿಳಾಸ ಅಥವಾ ಹುಡುಕಾಟ ಪಟ್ಟಿಯನ್ನು ಒತ್ತಿ.",
          "ತೋರಿಸಿರುವ ಮಾದರಿ ಪದಗಳನ್ನು ಬಳಸಿ.",
          "ಮಾದರಿ ಫಲಿತಾಂಶ ನೋಡಲು ಹುಡುಕಿ ಒತ್ತಿ."
        ]
      ],
      [
        "UPI ಪಾವತಿ ಅಭ್ಯಾಸ ಮಾಡಿ",
        [
          "ಮಾದರಿ ಪಾವತಿ ಆಪ್ ತೆರೆಯಿರಿ",
          "“Demo Shop” ಮಾದರಿ ಸ್ವೀಕರಿಸುವವರನ್ನು ಆರಿಸಿ",
          "₹10 ಮಾದರಿ ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ",
          "ಮಾದರಿ ದೃಢೀಕರಣ ಪರಿಶೀಲಿಸಿ"
        ],
        [
          "DEMO ಎಂದು ಗುರುತಿಸಿದ ಪಾವತಿ ಆಪ್ ಹುಡುಕಿ.",
          "Demo Shop ಮಾತ್ರ ಆರಿಸಿ.",
          "ಮೊತ್ತ ಅಭ್ಯಾಸಕ್ಕಾಗಿ ಮಾತ್ರ; PIN ನಮೂದಿಸಬೇಡಿ.",
          "ಮಾದರಿ ದೃಢೀಕರಣ ಪರಿಶೀಲಿಸಿ. ಹಣ ವರ್ಗಾವಣೆ ಆಗುವುದಿಲ್ಲ."
        ]
      ],
      [
        "ನಕಲಿ SMS ಗುರುತಿಸಿ",
        [
          "ಸಂದೇಶಗಳು ತೆರೆಯಿರಿ",
          "“ನೀವು ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ! ಈ ಲಿಂಕ್ ಒತ್ತಿ” ಎಂಬ ಮಾದರಿ ಸಂದೇಶ ಓದಿ",
          "ಸಂದೇಹಾಸ್ಪದ ಎಂದು ವರದಿ ಮಾಡಿ ಆರಿಸಿ",
          "OTP ಅಥವಾ PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ ಎಂದು ನೆನಪಿಡಿ"
        ],
        [
          "ಸಂದೇಶಗಳ ಆಪ್ ಹುಡುಕಿ.",
          "ಅನಿರೀಕ್ಷಿತ ಬಹುಮಾನ ಮತ್ತು ಲಿಂಕ್ ಗಮನಿಸಿ.",
          "ಈ ಮಾದರಿಯ ವರದಿ ಆಯ್ಕೆ ಬಳಸಿ.",
          "OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ."
        ]
      ],
      [
        "ವಂಚನೆ ಕರೆಯನ್ನು ಕಟ್ ಮಾಡಿ",
        [
          "ಬರುತ್ತಿರುವ ಅಪರಿಚಿತ ಕರೆಯನ್ನು ಕೇಳಲು ಕೇಳಿ ಬಟನ್ ಒತ್ತಿ",
          "ಕರೆಗಾರ OTP ಕೇಳುತ್ತಾನೆ — ಕರೆ ಕಟ್ ಮಾಡಿ ಮತ್ತು ಬ್ಲಾಕ್ ಒತ್ತಿ",
          "ಸುರಕ್ಷಿತವಾಗಿ ಪರಿಶೀಲಿಸಲು ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಆರಿಸಿ"
        ],
        [
          "ನೀಲಿ ಬಣ್ಣದ ಕೇಳಿ ಬಟನ್ ಒತ್ತಿ.",
          "ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ ಕರೆಯಲ್ಲಿ OTP ಕೇಳುವುದಿಲ್ಲ — ಕರೆ ಕಟ್ ಮಾಡಿ.",
          "ನಿಮ್ಮ ಕಾರ್ಡ್ ಹಿಂದಿರುವ ಅಧಿಕೃತ ಸಂಖ್ಯೆಗೆ ಮಾತ್ರ ಕರೆ ಮಾಡಿ."
        ]
      ],
      [
        "ನಕಲಿ UPI ಪಿನ್ ಬಲೆ ಗುರುತಿಸಿ",
        [
          "ಬಂದಿರುವ ನೋಟಿಫಿಕೇಶನ್ ನೋಡಲು ಪಾವತಿ (ಮಾದರಿ) ತೆರೆಯಿರಿ",
          "‘₹5,000 ಪಡೆಯಲು UPI PIN ಹಾಕಿ’ ಎನ್ನುತ್ತದೆ — ನಿರಾಕರಿಸಿ ಮತ್ತು ಬ್ಲಾಕ್ ಒತ್ತಿ",
          "ನೆನಪಿಡಿ: ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ UPI PIN ಹಾಕಬೇಕಾಗಿಲ್ಲ"
        ],
        [
          "ನೇರಳೆ ಬಣ್ಣದ ಪಾವತಿ (ಮಾದರಿ) ಒತ್ತಿ.",
          "ಹಣ ಪಡೆಯಲು PIN ಬೇಕಿಲ್ಲ — ನಿರಾಕರಿಸಿ ಮತ್ತು ಬ್ಲಾಕ್ ಒತ್ತಿ.",
          "ಮುಗಿಸಲು ಅರ್ಥವಾಯಿತು ಒತ್ತಿ."
        ]
      ],
      [
        "ಸುರಕ್ಷಿತ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್ ಲಾಗಿನ್",
        [
          "ಬ್ಯಾಂಕ್ ಪೋರ್ಟಲ್ ತೆರೆಯಲು ಬ್ರೌಸರ್ ತೆರೆಯಿರಿ",
          "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಮತ್ತು ಪ್ಯಾಡ್‌ಲಾಕ್ 🔒 ಗುರುತು ಪರಿಶೀಲಿಸಿ (ನಕಲಿ ಲಿಂಕ್ ಅಲ್ಲ)",
          "ಮಾದರಿ ಯೂಸರ್ ಐಡಿ 'senior77' ನಮೂದಿಸಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಫೋನ್‌ನಲ್ಲಿ ಪಾಸ್‌ವರ್ಡ್ ಸೇವ್ ಮಾಡಬೇಡಿ",
          "ನೆನಪಿಡಿ: ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ ಲಾಗಿನ್ OTP ಅನ್ನು ಕರೆಯಲ್ಲಿ ಕೇಳುವುದಿಲ್ಲ"
        ],
        [
          "ಬ್ರೌಸರ್ ಗುರುತನ್ನು ಹುಡುಕಿ.",
          "https:// ಮತ್ತು ಭದ್ರತಾ ಲಾಕ್ ಗುರುತು ಪರಿಶೀಲಿಸಿ.",
          "ಮುಂದುವರಿಯಲು ಮಾದರಿ ಐಡಿ ಒತ್ತಿ.",
          "ಸುರಕ್ಷಿತವಾಗಿ ಲಾಗೌಟ್ ಆಗಲು ಅರ್ಥವಾಯಿತು ಒತ್ತಿ."
        ]
      ],
      [
        "ನಕಲಿ ಸಾರ್ವಜನಿಕ ವೈ-ಫೈ ಬಲೆ ಗುರುತಿಸಿ",
        [
          "ಹತ್ತಿರದ ವೈ-ಫೈ ನೋಡಲು ಸೆಟ್ಟಿಂಗ್ಸ್ ತೆರೆಯಿರಿ",
          "ಪಟ್ಟಿ ಗಮನಿಸಿ: ಕಾರ್ಡ್ ವಿವರ ಕೇಳುವ ಅಸುರಕ್ಷಿತ ನಕಲಿ ಹಾಟ್‌ಸ್ಪಾಟ್ ಗುರುತಿಸಿ",
          "ಅಪಾಯ ತಪ್ಪಿಸಿ ಮತ್ತು ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಿ — ಪಾಸ್‌ವರ್ಡ್ ಇರುವ ಸುರಕ್ಷಿತ ನೆಟ್‌ವರ್ಕ್ ಆರಿಸಿ",
          "ನೆನಪಿಡಿ: ಸಾರ್ವಜನಿಕ ಅಸುರಕ್ಷಿತ ವೈ-ಫೈನಲ್ಲಿ ಎಂದಿಗೂ ಬ್ಯಾಂಕಿಂಗ್ ಆಪ್ ತೆರೆಯಬೇಡಿ"
        ],
        [
          "ಸೆಟ್ಟಿಂಗ್ಸ್ ಗಿಯರ್ ಹುಡುಕಿ.",
          "ಕಾರ್ಡ್ ವಿವರ ಕೇಳುವ ಸಂಶಯಾಸ್ಪದ ನೆಟ್‌ವರ್ಕ್ ಗಮನಿಸಿ.",
          "ಲಾಕ್ ಗುರುತು 🔒 ಇರುವ ಸುರಕ್ಷಿತ ನೆಟ್‌ವರ್ಕ್ ಆರಿಸಿ.",
          "ಮುಗಿಸಲು ಅರ್ಥವಾಯಿತು ಒತ್ತಿ."
        ]
      ]
    ]
  },
  "ta": {
    "title": "பயிற்சி போன்",
    "choose": "மோசடி அழைப்பு, போலி UPI, வங்கி லாகின் பாதுகாப்பு மற்றும் போலி வைஃபை பயிற்சி உட்பட பதினான்கு பயிற்சிகளில் ஒன்றைத் தேர்ந்தெடுக்கவும். இது பாதுகாப்பான மாதிரி; உங்கள் உண்மையான போனைப் பயன்படுத்தாது.",
    "back": "அனைத்து பயிற்சிகளும்",
    "step": "படி",
    "of": "இல்",
    "demo": "SilverClick பயிற்சி போன் · மாதிரி",
    "hint": "குறிப்பைக் காட்டு",
    "hintPrefix": "குறிப்பு: ",
    "doneTitle": "மிக நன்று!",
    "done": "இந்த மாதிரி பயிற்சியை முடித்துவிட்டீர்கள்:",
    "again": "மற்றொரு பயிற்சியை முயற்சிக்கவும்",
    "home": "முகப்பு",
    "upiWarning": "பணம் செலுத்தும் பாதுகாப்பு: இது ஒரு மாதிரி மட்டுமே. பணம் அனுப்பப்படாது. உண்மையான UPI PIN, OTP, அட்டை அல்லது வங்கி விவரங்களை உள்ளிடாதீர்கள்.",
    "tasks": [
      [
        "வைஃபை இணைக்கவும்",
        [
          "அமைப்புகளைத் திறக்கவும்",
          "வைஃபையைத் தொடவும்",
          "“HomeNet” மாதிரி வலையமைப்பைத் தேர்ந்தெடுக்கவும்",
          "இணைக்க என்பதைத் தொடவும்"
        ],
        [
          "கியர் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "வைஃபை வரியைத் தேர்ந்தெடுக்கவும்.",
          "அண்டை வீட்டாரின் வலையமைப்பை அல்ல, HomeNet-ஐத் தேர்ந்தெடுக்கவும்.",
          "இணைக்க பொத்தானைத் தொடவும்."
        ]
      ],
      [
        "தொடர்பைச் சேமிக்கவும்",
        [
          "தொடர்புகள் செயலியைத் திறக்கவும்",
          "தொடர்பைச் சேர் என்பதைத் தொடவும்",
          "“Alex” என்ற மாதிரி பெயரை உள்ளிடவும்",
          "சேமி என்பதைத் தொடவும்"
        ],
        [
          "தொடர்புகள் செயலியைக் கண்டுபிடிக்கவும்.",
          "பிளஸ் அல்லது சேர் பொத்தானைக் கண்டுபிடிக்கவும்.",
          "Alex என்ற மாதிரி பெயரை மட்டும் பயன்படுத்தவும்.",
          "மாதிரி தொடர்பைச் சேமிக்கவும்."
        ]
      ],
      [
        "தொலைபேசி அழைப்பு செய்யவும்",
        [
          "தொலைபேசி செயலியைத் திறக்கவும்",
          "“Daughter” மாதிரி தொடர்பைத் தேர்ந்தெடுக்கவும்",
          "பச்சை அழைப்பு பொத்தானைத் தொடவும்"
        ],
        [
          "தொலைபேசி குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "உண்மையான எண்ணுக்கு பதிலாக மாதிரி தொடர்பைத் தேர்ந்தெடுக்கவும்.",
          "பச்சை அழைப்பு கட்டுப்பாட்டைத் தொடவும். இது மாதிரி அழைப்பு."
        ]
      ],
      [
        "வாட்ஸ்அப் செய்தி அனுப்பவும்",
        [
          "வாட்ஸ்அப்பைத் திறக்கவும்",
          "“Grandson” மாதிரி உரையாடலைத் தேர்ந்தெடுக்கவும்",
          "செய்தி பெட்டியில் “Hello!” என்று எழுதவும்",
          "அனுப்பு அம்புக்குறியைத் தொடவும்"
        ],
        [
          "வாட்ஸ்அப் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "மாதிரி உரையாடலைத் திறக்கவும்.",
          "எளிய பயிற்சி செய்தியை எழுதவும்.",
          "இந்த மாதிரியில் உள்ள அம்புக்குறியைத் தொடவும்."
        ]
      ],
      [
        "புகைப்படத்தைப் பகிரவும்",
        [
          "வாட்ஸ்அப்பைத் திறக்கவும்",
          "“Friend” மாதிரி உரையாடலைத் தேர்ந்தெடுக்கவும்",
          "இணைப்பு அல்லது பிளஸ் குறியீட்டைத் தொடவும்",
          "மாதிரி புகைப்படத்தைத் தேர்ந்தெடுக்கவும்",
          "அனுப்பு என்பதைத் தொடவும்"
        ],
        [
          "வாட்ஸ்அப்பைக் கண்டுபிடிக்கவும்.",
          "மாதிரி Friend உரையாடலைத் திறக்கவும்.",
          "காகிதக் கிளிப் அல்லது பிளஸ் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "மாதிரி படங்களில் ஒன்றைத் தேர்ந்தெடுக்கவும்.",
          "மாதிரியில் அனுப்பு என்பதைத் தொடவும்."
        ]
      ],
      [
        "வீடியோ அழைப்பைத் தொடங்கவும்",
        [
          "வாட்ஸ்அப்பைத் திறக்கவும்",
          "“Daughter” மாதிரி உரையாடலைத் தேர்ந்தெடுக்கவும்",
          "வீடியோ கேமரா குறியீட்டைத் தொடவும்"
        ],
        [
          "வாட்ஸ்அப்பைக் கண்டுபிடிக்கவும்.",
          "மாதிரி Daughter உரையாடலைத் திறக்கவும்.",
          "வீடியோ கேமராவைத் தொடவும். உண்மையான அழைப்பு நடக்காது."
        ]
      ],
      [
        "Maps-இல் இடத்தைக் கண்டுபிடிக்கவும்",
        [
          "Maps-ஐத் திறக்கவும்",
          "தேடல் பெட்டியைத் தொடவும்",
          "“City Library” மாதிரி இடத்தைத் தேர்ந்தெடுக்கவும்",
          "வழிகள் என்பதைத் தொடவும்"
        ],
        [
          "வரைபடக் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "தேடல் பெட்டியைத் தொடவும்.",
          "மாதிரி இடத்தை மட்டும் தேர்ந்தெடுக்கவும்.",
          "மாதிரி வழியைப் பார்க்க வழிகள் என்பதைத் தொடவும்."
        ]
      ],
      [
        "இணையத்தில் தேடவும்",
        [
          "உலாவியைத் திறக்கவும்",
          "தேடல் பட்டியைத் தொடவும்",
          "“weather today” என்று எழுதவும்",
          "தேடு என்பதைத் தொடவும்"
        ],
        [
          "உலாவிக் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "முகவரி அல்லது தேடல் பட்டியைத் தொடவும்.",
          "காட்டப்பட்ட மாதிரி சொற்களைப் பயன்படுத்தவும்.",
          "மாதிரி முடிவைப் பார்க்க தேடு என்பதைத் தொடவும்."
        ]
      ],
      [
        "UPI பணப்பரிவர்த்தனை பயிற்சி",
        [
          "மாதிரி பணப்பரிவர்த்தனை செயலியைத் திறக்கவும்",
          "“Demo Shop” மாதிரி பெறுநரைத் தேர்ந்தெடுக்கவும்",
          "₹10 மாதிரி தொகையைச் சரிபார்க்கவும்",
          "மாதிரி உறுதிப்படுத்தலைச் சரிபார்க்கவும்"
        ],
        [
          "DEMO என்று குறிக்கப்பட்ட செயலியைக் கண்டுபிடிக்கவும்.",
          "Demo Shop-ஐ மட்டும் தேர்ந்தெடுக்கவும்.",
          "இது பயிற்சிக்கான தொகை; PIN உள்ளிடாதீர்கள்.",
          "மாதிரி உறுதிப்படுத்தலைப் பார்க்கவும். பணம் நகராது."
        ]
      ],
      [
        "போலி SMS-ஐ அடையாளம் காணவும்",
        [
          "செய்திகள் செயலியைத் திறக்கவும்",
          "“பரிசு வென்றீர்கள்! இந்த இணைப்பைத் தொடவும்” என்ற மாதிரி செய்தியைப் படிக்கவும்",
          "சந்தேகமானது என்று புகாரளி என்பதைத் தேர்ந்தெடுக்கவும்",
          "OTP அல்லது PIN-ஐப் பகிர வேண்டாம் என்பதை நினைவில் கொள்ளவும்"
        ],
        [
          "செய்திகள் செயலியைக் கண்டுபிடிக்கவும்.",
          "எதிர்பாராத பரிசு மற்றும் இணைப்பைக் கவனிக்கவும்.",
          "இந்த மாதிரியில் புகார் விருப்பத்தைப் பயன்படுத்தவும்.",
          "OTP, PIN அல்லது கடவுச்சொல்லை ஒருபோதும் பகிர வேண்டாம்."
        ]
      ],
      [
        "மோசடி அழைப்பைத் துண்டிக்கவும்",
        [
          "வரும் தெரியாத அழைப்பைக் கேட்க பொத்தானைத் தொடவும்",
          "அழைப்பவர் OTP கேட்கிறார் — அழைப்பைத் துண்டித்து பிளாக் செய்யவும்",
          "பாதுகாப்பாகச் சரிபார்க்க வங்கி அட்டை எண்ணுக்கு அழைக்கவும்"
        ],
        [
          "நீல நிறக் கேட்கும் பொத்தானைத் தொடவும்.",
          "வங்கிகள் போனில் OTP கேட்காது — துண்டித்து பிளாக் செய்யவும்.",
          "எப்போதும் உங்கள் அட்டையில் உள்ள அதிகாரப்பூர்வ எண்ணை அழைக்கவும்."
        ]
      ],
      [
        "போலி UPI கோரிக்கை வலையைக் கண்டுபிடி",
        [
          "வந்த அறிவிப்பைப் பார்க்க பணம் செலுத்து (மாதிரி) திறக்கவும்",
          "‘₹5,000 பெற UPI PIN போடுங்கள்’ என்கிறது — நிராகரி & பிளாக் தொடவும்",
          "பணம் பெற எப்போதும் UPI PIN தேவையில்லை"
        ],
        [
          "ஊதா நிறப் பணம் செலுத்து (மாதிரி) ஐகானைத் தொடவும்.",
          "பணம் பெற PIN தேவையில்லை — நிராகரி & பிளாக் தொடவும்.",
          "முடிக்க புரிந்தது என்பதைத் தொடவும்."
        ]
      ],
      [
        "பாதுகாப்பான நெட் பேங்கிங் லாகின்",
        [
          "வங்கி இணையதளத்திற்குச் செல்ல உலாவியைத் திறக்கவும்",
          "பூட்டு சின்னம் 🔒 மற்றும் அதிகாரப்பூர்வ இணையதள முகவரியைச் சரிபார்க்கவும்",
          "மாதிரி ஐடி 'senior77' உள்ளிடவும்; கடவுச்சொல்லைப் பிறர் போனில் சேமிக்காதீர்கள்",
          "நினைவில் கொள்க: உண்மையான வங்கிகள் போனில் லாகின் OTP கேட்காது"
        ],
        [
          "உலாவிக் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "https:// மற்றும் பாதுகாப்பு பூட்டு சின்னத்தைச் சரிபார்க்கவும்.",
          "தொடர மாதிரி ஐடியைத் தொடவும்.",
          "பாதுகாப்பாக வெளியேற புரிந்தது என்பதைத் தொடவும்."
        ]
      ],
      [
        "போலி பொது வைஃபை வலையைக் கண்டுபிடி",
        [
          "அருகிலுள்ள வைஃபை பார்க்க அமைப்புகளைத் திறக்கவும்",
          "பட்டியலைக் கவனியுங்கள்: வங்கி விவரம் கேட்கும் பாதுகாப்பற்ற போலி வைஃபையைக் கண்டறியவும்",
          "விலகி இணைப்பைத் துண்டிக்கவும் — கடவுச்சொல் உள்ள பாதுகாப்பான வலையமைப்பைத் தேர்வு செய்யவும்",
          "நினைவில் கொள்க: திறந்த பொது வைஃபையில் வங்கி ஆப் அல்லது கடவுச்சொல்லைப் பயன்படுத்தாதீர்கள்"
        ],
        [
          "அமைப்புகள் கியர் குறியீட்டைக் கண்டுபிடிக்கவும்.",
          "அட்டை விவரம் கேட்கும் சந்தேக வலையமைப்பைக் கவனிக்கவும்.",
          "பூட்டு உள்ள அதிகாரப்பூர்வ வலையமைப்பைத் தேர்ந்தெடுக்கவும்.",
          "முடிக்க புரிந்தது என்பதைத் தொடவும்."
        ]
      ]
    ]
  },
  "hi": {
    "title": "प्रैक्टिस फ़ोन",
    "choose": "सुरक्षित नेट-बैंकिंग लॉगिन, फ़र्ज़ी वाई-फ़ाई, स्कैम कॉल और फ़र्ज़ी UPI अभ्यास सहित चौदह गतिविधियों में से एक चुनें। यह सुरक्षित नमूना है; यह आपके असली फ़ोन या ऐप का उपयोग नहीं करता।",
    "back": "सभी गतिविधियाँ",
    "step": "कदम",
    "of": "में से",
    "demo": "SilverClick प्रैक्टिस फ़ोन · डेमो",
    "hint": "संकेत दिखाएँ",
    "hintPrefix": "संकेत: ",
    "doneTitle": "बहुत बढ़िया!",
    "done": "आपने यह नमूना गतिविधि पूरी की:",
    "again": "एक और अभ्यास करें",
    "home": "होम",
    "upiWarning": "भुगतान सुरक्षा: यह केवल डेमो है। कोई पैसा नहीं भेजा जाएगा। असली UPI PIN, OTP, कार्ड या बैंक विवरण न डालें।",
    "tasks": [
      [
        "वाई-फ़ाई जोड़ें",
        [
          "सेटिंग्स खोलें",
          "वाई-फ़ाई पर टैप करें",
          "“HomeNet” नमूना नेटवर्क चुनें",
          "कनेक्ट पर टैप करें"
        ],
        [
          "गियर का निशान खोजें।",
          "वाई-फ़ाई वाली पंक्ति चुनें।",
          "पड़ोसी का नेटवर्क नहीं, HomeNet चुनें।",
          "कनेक्ट बटन दबाएँ।"
        ]
      ],
      [
        "संपर्क सेव करें",
        [
          "संपर्क खोलें",
          "संपर्क जोड़ें पर टैप करें",
          "“Alex” नमूना नाम लिखें",
          "सेव करें पर टैप करें"
        ],
        [
          "संपर्क ऐप खोजें।",
          "प्लस या जोड़ें बटन खोजें।",
          "केवल नमूना नाम Alex लिखें।",
          "नमूना संपर्क सेव करें।"
        ]
      ],
      [
        "फ़ोन कॉल करें",
        [
          "फ़ोन खोलें",
          "“Daughter” नमूना संपर्क चुनें",
          "हरे कॉल बटन पर टैप करें"
        ],
        [
          "फ़ोन का निशान खोजें।",
          "असली नंबर के बजाय नमूना संपर्क चुनें।",
          "हरे कॉल बटन पर टैप करें। यह नकली कॉल है।"
        ]
      ],
      [
        "व्हाट्सऐप संदेश भेजें",
        [
          "व्हाट्सऐप खोलें",
          "“Grandson” नमूना चैट चुनें",
          "संदेश बॉक्स में “Hello!” लिखें",
          "भेजने वाले तीर पर टैप करें"
        ],
        [
          "व्हाट्सऐप का निशान खोजें।",
          "नमूना चैट खोलें।",
          "एक साधारण अभ्यास संदेश लिखें।",
          "इस डेमो में तीर पर टैप करें।"
        ]
      ],
      [
        "फ़ोटो साझा करें",
        [
          "व्हाट्सऐप खोलें",
          "“Friend” नमूना चैट चुनें",
          "अटैचमेंट या प्लस निशान पर टैप करें",
          "नमूना फ़ोटो चुनें",
          "भेजें पर टैप करें"
        ],
        [
          "व्हाट्सऐप खोजें।",
          "नमूना Friend चैट खोलें।",
          "पेपरक्लिप या प्लस निशान खोजें।",
          "नमूना तस्वीरों में से एक चुनें।",
          "डेमो में भेजें दबाएँ।"
        ]
      ],
      [
        "वीडियो कॉल शुरू करें",
        [
          "व्हाट्सऐप खोलें",
          "“Daughter” नमूना चैट चुनें",
          "वीडियो कैमरा निशान पर टैप करें"
        ],
        [
          "व्हाट्सऐप खोजें।",
          "नमूना Daughter चैट खोलें।",
          "वीडियो कैमरा दबाएँ। असली कॉल नहीं होगी।"
        ]
      ],
      [
        "मैप्स में जगह खोजें",
        [
          "मैप्स खोलें",
          "खोज बॉक्स पर टैप करें",
          "“City Library” नमूना जगह चुनें",
          "दिशा-निर्देश पर टैप करें"
        ],
        [
          "मैप का निशान खोजें।",
          "खोज बॉक्स दबाएँ।",
          "केवल नमूना जगह चुनें।",
          "नमूना रास्ता देखने के लिए दिशा-निर्देश दबाएँ।"
        ]
      ],
      [
        "इंटरनेट पर खोजें",
        [
          "ब्राउज़र खोलें",
          "खोज पट्टी पर टैप करें",
          "“weather today” लिखें",
          "खोजें पर टैप करें"
        ],
        [
          "ब्राउज़र का निशान खोजें।",
          "पता या खोज पट्टी दबाएँ।",
          "दिखाए गए नमूना शब्द लिखें।",
          "नमूना परिणाम देखने के लिए खोजें दबाएँ।"
        ]
      ],
      [
        "UPI भुगतान का अभ्यास करें",
        [
          "नमूना भुगतान ऐप खोलें",
          "“Demo Shop” नमूना प्राप्तकर्ता चुनें",
          "₹10 नमूना राशि जाँचें",
          "डेमो पुष्टि जाँचें"
        ],
        [
          "DEMO लिखा भुगतान ऐप खोजें।",
          "केवल Demo Shop चुनें।",
          "राशि केवल अभ्यास के लिए है; PIN न डालें।",
          "नमूना पुष्टि देखें। पैसा नहीं जाएगा।"
        ]
      ],
      [
        "नकली SMS पहचानें",
        [
          "संदेश खोलें",
          "“आपने इनाम जीता! इस लिंक पर क्लिक करें” नमूना संदेश पढ़ें",
          "संदिग्ध के रूप में रिपोर्ट करें चुनें",
          "याद रखें: OTP या PIN साझा न करें"
        ],
        [
          "संदेश ऐप खोजें।",
          "अचानक इनाम और लिंक पर ध्यान दें।",
          "इस डेमो में रिपोर्ट विकल्प चुनें।",
          "OTP, PIN या पासवर्ड कभी साझा न करें।"
        ]
      ],
      [
        "स्कैम कॉल तुरंत काटें",
        [
          "आ रही अनजान कॉल सुनने के लिए सुनें बटन दबाएँ",
          "कॉलर आपका OTP माँगता है — कॉल काटें व ब्लॉक चुनें",
          "सुरक्षित जाँच के लिए कार्ड पर छपे आधिकारिक बैंक नंबर को चुनें"
        ],
        [
          "नीले रंग का कॉलर सुनें बटन दबाएँ।",
          "बैंक कभी फ़ोन पर OTP नहीं माँगता — कॉल काटकर ब्लॉक करें।",
          "हमेशा अपने कार्ड के पीछे छपे नंबर से बैंक को फ़ोन करें।"
        ]
      ],
      [
        "फ़र्ज़ी UPI अनुरोध जाल पहचानें",
        [
          "आया हुआ अनुरोध देखने के लिए भुगतान (डेमो) खोलें",
          "स्क्रीन कहती है ‘₹5,000 पाने के लिए UPI पिन डालें’ — अस्वीकार करें व ब्लॉक चुनें",
          "याद रखें: पैसे पाने के लिए कभी UPI पिन नहीं डालना पड़ता"
        ],
        [
          "बैंगनी भुगतान (डेमो) आइकन दबाएँ।",
          "कैशबैक पाने के लिए पिन की ज़रूरत नहीं — अस्वीकार करें व ब्लॉक दबाएँ।",
          "पूरा करने के लिए समझ गया दबाएँ।"
        ]
      ],
      [
        "सुरक्षित नेट-बैंकिंग लॉगिन",
        [
          "बैंक पोर्टल खोलने के लिए ब्राउज़र खोलें",
          "आधिकारिक वेबसाइट व सुरक्षा ताला 🔒 जाँचें (फ़र्ज़ी क्लोन लिंक नहीं)",
          "डेमो यूज़र आईडी 'senior77' लिखें और साझा डिवाइस पर पासवर्ड कभी सेव न करें",
          "याद रखें: बैंक कभी भी कॉल पर लॉगिन OTP नहीं माँगता"
        ],
        [
          "ब्राउज़र का निशान खोजें।",
          "https:// और सुरक्षित बैंक ताला जाँचें।",
          "आगे बढ़ने के लिए नमूना यूज़र आईडी पर टैप करें।",
          "सुरक्षित लॉगआउट के लिए समझ गया दबाएँ।"
        ]
      ],
      [
        "फ़र्ज़ी व असुरक्षित सार्वजनिक वाई-फ़ाई पहचानें",
        [
          "उपलब्ध वाई-फ़ाई देखने के लिए सेटिंग्स खोलें",
          "सूची देखें: कार्ड विवरण माँगने वाला असुरक्षित फ़र्ज़ी हॉटस्पॉट पहचानें",
          "बचें व डिस्कनेक्ट करें — पासवर्ड सुरक्षित आधिकारिक नेटवर्क चुनें",
          "याद रखें: खुले सार्वजनिक वाई-फ़ाई पर कभी बैंक लॉगिन या OTP न डालें"
        ],
        [
          "सेटिंग्स गियर का निशान खोजें।",
          "कार्ड विवरण माँगने वाला संदिग्ध फ़र्ज़ी नेटवर्क पहचानें।",
          "ताले 🔒 वाला सुरक्षित नेटवर्क चुनें।",
          "पूरा करने के लिए समझ गया दबाएँ।"
        ]
      ]
    ]
  }
};

const PL: Record<Lang, Record<string, string>> = {
  "en": {
    "settings": "Settings",
    "wifi": "Wi-Fi",
    "bluetooth": "Bluetooth",
    "display": "Display",
    "sound": "Sound",
    "connect": "Connect",
    "cancel": "Cancel",
    "connectedTo": "Connected to HomeNet ✓",
    "contacts": "Contacts",
    "addContact": "Add contact",
    "newContact": "New contact",
    "name": "Name",
    "number": "Phone number",
    "save": "Save",
    "savedMsg": "Contact saved: Alex ✓",
    "phone": "Phone",
    "call": "Call",
    "calling": "Calling Daughter… (simulated)",
    "whatsapp": "WhatsApp",
    "typeMsg": "Type a message",
    "send": "Send",
    "sentMsg": "Message sent ✓✓",
    "photos": "Photos",
    "photoSent": "Photo sent ✓",
    "attach": "Attach",
    "voiceCall": "Voice call",
    "videoCall": "Video call",
    "videoCalling": "Video calling Daughter… (simulated)",
    "maps": "Maps",
    "searchHere": "Search here",
    "directions": "Directions",
    "route": "Sample route: 12 min on foot",
    "share": "Share",
    "saveP": "Save",
    "browser": "Browser",
    "search": "Search",
    "searchBar": "Search or type address",
    "results": "Today: 28°C, sunny (sample result)",
    "messages": "Messages",
    "report": "Report as suspicious",
    "reported": "Reported ✓",
    "openLink": "Open the link",
    "replyOtp": "Reply with OTP",
    "pay": "Pay (DEMO)",
    "payTo": "Pay to",
    "amount": "Amount",
    "review": "Review",
    "payDemo": "DEMO payment",
    "noMoney": "No money moves. This is practice only.",
    "enterPin": "Enter UPI PIN",
    "understand": "I understand",
    "camera": "Camera",
    "clock": "Clock",
    "smsPrize": "You won a prize! Click this link now.",
    "smsOtp": "Your OTP is 4821. Never share it with anyone.",
    "smsMom": "Come home for dinner at 8 pm.",
    "reminderT": "Remember",
    "reminderB": "Never share your OTP, PIN or password with anyone.",
    "pinWarn": "Never type your UPI PIN here. This is only practice.",
    "linkWarn": "Never open links in prize messages!",
    "otpWarn": "Never share your OTP!",
    "safeMsg": "This one is a normal message. Find the prize message.",
    "pBack": "Back",
    "pNext": "Next",
    "pFinish": "Finish",
    "pRestart": "Restart",
    "pExit": "Exit",
    "pStepDone": "Step done! Press Next.",
    "pDoStep": "Do this step on the phone first.",
    "pTapHint": "Tap the highlighted control on the phone.",
    "pListen": "Read this step",
    "pCount": "activities completed",
    "pAllDone": "All 14 activities completed. Excellent!",
    "pTypeTip": "Tap the blue word to type it.",
    "difficulty": "Difficulty",
    "levelAll": "All activities",
    "levelBeginner": "Beginner",
    "levelIntermediate": "Intermediate",
    "levelAdvanced": "Advanced",
    "incomingScamCall": "Incoming Call · Suspected Spam",
    "unknownCaller": "Unknown KYC Officer",
    "callerQuote": "\"Sir/Madam, your bank KYC is expired! Tell me the 6-digit OTP on your phone right now or account closes today.\"",
    "callerAudioScript": "Hello, I am calling from your bank KYC desk. Your account will be blocked in 10 minutes. Please read me your 6-digit OTP right now.",
    "listenCaller": "Listen to Caller",
    "callerHeard": "Scammer request heard ✓",
    "hangUpBlock": "Hang Up & Block",
    "blockedToast": "Call ended & number blocked ✓",
    "callCardNum": "Call Official Bank Card Number",
    "callBackUnknown": "Call Unknown Caller Back",
    "scamCallbackWarn": "Never call back unknown numbers from urgent KYC calls!",
    "upiTrapTitle": "Cashback Collect Request",
    "upiTrapMsg": "Lucky Reward Desk wants to send you ₹5,000",
    "upiTrapSub": "Enter your UPI PIN to RECEIVE ₹5,000 immediately",
    "declineBlock": "Decline & Block Request",
    "acceptEnterPin": "Accept & Enter UPI PIN",
    "upiPinTrapWarn": "Trap! Scammers use 'Receive Money' requests to steal money when you enter your PIN.",
    "upiTrapDeclined": "Request declined & blocked ✓",
    "upiRuleTitle": "Golden UPI Rule",
    "upiRuleBody": "You NEVER enter your UPI PIN or scan a QR code to receive money.",
    "soundFeedback": "Sound & Haptic Feedback",
    "soundOn": "Sound: ON",
    "soundMuted": "Sound: MUTED",
    "bankPortalTitle": "Net Banking Security Portal",
    "verifiedBank": "Verified Bank Portal",
    "officialBankUrl": "https://netbanking.safe-bank.gov.in 🔒",
    "fakeBankUrl": "http://sbi-kyc-urgent-verification.xyz ⚠️",
    "phishingWarn": "Warning! Phishing clone site detected without encryption padlock.",
    "sampleUserIdLabel": "Sample User ID:",
    "enterSafeId": "senior77",
    "passwordNoSaveNotice": "Never save banking credentials or passwords on shared devices.",
    "loginSafelyBtn": "Login Safely (Demo)",
    "otpPhoneWarn": "Bank 2FA Rule: Your bank will NEVER ask for this OTP over a telephone call.",
    "logOutSafelyBtn": "Log Out Safely",
    "loggedOutSafeToast": "Logged out safely ✓",
    "fakeWifiRogue": "Free_Railway_WiFi_NO_PASSWORD",
    "fakeWifiRogueSub": "Open · Unencrypted · Anyone can intercept data",
    "fakeWifiCardTrap": "Mall_Free_Enter_CardDetails",
    "fakeWifiCardTrapSub": "Demands Credit Card or Banking details to connect ⚠️",
    "verifiedWifi": "Metro_Official_Secure_WiFi 🔒",
    "verifiedWifiSub": "Encrypted with WPA3 Password Protection",
    "avoidFakeWifiBtn": "Avoid & Disconnect Unsafe Wi-Fi",
    "avoidedFakeWifiToast": "Rogue Wi-Fi avoided & disconnected ✓",
    "publicWifiRule": "Golden Rule: Never open banking apps or type passwords on open unencrypted public Wi-Fi.",
    "connectedSecureWifiToast": "Connected to verified secure Wi-Fi ✓",
    "doneBadge": "Done",
    "officialBankDesc": "Official Gov / RBI verified net-banking domain",
    "urgentKycSample": "Urgent KYC Update - Click Here",
    "unsecuredHttpSample": "Unsecured HTTP link sent via SMS",
    "verifiedPortalToast": "✓ Official Portal Verified",
    "sslProtectedLabel": "256-bit SSL Protected",
    "twoFaSafetyTitle": "2FA Login Safety",
    "nearbyWifiLabel": "Nearby Wi-Fi Networks",
    "openWifiTag": "Open",
    "suspiciousHotspotTitle": "Suspicious Hotspot Alert",
    "suspiciousHotspotDesc": "Unsecured public Wi-Fi can spy on your data or fake banking sites.",
    "safeWifiRuleTitle": "Safe Wi-Fi Rule"
  },
  "kn": {
    "settings": "ಸೆಟ್ಟಿಂಗ್ಸ್",
    "wifi": "ವೈ-ಫೈ",
    "bluetooth": "ಬ್ಲೂಟೂತ್",
    "display": "ಡಿಸ್ಪ್ಲೇ",
    "sound": "ಧ್ವನಿ",
    "connect": "ಸಂಪರ್ಕಿಸಿ",
    "cancel": "ರದ್ದುಮಾಡಿ",
    "connectedTo": "HomeNet ಗೆ ಸಂಪರ್ಕವಾಗಿದೆ ✓",
    "contacts": "ಕಾಂಟ್ಯಾಕ್ಟ್ಸ್",
    "addContact": "ಸಂಪರ್ಕ ಸೇರಿಸಿ",
    "newContact": "ಹೊಸ ಸಂಪರ್ಕ",
    "name": "ಹೆಸರು",
    "number": "ಫೋನ್ ಸಂಖ್ಯೆ",
    "save": "ಉಳಿಸಿ",
    "savedMsg": "ಸಂಪರ್ಕ ಉಳಿಸಲಾಗಿದೆ: Alex ✓",
    "phone": "ಫೋನ್",
    "call": "ಕರೆ",
    "calling": "Daughter ಗೆ ಕರೆ ಮಾಡಲಾಗುತ್ತಿದೆ… (ಮಾದರಿ)",
    "whatsapp": "ವಾಟ್ಸಾಪ್",
    "typeMsg": "ಸಂದೇಶ ಬರೆಯಿರಿ",
    "send": "ಕಳುಹಿಸಿ",
    "sentMsg": "ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ ✓✓",
    "photos": "ಫೋಟೋಗಳು",
    "photoSent": "ಫೋಟೋ ಕಳುಹಿಸಲಾಗಿದೆ ✓",
    "attach": "ಅಟ್ಯಾಚ್",
    "voiceCall": "ಧ್ವನಿ ಕರೆ",
    "videoCall": "ವೀಡಿಯೊ ಕರೆ",
    "videoCalling": "Daughter ಗೆ ವೀಡಿಯೊ ಕರೆ… (ಮಾದರಿ)",
    "maps": "ಮ್ಯಾಪ್ಸ್",
    "searchHere": "ಇಲ್ಲಿ ಹುಡುಕಿ",
    "directions": "ದಾರಿ ಸೂಚನೆ",
    "route": "ಮಾದರಿ ದಾರಿ: ನಡೆದು 12 ನಿಮಿಷ",
    "share": "ಹಂಚಿಕೊಳ್ಳಿ",
    "saveP": "ಉಳಿಸಿ",
    "browser": "ಬ್ರೌಸರ್",
    "search": "ಹುಡುಕಿ",
    "searchBar": "ಹುಡುಕಿ ಅಥವಾ ವಿಳಾಸ ಬರೆಯಿರಿ",
    "results": "ಇಂದು: 28°C, ಬಿಸಿಲು (ಮಾದರಿ ಫಲಿತಾಂಶ)",
    "messages": "ಸಂದೇಶಗಳು",
    "report": "ಸಂದೇಹಾಸ್ಪದ ಎಂದು ವರದಿ ಮಾಡಿ",
    "reported": "ವರದಿ ಮಾಡಲಾಗಿದೆ ✓",
    "openLink": "ಲಿಂಕ್ ತೆರೆಯಿರಿ",
    "replyOtp": "OTP ಯೊಂದಿಗೆ ಉತ್ತರಿಸಿ",
    "pay": "ಪಾವತಿ (ಮಾದರಿ)",
    "payTo": "ಇವರಿಗೆ ಪಾವತಿ",
    "amount": "ಮೊತ್ತ",
    "review": "ಪರಿಶೀಲಿಸಿ",
    "payDemo": "ಮಾದರಿ ಪಾವತಿ",
    "noMoney": "ಹಣ ವರ್ಗಾವಣೆ ಆಗುವುದಿಲ್ಲ. ಇದು ಅಭ್ಯಾಸ ಮಾತ್ರ.",
    "enterPin": "UPI PIN ನಮೂದಿಸಿ",
    "understand": "ಅರ್ಥವಾಯಿತು",
    "camera": "ಕ್ಯಾಮೆರಾ",
    "clock": "ಗಡಿಯಾರ",
    "smsPrize": "ನೀವು ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ! ಈ ಲಿಂಕ್ ಒತ್ತಿ",
    "smsOtp": "ನಿಮ್ಮ OTP 4821. ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.",
    "smsMom": "ರಾತ್ರಿ 8 ಗಂಟೆಗೆ ಊಟಕ್ಕೆ ಮನೆಗೆ ಬನ್ನಿ.",
    "reminderT": "ನೆನಪಿಡಿ",
    "reminderB": "OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.",
    "pinWarn": "ಇಲ್ಲಿ UPI PIN ಟೈಪ್ ಮಾಡಬೇಡಿ. ಇದು ಅಭ್ಯಾಸ ಮಾತ್ರ.",
    "linkWarn": "ಬಹುಮಾನ ಸಂದೇಶಗಳಲ್ಲಿನ ಲಿಂಕ್ ಎಂದಿಗೂ ತೆರೆಯಬೇಡಿ!",
    "otpWarn": "OTP ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ!",
    "safeMsg": "ಇದು ಸಾಮಾನ್ಯ ಸಂದೇಶ. ಬಹುಮಾನದ ಸಂದೇಶ ಹುಡುಕಿ.",
    "pBack": "ಹಿಂದೆ",
    "pNext": "ಮುಂದೆ",
    "pFinish": "ಮುಗಿಸಿ",
    "pRestart": "ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ",
    "pExit": "ನಿರ್ಗಮಿಸಿ",
    "pStepDone": "ಹಂತ ಮುಗಿಯಿತು! ‘ಮುಂದೆ’ ಒತ್ತಿ.",
    "pDoStep": "ಮೊದಲು ಫೋನ್‌ನಲ್ಲಿ ಈ ಹಂತ ಮಾಡಿ.",
    "pTapHint": "ಫೋನ್‌ನಲ್ಲಿ ಸರಿಯಾದ ಜಾಗವನ್ನು ಒತ್ತಿ.",
    "pListen": "ಈ ಹಂತ ಕೇಳಿ",
    "pCount": "ಅಭ್ಯಾಸಗಳು ಮುಗಿದಿವೆ",
    "pAllDone": "ಎಲ್ಲಾ 14 ಅಭ್ಯಾಸಗಳು ಮುಗಿದಿವೆ. ಅದ್ಭುತ!",
    "pTypeTip": "ನೀಲಿ ಪದವನ್ನು ಒತ್ತಿ ಟೈಪ್ ಮಾಡಿ.",
    "difficulty": "ಕಷ್ಟದ ಮಟ್ಟ",
    "levelAll": "ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳು",
    "levelBeginner": "ಆರಂಭಿಕ",
    "levelIntermediate": "ಮಧ್ಯಮ",
    "levelAdvanced": "ಮುನ್ನಡೆದ",
    "incomingScamCall": "ಒಳಬರುವ ಕರೆ · ಸಂಶಯಾಸ್ಪದ",
    "unknownCaller": "ಅಪರಿಚಿತ KYC ಅಧಿಕಾರಿ",
    "callerQuote": "\"ನಿಮ್ಮ ಬ್ಯಾಂಕ್ KYC ಮುಗಿದಿದೆ! ಈಗಲೇ OTP ಹೇಳಿ, ಇಲ್ಲದಿದ್ದರೆ ಖಾತೆ ಬಂದ್ ಆಗುತ್ತದೆ.\"",
    "callerAudioScript": "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ KYC ವಿಭಾಗದಿಂದ ಕರೆ ಮಾಡುತ್ತಿದ್ದೇನೆ. ನಿಮ್ಮ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುವ ಮೊದಲು ಈಗಲೇ 6 ಅಂಕಿಯ OTP ಹೇಳಿ.",
    "listenCaller": "ಕರೆ ಕೇಳಿ",
    "callerHeard": "ವಂಚನೆ ಕರೆ ಕೇಳಲಾಗಿದೆ ✓",
    "hangUpBlock": "ಕರೆ ಕಟ್ ಮಾಡಿ & ಬ್ಲಾಕ್",
    "blockedToast": "ಕರೆ ಕಟ್ ಮತ್ತು ಬ್ಲಾಕ್ ಆಗಿದೆ ✓",
    "callCardNum": "ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ",
    "callBackUnknown": "ಅಪರಿಚಿತ ಸಂಖ್ಯೆಗೆ ಮತ್ತೆ ಕರೆ ಮಾಡಿ",
    "scamCallbackWarn": "ಇಂತಹ ಅಪರಿಚಿತ ಸಂಖ್ಯೆಗೆ ಎಂದಿಗೂ ಮರು-ಕರೆ ಮಾಡಬೇಡಿ!",
    "upiTrapTitle": "ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ವಿನಂತಿ",
    "upiTrapMsg": "Reward Desk ನಿಮಗೆ ₹5,000 ಕಳುಹಿಸಲು ಬಯಸುತ್ತದೆ",
    "upiTrapSub": "₹5,000 ಪಡೆಯಲು ಈಗಲೇ UPI PIN ಹಾಕಿ",
    "declineBlock": "ನಿರಾಕರಿಸಿ & ಬ್ಲಾಕ್ ಮಾಡಿ",
    "acceptEnterPin": "ಒಪ್ಪಿ & UPI PIN ಹಾಕಿ",
    "upiPinTrapWarn": "ಬಲೆ! ನೀವು PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಟ್ ಆಗುತ್ತದೆ.",
    "upiTrapDeclined": "ವಿನಂತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ ✓",
    "upiRuleTitle": "UPI ಚಿನ್ನದ ನಿಯಮ",
    "upiRuleBody": "ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ UPI PIN ಹಾಕಬೇಕಾಗಿಲ್ಲ ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಕಾಗಿಲ್ಲ.",
    "soundFeedback": "ಧ್ವನಿ ಮತ್ತು ಸ್ಪರ್ಶ ಪ್ರತಿಕ್ರಿಯೆ",
    "soundOn": "ಧ್ವನಿ: ಚಾಲು",
    "soundMuted": "ಧ್ವನಿ: ಮ್ಯೂಟ್",
    "bankPortalTitle": "ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್ ಭದ್ರತಾ ಪೋರ್ಟಲ್",
    "verifiedBank": "ದೃಢೀಕೃತ ಬ್ಯಾಂಕ್ ಪೋರ್ಟಲ್",
    "officialBankUrl": "https://netbanking.safe-bank.gov.in 🔒",
    "fakeBankUrl": "http://sbi-kyc-urgent-verification.xyz ⚠️",
    "phishingWarn": "ಎಚ್ಚರಿಕೆ! ಪ್ಯಾಡ್‌ಲಾಕ್ ಇಲ್ಲದ ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ಪತ್ತೆಯಾಗಿದೆ.",
    "sampleUserIdLabel": "ಮಾದರಿ ಯೂಸರ್ ಐಡಿ:",
    "enterSafeId": "senior77",
    "passwordNoSaveNotice": "ಸಾರ್ವಜನಿಕ ಸಾಧನಗಳಲ್ಲಿ ಪಾಸ್‌ವರ್ಡ್ ಎಂದಿಗೂ ಸೇವ್ ಮಾಡಬೇಡಿ.",
    "loginSafelyBtn": "ಸುರಕ್ಷಿತವಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ (ಮಾದರಿ)",
    "otpPhoneWarn": "ಬ್ಯಾಂಕ್ ನಿಯಮ: ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ ಕರೆಯಲ್ಲಿ OTP ಕೇಳುವುದಿಲ್ಲ.",
    "logOutSafelyBtn": "ಸುರಕ್ಷಿತವಾಗಿ ಲಾಗೌಟ್ ಮಾಡಿ",
    "loggedOutSafeToast": "ಸುರಕ್ಷಿತವಾಗಿ ಲಾಗೌಟ್ ಆಗಿದೆ ✓",
    "fakeWifiRogue": "Free_Railway_WiFi_NO_PASSWORD",
    "fakeWifiRogueSub": "ತೆರೆದ ನೆಟ್‌ವರ್ಕ್ · ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಇಲ್ಲ",
    "fakeWifiCardTrap": "Mall_Free_Enter_CardDetails",
    "fakeWifiCardTrapSub": "ಸಂಪರ್ಕಿಸಲು ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ವಿವರ ಕೇಳುತ್ತದೆ ⚠️",
    "verifiedWifi": "Metro_Official_Secure_WiFi 🔒",
    "verifiedWifiSub": "WPA3 ಪಾಸ್‌ವರ್ಡ್‌ನೊಂದಿಗೆ ಸುರಕ್ಷಿತ",
    "avoidFakeWifiBtn": "ಅಸುರಕ್ಷಿತ ವೈ-ಫೈ ತಪ್ಪಿಸಿ",
    "avoidedFakeWifiToast": "ನಕಲಿ ವೈ-ಫೈ ತಪ್ಪಿಸಿ ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಲಾಗಿದೆ ✓",
    "publicWifiRule": "ಮುಖ್ಯ ನಿಯಮ: ಸಾರ್ವಜನಿಕ ಅಸುರಕ್ಷಿತ ವೈ-ಫೈನಲ್ಲಿ ಬ್ಯಾಂಕಿಂಗ್ ಮಾಡಬೇಡಿ.",
    "connectedSecureWifiToast": "ಸುರಕ್ಷಿತ ಅಧಿಕೃತ ವೈ-ಫೈಗೆ ಸಂಪರ್ಕವಾಗಿದೆ ✓",
    "doneBadge": "ಮುಗಿದಿದೆ",
    "officialBankDesc": "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ / RBI ದೃಢೀಕೃತ ಡೊಮೇನ್",
    "urgentKycSample": "ತುರ್ತು KYC ಅಪ್‌ಡೇಟ್ - ಇಲ್ಲಿ ಒತ್ತಿ",
    "unsecuredHttpSample": "SMS ಮೂಲಕ ಬಂದ ಅಸುರಕ್ಷಿತ HTTP ಲಿಂಕ್",
    "verifiedPortalToast": "✓ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ದೃಢೀಕೃತವಾಗಿದೆ",
    "sslProtectedLabel": "256-ಬಿಟ್ SSL ಸುರಕ್ಷಿತ",
    "twoFaSafetyTitle": "2FA ಲಾಗಿನ್ ಸುರಕ್ಷತೆ",
    "nearbyWifiLabel": "ಹತ್ತಿರದ ವೈ-ಫೈ ನೆಟ್‌ವರ್ಕ್‌ಗಳು",
    "openWifiTag": "ತೆರೆದಿದೆ",
    "suspiciousHotspotTitle": "ಸಂಶಯಾಸ್ಪದ ಹಾಟ್‌ಸ್ಪಾಟ್ ಎಚ್ಚರಿಕೆ",
    "suspiciousHotspotDesc": "ಅಸುರಕ್ಷಿತ ಸಾರ್ವಜನಿಕ ವೈ-ಫೈ ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಕದಿಯಬಹುದು.",
    "safeWifiRuleTitle": "ಸುರಕ್ಷಿತ ವೈ-ಫೈ ನಿಯಮ"
  },
  "ta": {
    "settings": "அமைப்புகள்",
    "wifi": "வைஃபை",
    "bluetooth": "புளூடூத்",
    "display": "திரை",
    "sound": "ஒலி",
    "connect": "இணைக்க",
    "cancel": "ரத்து",
    "connectedTo": "HomeNet-உடன் இணைந்தது ✓",
    "contacts": "தொடர்புகள்",
    "addContact": "தொடர்பைச் சேர்",
    "newContact": "புதிய தொடர்பு",
    "name": "பெயர்",
    "number": "தொலைபேசி எண்",
    "save": "சேமி",
    "savedMsg": "தொடர்பு சேமிக்கப்பட்டது: Alex ✓",
    "phone": "தொலைபேசி",
    "call": "அழைப்பு",
    "calling": "Daughter-ஐ அழைக்கிறது… (மாதிரி)",
    "whatsapp": "வாட்ஸ்அப்",
    "typeMsg": "செய்தி எழுதுங்கள்",
    "send": "அனுப்பு",
    "sentMsg": "செய்தி அனுப்பப்பட்டது ✓✓",
    "photos": "புகைப்படங்கள்",
    "photoSent": "புகைப்படம் அனுப்பப்பட்டது ✓",
    "attach": "இணைப்பு",
    "voiceCall": "குரல் அழைப்பு",
    "videoCall": "வீடியோ அழைப்பு",
    "videoCalling": "Daughter-க்கு வீடியோ அழைப்பு… (மாதிரி)",
    "maps": "Maps",
    "searchHere": "இங்கே தேடுங்கள்",
    "directions": "வழிகள்",
    "route": "மாதிரி வழி: நடந்து 12 நிமிடம்",
    "share": "பகிர்",
    "saveP": "சேமி",
    "browser": "உலாவி",
    "search": "தேடு",
    "searchBar": "தேடுங்கள் அல்லது முகவரி எழுதுங்கள்",
    "results": "இன்று: 28°C, வெயில் (மாதிரி முடிவு)",
    "messages": "செய்திகள்",
    "report": "சந்தேகமானது என்று புகாரளி",
    "reported": "புகாரளிக்கப்பட்டது ✓",
    "openLink": "இணைப்பைத் திற",
    "replyOtp": "OTP அனுப்பிப் பதிலளி",
    "pay": "பணம் செலுத்து (மாதிரி)",
    "payTo": "பெறுநர்",
    "amount": "தொகை",
    "review": "சரிபார்",
    "payDemo": "மாதிரி பரிவர்த்தனை",
    "noMoney": "பணம் செல்லாது. இது பயிற்சி மட்டுமே.",
    "enterPin": "UPI PIN உள்ளிடு",
    "understand": "புரிந்தது",
    "camera": "கேமரா",
    "clock": "கடிகாரம்",
    "smsPrize": "பரிசு வென்றீர்கள்! இந்த இணைப்பைத் தொடவும்",
    "smsOtp": "உங்கள் OTP 4821. யாரிடமும் சொல்லாதீர்கள்.",
    "smsMom": "இரவு 8 மணிக்கு சாப்பிட வீட்டுக்கு வாருங்கள்.",
    "reminderT": "நினைவில் கொள்ளுங்கள்",
    "reminderB": "OTP, PIN அல்லது கடவுச்சொல்லை யாரிடமும் பகிராதீர்கள்.",
    "pinWarn": "இங்கே UPI PIN-ஐ உள்ளிடாதீர்கள். இது பயிற்சி மட்டுமே.",
    "linkWarn": "பரிசு செய்திகளில் வரும் இணைப்புகளைத் திறக்காதீர்கள்!",
    "otpWarn": "OTP-ஐ ஒருபோதும் பகிராதீர்கள்!",
    "safeMsg": "இது சாதாரண செய்தி. பரிசு செய்தியைக் கண்டுபிடியுங்கள்.",
    "pBack": "பின்",
    "pNext": "அடுத்து",
    "pFinish": "முடி",
    "pRestart": "மீண்டும் தொடங்கு",
    "pExit": "வெளியேறு",
    "pStepDone": "படி முடிந்தது! ‘அடுத்து’ தொடவும்.",
    "pDoStep": "முதலில் போனில் இந்தப் படியைச் செய்யுங்கள்.",
    "pTapHint": "போனில் சரியான இடத்தைத் தொடுங்கள்.",
    "pListen": "இந்தப் படியைக் கேளுங்கள்",
    "pCount": "பயிற்சிகள் முடிந்தன",
    "pAllDone": "அனைத்து 14 பயிற்சிகளும் முடிந்தன. அருமை!",
    "pTypeTip": "நீல நிற சொல்லைத் தொட்டு எழுதுங்கள்.",
    "difficulty": "சிரம நிலை",
    "levelAll": "அனைத்து செயல்பாடுகள்",
    "levelBeginner": "தொடக்க நிலை",
    "levelIntermediate": "இடைநிலை",
    "levelAdvanced": "மேம்பட்ட",
    "incomingScamCall": "வரும் அழைப்பு · சந்தேகம்",
    "unknownCaller": "தெரியாத KYC அதிகாரி",
    "callerQuote": "\"உங்கள் வங்கி KYC முடிந்துவிட்டது! உடனே 6 இலக்க OTP சொல்லுங்கள், இல்லையென்றால் கணக்கு மூடப்படும்.\"",
    "callerAudioScript": "வணக்கம், வங்கி KYC பிரிவிலிருந்து பேசுகிறேன். கணக்கு முடக்கப்படாமல் இருக்க உடனே 6 இலக்க OTP சொல்லுங்கள்.",
    "listenCaller": "அழைப்பைக் கேள்",
    "callerHeard": "மோசடிப் பேச்சு கேட்கப்பட்டது ✓",
    "hangUpBlock": "துண்டித்து பிளாக் செய்",
    "blockedToast": "அழைப்பு துண்டிக்கப்பட்டது ✓",
    "callCardNum": "வங்கி அட்டை எண்ணுக்கு அழைக்கவும்",
    "callBackUnknown": "தெரியாத எண்ணுக்குத் திரும்ப அழைக்க",
    "scamCallbackWarn": "சந்தேகமான KYC எண்களுக்குத் திரும்ப அழைக்காதீர்கள்!",
    "upiTrapTitle": "கேஷ்பேக் கோரிக்கை",
    "upiTrapMsg": "Reward Desk உங்களுக்கு ₹5,000 அனுப்ப விரும்புகிறது",
    "upiTrapSub": "₹5,000 பெற உங்கள் UPI PIN-ஐ உள்ளிடவும்",
    "declineBlock": "நிராகரி & பிளாக் செய்",
    "acceptEnterPin": "ஏற்றுக்கொண்டு UPI PIN போடு",
    "upiPinTrapWarn": "வலை! பணம் பெற PIN போட்டால் உங்கள் பணம் பறிபோகும்.",
    "upiTrapDeclined": "கோரிக்கை நிராகரிக்கப்பட்டது ✓",
    "upiRuleTitle": "UPI தங்க விதி",
    "upiRuleBody": "பணம் பெற எப்போதும் UPI PIN போடவோ QR ஸ்கேன் செய்யவோ தேவையில்லை.",
    "soundFeedback": "ஒலி & தொடுதல் பின்னூட்டம்",
    "soundOn": "ஒலி: ஆன்",
    "soundMuted": "ஒலி: மியூட்",
    "bankPortalTitle": "நெட் பேங்கிங் பாதுகாப்பு தளம்",
    "verifiedBank": "உறுதிப்படுத்தப்பட்ட வங்கி தளம்",
    "officialBankUrl": "https://netbanking.safe-bank.gov.in 🔒",
    "fakeBankUrl": "http://sbi-kyc-urgent-verification.xyz ⚠️",
    "phishingWarn": "எச்சரிக்கை! போலி வங்கி இணையதளம் கண்டறியப்பட்டது.",
    "sampleUserIdLabel": "மாதிரி பயனர் ஐடி:",
    "enterSafeId": "senior77",
    "passwordNoSaveNotice": "பொது சாதனங்களில் கடவுச்சொல்லை ஒருபோதும் சேமிக்காதீர்கள்.",
    "loginSafelyBtn": "பாதுகாப்பாக உள்நுழைக (மாதிரி)",
    "otpPhoneWarn": "வங்கி விதி: வங்கிகள் போனில் OTP கேட்காது.",
    "logOutSafelyBtn": "பாதுகாப்பாக வெளியேறுக",
    "loggedOutSafeToast": "பாதுகாப்பாக வெளியேறியது ✓",
    "fakeWifiRogue": "Free_Railway_WiFi_NO_PASSWORD",
    "fakeWifiRogueSub": "பாதுகாப்பற்ற திறந்த வைஃபை",
    "fakeWifiCardTrap": "Mall_Free_Enter_CardDetails",
    "fakeWifiCardTrapSub": "இணைய அட்டை விவரம் கேட்கிறது ⚠️",
    "verifiedWifi": "Metro_Official_Secure_WiFi 🔒",
    "verifiedWifiSub": "WPA3 கடவுச்சொல் மூலம் பாதுகாக்கப்பட்டது",
    "avoidFakeWifiBtn": "பாதுகாப்பற்ற வைஃபையை விலக்கு",
    "avoidedFakeWifiToast": "போலி வைஃபை தவிர்க்கப்பட்டது ✓",
    "publicWifiRule": "தங்க விதி: திறந்த பொது வைஃபையில் வங்கிச் சேவையைப் பயன்படுத்தாதீர்கள்.",
    "connectedSecureWifiToast": "பாதுகாப்பான வைஃபையுடன் இணைந்தது ✓",
    "doneBadge": "முடிந்தது",
    "officialBankDesc": "அதிகாரப்பூர்வ வங்கி / RBI சரிபார்க்கப்பட்ட தளம்",
    "urgentKycSample": "அவசர KYC புதுப்பிப்பு - இங்கே தொடவும்",
    "unsecuredHttpSample": "SMS வழியாக வந்த பாதுகாப்பற்ற HTTP இணைப்பு",
    "verifiedPortalToast": "✓ அதிகாரப்பூர்வ தளம் உறுதி",
    "sslProtectedLabel": "256-பிட் SSL பாதுகாப்பு",
    "twoFaSafetyTitle": "2FA உள்நுழைவு பாதுகாப்பு",
    "nearbyWifiLabel": "அருகிலுள்ள வைஃபை நெட்வொர்க்குகள்",
    "openWifiTag": "திறந்தது",
    "suspiciousHotspotTitle": "சந்தேக ஹாட்ஸ்பாட் எச்சரிக்கை",
    "suspiciousHotspotDesc": "பாதுகாப்பற்ற பொது வைஃபை உங்கள் தரவைக் கண்காணிக்கலாம்.",
    "safeWifiRuleTitle": "பாதுகாப்பான வைஃபை விதி"
  },
  "hi": {
    "settings": "सेटिंग्स",
    "wifi": "वाई-फ़ाई",
    "bluetooth": "ब्लूटूथ",
    "display": "डिस्प्ले",
    "sound": "आवाज़",
    "connect": "कनेक्ट",
    "cancel": "रद्द करें",
    "connectedTo": "HomeNet से जुड़ गया ✓",
    "contacts": "संपर्क",
    "addContact": "संपर्क जोड़ें",
    "newContact": "नया संपर्क",
    "name": "नाम",
    "number": "फ़ोन नंबर",
    "save": "सेव करें",
    "savedMsg": "संपर्क सेव हुआ: Alex ✓",
    "phone": "फ़ोन",
    "call": "कॉल",
    "calling": "Daughter को कॉल हो रही है… (नमूना)",
    "whatsapp": "व्हाट्सऐप",
    "typeMsg": "संदेश लिखें",
    "send": "भेजें",
    "sentMsg": "संदेश भेजा गया ✓✓",
    "photos": "फ़ोटो",
    "photoSent": "फ़ोटो भेजी गई ✓",
    "attach": "अटैचमेंट",
    "voiceCall": "वॉइस कॉल",
    "videoCall": "वीडियो कॉल",
    "videoCalling": "Daughter को वीडियो कॉल… (नमूना)",
    "maps": "मैप्स",
    "searchHere": "यहाँ खोजें",
    "directions": "दिशा-निर्देश",
    "route": "नमूना रास्ता: पैदल 12 मिनट",
    "share": "शेयर करें",
    "saveP": "सेव करें",
    "browser": "ब्राउज़र",
    "search": "खोजें",
    "searchBar": "खोजें या पता लिखें",
    "results": "आज: 28°C, धूप (नमूना परिणाम)",
    "messages": "संदेश",
    "report": "संदिग्ध के रूप में रिपोर्ट करें",
    "reported": "रिपोर्ट हो गई ✓",
    "openLink": "लिंक खोलें",
    "replyOtp": "OTP भेजकर जवाब दें",
    "pay": "भुगतान (डेमो)",
    "payTo": "किसे भुगतान",
    "amount": "राशि",
    "review": "जाँचें",
    "payDemo": "डेमो भुगतान",
    "noMoney": "कोई पैसा नहीं जाएगा। यह सिर्फ़ अभ्यास है।",
    "enterPin": "UPI पिन डालें",
    "understand": "समझ गया",
    "camera": "कैमरा",
    "clock": "घड़ी",
    "smsPrize": "आपने इनाम जीता! इस लिंक पर क्लिक करें",
    "smsOtp": "आपका OTP 4821 है। किसी को न बताएँ।",
    "smsMom": "रात 8 बजे खाने के लिए घर आ जाओ।",
    "reminderT": "याद रखें",
    "reminderB": "OTP, पिन या पासवर्ड किसी को न बताएँ।",
    "pinWarn": "यहाँ UPI पिन न डालें। यह सिर्फ़ अभ्यास है।",
    "linkWarn": "इनाम वाले संदेश का लिंक कभी न खोलें!",
    "otpWarn": "OTP कभी साझा न करें!",
    "safeMsg": "यह सामान्य संदेश है। इनाम वाला संदेश ढूँढें।",
    "pBack": "पीछे",
    "pNext": "आगे",
    "pFinish": "पूरा करें",
    "pRestart": "फिर से शुरू करें",
    "pExit": "बाहर निकलें",
    "pStepDone": "कदम पूरा! ‘आगे’ दबाएँ।",
    "pDoStep": "पहले फ़ोन पर यह कदम करें।",
    "pTapHint": "फ़ोन पर सही जगह टैप करें।",
    "pListen": "यह कदम सुनें",
    "pCount": "अभ्यास पूरे",
    "pAllDone": "सभी 14 अभ्यास पूरे हुए। शाबाश!",
    "pTypeTip": "नीले शब्द पर टैप करके लिखें।",
    "difficulty": "कठिनाई",
    "levelAll": "सभी गतिविधियाँ",
    "levelBeginner": "शुरुआती",
    "levelIntermediate": "मध्यम",
    "levelAdvanced": "उन्नत",
    "incomingScamCall": "आने वाली कॉल · संदिग्ध स्पैम",
    "unknownCaller": "अनजान KYC अधिकारी",
    "callerQuote": "\"आपके बैंक की KYC बंद होने वाली है! अभी 6 अंकों का OTP बताइए वरना खाता बंद होगा।\"",
    "callerAudioScript": "नमस्ते, मैं आपके बैंक के KYC विभाग से बोल रहा हूँ। आपका खाता 10 मिनट में बंद हो जाएगा, कृपया अभी अपना 6 अंकों का OTP बताएँ।",
    "listenCaller": "कॉलर की बात सुनें",
    "callerHeard": "स्कैम कॉल सुना ✓",
    "hangUpBlock": "कॉल काटें व ब्लॉक करें",
    "blockedToast": "कॉल कटी और नंबर ब्लॉक ✓",
    "callCardNum": "बैंक कार्ड पर छपे नंबर पर कॉल करें",
    "callBackUnknown": "अनजान नंबर पर वापस कॉल करें",
    "scamCallbackWarn": "ऐसे संदिग्ध अनजान नंबरों पर कभी वापस कॉल न करें!",
    "upiTrapTitle": "कैशबैक कलेक्ट अनुरोध",
    "upiTrapMsg": "Reward Desk आपको ₹5,000 भेजना चाहता है",
    "upiTrapSub": "₹5,000 तुरंत पाने के लिए अपना UPI पिन डालें",
    "declineBlock": "अस्वीकार करें व ब्लॉक",
    "acceptEnterPin": "स्वीकार करें व UPI पिन डालें",
    "upiPinTrapWarn": "सावधान! पैसे पाने के लिए पिन डालने पर आपके खाते से पैसे कट जाएँगे।",
    "upiTrapDeclined": "अनुरोध अस्वीकार व ब्लॉक ✓",
    "upiRuleTitle": "सुनहरा UPI नियम",
    "upiRuleBody": "पैसे प्राप्त करने के लिए आपको कभी UPI पिन नहीं डालना पड़ता।",
    "soundFeedback": "ऑडियो व स्पर्श फ़ीडबैक",
    "soundOn": "ध्वनि: चालू",
    "soundMuted": "ध्वनि: बंद",
    "bankPortalTitle": "नेट बैंकिंग सुरक्षा पोर्टल",
    "verifiedBank": "सत्यापित बैंक पोर्टल",
    "officialBankUrl": "https://netbanking.safe-bank.gov.in 🔒",
    "fakeBankUrl": "http://sbi-kyc-urgent-verification.xyz ⚠️",
    "phishingWarn": "सावधान! बिना ताले वाला फ़र्ज़ी बैंक लिंक पहचाना गया।",
    "sampleUserIdLabel": "नमूना यूज़र आईडी:",
    "enterSafeId": "senior77",
    "passwordNoSaveNotice": "सार्वजनिक डिवाइस पर पासवर्ड कभी सेव न करें।",
    "loginSafelyBtn": "सुरक्षित लॉगिन करें (डेमो)",
    "otpPhoneWarn": "बैंक नियम: बैंक कभी कॉल पर OTP नहीं माँगता।",
    "logOutSafelyBtn": "सुरक्षित लॉगआउट करें",
    "loggedOutSafeToast": "सुरक्षित लॉगआउट संपन्न ✓",
    "fakeWifiRogue": "Free_Railway_WiFi_NO_PASSWORD",
    "fakeWifiRogueSub": "खुला नेटवर्क · एन्क्रिप्शन नहीं",
    "fakeWifiCardTrap": "Mall_Free_Enter_CardDetails",
    "fakeWifiCardTrapSub": "कनेक्ट करने के लिए कार्ड विवरण माँगता है ⚠️",
    "verifiedWifi": "Metro_Official_Secure_WiFi 🔒",
    "verifiedWifiSub": "WPA3 पासवर्ड से सुरक्षित",
    "avoidFakeWifiBtn": "असुरक्षित वाई-फ़ाई से बचें व हटें",
    "avoidedFakeWifiToast": "फ़र्ज़ी वाई-फ़ाई से बचकर डिस्कनेक्ट किया ✓",
    "publicWifiRule": "सुनहरा नियम: खुले सार्वजनिक वाई-फ़ाई पर कभी बैंकिंग न करें।",
    "connectedSecureWifiToast": "सुरक्षित सत्यापित वाई-फ़ाई से जुड़े ✓",
    "doneBadge": "पूर्ण",
    "officialBankDesc": "आधिकारिक बैंक / RBI सत्यापित डोमेन",
    "urgentKycSample": "तत्काल KYC अपडेट - यहाँ क्लिक करें",
    "unsecuredHttpSample": "SMS से आया असुरक्षित HTTP लिंक",
    "verifiedPortalToast": "✓ आधिकारिक पोर्टल सत्यापित",
    "sslProtectedLabel": "256-बिट SSL सुरक्षित",
    "twoFaSafetyTitle": "2FA लॉगिन सुरक्षा",
    "nearbyWifiLabel": "नज़दीकी वाई-फ़ाई नेटवर्क",
    "openWifiTag": "खुला",
    "suspiciousHotspotTitle": "संदिग्ध हॉटस्पॉट चेतावनी",
    "suspiciousHotspotDesc": "असुरक्षित सार्वजनिक वाई-फ़ाई आपका डेटा चुरा सकता है।",
    "safeWifiRuleTitle": "सुरक्षित वाई-फ़ाई नियम"
  }
};

export function pl(key: string, lang: Lang): string {
  return PL[lang]?.[key] || PL.en[key] || key;
}

export interface ScamGuideTopic {
  id: string;
  severity: "critical" | "high";
  title: string;
  description: string;
  redFlags: string[];
  howToStaySafe: string[];
  samplePrompt: string;
}

const SCAM_GUIDE_DATA: Record<Lang, ScamGuideTopic[]> = {
  en: [
    {
      id: "kyc-otp",
      severity: "critical",
      title: "1. Bank KYC, SIM Block & OTP Scams",
      description:
        "Scammers send urgent SMS or WhatsApp messages or call posing as your bank, RBI, or telecom provider. They claim your KYC has expired or your bank account/SIM will be blocked tonight unless you tap a fake link or read out a 6-digit OTP. That OTP actually authorizes them to register your account on their device or steal money.",
      redFlags: [
        "Urgent deadlines such as 'account suspended in 2 hours' or 'blocked today'.",
        "Asks for OTP, ATM PIN, CVV, Aadhaar/PAN, or net-banking password.",
        "Uses shortened links or domains like sbi-kyc-update.xyz instead of official bank domains.",
      ],
      howToStaySafe: [
        "Real banks never call or send links asking for OTP, PIN, or KYC verification.",
        "Always open your official bank app directly or call the helpline printed on the back of your card.",
      ],
      samplePrompt: "URGENT: Your SBI KYC is expired! Account will block tonight. Update now at http://sbi-kyc-update.xyz and share OTP.",
    },
    {
      id: "upi-qr",
      severity: "critical",
      title: "2. UPI Collect & 'Scan QR to Receive Money' Traps",
      description:
        "A fraudster pretends to be an online buyer, cashback agent, or refund officer. They send you a UPI Collect request or a QR code saying 'Scan this and enter your UPI PIN to receive ₹5,000'. In reality, UPI PIN and QR scanning are ONLY for sending money out—never for receiving money.",
      redFlags: [
        "Someone claims you must enter your UPI PIN or scan a QR code to receive a refund, prize, or payment.",
        "Collect notification reads 'Pay ₹5,000' or 'Approve mandate' instead of crediting money.",
        "Pressures you to approve quickly while they stay on the phone.",
      ],
      howToStaySafe: [
        "Remember the golden rule: receiving money NEVER requires typing your UPI PIN or scanning a QR.",
        "Decline and block unexpected Collect requests immediately inside your UPI app.",
      ],
      samplePrompt: "upi://collect?pa=cashbackdesk@ybl&pn=RewardRefund&am=5000",
    },
    {
      id: "apk-remote",
      severity: "critical",
      title: "3. Malicious APK Files & Screen-Sharing Apps",
      description:
        "Posing as customer care, courier support, or a government welfare team, attackers send an Android '.apk' file (like sbi-support.apk or pm-kisan.apk) over WhatsApp, or tell you to install AnyDesk/TeamViewer. Once installed, these apps read incoming SMS OTPs silently and mirror your phone screen so scammers can transfer funds.",
      redFlags: [
        "Anyone sending an '.apk' installer file via WhatsApp, SMS, or Telegram instead of Google Play Store.",
        "Requests to grant SMS, Accessibility, or Draw-Over-Apps permissions.",
        "Asking you to share a 9-digit screen-share code from AnyDesk, TeamViewer, or QuickSupport.",
      ],
      howToStaySafe: [
        "Never install apps from WhatsApp links or unknown websites—only use official Google Play Store / Apple App Store.",
        "Check suspicious '.apk' files with SilverClick's static APK checker; it inspects safely without installing.",
      ],
      samplePrompt: "Install customer-support.apk or AnyDesk and share the 9-digit code for instant bank refund.",
    },
    {
      id: "digital-arrest",
      severity: "critical",
      title: "4. 'Digital Arrest' & Police / Customs Impersonation",
      description:
        "Scammers call from foreign VoIP numbers (+92, +855, etc.) or video call wearing fake police uniforms. They fabricate a story about an illegal courier parcel, drugs, or money-laundering case linked to your Aadhaar, claiming you are under 'Digital Arrest' and must transfer money to a 'government verification account' to prove innocence.",
      redFlags: [
        "Video calls claiming 'Digital Arrest', secret RBI custody, or threatening immediate arrest unless you stay on camera.",
        "Calls coming from foreign country codes pretending to be Indian CBI, Police, or Customs.",
        "Demands to transfer your savings into a 'safe audit account' for verification.",
      ],
      howToStaySafe: [
        "Indian Police, CBI, and courts NEVER conduct 'Digital Arrest' or ask for money over video calls.",
        "Hang up immediately, talk to a family member, and report the caller at 1930 or cybercrime.gov.in.",
      ],
      samplePrompt: "CBI Digital Arrest Notice: Illegal parcel found on your Aadhaar. Call +923001234567 and transfer verification deposit immediately.",
    },
    {
      id: "prize-fee",
      severity: "high",
      title: "5. Lottery, Cashback & Advance-Fee Scams",
      description:
        "You receive a message congratulating you on winning a lottery, KBC prize, shopping reward, or pension bonus you never entered. To claim the big payout, they ask for a 'small registration fee, GST, or processing charge' first—and then keep inventing extra fees until your money is gone.",
      redFlags: [
        "Congratulations for a contest, raffle, or cashback you never entered.",
        "Requires paying an upfront 'processing fee', 'tax', or 'gift card' before receiving money.",
        "Links ending in suspicious domains like .xyz, .top, or .click.",
      ],
      howToStaySafe: [
        "A real prize or government grant never requires paying money upfront to receive it.",
        "Never pay 'verification fees' or share bank account details on prize links.",
      ],
      samplePrompt: "Congratulations! You won Rs 50,000 bonus prize. Pay Rs 499 processing fee at https://rewards-claim.top/claim",
    },
    {
      id: "phishing-bill",
      severity: "high",
      title: "6. Lookalike Websites & Electricity / Utility Disconnection Scams",
      description:
        "Fraudsters mimic trusted banking portals or electricity boards using lookalike domain spellings (for example, 'onlinesbl.com' replacing 'i' with 'l') or urgent SMS warnings that your power will be cut at 9:30 PM tonight unless you call a personal mobile number or pay on an unverified link.",
      redFlags: [
        "Domain spelling looks slightly off (e.g., extra hyphens, wrong ending like .com/.xyz instead of .gov.in or official bank site).",
        "Uses a personal 10-digit mobile number or 140-series telemarketing number as utility/bank customer care.",
        "Threatens service disconnection tonight unless paid immediately through an unknown link.",
      ],
      howToStaySafe: [
        "Inspect the exact website address before logging in, or paste the link into SilverClick Scam Checker.",
        "Pay utility bills only through official electricity board portals or trusted UPI bill-pay sections.",
      ],
      samplePrompt: "Dear consumer your electricity power will disconnect tonight 9:30 PM. Call 9876543210 or pay at http://onlinesbl.com/bill",
    },
  ],
  kn: [
    {
      id: "kyc-otp",
      severity: "critical",
      title: "1. ಬ್ಯಾಂಕ್ KYC, ಸಿಮ್ ಬ್ಲಾಕ್ ಮತ್ತು OTP ವಂಚನೆಗಳು",
      description:
        "ವಂಚಕರು ನಿಮ್ಮ ಬ್ಯಾಂಕ್, RBI ಅಥವಾ ಟೆಲಿಕಾಂ ಕಂಪನಿಯಂತೆ ನಟಿಸಿ ತುರ್ತು SMS/ವಾಟ್ಸಾಪ್ ಅಥವಾ ಕರೆ ಮಾಡುತ್ತಾರೆ. ಇಂದೇ KYC ಅಪ್‌ಡೇಟ್ ಮಾಡದಿದ್ದರೆ ಖಾತೆ ಅಥವಾ ಸಿಮ್ ಬಂದ್ ಆಗುತ್ತದೆ ಎಂದು ಹೆದರಿಸಿ ನಕಲಿ ಲಿಂಕ್ ಒತ್ತಲು ಅಥವಾ 6 ಅಂಕಿಯ OTP ಹೇಳಲು ಕೇಳುತ್ತಾರೆ. ಆ OTP ಮೂಲಕ ಅವರು ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ದೋಚುತ್ತಾರೆ.",
      redFlags: [
        "'2 ಗಂಟೆಯಲ್ಲಿ ಖಾತೆ ಬಂದ್ ಆಗುತ್ತದೆ' ಎಂಬಂತಹ ತುರ್ತು ಬೆದರಿಕೆಗಳು.",
        "OTP, ATM ಪಿನ್, CVV, ಆಧಾರ್/ಪ್ಯಾನ್ ಅಥವಾ ನೆಟ್-ಬ್ಯಾಂಕಿಂಗ್ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದು.",
        "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್ ಬದಲು .xyz ಅಥವಾ ಚಿಕ್ಕ ಲಿಂಕ್‌ಗಳನ್ನು ಕಳುಹಿಸುವುದು.",
      ],
      howToStaySafe: [
        "ನಿಜವಾದ ಬ್ಯಾಂಕ್‌ಗಳು ಎಂದಿಗೂ OTP, ಪಿನ್ ಅಥವಾ KYC ಗಾಗಿ ಕರೆ/ಲಿಂಕ್ ಕಳುಹಿಸುವುದಿಲ್ಲ.",
        "ಸದಾ ನಿಮ್ಮ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆಯಿರಿ ಅಥವಾ ಕಾರ್ಡ್ ಹಿಂಭಾಗದ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.",
      ],
      samplePrompt: "URGENT: Your SBI KYC is expired! Account will block tonight. Update now at http://sbi-kyc-update.xyz and share OTP.",
    },
    {
      id: "upi-qr",
      severity: "critical",
      title: "2. UPI ಕಲೆಕ್ಟ್ ಮತ್ತು 'ಹಣ ಪಡೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ' ಬಲೆ",
      description:
        "ವಂಚಕರು ಖರೀದಿದಾರರು ಅಥವಾ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಅಧಿಕಾರಿಯಂತೆ ನಟಿಸಿ ನಿಮಗೆ QR ಕೋಡ್ ಅಥವಾ UPI ವಿನಂತಿ ಕಳುಹಿಸುತ್ತಾರೆ. '₹5,000 ಪಡೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಿನ್ ಹಾಕಿ' ಎನ್ನುತ್ತಾರೆ. ನೆನಪಿಡಿ: QR ಸ್ಕ್ಯಾನ್ ಮತ್ತು UPI ಪಿನ್ ಹಣ ಕಳುಹಿಸಲು ಮಾತ್ರ—ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ ಪಿನ್ ಬೇಕಿಲ್ಲ.",
      redFlags: [
        "ಹಣ ಪಡೆಯಲು UPI ಪಿನ್ ನಮೂದಿಸಿ ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ಹೇಳುವುದು.",
        "ಹಣ ಬರುವ ಬದಲು 'Pay ₹5,000' ಎಂಬ ವಿನಂತಿ ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುವುದು.",
        "ಫೋನ್‌ನಲ್ಲಿ ಮಾತನಾಡುತ್ತಲೇ ಬೇಗನೆ ಅನುಮೋದಿಸುವಂತೆ ಒತ್ತಡ ಹಾಕುವುದು.",
      ],
      howToStaySafe: [
        "ಸುವರ್ಣ ನಿಯಮ: ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ UPI ಪಿನ್ ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಅಗತ್ಯವಿಲ್ಲ.",
        "ಅನಿರೀಕ್ಷಿತ ಪಾವತಿ ವಿನಂತಿಗಳನ್ನು ತಕ್ಷಣ ಅस्वीಕರಿಸಿ (Decline) ಮತ್ತು ಬ್ಲಾಕ್ ಮಾಡಿ.",
      ],
      samplePrompt: "upi://collect?pa=cashbackdesk@ybl&pn=RewardRefund&am=5000",
    },
    {
      id: "apk-remote",
      severity: "critical",
      title: "3. ನಕಲಿ APK ಫೈಲ್‌ಗಳು ಮತ್ತು ಸ್ಕ್ರೀನ್-ಶೇರ್ ಆ್ಯಪ್ ವಂಚನೆ",
      description:
        "ಕಸ್ಟಮರ್ ಕೇರ್ ಅಥವಾ ಕೊರಿಯರ್ ಸಪೋರ್ಟ್ ನೆಪದಲ್ಲಿ ವಂಚಕರು ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ '.apk' ಫೈಲ್ (ಉದಾ. sbi-support.apk) ಕಳುಹಿಸುತ್ತಾರೆ ಅಥವಾ AnyDesk/TeamViewer ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಹೇಳುತ್ತಾರೆ. ಇವು ನಿಮ್ಮ SMS OTP ಗಳನ್ನು ಕದ್ದು ಫೋನ್ ಪರದೆಯನ್ನು ನಿಯಂತ್ರಿಸುತ್ತವೆ.",
      redFlags: [
        "Play Store ಹೊರತಾಗಿ ವಾಟ್ಸಾಪ್/SMS ಮೂಲಕ '.apk' ಫೈಲ್ ಕಳುಹಿಸುವುದು.",
        "SMS ಓದುವ ಅಥವಾ ಸ್ಕ್ರೀನ್ ನಿಯಂತ್ರಿಸುವ (Accessibility) ಅನುಮತಿ ಕೇಳುವುದು.",
        "AnyDesk ಅಥವಾ TeamViewer ನ 9 ಅಂಕಿಯ ಕೋಡ್ ಕೇಳುವುದು.",
      ],
      howToStaySafe: [
        "ವಾಟ್ಸಾಪ್ ಅಥವಾ ಅಪರಿಚಿತ ಲಿಂಕ್‌ಗಳಿಂದ ಎಂದಿಗೂ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ.",
        "ಅನುಮಾನಾಸ್ಪದ '.apk' ಫೈಲ್‌ಗಳನ್ನು SilverClick APK ಪರೀಕ್ಷಕದಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡದೆಯೇ ಪರೀಕ್ಷಿಸಿ.",
      ],
      samplePrompt: "Install customer-support.apk or AnyDesk and share the 9-digit code for instant bank refund.",
    },
    {
      id: "digital-arrest",
      severity: "critical",
      title: "4. 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್' ಮತ್ತು ಪೊಲೀಸ್/ಕಸ್ಟಮ್ಸ್ ನಕಲಿ ಕರೆಗಳು",
      description:
        "ವಿದೇಶಿ ಸಂಖ್ಯೆಗಳಿಂದ (+92, +855) ಅಥವಾ ನಕಲಿ ಪೊಲೀಸ್ ಸಮವಸ್ತ್ರದಲ್ಲಿ ವೀಡಿಯೊ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಆಧಾರ್ ಹೆಸರಿನಲ್ಲಿ ಅಕ್ರಮ ಪಾರ್ಸೆಲ್ ಇದೆ ಎಂದು ಹೆದರಿಸುತ್ತಾರೆ. 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್' ಆಗಿದ್ದೀರಿ ಎಂದು ಹೇಳಿ ಪರಿಶೀಲನೆಗಾಗಿ ಹಣ ವರ್ಗಾಯಿಸಲು ಒತ್ತಾಯಿಸುತ್ತಾರೆ.",
      redFlags: [
        "ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್' ಎಂದು ಹೇಳಿ ಕ್ಯಾಮೆರಾ ಬಿಡದಂತೆ ಬೆದರಿಸುವುದು.",
        "ಭಾರತೀಯ ಪೊಲೀಸ್/CBI ಹೆಸರಿನಲ್ಲಿ ವಿದೇಶಿ ಸಂಖ್ಯೆಯಿಂದ ಕರೆ ಬರುವುದು.",
        "ನಿರ್ದೋಷಿ ಎಂದು ಸಾಬೀತುಪಡಿಸಲು 'ಸೇಫ್ ಆಡಿಟ್ ಖಾತೆಗೆ' ಹಣ ಕಳುಹಿಸಲು ಕೇಳುವುದು.",
      ],
      howToStaySafe: [
        "ಭಾರತೀಯ ಪೊಲೀಸ್ ಅಥವಾ ನ್ಯಾಯಾಲಯಗಳು ಎಂದಿಗೂ 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್' ಮಾಡುವುದಿಲ್ಲ.",
        "ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ, ಕುಟುಂಬದವರೊಂದಿಗೆ ಮಾತನಾಡಿ ಮತ್ತು 1930 ಗೆ ಕರೆ ಮಾಡಿ.",
      ],
      samplePrompt: "CBI Digital Arrest Notice: Illegal parcel found on your Aadhaar. Call +923001234567 and transfer verification deposit immediately.",
    },
    {
      id: "prize-fee",
      severity: "high",
      title: "5. ಲಾಟರಿ, ಬಹುಮಾನ ಮತ್ತು ಮುಂಗಡ ಶುಲ್ಕ ವಂಚನೆ",
      description:
        "ನೀವು ಭಾಗವಹಿಸದ ಸ್ಪರ್ಧೆಯಲ್ಲಿ ದೊಡ್ಡ ಲಾಟರಿ, KBC ಬಹುಮಾನ ಅಥವಾ ಸರ್ಕಾರಿ ಬೋನಸ್ ಗೆದ್ದಿದ್ದೀರಿ ಎಂದು ಸಂದೇಶ ಬರುತ್ತದೆ. ಬಹುಮಾನ ಪಡೆಯಲು ಮೊದಲು ಸಣ್ಣ 'ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ' ಅಥವಾ ತೆರಿಗೆ ಕಟ್ಟಲು ಕೇಳಿ ಹಣ ದೋಚುತ್ತಾರೆ.",
      redFlags: [
        "ನೀವು ಭಾಗವಹಿಸದ ಸ್ಪರ್ಧೆಯಲ್ಲಿ ಬಹುಮಾನ ಗೆದ್ದಿರುವ ಸಂದೇಶ.",
        "ಹಣ ಪಡೆಯುವ ಮೊದಲು ಶುಲ್ಕ ಅಥವಾ ತೆರಿಗೆ ಪಾವತಿಸಲು ಕೇಳುವುದು.",
        ".xyz, .top ಅಥವಾ .click ನಂತಹ ಸಂಶಯಾಸ್ಪದ ಲಿಂಕ್‌ಗಳು.",
      ],
      howToStaySafe: [
        "ನಿಜವಾದ ಬಹುಮಾನ ಪಡೆಯಲು ಎಂದಿಗೂ ಮುಂಗಡ ಹಣ ಪಾವತಿಸಬೇಕಾಗಿಲ್ಲ.",
        "ಅನಿರೀಕ್ಷಿತ ಬಹುಮಾನದ ಲಿಂಕ್‌ಗಳಲ್ಲಿ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ನೀಡಬೇಡಿ.",
      ],
      samplePrompt: "Congratulations! You won Rs 50,000 bonus prize. Pay Rs 499 processing fee at https://rewards-claim.top/claim",
    },
    {
      id: "phishing-bill",
      severity: "high",
      title: "6. ನಕಲಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು ಮತ್ತು ವಿದ್ಯುತ್ ಬಿಲ್ ಕಡಿತ ಬೆದರಿಕೆ",
      description:
        "ವಂಚಕರು ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್ ಹೆಸರಿನಲ್ಲಿ ಸಣ್ಣ ಅಕ್ಷರ ಬದಲಾವಣೆ (ಉದಾ. onlinesbl.com) ಮಾಡಿ ನಕಲಿ ಪುಟ ತಯಾರಿಸುತ್ತಾರೆ, ಅಥವಾ ಇಂದೇ ರಾತ್ರಿ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಳ್ಳುತ್ತದೆ ಎಂದು ವೈಯಕ್ತಿಕ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಲು ಹೇಳುತ್ತಾರೆ.",
      redFlags: [
        "ವೆಬ್‌ಸೈಟ್ ಹೆಸರಿನಲ್ಲಿ ಸಣ್ಣ ತಪ್ಪು ಅಕ್ಷರ ಅಥವಾ ಅನುಮಾನಾಸ್ಪದ ಅಂತ್ಯ.",
        "ಬ್ಯಾಂಕ್ ಅಥವಾ ವಿದ್ಯುತ್ ಮಂಡಳಿಯ ಹೆಸರಿನಲ್ಲಿ ಸಾಮಾನ್ಯ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ.",
        "ತಕ್ಷಣ ಹಣ ಕಟ್ಟದಿದ್ದರೆ ರಾತ್ರಿ ಸಂಪರ್ಕ ಕಡಿತಗೊಳ್ಳುತ್ತದೆ ಎಂಬ ಬೆದರಿಕೆ.",
      ],
      howToStaySafe: [
        "ಲಾಗಿನ್ ಆಗುವ ಮೊದಲು ವೆಬ್ ವಿಳಾಸವನ್ನು SilverClick ವಂಚನೆ ಪರೀಕ್ಷಕದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
        "ಬಿಲ್‌ಗಳನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅಥವಾ ವಿಶ್ವಾಸಾರ್ಹ UPI ಆ್ಯಪ್ ಮೂಲಕ ಮಾತ್ರ ಪಾವತಿಸಿ.",
      ],
      samplePrompt: "Dear consumer your electricity power will disconnect tonight 9:30 PM. Call 9876543210 or pay at http://onlinesbl.com/bill",
    },
  ],
  ta: [
    {
      id: "kyc-otp",
      severity: "critical",
      title: "1. வங்கி KYC, சிம் முடக்கம் மற்றும் OTP மோசடிகள்",
      description:
        "மோசடிக்காரர்கள் உங்கள் வங்கி, RBI அல்லது தொலைத்தொடர்பு நிறுவனம் போல நடித்து அவசர SMS, வாட்ஸ்அப் அல்லது அழைப்பு விடுக்கிறார்கள். இன்றே KYC புதுப்பிக்காவிட்டால் கணக்கு முடங்கும் என பயமுறுத்தி போலி லிங்கைத் தொடவோ 6 இலக்க OTP-ஐச் சொல்லவோ கேட்கிறார்கள். அந்த OTP மூலம் உங்கள் பணத்தைத் திருடுகிறார்கள்.",
      redFlags: [
        "'2 மணி நேரத்தில் கணக்கு முடக்கப்படும்' போன்ற அவசர மிரட்டல்கள்.",
        "OTP, ATM பின், CVV, ஆதார்/பான் அல்லது நெட்-பேங்கிங் கடவுச்சொல் கேட்பது.",
        "அதிகாரப்பூர்வ வங்கி முகவரிக்குப் பதிலாக .xyz அல்லது சுருக்கப்பட்ட லிங்க் அனுப்புவது.",
      ],
      howToStaySafe: [
        "உண்மையான வங்கிகள் ஒருபோதும் OTP, பின் அல்லது KYC கேட்டு அழைப்பதோ லிங்க் அனுப்புவதோ இல்லை.",
        "எப்போதும் அதிகாரப்பூர்வ வங்கி செயலியைத் திறக்கவும் அல்லது கார்டு பின்புற எண்ணை அழைக்கவும்.",
      ],
      samplePrompt: "URGENT: Your SBI KYC is expired! Account will block tonight. Update now at http://sbi-kyc-update.xyz and share OTP.",
    },
    {
      id: "upi-qr",
      severity: "critical",
      title: "2. UPI Collect & 'பணம் பெற QR ஸ்கேன் செய்யுங்கள்' பொறி",
      description:
        "மோசடிக்காரர் வாங்குபவர் போலவோ கேஷ்பேக் அதிகாரி போலவோ நடித்து QR குறியீடு அல்லது UPI கோரிக்கை அனுப்புவார். '₹5,000 பெற QR ஸ்கேன் செய்து UPI பின் போடுங்கள்' என்பார். ஆனால் QR ஸ்கேன் மற்றும் UPI பின் பணம் அனுப்ப மட்டுமே—பணம் பெற ஒருபோதும் பின் தேவையில்லை.",
      redFlags: [
        "பணம் பெற UPI பின் போட வேண்டும் அல்லது QR ஸ்கேன் செய்ய வேண்டும் என்று சொல்வது.",
        "பணம் வருவதற்குப் பதிலாக 'Pay ₹5,000' என்ற கோரிக்கை வருவது.",
        "போனில் பேசிக்கொண்டே உடனே அனுமதிக்கச் சொல்லி அவசரப்படுத்துவது.",
      ],
      howToStaySafe: [
        "பொன் விதி: பணம் பெற ஒருபோதும் UPI பின் அல்லது QR ஸ்கேன் தேவையில்லை.",
        "தெரியாத பணக் கோரிக்கைகளை உடனே நிராகரித்து (Decline) பிளாக் செய்யுங்கள்.",
      ],
      samplePrompt: "upi://collect?pa=cashbackdesk@ybl&pn=RewardRefund&am=5000",
    },
    {
      id: "apk-remote",
      severity: "critical",
      title: "3. போலி APK கோப்புகள் மற்றும் திரை பகிர்வு செயலிகள்",
      description:
        "வாடிக்கையாளர் சேவை அல்லது கூரியர் உதவி என்ற பெயரில் வாட்ஸ்அப்பில் '.apk' கோப்பு (எ.கா. sbi-support.apk) அனுப்புகிறார்கள் அல்லது AnyDesk/TeamViewer நிறுவச் சொல்கிறார்கள். இவை உங்கள் SMS OTP-களைத் திருடி உங்கள் போன் திரையைக் கட்டுப்படுத்தும்.",
      redFlags: [
        "Play Store-க்கு வெளியே வாட்ஸ்அப் அல்லது SMS வழியாக '.apk' கோப்பு அனுப்புவது.",
        "SMS படிக்கும் அல்லது திரையைக் கட்டுப்படுத்தும் (Accessibility) அனுமதி கேட்பது.",
        "AnyDesk அல்லது TeamViewer-ன் 9 இலக்க குறியீட்டைப் பகிரச் சொல்வது.",
      ],
      howToStaySafe: [
        "வாட்ஸ்அப் லிங்க் அல்லது தெரியாத தளங்களில் இருந்து செயலிகளை நிறுவாதீர்கள்.",
        "சந்தேகமான '.apk' கோப்புகளை SilverClick APK சோதனையில் நிறுவாமலேயே பரிசோதிக்கவும்.",
      ],
      samplePrompt: "Install customer-support.apk or AnyDesk and share the 9-digit code for instant bank refund.",
    },
    {
      id: "digital-arrest",
      severity: "critical",
      title: "4. 'டிஜிட்டல் அரெஸ்ட்' & காவல்துறை / சுங்கத்துறை ஆள்மாறாட்டம்",
      description:
        "வெளிநாட்டு எண்களிலிருந்து (+92, +855) அல்லது போலி போலீஸ் உடையில் வீடியோ அழைப்பு செய்து உங்கள் ஆதார் பெயரில் சட்டவிரோத பார்சல் உள்ளதாக பயமுறுத்துகிறார்கள். 'டிஜிட்டல் அரெஸ்ட்' எனக் கூறி சரிபார்ப்பிற்காகப் பணம் அனுப்பச் சொல்கிறார்கள்.",
      redFlags: [
        "வீடியோ அழைப்பில் 'டிஜிட்டல் அரெஸ்ட்' எனக் கூறி கேமரா முன் இருக்க மிரட்டுவது.",
        "இந்திய போலீஸ்/CBI பெயரில் வெளிநாட்டு எண்களிலிருந்து அழைப்பு வருவது.",
        "நிரபராதி என நிரூபிக்க 'பாதுகாப்பு ஆடிட் கணக்கிற்கு' பணம் அனுப்பச் சொல்வது.",
      ],
      howToStaySafe: [
        "இந்திய காவல்துறையும் நீதிமன்றங்களும் ஒருபோதும் 'டிஜிட்டல் அரெஸ்ட்' செய்வதில்லை.",
        "உடனே அழைப்பைத் துண்டித்து, குடும்பத்தினரிடம் பேசி 1930-க்குப் புகார் செய்யுங்கள்.",
      ],
      samplePrompt: "CBI Digital Arrest Notice: Illegal parcel found on your Aadhaar. Call +923001234567 and transfer verification deposit immediately.",
    },
    {
      id: "prize-fee",
      severity: "high",
      title: "5. லாட்டரி, பரிசு மற்றும் முன்பணக் கட்டண மோசடிகள்",
      description:
        "நீங்கள் பங்கேற்காத போட்டியில் பெரிய லாட்டரி, KBC பரிசு அல்லது போனஸ் விழுந்துள்ளதாக செய்தி வரும். அந்தப் பணத்தைப் பெற முதலில் 'செயலாக்கக் கட்டணம்' அல்லது GST செலுத்தச் சொல்லி பணத்தைத் திருடுவார்கள்.",
      redFlags: [
        "நீங்கள் பங்கேற்காத போட்டியில் பரிசு வென்றதாகச் செய்தி வருவது.",
        "பணம் பெறுவதற்கு முன் கட்டணம் அல்லது வரி செலுத்தச் சொல்வது.",
        ".xyz, .top அல்லது .click போன்ற சந்தேகமான லிங்க்.",
      ],
      howToStaySafe: [
        "உண்மையான பரிசைப் பெற ஒருபோதும் முன்பணம் செலுத்தத் தேவையில்லை.",
        "பரிசு லிங்க்களில் வங்கி விவரங்களைப் பகிராதீர்கள்.",
      ],
      samplePrompt: "Congratulations! You won Rs 50,000 bonus prize. Pay Rs 499 processing fee at https://rewards-claim.top/claim",
    },
    {
      id: "phishing-bill",
      severity: "high",
      title: "6. போலி இணையதளங்கள் & மின்சார இணைப்புத் துண்டிப்பு மிரட்டல்",
      description:
        "பிரபல வங்கி முகவரியில் சிறிய எழுத்து மாற்றம் செய்து (எ.கா. onlinesbl.com) போலி இணையதளம் உருவாக்குகிறார்கள், அல்லது இன்றிரவு மின்சாரம் துண்டிக்கப்படும் எனக் கூறி தனிப்பட்ட மொபைல் எண்ணை அழைக்கச் சொல்கிறார்கள்.",
      redFlags: [
        "இணையதளப் பெயரில் சிறிய எழுத்துப் பிழை அல்லது சந்தேகமான முடிவு.",
        "மின்சார வாரியம்/வங்கி பெயரில் 10 இலக்க தனிப்பட்ட மொபைல் எண்.",
        "உடனே செலுத்தாவிட்டால் இரவு மின் இணைப்பு துண்டிக்கப்படும் என்ற மிரட்டல்.",
      ],
      howToStaySafe: [
        "உள்நுழையும் முன் இணைய முகவரியை SilverClick மோசடி சோதனையில் சரிபாருங்கள்.",
        "பில்களை அதிகாரப்பூர்வ தளம் அல்லது நம்பகமான UPI செயலியில் மட்டும் செலுத்துங்கள்.",
      ],
      samplePrompt: "Dear consumer your electricity power will disconnect tonight 9:30 PM. Call 9876543210 or pay at http://onlinesbl.com/bill",
    },
  ],
  hi: [
    {
      id: "kyc-otp",
      severity: "critical",
      title: "1. बैंक KYC, सिम ब्लॉक और OTP धोखाधड़ी",
      description:
        "ठग बैंक, RBI या टेलीकॉम कंपनी बनकर तुरंत SMS, व्हाट्सऐप या कॉल करते हैं। वे डराते हैं कि आज KYC न करने पर आपका खाता या सिम बंद हो जाएगा और नकली लिंक दबाने या 6 अंकों का OTP बताने को कहते हैं। इसी OTP से वे आपके खाते से पैसे निकाल लेते हैं।",
      redFlags: [
        "'2 घंटे में खाता बंद हो जाएगा' जैसी जल्दबाज़ी भरी धमकियाँ।",
        "OTP, ATM पिन, CVV, आधार/पैन या नेट-बैंकिंग पासवर्ड माँगना।",
        "असली बैंक वेबसाइट की जगह छोटे लिंक या .xyz जैसे डोमेन भेजना।",
      ],
      howToStaySafe: [
        "असली बैंक कभी OTP, पिन या KYC के लिए कॉल या लिंक नहीं भेजते।",
        "हमेशा सीधे बैंक के आधिकारिक ऐप से जाँचें या कार्ड पर छपे नंबर पर कॉल करें।",
      ],
      samplePrompt: "URGENT: Your SBI KYC is expired! Account will block tonight. Update now at http://sbi-kyc-update.xyz and share OTP.",
    },
    {
      id: "upi-qr",
      severity: "critical",
      title: "2. UPI कलेक्ट और 'पैसे पाने के लिए QR स्कैन करें' जाल",
      description:
        "ठग ख़रीदार या कैशबैक अधिकारी बनकर आपको एक QR कोड या UPI कलेक्ट अनुरोध भेजते हैं और कहते हैं कि '₹5,000 पाने के लिए QR स्कैन करके UPI पिन डालें'। सच यह है कि QR स्कैन और UPI पिन केवल पैसे भेजने के लिए होते हैं—पैसे पाने के लिए कभी पिन नहीं लगता।",
      redFlags: [
        "पैसे या रिफ़ंड पाने के लिए UPI पिन डालने या QR स्कैन करने को कहना।",
        "पैसे आने के बजाय स्क्रीन पर 'Pay ₹5,000' की अनुमति दिखना।",
        "फ़ोन पर बात करते हुए तुरंत पिन डालने का दबाव बनाना।",
      ],
      howToStaySafe: [
        "सुनहरा नियम याद रखें: पैसे पाने के लिए कभी भी UPI पिन या QR स्कैन नहीं करना पड़ता।",
        "अनजान कलेक्ट अनुरोध को तुरंत अस्वीकार (Decline) करके ब्लॉक करें।",
      ],
      samplePrompt: "upi://collect?pa=cashbackdesk@ybl&pn=RewardRefund&am=5000",
    },
    {
      id: "apk-remote",
      severity: "critical",
      title: "3. नकली APK फ़ाइलें और स्क्रीन-शेयर ऐप ठगी",
      description:
        "कस्टमर केयर या कूरियर सहायता बनकर ठग व्हाट्सऐप पर '.apk' फ़ाइल (जैसे sbi-support.apk) भेजते हैं या AnyDesk/TeamViewer इंस्टॉल कराते हैं। इंस्टॉल होते ही ये ऐप आपके SMS OTP पढ़ लेते हैं और आपकी स्क्रीन ठगों को दिखाते हैं।",
      redFlags: [
        "Google Play Store के बाहर व्हाट्सऐप या SMS से '.apk' फ़ाइल भेजना।",
        "SMS पढ़ने या स्क्रीन नियंत्रण (Accessibility) की अनुमति माँगना।",
        "AnyDesk या TeamViewer का 9 अंकों का कोड माँगना।",
      ],
      howToStaySafe: [
        "व्हाट्सऐप लिंक या अनजान वेबसाइट से कभी कोई ऐप इंस्टॉल न करें।",
        "संदिग्ध '.apk' फ़ाइल को SilverClick APK जाँच से बिना इंस्टॉल किए परखें।",
      ],
      samplePrompt: "Install customer-support.apk or AnyDesk and share the 9-digit code for instant bank refund.",
    },
    {
      id: "digital-arrest",
      severity: "critical",
      title: "4. 'डिजिटल अरेस्ट' और पुलिस / कस्टम का फर्जी रूप",
      description:
        "ठग विदेशी नंबरों (+92, +855) या नकली पुलिस वर्दी में वीडियो कॉल करके कहते हैं कि आपके आधार पर अवैध पार्सल पकड़ा गया है। वे 'डिजिटल अरेस्ट' का डर दिखाकर जाँच के नाम पर किसी 'सुरक्षित खाते' में पैसे ट्रांसफ़र करवाते हैं।",
      redFlags: [
        "वीडियो कॉल पर 'डिजिटल अरेस्ट' बताकर कैमरा बंद न करने की धमकी देना।",
        "विदेशी नंबर से भारतीय पुलिस, CBI या कस्टम अधिकारी बनकर कॉल आना।",
        "निर्दोष साबित करने के लिए सत्यापन राशि ट्रांसफ़र करने का दबाव।",
      ],
      howToStaySafe: [
        "भारतीय पुलिस और अदालतें कभी 'डिजिटल अरेस्ट' नहीं करतीं और न वीडियो कॉल पर पैसे माँगती हैं।",
        "तुरंत कॉल काटें, परिवार को बताएँ और 1930 या cybercrime.gov.in पर रिपोर्ट करें।",
      ],
      samplePrompt: "CBI Digital Arrest Notice: Illegal parcel found on your Aadhaar. Call +923001234567 and transfer verification deposit immediately.",
    },
    {
      id: "prize-fee",
      severity: "high",
      title: "5. लॉटरी, इनाम और अग्रिम शुल्क (Fee) धोखाधड़ी",
      description:
        "ऐसे संदेश आते हैं कि आपने कोई बड़ा इनाम, KBC लॉटरी या सरकारी बोनस जीता है जिसमें आपने कभी भाग ही नहीं लिया। इनाम पाने के लिए पहले छोटा 'प्रोसेसिंग शुल्क' या GST माँगा जाता है और फिर बार-बार नए शुल्क माँगे जाते हैं।",
      redFlags: [
        "बिना भाग लिए किसी लॉटरी या कैशबैक जीतने की बधाई।",
        "इनाम पाने से पहले शुल्क या टैक्स जमा करने की शर्त।",
        ".xyz, .top या .click जैसे संदिग्ध लिंक।",
      ],
      howToStaySafe: [
        "असली इनाम या सरकारी योजना के पैसे पाने के लिए पहले पैसे नहीं देने होते।",
        "इनाम वाले लिंक पर कभी बैंक खाता या कार्ड की जानकारी न भरें।",
      ],
      samplePrompt: "Congratulations! You won Rs 50,000 bonus prize. Pay Rs 499 processing fee at https://rewards-claim.top/claim",
    },
    {
      id: "phishing-bill",
      severity: "high",
      title: "6. नकली बैंक वेबसाइट और बिजली बिल कटने की धमकी",
      description:
        "ठग असली बैंक वेबसाइट की मिलती-जुलती स्पेलिंग (जैसे 'onlinesbl.com') बनाकर नकली लॉगिन पेज भेजते हैं, या मैसेज भेजते हैं कि आज रात 9:30 बजे आपकी बिजली कट जाएगी—तुरंत किसी निजी मोबाइल नंबर पर कॉल करें।",
      redFlags: [
        "वेबसाइट के पते में हल्की गलत स्पेलिंग या संदिग्ध डोमेन अंत।",
        "बैंक या बिजली विभाग के नाम पर 10 अंकों का निजी मोबाइल नंबर।",
        "तुरंत भुगतान न करने पर आज रात सेवा बंद करने की धमकी।",
      ],
      howToStaySafe: [
        "लॉगिन करने से पहले वेबसाइट लिंक को SilverClick स्कैम जाँच में ज़रूर जाँचें।",
        "बिजली या पानी के बिल केवल आधिकारिक पोर्टल या भरोसेमंद UPI बिल-पे से भरें।",
      ],
      samplePrompt: "Dear consumer your electricity power will disconnect tonight 9:30 PM. Call 9876543210 or pay at http://onlinesbl.com/bill",
    },
  ],
};

export function getScamGuideTopics(lang: Lang): ScamGuideTopic[] {
  return SCAM_GUIDE_DATA[lang] || SCAM_GUIDE_DATA.en;
}
