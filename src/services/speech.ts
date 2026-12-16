import {
  apiFetch,
  readCachedConsent,
  saveConsent,
  transcribeAudioFile,
  translateText,
  type BackendStatus,
} from "./api";
import { PageTranslator } from "./pageTranslator";
import { LANG_NATIVE, READ_ALOUD_LANGUAGES, SPEECH_LOCALES, t, type Lang } from "../data/i18n";

export type SpeechState = "idle" | "loading" | "speaking" | "paused";
export type VoiceGender = "any" | "female" | "male";

export interface SpeechSnapshot {
  state: SpeechState;
  notice: string;
  rate: number;
  auto: boolean;
  readLang: string;
  voiceGender: VoiceGender;
  selectedVoiceName: string;
  voices: SpeechSynthesisVoice[];
  supported: boolean;
  geminiTtsAvailable: boolean;
  sarvamAvailable: boolean;
  needsVoiceConsent: boolean;
  hasDeviceVoiceForActiveLang: boolean;
}

type Listener = (snap: SpeechSnapshot) => void;

const FEMALE_HINT_RE =
  /\b(female|woman|girl|swara|sapna|pallavi|shruti|heera|kalpana|veena|lekha|priya|ishita|samantha|victoria|karen|zira|aria|jenny|neerja|aditi|raveena|kajal)\b/i;
const MALE_HINT_RE =
  /\b(male|man|boy|gagan|valluvar|madhur|prabhat|ravi|hemant|aditya|shubh|arjun|daniel|alex|fred|mark|david|richard|george)\b/i;

export function detectTextLanguageCode(text: string): string | null {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn-IN";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta-IN";
  if (/[\u0900-\u097F]/.test(text)) return "hi-IN";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te-IN";
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml-IN";
  if (/[\u0980-\u09FF]/.test(text)) return "bn-IN";
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu-IN";
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa-IN";
  if (/[\u0600-\u06FF]/.test(text)) {
    return /[\u0679\u067E\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(text) ? "ur-IN" : "ar-SA";
  }
  if (/[\u3040-\u30FF]/.test(text)) return "ja-JP";
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko-KR";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh-CN";
  return null;
}

export function inferVoiceGender(voiceName: string): "female" | "male" | "unknown" {
  if (FEMALE_HINT_RE.test(voiceName)) return "female";
  if (MALE_HINT_RE.test(voiceName)) return "male";
  return "unknown";
}

export function pronounceNormalize(text: string, langCode: string): string {
  const base = langCode.split(/[-_]/)[0].toLowerCase();
  let out = text
    .replace(/\bOTP\b/g, "O T P")
    .replace(/\bUPI\b/g, "U P I")
    .replace(/\bPIN\b/g, "P I N")
    .replace(/\bCVV\b/g, "C V V")
    .replace(/\bKYC\b/g, "K Y C")
    .replace(/\bAPK\b/g, "A P K")
    .replace(/\bQR\b/g, "Q R")
    .replace(/\bSOS\b/g, "S O S")
    .replace(/\bWi-?Fi\b/gi, "Wi Fi");

  if (base === "kn") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 ರೂಪಾಯಿ");
  } else if (base === "ta") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 ரூபாய்");
  } else if (base === "hi" || base === "mr") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 रुपये");
  } else if (base === "te") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 రూపాయలు");
  } else if (base === "ml") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 രൂപ");
  } else if (base === "bn") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 টাকা");
  } else if (base === "gu") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 રૂપિયા");
  } else if (base === "pa") {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 ਰੁਪਏ");
  } else {
    out = out.replace(/₹\s*(\d[\d,]*)/g, "$1 rupees");
  }
  return out;
}

const SAMPLE_PRONUNCIATION: Record<string, string> = {
  en: "Hello! SilverClick voice is ready. Never share your O T P or U P I P I N with anyone.",
  kn: "ನಮಸ್ಕಾರ! ಸಿಲ್ವರ್‌ಕ್ಲಿಕ್ ಧ್ವನಿ ಸಿದ್ಧವಾಗಿದೆ. ನಿಮ್ಮ O T P ಅಥವಾ U P I ಪಿನ್ ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
  ta: "வணக்கம்! சில்வர்கிளிக் குரல் தயாராக உள்ளது. உங்கள் O T P அல்லது U P I பின்னை யாருடனும் பகிராதீர்கள்.",
  hi: "नमस्ते! सिल्वरक्लिक आवाज़ तैयार है। अपना O T P या U P I पिन कभी किसी के साथ साझा न करें।",
  te: "నమస్కారం! సిల్వర్‌క్లిక్ వాయిస్ సిద్ధంగా ఉంది. మీ O T P లేదా U P I పిన్‌ను ఎవరితోనూ పంచుకోకండి.",
  ml: "നമസ്കാരം! സിൽവർക്ലിക്ക് ശബ്ദം തയ്യാറാണ്. നിങ്ങളുടെ O T P അല്ലെങ്കിൽ U P I പിൻ ആരോടും പങ്കിടരുത്.",
  mr: "नमस्कार! सिल्व्हरक्लिक आवाज तयार आहे. तुमचा O T P किंवा U P I पिन कोणाशीही शेअर करू नका.",
  bn: "নমস্কার! সিলভারক্লিক ভয়েস প্রস্তুত। আপনার O T P বা U P I পিন কখনো কারো সাথে শেয়ার করবেন না।",
  gu: "નમસ્તે! સિલ્વરક્લિક વૉઇસ તૈયાર છે. તમારો O T P કે U P I પિન ક્યારેય કોઈની સાથે શેર કરશો નહીં.",
  pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਸਿਲਵਰਕਲਿੱਕ ਆਵਾਜ਼ ਤਿਆਰ ਹੈ। ਆਪਣਾ O T P ਜਾਂ U P I ਪਿੰਨ ਕਦੇ ਵੀ ਕਿਸੇ ਨਾਲ ਸਾਂਝਾ ਨਾ ਕਰੋ।",
  ur: "السلام علیکم! سلور کلک کی آواز تیار ہے۔ اپنا او ٹی پی یا یو پی آئی پن کسی کے ساتھ شیئر نہ کریں۔",
  es: "¡Hola! La voz de SilverClick está lista. Nunca compartas tu O T P ni tu P I N bancario.",
  fr: "Bonjour ! La voix SilverClick est prête. Ne partagez jamais votre code O T P ni votre code P I N.",
  de: "Hallo! Die SilverClick-Stimme ist bereit. Geben Sie niemals Ihre O T P oder P I N weiter.",
  ar: "مرحبًا! صوت سيلفر كليك جاهز. لا تشارك رمز التحقق أو الرقم السري مع أي شخص.",
  ja: "こんにちは！シルバークリックの音声の準備ができました。ワンタイムパスワードや暗証番号は絶対に共有しないでください。",
  ko: "안녕하세요! 실버클릭 음성이 준비되었습니다. 일회용 비밀번호나 비밀번호는 절대 공유하지 마세요.",
  pt: "Olá! A voz do SilverClick está pronta. Nunca compartilhe seu O T P ou P I N com ninguém.",
  zh: "你好！SilverClick 语音已准备好。切勿与任何人分享您的验证码或密码。",
};

class SpeechManager {
  private ss = typeof window !== "undefined" ? window.speechSynthesis || null : null;
  public readonly supported = !!(this.ss && typeof SpeechSynthesisUtterance !== "undefined");

  private token = 0;
  private state: SpeechState = "idle";
  private chunks: string[] = [];
  private idx = 0;
  private audio: HTMLAudioElement | null = null;
  private audioUrl: string | null = null;
  private abortCtl: AbortController | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null; // prevents Chrome GC bug
  private pageText = "";
  private lastText = "";
  private notice = "";
  private startTimer: number | null = null;
  private delaySpeakTimer: number | null = null;
  private rate = 0.92;
  private auto = true;
  private readLang = "auto";
  private voiceGender: VoiceGender = "any";
  private selectedVoiceName = "";
  private voices: SpeechSynthesisVoice[] = [];
  private currentLang: Lang = "en";
  private backendStatus: BackendStatus = {};
  private needsVoiceConsent = false;
  private translateCache = new Map<string, string>();
  private listeners = new Set<Listener>();

  constructor() {
    try {
      this.rate = parseFloat(localStorage.getItem("sc_rate") || "") || 0.92;
      this.auto = localStorage.getItem("sc_auto") !== "0";
      this.readLang = localStorage.getItem("sc_read_lang") || "auto";
      const storedGender = localStorage.getItem("sc_voice_gender");
      if (storedGender === "female" || storedGender === "male" || storedGender === "any") {
        this.voiceGender = storedGender;
      }
      this.selectedVoiceName = localStorage.getItem("sc_voice") || "";
    } catch {
      // ignore storage errors
    }

    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", () => this.stop());
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && this.state === "speaking") this.pause();
      });
      this.loadVoices().then((v) => {
        this.voices = v;
        this.emit();
      });
    }
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private getActiveBaseLang(sampleText = ""): string {
    if (this.readLang && this.readLang !== "auto") {
      return this.readLang.split("-")[0].toLowerCase();
    }
    const detected = sampleText ? detectTextLanguageCode(sampleText) : null;
    if (detected) return detected.split("-")[0].toLowerCase();
    return (SPEECH_LOCALES[this.currentLang] || "en-IN").split("-")[0].toLowerCase();
  }

  getSnapshot(): SpeechSnapshot {
    const base = this.getActiveBaseLang();
    const hasDeviceVoice = this.voices.some((v) =>
      String(v.lang || "").replace("_", "-").toLowerCase().startsWith(base)
    );
    return {
      state: this.state,
      notice: this.notice,
      rate: this.rate,
      auto: this.auto,
      readLang: this.readLang,
      voiceGender: this.voiceGender,
      selectedVoiceName: this.selectedVoiceName,
      voices: this.voices,
      supported: this.supported,
      geminiTtsAvailable: Boolean(this.backendStatus.gemini_tts),
      sarvamAvailable: Boolean(this.backendStatus.sarvam_tts),
      needsVoiceConsent: this.needsVoiceConsent,
      hasDeviceVoiceForActiveLang: hasDeviceVoice,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  setLang(lang: Lang) {
    this.currentLang = lang;
    this.needsVoiceConsent = false;
    this.emit();
  }

  setStatus(status: BackendStatus) {
    this.backendStatus = status;
    this.emit();
  }

  setPage(text: string) {
    this.pageText = text || "";
  }

  get autoRead(): boolean {
    return this.auto;
  }

  setAuto(val: boolean) {
    this.auto = val;
    try {
      localStorage.setItem("sc_auto", val ? "1" : "0");
    } catch {
      // ignore
    }
    if (!val) this.stop();
    this.emit();
  }

  setRate(val: number) {
    this.rate = val || 0.92;
    try {
      localStorage.setItem("sc_rate", String(this.rate));
    } catch {
      // ignore
    }
    this.emit();
    if (this.state === "speaking" && this.lastText) {
      this.speak(this.lastText);
    }
  }

  setGender(gender: VoiceGender) {
    this.voiceGender = gender;
    try {
      localStorage.setItem("sc_voice_gender", gender);
    } catch {
      // ignore
    }
    this.emit();
    if (this.state === "speaking" && this.lastText) {
      this.speak(this.lastText);
    }
  }

  setVoiceName(name: string) {
    this.selectedVoiceName = name;
    try {
      localStorage.setItem("sc_voice", name);
    } catch {
      // ignore
    }
    this.emit();
    if (this.state === "speaking" && this.lastText) {
      this.speak(this.lastText);
    }
  }

  setReadLang(code: string) {
    this.readLang = code || "auto";
    this.needsVoiceConsent = false;
    try {
      localStorage.setItem("sc_read_lang", this.readLang);
    } catch {
      // ignore
    }
    this.emit();
    if (this.state === "speaking" && this.lastText) {
      this.speak(this.lastText);
    }
  }

  async enableCloudVoiceAndSpeak(): Promise<boolean> {
    const prev = readCachedConsent();
    await saveConsent({ ...prev, voiceAiOptIn: true });
    this.needsVoiceConsent = false;
    this.notice = "";
    this.emit();
    const activeBase = this.getActiveBaseLang();
    const fallbackSample = SAMPLE_PRONUNCIATION[activeBase] || SAMPLE_PRONUNCIATION[this.currentLang] || SAMPLE_PRONUNCIATION.en;
    const usingFallback = !this.lastText && !this.pageText;
    return this.speak(this.lastText || this.pageText || fallbackSample, {
      allowAiVoice: true,
      skipTranslation: usingFallback && Boolean(SAMPLE_PRONUNCIATION[activeBase]),
    });
  }

  testPronunciation(targetLang?: string): Promise<boolean> {
    const chosenCode =
      targetLang && targetLang !== "auto"
        ? targetLang
        : this.readLang && this.readLang !== "auto"
        ? this.readLang
        : SPEECH_LOCALES[this.currentLang] || "en-IN";
    const base = chosenCode.split(/[-_]/)[0].toLowerCase();
    const nativeSample = SAMPLE_PRONUNCIATION[base];
    const text = nativeSample || SAMPLE_PRONUNCIATION.en;
    return this.speak(text, {
      allowAiVoice: readCachedConsent().voiceAiOptIn,
      skipTranslation: Boolean(nativeSample),
    });
  }

  clean(tStr: string): string {
    return String(tStr || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[*_`#>]+/g, " ")
      .replace(/^\s*[-•]\s+/gm, "")
      .replace(/https?:\/\/\S+/g, " link ")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu, " ")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  private split(text: string, max = 130): string[] {
    const sentences = text.match(/[^.!?।\n]+[.!?।]*/g) || [text];
    const out: string[] = [];
    let cur = "";
    for (const raw of sentences) {
      const s = raw.trim();
      if (!s) continue;
      if (s.length > max) {
        if (cur) {
          out.push(cur);
          cur = "";
        }
        let rest = s;
        while (rest.length > max) {
          let cut = rest.lastIndexOf(" ", max);
          if (cut < 35) cut = max;
          out.push(rest.slice(0, cut));
          rest = rest.slice(cut).trim();
        }
        cur = rest;
        continue;
      }
      if ((cur + " " + s).trim().length > max && cur) {
        out.push(cur);
        cur = s;
      } else {
        cur = (cur + " " + s).trim();
      }
    }
    if (cur) out.push(cur);
    return out.length ? out : [text];
  }

  private loadVoices(): Promise<SpeechSynthesisVoice[]> {
    return new Promise((resolve) => {
      if (!this.supported || !this.ss) return resolve([]);
      const have = this.ss.getVoices();
      if (have && have.length) {
        this.voices = have;
        return resolve(have);
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        this.ss?.removeEventListener?.("voiceschanged", finish);
        const loaded = this.ss?.getVoices() || [];
        this.voices = loaded;
        resolve(loaded);
      };
      this.ss.addEventListener?.("voiceschanged", finish);
      setTimeout(finish, 900);
    });
  }

  private pickVoice(voices: SpeechSynthesisVoice[], code: string): SpeechSynthesisVoice | null {
    const want = code.toLowerCase();
    const base = want.split("-")[0];

    const chosen = voices.find(
      (v) => v.name === this.selectedVoiceName && String(v.lang || "").toLowerCase().startsWith(base)
    );
    if (chosen) return chosen;

    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -1;
    for (const v of voices) {
      const l = String(v.lang || "").replace("_", "-").toLowerCase();
      if (l.split("-")[0] !== base) continue;
      let score = 10;
      if (l === want) score += 50;
      else if (l.endsWith("-in")) score += 30;
      if (this.voiceGender !== "any") {
        const inferred = inferVoiceGender(v.name);
        if (inferred === this.voiceGender) score += 40;
        else if (inferred !== "unknown") score -= 12;
      }
      if (/natural|neural|online|enhanced|premium/i.test(v.name)) score += 25;
      if (/google/i.test(v.name)) score += 15;
      if (!v.localService) score += 5;
      if (v.default) score += 2;
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }
    return best;
  }

  private clearTimers() {
    if (this.startTimer !== null) {
      clearTimeout(this.startTimer);
      this.startTimer = null;
    }
    if (this.delaySpeakTimer !== null) {
      clearTimeout(this.delaySpeakTimer);
      this.delaySpeakTimer = null;
    }
  }

  stop() {
    this.token++;
    this.clearTimers();
    this.activeUtterance = null;
    if (this.abortCtl) {
      try {
        this.abortCtl.abort();
      } catch {
        // ignore
      }
      this.abortCtl = null;
    }
    if (this.audio) {
      try {
        this.audio.pause();
      } catch {
        // ignore
      }
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio = null;
    }
    if (this.audioUrl) {
      try {
        URL.revokeObjectURL(this.audioUrl);
      } catch {
        // ignore
      }
      this.audioUrl = null;
    }
    if (this.supported && this.ss) {
      try {
        this.ss.cancel();
      } catch {
        // ignore
      }
    }
    this.chunks = [];
    this.idx = 0;
    this.state = "idle";
    this.notice = "";
    this.emit();
  }

  private setNotice(msg: string) {
    this.notice = msg;
    this.state = "idle";
    this.emit();
  }

  private resolveTargetLang(sampleText = ""): {
    code: string;
    label: string;
    englishName: string;
    detectedFromText: boolean;
  } {
    const isAutoLang = !this.readLang || this.readLang === "auto";
    const detected = isAutoLang ? detectTextLanguageCode(sampleText) : null;
    const code = detected || (isAutoLang ? SPEECH_LOCALES[this.currentLang] || "en-IN" : this.readLang);
    const opt = READ_ALOUD_LANGUAGES.find(
      (l) => l.code.toLowerCase() === code.toLowerCase()
    ) || READ_ALOUD_LANGUAGES.find(
      (l) => l.code.split("-")[0].toLowerCase() === code.split(/[-_]/)[0].toLowerCase()
    );

    let fallbackEnglish = opt?.englishName || "";
    if (!fallbackEnglish) {
      try {
        const dn = new Intl.DisplayNames(["en"], { type: "language" });
        fallbackEnglish = dn.of(code.split(/[-_]/)[0].toLowerCase()) || code;
      } catch {
        fallbackEnglish = code;
      }
    }

    let fallbackLabel = opt?.label || LANG_NATIVE[this.currentLang];
    if (!opt) {
      try {
        const dnLocal = new Intl.DisplayNames([this.currentLang, "en"], { type: "language" });
        fallbackLabel = `${dnLocal.of(code) || fallbackEnglish} (${code})`;
      } catch {
        fallbackLabel = fallbackEnglish;
      }
    }

    return {
      code,
      label: fallbackLabel,
      englishName: fallbackEnglish,
      detectedFromText: Boolean(detected),
    };
  }

  private async translateForSpeechIfNeeded(
    cleanedText: string,
    targetCode: string
  ): Promise<string> {
    if (!this.readLang || this.readLang === "auto") return cleanedText;
    const targetBase = targetCode.split(/[-_]/)[0].toLowerCase();
    const detected = detectTextLanguageCode(cleanedText);
    const detectedBase = detected ? detected.split(/[-_]/)[0].toLowerCase() : null;
    const isPureAscii = !/[^\x00-\x7F]/.test(cleanedText);
    const assumedSourceBase = detectedBase || (isPureAscii ? "en" : this.currentLang);

    // Avoid redundant translation if text already appears to be in the target language
    if (
      targetBase === assumedSourceBase &&
      !(targetBase !== "en" && isPureAscii)
    ) {
      return cleanedText;
    }

    const cacheKey = `${targetBase}:${cleanedText.slice(0, 1500)}`;
    const cached = this.translateCache.get(cacheKey) || PageTranslator.getCachedPhrase(targetCode, cleanedText);
    if (cached) return cached;

    try {
      const translated = await translateText(cleanedText.slice(0, 1500), "auto", targetBase);
      const cleanOut = this.clean(translated);
      if (cleanOut) {
        if (this.translateCache.size > 40) {
          const firstKey = this.translateCache.keys().next().value;
          if (firstKey) this.translateCache.delete(firstKey);
        }
        this.translateCache.set(cacheKey, cleanOut);
        return cleanOut;
      }
    } catch {
      // Fallback gracefully if translation backend is offline/unconfigured
    }
    return cleanedText;
  }

  async speak(
    text: string,
    opts: { browserOnly?: boolean; allowAiVoice?: boolean; skipTranslation?: boolean } = {}
  ): Promise<boolean> {
    this.stop();
    const cleaned = this.clean(text);
    if (!cleaned) {
      this.notice = t("vNothing", this.currentLang);
      this.emit();
      return false;
    }
    this.lastText = text;
    this.needsVoiceConsent = false;
    const my = this.token;
    this.state = "loading";
    this.emit();

    const target = this.resolveTargetLang(cleaned);
    const spokenForPronunciation = pronounceNormalize(cleaned, target.code);

    const hasBackendTts = Boolean(this.backendStatus.gemini_tts || this.backendStatus.sarvam_tts);
    const isAiVoiceSelected =
      this.selectedVoiceName.startsWith("gemini:") || this.selectedVoiceName.startsWith("sarvam:");
    const isBrowserVoiceChosen = Boolean(
      this.selectedVoiceName && !isAiVoiceSelected
    );
    // Built-in web voice-over plays directly whenever backend neural TTS is configured
    // unless the user specifically selected a device browser voice or browserOnly mode.
    const canUseInBuiltWebVoice = hasBackendTts && !isBrowserVoiceChosen && !opts.browserOnly;

    // Inspect local voices early so we know whether native synthesis supports this language
    const voices = await this.loadVoices();
    if (my !== this.token) return false;
    const matchedLocalVoice = this.pickVoice(voices, target.code);

    const shouldUseCloudTts =
      canUseInBuiltWebVoice &&
      (isAiVoiceSelected || !matchedLocalVoice || target.code.split("-")[0] !== "en" || hasBackendTts);

    if (shouldUseCloudTts) {
      try {
        this.abortCtl = new AbortController();
        const geminiVoice = this.selectedVoiceName.startsWith("gemini:")
          ? this.selectedVoiceName.slice("gemini:".length)
          : this.voiceGender === "male"
          ? "Charon"
          : "Kore";
        const engine = this.selectedVoiceName.startsWith("sarvam:")
          ? "sarvam"
          : this.selectedVoiceName.startsWith("gemini:")
          ? "gemini"
          : "auto";

        const r = await apiFetch("/api/tts", {
          method: "POST",
          signal: this.abortCtl.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: spokenForPronunciation.slice(0, 2000),
            lang: target.detectedFromText ? "auto" : this.currentLang,
            targetLangCode: target.code,
            targetLangName: target.englishName,
            skipTranslation: Boolean(opts.skipTranslation),
            voiceName: geminiVoice,
            rate: this.rate,
            gender: this.voiceGender,
            engine,
          }),
        });
        if (!r.ok) throw new Error(`TTS HTTP ${r.status}`);
        const mimeType = r.headers.get("content-type") || "audio/wav";
        const buf = await r.arrayBuffer();
        if (!buf.byteLength) throw new Error("Empty TTS audio");
        const blob = new Blob([buf], { type: mimeType });
        if (my !== this.token) return false;
        this.audioUrl = URL.createObjectURL(blob);
        this.audio = new Audio(this.audioUrl);
        this.audio.playbackRate = Math.max(0.6, Math.min(1.6, this.rate / 0.92));
        this.audio.onended = () => {
          if (my === this.token) this.stop();
        };
        this.audio.onerror = () => {
          if (my === this.token) {
            this.speak(text, { browserOnly: true, skipTranslation: opts.skipTranslation });
          }
        };
        await this.audio.play();
        if (my !== this.token) return false;
        this.state = "speaking";
        this.emit();
        return true;
      } catch {
        if (my !== this.token) return false;
        // Seamless automatic fallback to browser Web Speech synthesis
      }
    }

    if (!this.supported) {
      this.setNotice(t("vNoSupport", this.currentLang));
      return false;
    }

    if (!matchedLocalVoice) {
      const base = target.code.split(/[-_]/)[0].toLowerCase();
      if (base !== "en") {
        this.setNotice(t("vNoVoiceForLang", this.currentLang).replace("{lang}", target.label));
        return false;
      }
    }

    // Translate text to the chosen Read Aloud language before speaking with browser synthesis
    const translatedForBrowser = opts.skipTranslation
      ? cleaned
      : await this.translateForSpeechIfNeeded(cleaned, target.code);
    if (my !== this.token) return false;
    const browserSpokenText = pronounceNormalize(translatedForBrowser, target.code);

    const chosenVoice = matchedLocalVoice || voices.find((v) => /in|en/i.test(v.lang)) || voices[0] || null;
    this.chunks = this.split(browserSpokenText, 130);
    this.idx = 0;
    this.state = "speaking";
    this.emit();

    // Small 35ms settle gap after ss.cancel() prevents Chromium/Edge silent-drop race
    this.delaySpeakTimer = window.setTimeout(() => {
      if (my === this.token && this.state === "speaking") {
        this.run(my, chosenVoice, target.code);
      }
    }, 35);
    return true;
  }

  private run(my: number, voice: SpeechSynthesisVoice | null, code: string) {
    if (my !== this.token || !this.ss) return;
    if (this.idx >= this.chunks.length) {
      this.stop();
      return;
    }
    const piece = this.chunks[this.idx];
    const ut = new SpeechSynthesisUtterance(piece);
    this.activeUtterance = ut;
    ut.lang = voice?.lang || code;
    if (voice) {
      ut.voice = voice;
    }
    ut.rate = Math.max(0.6, Math.min(1.5, this.rate));
    ut.pitch = 1;

    let started = false;
    ut.onstart = () => {
      started = true;
      this.clearTimers();
    };
    ut.onend = () => {
      this.activeUtterance = null;
      if (my !== this.token || this.state !== "speaking") return;
      this.idx++;
      this.run(my, voice, code);
    };
    ut.onerror = (ev) => {
      this.activeUtterance = null;
      if (my !== this.token) return;
      if (ev.error === "canceled" || ev.error === "interrupted") return;
      this.stop();
    };

    this.clearTimers();
    this.startTimer = window.setTimeout(() => {
      if (my === this.token && !started && this.state === "speaking") {
        // Retry once without forcing a voice before giving up
        const retryUt = new SpeechSynthesisUtterance(piece);
        this.activeUtterance = retryUt;
        retryUt.lang = code;
        retryUt.rate = ut.rate;
        retryUt.onend = ut.onend;
        retryUt.onerror = () => {
          if (my === this.token) this.stop();
        };
        try {
          this.ss?.cancel();
          window.setTimeout(() => {
            if (my === this.token) this.ss?.speak(retryUt);
          }, 30);
        } catch {
          this.stop();
        }
      }
    }, 5500);

    try {
      this.ss.speak(ut);
    } catch {
      this.setNotice(t("vNoSupport", this.currentLang));
    }
  }

  pause() {
    if (this.state !== "speaking") return;
    if (this.audio) {
      this.audio.pause();
      this.state = "paused";
      this.emit();
      return;
    }
    this.token++;
    this.clearTimers();
    try {
      this.ss?.cancel();
    } catch {
      // ignore
    }
    this.state = "paused";
    this.emit();
  }

  async resume() {
    if (this.state !== "paused") return;
    if (this.audio) {
      try {
        await this.audio.play();
        this.state = "speaking";
        this.emit();
      } catch {
        this.stop();
      }
      return;
    }
    const my = ++this.token;
    this.state = "speaking";
    this.emit();
    const voices = await this.loadVoices();
    if (my !== this.token) return;
    const target = this.resolveTargetLang(this.lastText);
    this.run(my, this.pickVoice(voices, target.code), target.code);
  }

  playPage() {
    return this.speak(this.pageText || this.lastText);
  }
}

export const Speech = new SpeechManager();

/**
 * Local Web Speech API recognition with automatic MediaRecorder + server transcription
 * fallback when browser SpeechRecognition is unavailable.
 */
export function startVoiceRecognition(
  langCode: string,
  onResult: (transcript: string) => void,
  onError: (msgKey: "micNo" | "micDenied" | "micFail") => void,
  onEnd?: () => void
): (() => void) | null {
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;

  if (!Rec) {
    // Fallback to MediaRecorder clip capture + Gemini STT transcription
    return startAudioClipRecorder(langCode, onResult, onError, onEnd);
  }

  Speech.stop();
  const r = new Rec();
  r.lang = langCode;
  r.continuous = false;
  r.interimResults = false;
  r.onresult = (e) => {
    const text = e.results?.[0]?.[0]?.transcript || "";
    if (text) onResult(text);
  };
  r.onerror = (e) => {
    if (e.error === "service-not-allowed" || e.error === "language-not-supported") {
      // Fallback cleanly to MediaRecorder if local recognizer rejects regional language
      startAudioClipRecorder(langCode, onResult, onError, onEnd);
      return;
    }
    onError(e.error === "not-allowed" ? "micDenied" : "micFail");
  };
  r.onend = () => {
    onEnd?.();
  };
  try {
    r.start();
    return () => {
      try {
        r.stop();
      } catch {
        // ignore
      }
    };
  } catch {
    return startAudioClipRecorder(langCode, onResult, onError, onEnd);
  }
}

export function startAudioClipRecorder(
  langCode: string,
  onResult: (transcript: string) => void,
  onError: (msgKey: "micNo" | "micDenied" | "micFail") => void,
  onEnd?: () => void
): (() => void) | null {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    onError("micNo");
    onEnd?.();
    return null;
  }

  Speech.stop();
  let stopped = false;
  let recorder: MediaRecorder | null = null;
  let streamRef: MediaStream | null = null;
  const chunks: BlobPart[] = [];

  const cleanupStream = () => {
    streamRef?.getTracks().forEach((tr) => tr.stop());
    streamRef = null;
  };

  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((stream) => {
      if (stopped) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      streamRef = stream;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        cleanupStream();
        try {
          const blob = new Blob(chunks, { type: recorder?.mimeType || "audio/webm" });
          const reader = new FileReader();
          reader.onloadend = async () => {
            try {
              const dataUrl = String(reader.result || "");
              const b64 = dataUrl.split(",")[1] || "";
              if (!b64) {
                onError("micFail");
                onEnd?.();
                return;
              }
              const transcript = await transcribeAudioFile(b64, recorder?.mimeType || "audio/webm", langCode);
              if (transcript) onResult(transcript);
              else onError("micFail");
            } catch {
              onError("micFail");
            } finally {
              onEnd?.();
            }
          };
          reader.readAsDataURL(blob);
        } catch {
          onError("micFail");
          onEnd?.();
        }
      };
      recorder.start();
      // Auto-stop after 10 seconds if user didn't tap stop
      window.setTimeout(() => {
        if (recorder && recorder.state === "recording") {
          try {
            recorder.stop();
          } catch {
            // ignore
          }
        }
      }, 10_000);
    })
    .catch((err) => {
      cleanupStream();
      const name = err instanceof Error ? err.name : "";
      onError(name === "NotAllowedError" ? "micDenied" : "micNo");
      onEnd?.();
    });

  return () => {
    stopped = true;
    if (recorder && recorder.state === "recording") {
      try {
        recorder.stop();
      } catch {
        cleanupStream();
        onEnd?.();
      }
    } else {
      cleanupStream();
      onEnd?.();
    }
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error?: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}
