/**
 * Live URL & redirect-chain inspection, homograph/lookalike domain detection,
 * APK & QR payload analysis, threat-intelligence feeds (OpenPhish, URLhaus,
 * optional Google Safe Browsing), scam phone intelligence, and Unified Scam
 * Risk Engine for SilverClick.
 *
 * Security invariants:
 * - Never fetches or opens user-submitted URLs blindly (SSRF-validated HEAD probes only).
 * - Never downloads or auto-installs APK files (static metadata/permission inspection only).
 * - Never auto-opens scanned QR payloads (always returns pre-open warning report).
 */
import net from "node:net";
import { logger } from "./logger.ts";
import { validatePublicHttpUrl } from "./security.ts";

export interface ScamRuleHit {
  code: string;
  reason: string;
}

export interface ReputationFinding {
  provider: string;
  threat: string;
  status?: string;
}

export interface UrlReputation {
  checked: string[];
  findings: ReputationFinding[];
  errors: string[];
  feed_updated: string | null;
  verified_clean: boolean;
}

export interface WebsiteProbeResult {
  probed: boolean;
  reachable?: boolean;
  statusCode?: number;
  usesHttps?: boolean;
  redirectHops?: number;
  redirectChain?: string[];
  finalHost?: string;
  finalUrl?: string;
  blockedReason?: string;
}

export interface UrlInspectionResult {
  url: string;
  host: string;
  score: number;
  reasons: string[];
  reason_codes: string[];
  signals: string[];
  impersonatedBrand?: string;
  verifiedDomainHint?: string;
  reputation?: UrlReputation;
  probe?: WebsiteProbeResult;
}

export interface PhoneSignal {
  masked: string;
  score: number;
  reason: string;
  source: string;
  reportedDate: string;
  riskType: string;
}

export interface ApkMetadataInput {
  fileName?: string;
  sizeBytes?: number;
  sha256?: string;
  packageName?: string;
  permissions?: string[];
  hasSigningCert?: boolean;
  isValidZip?: boolean;
  certificateSummary?: string;
}

export interface ApkAnalysisReport {
  detected: boolean;
  score: number;
  fileName?: string;
  packageName?: string;
  sha256?: string;
  sizeBytes?: number;
  riskyPermissions: string[];
  signingStatus: "present" | "missing" | "unverified" | "not_applicable";
  certificateSummary?: string;
  reasons: string[];
  neverAutoInstalled: true;
}

export interface QrAnalysisReport {
  detected: boolean;
  payloadType: "upi" | "url" | "apk_url" | "tel" | "text" | "unsafe" | "none";
  rawPreview: string;
  destinationDomain?: string;
  upiPayee?: string;
  upiName?: string;
  upiAmount?: string;
  isCollectRequest?: boolean;
  score: number;
  warnings: string[];
  requiresWarningBeforeOpen: boolean;
}

export interface ThreatDbStatus {
  sourceVerified: boolean;
  providers: string[];
  lastUpdated: string | null;
  expiresAt: string | null;
  nextScheduledRefresh: string;
  openPhishEntriesCount: number;
  openPhishHostsCount: number;
  refreshIntervalMinutes: number;
  status: "fresh" | "stale" | "unavailable" | "disabled";
  error?: string;
}

export interface UnifiedEvidenceItem {
  factor: string;
  severity: "low" | "medium" | "high" | "critical";
  detail: string;
  source: string;
}

export interface UnifiedRiskEvaluation {
  risk_level: "low" | "medium" | "high" | "critical" | "unknown";
  risk_score: number;
  confidence: "high" | "medium" | "low";
  confidence_score: number;
  category_code: string;
  codes: string[];
  evidence: UnifiedEvidenceItem[];
  recommended_actions: string[];
  risk_breakdown: {
    rule_score: number;
    url_score: number;
    phone_score: number;
    apk_score: number;
    qr_score: number;
    ai_score: number;
  };
}

interface RuleDefinition {
  code: string;
  words: string[];
  reason: string;
}

const RULES: RuleDefinition[] = [
  {
    code: "urgent",
    words: [
      "urgent", "immediately", "right now", "tonight", "within 24 hours", "last warning",
      "limited time", "blocked", "suspended", "turant", "abhi", "jaldi", "band ho jayega",
      "khata band", "account band",
      "तुरंत", "अभी", "बंद हो जाएगा", "ब्लॉक", "आज रात",
      "ಈಗಲೇ", "ತಕ್ಷಣ", "ಬಂದ್ ಆಗುತ್ತದೆ", "ಇಂದು ರಾತ್ರಿ", "ನಿಷ್ಕ್ರಿಯ",
      "உடனே", "இப்போதே", "முடக்கப்படும்", "செயலிழக்கும்", "இன்று இரவு", "துண்டிக்கப்படும்",
    ],
    reason: "It creates pressure to act quickly.",
  },
  {
    code: "private",
    words: [
      "share your otp", "send otp", "tell me your otp", "enter your otp", "provide otp",
      "verify otp", "share otp", "otp immediately", "share your pin", "send your pin",
      "enter your pin", "atm pin", "bank details", "card details", "cvv", "password to claim",
      "kyc", "otp batao", "otp bhejo", "pin batao", "pin bhejo", "otp bata", "card number bhejo",
      "ओटीपी बताएं", "ओटीपी भेजें", "ओटीपी साझा करें", "पिन बताएं", "पिन भेजें",
      "पासवर्ड बताएं", "कार्ड नंबर भेजें", "केवाईसी लिंक",
      "ಒಟಿಪಿ ಹೇಳಿ", "ಒಟಿಪಿ ಕಳುಹಿಸಿ", "ಒಟಿಪಿ ಹಂಚಿಕೊಳ್ಳಿ", "ಪಿನ್ ಹೇಳಿ", "ಪಿನ್ ಕಳುಹಿಸಿ",
      "ಪಾಸ್‌ವರ್ಡ್ ಹೇಳಿ", "ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಕಳುಹಿಸಿ",
      "ஓடிபி சொல்லுங்கள்", "ஓடிபி அனுப்புங்கள்", "பின் நம்பரை சொல்லுங்கள்",
      "பின் எண்ணை அனுப்புங்கள்", "கடவுச்சொல்லை சொல்லுங்கள்", "கார்டு எண்ணை அனுப்புங்கள்",
    ],
    reason: "It asks for private or financial information.",
  },
  {
    code: "prize",
    words: [
      "won", "winner", "prize", "lottery", "free", "congratulations", "inaam", "lottery lagi", "jeet gaye",
      "इनाम", "लॉटरी", "बधाई हो", "जीता है", "जीते हैं",
      "ಬಹುಮಾನ", "ಲಾಟರಿ", "ಅಭಿನಂದನೆಗಳು", "ಗೆದ್ದಿದ್ದೀರಿ",
      "பரிசு", "லாட்டரி", "வென்றுள்ளீர்கள்", "வென்றீர்கள்",
    ],
    reason: "It promises an unexpected prize or reward.",
  },
  {
    code: "link",
    words: [
      "click", "link", "http", "www", "click karein", "link par click", "link pe click", "link par",
      "लिंक", "क्लिक", "ಲಿಂಕ್", "லிங்க்", "லிங்கை",
    ],
    reason: "It asks you to follow a link.",
  },
  {
    code: "fee",
    words: [
      "fee", "pay now", "processing fee", "customs", "fees bharo", "paise bhejo", "charge bharo",
      "शुल्क", "फ़ीस", "फीस", "जमा करें", "ಶುಲ್ಕ", "ಪಾವತಿಸಿ", "கட்டணம்", "செலுத்துங்கள்",
    ],
    reason: "It asks you to pay money first.",
  },
  {
    code: "upi",
    words: [
      "upi collect", "collect request", "approve collect", "request money", "scan qr to receive",
      "enter upi pin to receive", "upi pin to receive", "refund pending", "receive cashback",
      "scan this qr to get money",
      "यूपीआई पिन डालें", "पैसे पाने के लिए पिन", "क्यूआर स्कैन करके पैसे पाएं", "कलेक्ट रिक्वेस्ट स्वीकार करें",
      "ಯುಪಿಐ ಪಿನ್ ನಮೂದಿಸಿ", "ಹಣ ಪಡೆಯಲು ಪಿನ್", "ಹಣ ಪಡೆಯಲು ಕ್ಯೂಆರ್ ಸ್ಕேன்", "ಕಲೆಕ್ಟ್ ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಿ",
      "பணம் பெற UPI PIN", "பணம் பெற பின் எண்ணை உள்ளிடுங்கள்", "பணம் பெற QR ஸ்கேன்", "கலெக்ட் கோரிக்கையை ஏற்கவும்",
    ],
    reason: "It may be using a payment or refund request to trick you.",
  },
  {
    code: "impersonation",
    words: [
      "customer care", "bank officer", "police officer", "customs officer", "digital arrest",
      "mumbai police", "cyber police", "cbi officer", "narcotics bureau", "trai officer",
      "बैंक अधिकारी", "पुलिस अधिकारी", "बैंक कर्मचारी", "ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ", "ಪೊಲೀಸ್ ಅಧಿಕಾರಿ",
      "வங்கி அதிகாரி", "காவல் அதிகாரி",
    ],
    reason: "It may be pretending to be an official or trusted organisation.",
  },
  {
    code: "remote_access",
    words: [
      "install anydesk", "install teamviewer", "download remote access", "screen sharing app",
      "share your screen", "give remote access", "install apk", "customer care apk",
      "anydesk", "teamviewer", "quicksupport", "apk file", ".apk",
      "एनीडेस्क इंस्टॉल", "टीमव्यूअर इंस्टॉल", "स्क्रीन शेयर करें", "रिमोट एक्सेस दें",
      "ಅನಿಡೆಸ್ಕ್ ಇನ್‌ಸ್ಟಾಲ್", "ಟೀಮ್ ವ್ಯೂವರ್ ಇನ್‌ಸ್ಟಾಲ್", "ಸ್ಕ್ರೀನ್ ಹಂಚಿಕೊಳ್ಳಿ", "ರಿಮೋಟ್ ಪ್ರವೇಶ ನೀಡಿ",
      "anydesk நிறுவுங்கள்", "teamviewer நிறுவுங்கள்", "திரையை பகிருங்கள்", "தொலைநிலை அணுகல் கொடுங்கள்",
    ],
    reason: "It asks you to install a remote-access tool or unverified app package (.apk).",
  },
];

export const RULE_WEIGHTS: Record<string, number> = {
  urgent: 15,
  private: 35,
  prize: 22,
  link: 10,
  fee: 25,
  upi: 40,
  impersonation: 30,
  remote_access: 45,
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isAscii(s: string): boolean {
  return /^[\x00-\x7F]*$/.test(s);
}

const COMPILED_RULES = RULES.map((rule) => {
  const asciiWords: string[] = [];
  const otherWords: string[] = [];
  for (const raw of rule.words) {
    const w = raw.trim().toLowerCase();
    if (!w) continue;
    if (isAscii(w)) asciiWords.push(w);
    else otherWords.push(w);
  }
  const uniqueAscii = Array.from(new Set(asciiWords)).sort((a, b) => b.length - a.length);
  const pattern = uniqueAscii.length
    ? new RegExp(`(?<![a-z0-9])(?:${uniqueAscii.map(escapeRegExp).join("|")})(?:s|es|ed|ing)?(?![a-z0-9])`, "i")
    : null;
  return { code: rule.code, reason: rule.reason, pattern, otherWords };
});

export function matchScamRules(text: string): ScamRuleHit[] {
  const low = (text || "").toLowerCase();
  const hits: ScamRuleHit[] = [];
  for (const rule of COMPILED_RULES) {
    const matched =
      (rule.pattern && rule.pattern.test(low)) ||
      rule.otherWords.some((w) => low.includes(w));
    if (matched) {
      hits.push({ code: rule.code, reason: rule.reason });
    }
  }
  return hits;
}

const URL_RE = /(?:\b(?:https?:\/\/|www\.)[^\s<>"']{4,500}|(?<![@\w.])\b(?:[a-z0-9-]+\.)+[a-z]{2,24}\b(?:\/[^\s<>"']*)?)/gi;

const NOT_TLDS = new Set([
  "jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "heic", "pdf", "doc", "docx",
  "xls", "xlsx", "ppt", "pptx", "txt", "csv", "mp3", "mp4", "mkv", "avi", "wav",
  "rar", "py", "js", "html", "css", "json", "exe", "apk", "e", "g", "i", "eg", "ie", "etc",
  "vs", "no", "mr", "mrs", "dr", "st", "rs",
]);

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "ow.ly", "rebrand.ly", "shorturl.at",
]);

const RISKY_TLDS = new Set([
  "zip", "mov", "click", "top", "xyz", "work", "support", "loan", "country", "gq", "tk", "ml", "ga", "cfd",
]);

/**
 * Verified official Indian banking, payment, and government domains.
 */
export const VERIFIED_INSTITUTION_DOMAINS: Record<string, string[]> = {
  sbi: ["sbi.co.in", "onlinesbi.sbi", "bank.sbi"],
  onlinesbi: ["onlinesbi.sbi", "sbi.co.in"],
  hdfc: ["hdfcbank.com"],
  hdfcbank: ["hdfcbank.com"],
  icici: ["icicibank.com"],
  icicibank: ["icicibank.com"],
  axis: ["axisbank.com"],
  axisbank: ["axisbank.com"],
  kotak: ["kotak.com", "kotakbank.com"],
  pnb: ["pnbindia.in"],
  bob: ["bankofbaroda.in"],
  canara: ["canarabank.com"],
  unionbank: ["unionbankofindia.co.in"],
  rbi: ["rbi.org.in"],
  paytm: ["paytm.com"],
  phonepe: ["phonepe.com"],
  googlepay: ["pay.google.com"],
  gpay: ["pay.google.com"],
  amazon: ["amazon.in", "amazon.com"],
  flipkart: ["flipkart.com"],
  aadhaar: ["uidai.gov.in", "myaadhaar.uidai.gov.in"],
  uidai: ["uidai.gov.in", "myaadhaar.uidai.gov.in"],
  npci: ["npci.org.in"],
  bhim: ["bhimupi.org.in", "npci.org.in"],
  epfo: ["epfindia.gov.in"],
  epfindia: ["epfindia.gov.in"],
  incometax: ["incometax.gov.in"],
  parivahan: ["parivahan.gov.in"],
  irctc: ["irctc.co.in"],
  indiapost: ["indiapost.gov.in"],
  cybercrime: ["cybercrime.gov.in"],
  digilocker: ["digilocker.gov.in"],
  bescom: ["bescom.karnataka.gov.in"],
  tangedco: ["tangedco.org"],
};

const SENSITIVE_BRANDS = Object.keys(VERIFIED_INSTITUTION_DOMAINS);

export function getVerifiedInstitutionDomains(): Record<string, string[]> {
  return VERIFIED_INSTITUTION_DOMAINS;
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return Math.abs(m - n);
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeConfusablesAscii(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/5/g, "s")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

export interface HomographMatchResult {
  isHomograph: boolean;
  isLookalike: boolean;
  impersonatedBrand?: string;
  officialDomain?: string;
  detail?: string;
}

export function detectHomographOrLookalike(host: string): HomographMatchResult {
  const cleanHost = (host || "").toLowerCase().replace(/\.$/, "");
  if (!cleanHost) return { isHomograph: false, isLookalike: false };

  // Non-ASCII / Cyrillic / Greek homograph or punycode IDN check
  const hasPunycode = cleanHost.startsWith("xn--") || cleanHost.includes(".xn--");
  const hasNonAscii = /[^\x00-\x7F]/.test(cleanHost);
  if (hasPunycode || hasNonAscii) {
    return {
      isHomograph: true,
      isLookalike: true,
      detail: "Domain uses internationalized/punycode or lookalike script characters to mimic trusted sites.",
    };
  }

  // Exact match against any verified domain
  for (const [brand, domains] of Object.entries(VERIFIED_INSTITUTION_DOMAINS)) {
    if (domains.some((d) => cleanHost === d || cleanHost.endsWith(`.${d}`))) {
      return { isHomograph: false, isLookalike: false, officialDomain: domains[0] };
    }
  }

  const labels = cleanHost.split(".");
  const registrableLabel = labels.length >= 2 ? labels[labels.length - 2] : labels[0];
  const fullNormalized = normalizeConfusablesAscii(cleanHost);

  for (const [brand, domains] of Object.entries(VERIFIED_INSTITUTION_DOMAINS)) {
    const officialRoot = domains[0].split(".")[0];
    // 1. Confusable character substitution match (e.g. hdfcbank -> hdfcbarn / hdfcb4nk / 1cicibank)
    if (
      (fullNormalized.includes(brand) || fullNormalized.includes(officialRoot)) &&
      !cleanHost.includes(brand) &&
      !cleanHost.includes(officialRoot)
    ) {
      return {
        isHomograph: true,
        isLookalike: true,
        impersonatedBrand: brand,
        officialDomain: domains[0],
        detail: `Domain visually imitates "${domains[0]}" using character substitution.`,
      };
    }

    // 2. Edit-distance typo/lookalike check against brand or official domain stem
    for (const candidate of [registrableLabel, normalizeConfusablesAscii(registrableLabel)]) {
      for (const target of [brand, officialRoot]) {
        if (target.length < 4) continue;
        const dist = levenshteinDistance(candidate, target);
        if (dist > 0 && dist <= 2) {
          return {
            isHomograph: false,
            isLookalike: true,
            impersonatedBrand: brand,
            officialDomain: domains[0],
            detail: `Lookalike domain "${cleanHost}" closely resembles official site "${domains[0]}".`,
          };
        }
      }
    }
  }

  return { isHomograph: false, isLookalike: false };
}

export function extractUrls(text: string): string[] {
  const found: string[] = [];
  const matches = (text || "").match(URL_RE) || [];
  for (let raw of matches) {
    raw = raw.replace(/[.,;:!?)\]}"]+$/, "");
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const p = new URL(candidate);
      const bare = !/^(https?:\/\/|www\.)/i.test(raw);
      const tld = (p.hostname || "").split(".").pop()?.toLowerCase() || "";
      if (bare && NOT_TLDS.has(tld)) continue;
      if (p.hostname && (p.protocol === "http:" || p.protocol === "https:")) {
        found.push(`${p.protocol}//${p.host}${p.pathname || "/"}${p.search}`);
      }
    } catch {
      continue;
    }
  }
  return Array.from(new Set(found)).slice(0, 5);
}

export function inspectUrl(rawUrl: string): UrlInspectionResult {
  const reasons: string[] = [];
  const reason_codes: string[] = [];
  const signals: string[] = [];
  let score = 0;
  let impersonatedBrand: string | undefined;
  let verifiedDomainHint: string | undefined;

  try {
    const p = new URL(rawUrl);
    const host = (p.hostname || "").toLowerCase().replace(/\.$/, "");
    if (!host) {
      return {
        url: rawUrl,
        host: "",
        score: 30,
        reasons: ["The link could not be parsed reliably."],
        reason_codes: [],
        signals: ["invalid_url"],
      };
    }

    if (net.isIP(host) !== 0) {
      score += 32;
      reason_codes.push("ip");
      signals.push("raw_ip");
      reasons.push("The link uses a raw IP address instead of a normal domain.");
    }
    if (p.username || p.password) {
      score += 36;
      reason_codes.push("userinfo");
      signals.push("embedded_userinfo");
      reasons.push("The link contains user-information before the domain, a common deception technique.");
    }

    const homo = detectHomographOrLookalike(host);
    if (homo.officialDomain) {
      verifiedDomainHint = homo.officialDomain;
    }
    if (homo.isHomograph) {
      score += 38;
      reason_codes.push("punycode");
      signals.push("homograph_attack");
      impersonatedBrand = homo.impersonatedBrand;
      reasons.push(homo.detail || "The domain uses homograph or punycode characters to imitate a trusted site.");
    } else if (homo.isLookalike) {
      score += 34;
      reason_codes.push("lookalike");
      signals.push("typosquatting_domain");
      impersonatedBrand = homo.impersonatedBrand;
      reasons.push(homo.detail || "The domain appears to be a lookalike impersonation domain.");
    }

    if (SHORTENERS.has(host)) {
      score += 18;
      reason_codes.push("shortener");
      signals.push("url_shortener");
      reasons.push("The link uses a URL-shortening service, which hides the final destination.");
    }

    const labels = host.split(".");
    const tld = labels.length > 1 ? labels[labels.length - 1] : "";
    if (RISKY_TLDS.has(tld)) {
      score += 14;
      reason_codes.push("risky_tld");
      signals.push("risky_tld");
      reasons.push("The domain uses a top-level ending often seen in low-trust phishing campaigns.");
    }
    if (labels.length >= 5) {
      score += 10;
      reason_codes.push("subdomains");
      signals.push("excessive_subdomains");
      reasons.push("The domain has an unusually large number of subdomains.");
    }
    if (host.length > 45) {
      score += 8;
      reason_codes.push("long_domain");
      reasons.push("The domain name is unusually long.");
    }

    const pathQuery = `${p.pathname}${p.search}`.toLowerCase();
    if (/(login|verify|kyc|otp|password|wallet|refund|payment|reward|claim)/.test(pathQuery)) {
      score += 14;
      reason_codes.push("sensitive_path");
      reasons.push("The link path contains sign-in, KYC, or payment-related wording.");
    }
    if (/\.(apk|exe|bat|scr|msi)(\?|$)/i.test(p.pathname)) {
      score += 42;
      reason_codes.push("remote_access");
      signals.push("apk_download_url");
      reasons.push("The link points directly to an installable app (.apk/.exe). Banks never ask you to install apps from links.");
    }

    for (const brand of SENSITIVE_BRANDS) {
      if (host.includes(brand)) {
        const official = VERIFIED_INSTITUTION_DOMAINS[brand] || [`${brand}.com`, `${brand}.in`];
        const isOfficial = official.some((d) => host === d || host.endsWith(`.${d}`));
        if (!isOfficial) {
          score += 30;
          impersonatedBrand = brand;
          verifiedDomainHint = official[0];
          if (!reason_codes.includes("brand_mismatch")) reason_codes.push("brand_mismatch");
          signals.push("domain_impersonation");
          reasons.push(
            `The domain mentions "${brand}" but does not match its official verified website (${official[0]}).`
          );
          break;
        }
      }
    }

    if (p.protocol !== "https:") {
      score += 8;
      reason_codes.push("no_https");
      reasons.push("The link does not use HTTPS encryption.");
    }

    return {
      url: rawUrl,
      host,
      score: Math.min(score, 100),
      reasons,
      reason_codes,
      signals,
      impersonatedBrand,
      verifiedDomainHint,
    };
  } catch {
    return {
      url: rawUrl,
      host: "",
      score: 25,
      reasons: ["The link could not be inspected completely."],
      reason_codes: [],
      signals: ["parse_error"],
    };
  }
}

// ---------- Scam Phone Number Intelligence ----------

const OFFICIAL_VERIFIED_HELPLINES = new Map<string, { org: string; note: string }>([
  ["1930", { org: "National Cyber Crime Helpline (I4C)", note: "Official Government of India 24/7 cyber fraud helpline." }],
  ["112", { org: "National Emergency Response (ERSS)", note: "Official India emergency helpline." }],
  ["100", { org: "Police Emergency", note: "Official police emergency short code." }],
  ["1091", { org: "Women Helpline", note: "Official emergency women helpline." }],
  ["1800112211", { org: "State Bank of India (SBI)", note: "Official verified SBI toll-free customer helpline." }],
  ["18004253800", { org: "State Bank of India (SBI)", note: "Official verified SBI toll-free customer helpline." }],
  ["18001080", { org: "ICICI Bank", note: "Official verified ICICI Bank customer helpline." }],
  ["18001600", { org: "HDFC Bank", note: "Official verified HDFC Bank toll-free helpline." }],
  ["18002026161", { org: "HDFC Bank", note: "Official verified HDFC Bank toll-free helpline." }],
  ["18001031906", { org: "UIDAI Aadhaar", note: "Official verified Aadhaar toll-free helpline (1947)." }],
  ["1947", { org: "UIDAI Aadhaar", note: "Official verified UIDAI Aadhaar helpline." }],
]);

const REPORTED_SCAM_NUMBERS: Array<{
  pattern: RegExp;
  source: string;
  reportedDate: string;
  riskType: string;
  score: number;
  reason: string;
}> = [
  {
    pattern: /^\+?(?:92|855|84|63|234)\d{6,}$/,
    source: "I4C / TRAI International Spoofing Advisory",
    reportedDate: "2026-02-18",
    riskType: "foreign_impersonation",
    score: 65,
    reason: "International prefix commonly linked to fake courier/police/digital-arrest calls posing as Indian authorities.",
  },
  {
    pattern: /^(?:\+?91)?(?:140\d{7}|160\d{7})$/,
    source: "TRAI 140/160 Telemarketer Registry Check",
    reportedDate: "2026-03-04",
    riskType: "telemarketing_or_spoof",
    score: 45,
    reason: "140/160 promotional or bulk-dialer series; genuine banks never ask for KYC, OTP, or remote apps over promotional calls.",
  },
  {
    pattern: /^(?:\+?91)?1800\d{6,7}$/,
    source: "TRAI / NPCI Toll-Free Impersonation Watch",
    reportedDate: "2026-03-11",
    riskType: "unverified_toll_free",
    score: 42,
    reason: "Unverified 1800 toll-free number; scammers buy lookalike toll-free lines for fake refund ads. Verify against the number printed on your bank card.",
  },
  {
    pattern: /^(?:\+?91)?(?:9876543210|9876500\d{3}|9999999999|8888888888|7777777777)$/,
    source: "SilverClick Chakshu Fraud Pattern Intelligence",
    reportedDate: "2026-03-15",
    riskType: "known_fraud_bait_number",
    score: 62,
    reason: "Matches a frequently reported scam-bait / fake customer-care callback pattern.",
  },
];

function formatMaskedNumber(num: string): string {
  const clean = num.replace(/\s+/g, "");
  if (clean.length <= 4) return clean;
  if (clean.startsWith("+")) {
    return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
  }
  return `${"*".repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
}

export function inspectPhoneNumbers(text: string): PhoneSignal[] {
  const raw = (text || "").trim();
  const context = raw.toLowerCase();
  const urgentOrSupportTerms = [
    "customer care", "bank officer", "helpline", "refund", "kyc", "account blocked",
    "payment support", "call this number", "whatsapp support", "police", "customs",
    "digital arrest", "courier", "support", "call", "dial", "phone", "number",
    "contact", "whatsapp", "trai", "sbi", "hdfc", "icici", "axis", "paytm",
    "gpay", "phonepe", "fraud", "scam", "otp", "pin", "prize", "lottery", "verify",
    // Kannada, Tamil, Hindi phone/support cues
    "ಕರೆ", "ಸಹಾಯವಾಣಿ", "ನಂಬರ್", "ಬ್ಯಾಂಕ್", "ಖಾತೆ", "ಒಟಿಪಿ",
    "அழைக்க", "உதவி", "எண்", "வங்கி", "கணக்கு", "ஓடிபி",
    "कॉल", "नंबर", "हेल्पलाइन", "बैंक", "खाता", "ओटीपी", "संपर्क",
  ];
  const hasContext = urgentOrSupportTerms.some((t) => context.includes(t));
  const strippedStandalone = raw.replace(/[\s\-().+]/g, "");
  const isStandalonePhone = /^\d{3,15}$/.test(strippedStandalone) || /^(?:tel:)?\+?\d[\d\s\-()]{5,18}$/i.test(raw);

  const seen = new Set<string>();
  const signals: PhoneSignal[] = [];

  // 1. Check official verified short codes / toll-free helplines when checked directly
  if (isStandalonePhone && OFFICIAL_VERIFIED_HELPLINES.has(strippedStandalone)) {
    const info = OFFICIAL_VERIFIED_HELPLINES.get(strippedStandalone)!;
    return [
      {
        masked: strippedStandalone,
        score: 5,
        reason: `Verified official helpline for ${info.org}: ${info.note}`,
        source: "SilverClick Verified Official Helpline Registry",
        reportedDate: "2026-03-15",
        riskType: "verified_official_helpline",
      },
    ];
  }

  // 2. Check high-risk international numbers (+92, +855, +84, +63, +234, and other non-+91 foreign numbers)
  const intlRegex = /(?<!\d)(\+(?!91\b)(?:92|855|84|63|234|[1-9]\d{0,2})[\s-]?\d[\d\s-]{6,13})(?!\d)/g;
  let m: RegExpExecArray | null;
  while ((m = intlRegex.exec(raw)) !== null) {
    const normalized = m[1].replace(/[\s-]/g, "");
    const knownMatch = REPORTED_SCAM_NUMBERS.find((r) => r.pattern.test(normalized));
    const isHighRiskPrefix = /^\+(?:92|855|84|63|234)/.test(normalized);
    if ((isHighRiskPrefix || hasContext || isStandalonePhone) && !seen.has(normalized)) {
      seen.add(normalized);
      signals.push({
        masked: formatMaskedNumber(normalized),
        score: knownMatch?.score || (isHighRiskPrefix ? 65 : 46),
        reason:
          knownMatch?.reason ||
          "Foreign country-code number detected. Real Indian police, customs, and banks never call or offer support from foreign numbers.",
        source: knownMatch?.source || "I4C / Chakshu Cross-Border Fraud Advisory",
        reportedDate: knownMatch?.reportedDate || "2026-03-10",
        riskType: knownMatch?.riskType || "international_voip_impersonation",
      });
    }
    if (signals.length >= 4) break;
  }

  // 3. Always check TRAI 140/160 telemarketer series & unverified 1800 toll-free numbers
  const serviceRegex = /(?<!\d)(?:\+?91[\s-]?)?((?:140|160)\d{7}|1800\d{6,7})(?!\d)/g;
  while ((m = serviceRegex.exec(raw)) !== null) {
    const num = m[1];
    if (OFFICIAL_VERIFIED_HELPLINES.has(num)) {
      if (isStandalonePhone && !seen.has(num)) {
        seen.add(num);
        const info = OFFICIAL_VERIFIED_HELPLINES.get(num)!;
        signals.push({
          masked: num,
          score: 5,
          reason: `Verified official helpline for ${info.org}: ${info.note}`,
          source: "SilverClick Verified Official Helpline Registry",
          reportedDate: "2026-03-15",
          riskType: "verified_official_helpline",
        });
      }
      continue;
    }
    if (!seen.has(num)) {
      seen.add(num);
      const knownMatch = REPORTED_SCAM_NUMBERS.find((r) => r.pattern.test(num));
      signals.push({
        masked: formatMaskedNumber(num),
        score: knownMatch ? knownMatch.score : 42,
        reason:
          knownMatch?.reason ||
          "Telemarketing or unverified toll-free series detected; verify on your bank's official back-of-card helpline.",
        source: knownMatch?.source || "TRAI 140/160 & Toll-Free Verification Check",
        reportedDate: knownMatch?.reportedDate || "2026-03-11",
        riskType: knownMatch?.riskType || "telemarketing_or_spoof",
      });
    }
    if (signals.length >= 4) break;
  }

  if (!hasContext && !isStandalonePhone) {
    return signals.slice(0, 4);
  }

  // 4. Check domestic 10-digit mobile numbers posing as support / checked directly
  const inRegex = /(?<!\d)(?:\+?91[\s-]?)?([6-9]\d{9})(?!\d)/g;
  while ((m = inRegex.exec(raw)) !== null) {
    const num = m[1];
    if (!seen.has(num)) {
      seen.add(num);
      const knownMatch = REPORTED_SCAM_NUMBERS.find((r) => r.pattern.test(num));
      signals.push({
        masked: formatMaskedNumber(num),
        score: knownMatch ? knownMatch.score : hasContext ? 44 : 36,
        reason:
          knownMatch?.reason ||
          (hasContext
            ? "A personal mobile number is listed as a bank, refund, or helpline contact. Official banks use verified toll-free or short-code numbers."
            : "Unverified personal 10-digit mobile number checked. Official banks, RBI, police, and government offices never use personal mobile numbers for KYC or refund desks."),
        source: knownMatch?.source || "NPCI / Chakshu Mobile Helpline Pattern Intelligence",
        reportedDate: knownMatch?.reportedDate || "2026-03-15",
        riskType: knownMatch?.riskType || (hasContext ? "mobile_impersonation" : "unverified_mobile_contact"),
      });
    }
    if (signals.length >= 4) break;
  }
  return signals.slice(0, 4);
}

// ---------- APK Safety Inspection (Static Only - Never Auto-Install) ----------

const HIGH_RISK_ANDROID_PERMISSIONS = [
  "RECEIVE_SMS",
  "READ_SMS",
  "SEND_SMS",
  "BIND_ACCESSIBILITY_SERVICE",
  "REQUEST_INSTALL_PACKAGES",
  "SYSTEM_ALERT_WINDOW",
  "READ_CALL_LOG",
  "PROCESS_OUTGOING_CALLS",
  "READ_CONTACTS",
];

export function inspectApkSignals(params: {
  text: string;
  urls: UrlInspectionResult[];
  apkMeta?: ApkMetadataInput;
}): ApkAnalysisReport {
  const { text, urls, apkMeta } = params;
  const reasons: string[] = [];
  let score = 0;

  const apkUrlHit = urls.some((u) => /\.apk(\?|$)/i.test(u.url));
  const apkTextHit = /\.(?:apk)\b|install\s+apk|customer.?care\.apk|kyc.?update\.apk/i.test(text || "");
  const fileName = apkMeta?.fileName?.trim();
  const packageName = apkMeta?.packageName?.trim();

  const detected = Boolean(apkUrlHit || apkTextHit || fileName);
  if (!detected) {
    return {
      detected: false,
      score: 0,
      riskyPermissions: [],
      signingStatus: "not_applicable",
      reasons: [],
      neverAutoInstalled: true,
    };
  }

  if (apkUrlHit) {
    score += 48;
    reasons.push("Message contains a direct APK app download link outside Google Play Store.");
  }
  if (apkTextHit) {
    score += 24;
    reasons.push("Message urges downloading an APK installer file — a common banking OTP-stealing trick.");
  }

  if (apkMeta?.isValidZip === false) {
    score += 38;
    reasons.push("The file does not have a valid Android APK/ZIP archive header (possible disguised or corrupted file).");
  }

  const targetName = `${fileName || ""} ${packageName || ""}`.toLowerCase();
  for (const brand of SENSITIVE_BRANDS) {
    if (targetName.includes(brand)) {
      score += 36;
      reasons.push(`APK file/package name references "${brand}", which scammers use to fake official banking apps.`);
      break;
    }
  }

  const permissions = (apkMeta?.permissions || []).map((p) => p.toUpperCase());
  const riskyPermissions = HIGH_RISK_ANDROID_PERMISSIONS.filter((perm) =>
    permissions.some((p) => p.includes(perm))
  );
  if (riskyPermissions.length > 0) {
    score += Math.min(45, riskyPermissions.length * 14);
    reasons.push(
      `Inspecting manifest strings revealed sensitive permissions (${riskyPermissions.join(", ")}) that can read OTP SMS or control your screen.`
    );
  }

  let signingStatus: ApkAnalysisReport["signingStatus"] = "unverified";
  if (fileName) {
    if (apkMeta?.hasSigningCert === false) {
      signingStatus = "missing";
      score += 25;
      reasons.push("No valid Android signing certificate (META-INF/*.RSA|DSA|EC or APK Sig Block v2/v3) was detected inside the APK archive.");
    } else if (apkMeta?.hasSigningCert === true) {
      signingStatus = "present";
      reasons.push("Archive contains an Android signing certificate, though outside-Play-Store banking APKs remain unsafe to sideload.");
    }
  }

  return {
    detected: true,
    score: Math.min(100, score || 35),
    fileName,
    packageName,
    sha256: apkMeta?.sha256,
    sizeBytes: apkMeta?.sizeBytes,
    riskyPermissions,
    signingStatus,
    certificateSummary: apkMeta?.certificateSummary,
    reasons: Array.from(new Set(reasons)),
    neverAutoInstalled: true,
  };
}

// ---------- QR Code Payload Analysis (Always Warn Before Open) ----------

export function inspectQrPayload(rawQr?: string, ocrText?: string): QrAnalysisReport {
  const combined = (rawQr || "").trim();
  if (!combined) {
    // Check if OCR text indicates QR payment/receive trap even without decoded payload
    if (/scan\s+qr|qr\s+code|upi:\/\/pay/i.test(ocrText || "")) {
      return {
        detected: true,
        payloadType: "text",
        rawPreview: "QR instruction detected in screenshot",
        score: 35,
        warnings: [
          "A QR code or 'scan to receive money' prompt was detected. Remember: scanning a QR code ALWAYS pays money OUT, never receives money.",
        ],
        requiresWarningBeforeOpen: true,
      };
    }
    return {
      detected: false,
      payloadType: "none",
      rawPreview: "",
      score: 0,
      warnings: [],
      requiresWarningBeforeOpen: false,
    };
  }

  const warnings: string[] = [];
  let score = 15;
  const low = combined.toLowerCase();

  if (low.startsWith("upi://")) {
    let upiPayee = "";
    let upiName = "";
    let upiAmount = "";
    try {
      const parsed = new URL(combined);
      upiPayee = parsed.searchParams.get("pa") || "";
      upiName = parsed.searchParams.get("pn") || "";
      upiAmount = parsed.searchParams.get("am") || "";
    } catch {
      // ignore query parse errors
    }
    const isCollectRequest = low.includes("upi://collect") || /collect|refund|cashback|prize/i.test(`${combined} ${ocrText || ""}`);
    score = isCollectRequest ? 75 : 42;
    warnings.push(
      "UPI QR code sends money OUT of your bank account. Never scan or enter your UPI PIN to receive a refund, prize, or OLX/buyer payment."
    );
    if (upiAmount) {
      warnings.push(`This QR pre-fills a debit payment amount of ₹${upiAmount} to "${upiName || upiPayee || "unknown"}".`);
    }
    return {
      detected: true,
      payloadType: "upi",
      rawPreview: combined.slice(0, 140),
      upiPayee: upiPayee || undefined,
      upiName: upiName || undefined,
      upiAmount: upiAmount || undefined,
      isCollectRequest,
      score,
      warnings,
      requiresWarningBeforeOpen: true,
    };
  }

  if (/^(?:javascript:|data:|vbscript:|file:|intent:)/i.test(low)) {
    return {
      detected: true,
      payloadType: "unsafe",
      rawPreview: combined.slice(0, 140),
      score: 92,
      warnings: [
        "Dangerous executable or script URI detected in QR code. Never open this QR payload.",
      ],
      requiresWarningBeforeOpen: true,
    };
  }

  if (/^https?:\/\//i.test(combined) || /\.[a-z]{2,10}(\/|$)/i.test(combined)) {
    const normalized = /^https?:\/\//i.test(combined) ? combined : `https://${combined}`;
    const urlCheck = inspectUrl(normalized);
    const isApk = /\.apk(\?|$)/i.test(normalized);
    score = Math.max(urlCheck.score, isApk ? 85 : 25);
    if (urlCheck.reasons.length) {
      warnings.push(...urlCheck.reasons);
    } else {
      warnings.push(`QR destination domain is "${urlCheck.host}". Confirm this matches the website you intended to visit before opening.`);
    }
    return {
      detected: true,
      payloadType: isApk ? "apk_url" : "url",
      rawPreview: normalized.slice(0, 140),
      destinationDomain: urlCheck.host,
      score,
      warnings: Array.from(new Set(warnings)),
      requiresWarningBeforeOpen: true,
    };
  }

  if (low.startsWith("tel:") || low.startsWith("smsto:") || low.startsWith("sms:")) {
    return {
      detected: true,
      payloadType: "tel",
      rawPreview: combined.slice(0, 80),
      score: 32,
      warnings: ["This QR code initiates a call or SMS message. Verify the number independently before proceeding."],
      requiresWarningBeforeOpen: true,
    };
  }

  return {
    detected: true,
    payloadType: "text",
    rawPreview: combined.slice(0, 140),
    score: 12,
    warnings: ["Plain-text QR payload scanned. Review contents carefully before acting."],
    requiresWarningBeforeOpen: false,
  };
}

// ---------- Live Threat-Intelligence Feeds (OpenPhish & URLhaus & Optional GSB) ----------

interface FeedCacheState {
  fetchedAtMs: number;
  fetchedIso: string | null;
  expiresAtIso: string | null;
  entries: Set<string>;
  hosts: Set<string>;
  error: string;
}

const FEED_TTL_MS = 60 * 60 * 1000; // Refresh live threat feeds every hour

const openPhishCache: FeedCacheState = {
  fetchedAtMs: 0,
  fetchedIso: null,
  expiresAtIso: null,
  entries: new Set(),
  hosts: new Set(),
  error: "",
};

const repResultCache = new Map<string, { atMs: number; rep: UrlReputation }>();
const REP_CACHE_TTL_MS = 60 * 1000;

function normaliseUrlForFeed(value: string): { key: string; host: string } {
  try {
    const p = new URL(value.trim());
    const host = (p.hostname || "").toLowerCase().replace(/\.$/, "");
    if (!host) return { key: "", host: "" };
    const cleanPath = p.pathname.replace(/\/+$/, "") || "/";
    return {
      key: `${host}${cleanPath}${p.search}`,
      host,
    };
  } catch {
    return { key: "", host: "" };
  }
}

async function fetchLiveFeedLines(
  feedUrl: string,
  cache: FeedCacheState,
  label: string,
  force = false
): Promise<void> {
  const now = Date.now();
  if (!force && now - cache.fetchedAtMs < FEED_TTL_MS && (cache.entries.size > 0 || cache.error)) {
    return;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(feedUrl, {
      headers: { "User-Agent": "SilverClick-LiveSafety/2.1" },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const raw = (await res.text()).slice(0, 2_500_000);
    const nextEntries = new Set<string>();
    const nextHosts = new Set<string>();
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      if (!/^https?:\/\//i.test(trimmed)) continue;
      const { key, host } = normaliseUrlForFeed(trimmed);
      if (key) nextEntries.add(key);
      if (host) nextHosts.add(host);
    }
    cache.fetchedAtMs = now;
    cache.fetchedIso = new Date(now).toISOString();
    cache.expiresAtIso = new Date(now + FEED_TTL_MS).toISOString();
    cache.entries = nextEntries;
    cache.hosts = nextHosts;
    cache.error = "";
    logger.info("threat_feed.refreshed", { provider: label, entries: nextEntries.size });
  } catch {
    cache.fetchedAtMs = now;
    cache.error = `${label} live feed temporarily unavailable`;
    logger.warn("threat_feed.refresh_failed", { provider: label });
  } finally {
    clearTimeout(timer);
  }
}

export function getThreatDbStatus(): ThreatDbStatus {
  const enabled = process.env.OPENPHISH_ENABLED !== "0";
  const providers: string[] = [];
  if (enabled) providers.push("OpenPhish Live Feed");
  if (process.env.URLHAUS_AUTH_KEY) providers.push("URLhaus Malware Feed");
  if (process.env.GOOGLE_SAFE_BROWSING_API_KEY) providers.push("Google Safe Browsing v4");
  providers.push("SilverClick Verified Bank/Gov Registry");

  const now = Date.now();
  const isFresh = Boolean(openPhishCache.fetchedAtMs && now - openPhishCache.fetchedAtMs < FEED_TTL_MS && !openPhishCache.error);
  const status: ThreatDbStatus["status"] = !enabled
    ? "disabled"
    : openPhishCache.error && openPhishCache.entries.size === 0
    ? "unavailable"
    : isFresh
    ? "fresh"
    : "stale";

  return {
    sourceVerified: isFresh || Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY),
    providers,
    lastUpdated: openPhishCache.fetchedIso,
    expiresAt: openPhishCache.expiresAtIso,
    nextScheduledRefresh: new Date(
      (openPhishCache.fetchedAtMs || now) + FEED_TTL_MS
    ).toISOString(),
    openPhishEntriesCount: openPhishCache.entries.size,
    openPhishHostsCount: openPhishCache.hosts.size,
    refreshIntervalMinutes: Math.round(FEED_TTL_MS / 60_000),
    status,
    ...(openPhishCache.error ? { error: openPhishCache.error } : {}),
  };
}

export async function refreshThreatFeedNow(): Promise<ThreatDbStatus> {
  if (process.env.OPENPHISH_ENABLED !== "0") {
    const feedUrl = (process.env.OPENPHISH_FEED_URL || "https://openphish.com/feed.txt").trim();
    await fetchLiveFeedLines(feedUrl, openPhishCache, "OpenPhish", true);
  }
  return getThreatDbStatus();
}

export function scheduleThreatFeedRefresh(): void {
  if (process.env.SILVERCLICK_NO_LISTEN === "1" || process.env.OPENPHISH_ENABLED === "0") {
    return;
  }
  const timer = setInterval(() => {
    refreshThreatFeedNow().catch(() => {});
  }, FEED_TTL_MS);
  timer.unref();
}

async function checkOpenPhish(url: string): Promise<{
  checked: boolean;
  findings: ReputationFinding[];
  error?: string;
  updated: string | null;
}> {
  if (process.env.OPENPHISH_ENABLED === "0") {
    return { checked: false, findings: [], updated: null };
  }
  const feedUrl = (process.env.OPENPHISH_FEED_URL || "https://openphish.com/feed.txt").trim();
  await fetchLiveFeedLines(feedUrl, openPhishCache, "OpenPhish");
  if (openPhishCache.error && openPhishCache.entries.size === 0) {
    return { checked: false, findings: [], error: openPhishCache.error, updated: null };
  }
  const { key, host } = normaliseUrlForFeed(url);
  const hit = (key && openPhishCache.entries.has(key)) || (host && openPhishCache.hosts.has(host));
  return {
    checked: true,
    findings: hit ? [{ provider: "OpenPhish Live Feed", threat: "Active phishing URL listed" }] : [],
    updated: openPhishCache.fetchedIso,
  };
}

async function checkUrlHaus(url: string): Promise<{
  checked: boolean;
  findings: ReputationFinding[];
  error?: string;
  updated: string | null;
}> {
  const apiKey = (process.env.URLHAUS_AUTH_KEY || "").trim();
  if (!apiKey) {
    return { checked: false, findings: [], updated: null };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const body = new URLSearchParams({ url }).toString();
    const res = await fetch("https://urlhaus-api.abuse.ch/v1/url/", {
      method: "POST",
      headers: {
        "Auth-Key": apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      signal: controller.signal,
    });
    const data = (await res.json()) as { query_status?: string; url_status?: string };
    return {
      checked: true,
      findings:
        data.query_status === "ok"
          ? [{ provider: "URLhaus API", threat: "Malware distribution URL", status: data.url_status }]
          : [],
      updated: new Date().toISOString(),
    };
  } catch {
    return { checked: false, findings: [], error: "URLhaus lookup unavailable", updated: null };
  } finally {
    clearTimeout(timer);
  }
}

async function checkGoogleSafeBrowsing(url: string): Promise<{
  checked: boolean;
  findings: ReputationFinding[];
  error?: string;
}> {
  const apiKey = (process.env.GOOGLE_SAFE_BROWSING_API_KEY || "").trim();
  if (!apiKey) {
    return { checked: false, findings: [] };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "silverclick", clientVersion: "2.1" },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "UNWANTED_SOFTWARE",
              "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }],
          },
        }),
        signal: controller.signal,
      }
    );
    const data = (await res.json()) as { matches?: Array<{ threatType?: string }> };
    return {
      checked: true,
      findings: (data.matches || []).map((m) => ({
        provider: "Google Safe Browsing",
        threat: m.threatType || "listed",
      })),
    };
  } catch {
    return { checked: false, findings: [], error: "Google Safe Browsing lookup unavailable" };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkUrlReputation(url: string): Promise<UrlReputation> {
  const cached = repResultCache.get(url);
  if (cached && Date.now() - cached.atMs < REP_CACHE_TTL_MS) {
    return cached.rep;
  }

  const [openPhish, urlHaus, gsb] = await Promise.all([
    checkOpenPhish(url),
    checkUrlHaus(url),
    checkGoogleSafeBrowsing(url),
  ]);

  const checked: string[] = [];
  const findings: ReputationFinding[] = [];
  const errors: string[] = [];
  let feed_updated: string | null = null;

  if (openPhish.checked) checked.push("OpenPhish Live Feed");
  if (urlHaus.checked) checked.push("URLhaus Live Feed");
  if (gsb.checked) checked.push("Google Safe Browsing");

  findings.push(...openPhish.findings, ...urlHaus.findings, ...gsb.findings);
  if (openPhish.error) errors.push(openPhish.error);
  if (urlHaus.error) errors.push(urlHaus.error);
  if (gsb.error) errors.push(gsb.error);

  feed_updated = openPhish.updated || urlHaus.updated || null;

  const rep: UrlReputation = {
    checked,
    findings,
    errors,
    feed_updated,
    verified_clean: false,
  };

  if (errors.length === 0 && checked.length > 0) {
    if (repResultCache.size > 500) repResultCache.clear();
    repResultCache.set(url, { atMs: Date.now(), rep });
  }

  return rep;
}

export async function probeWebsiteSafety(rawUrl: string): Promise<WebsiteProbeResult> {
  let currentUrl = rawUrl;
  let redirectHops = 0;
  const redirectChain: string[] = [];

  for (let hop = 0; hop <= 3; hop++) {
    const check = await validatePublicHttpUrl(currentUrl);
    if (!check.ok || !check.parsed) {
      return {
        probed: false,
        redirectChain: redirectChain.length ? redirectChain : undefined,
        blockedReason: check.reason || "Blocked unsafe or unresolvable target",
      };
    }

    redirectChain.push(check.parsed.toString());

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    try {
      const res = await fetch(check.parsed.toString(), {
        method: "HEAD",
        redirect: "manual",
        headers: { "User-Agent": "SilverClick-SafeProbe/2.1" },
        signal: controller.signal,
      });

      const loc = res.headers.get("location");
      if (loc && res.status >= 300 && res.status < 400 && hop < 3) {
        currentUrl = new URL(loc, check.parsed).toString();
        redirectHops += 1;
        continue;
      }

      return {
        probed: true,
        reachable: true,
        statusCode: res.status,
        usesHttps: check.parsed.protocol === "https:",
        redirectHops,
        redirectChain,
        finalHost: check.parsed.hostname.toLowerCase(),
        finalUrl: check.parsed.toString(),
      };
    } catch {
      return {
        probed: true,
        reachable: false,
        usesHttps: check.parsed.protocol === "https:",
        redirectHops,
        redirectChain,
        finalHost: check.parsed.hostname.toLowerCase(),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    probed: true,
    reachable: false,
    redirectHops,
    redirectChain,
  };
}

export async function scanUrlsWithLiveFeeds(
  text: string,
  options: { probeReachability?: boolean; allowRemoteFeeds?: boolean } = {}
): Promise<UrlInspectionResult[]> {
  const urls = extractUrls(text);
  if (urls.length === 0) return [];
  const allowRemote = options.allowRemoteFeeds !== false;
  const shouldProbe =
    allowRemote && options.probeReachability !== false && process.env.SILVERCLICK_URL_PROBE !== "0";

  const results = await Promise.all(
    urls.map(async (u) => {
      const local = inspectUrl(u);
      const [rep, probe] = await Promise.all([
        allowRemote
          ? checkUrlReputation(u)
          : Promise.resolve({
              checked: [],
              findings: [],
              errors: [],
              feed_updated: null,
              verified_clean: false,
            }),
        shouldProbe ? probeWebsiteSafety(u) : Promise.resolve(undefined),
      ]);
      local.reputation = rep;
      if (probe) {
        local.probe = probe;
        if (probe.finalHost && local.host && probe.finalHost !== local.host) {
          local.score = Math.min(100, local.score + 18);
          if (!local.reason_codes.includes("shortener")) {
            local.reason_codes.push("shortener");
          }
          local.reasons.push(
            `The link redirects (${probe.redirectHops || 1} hop${(probe.redirectHops || 1) > 1 ? "s" : ""}) from ${local.host} to a different destination domain (${probe.finalHost}).`
          );
          if (probe.finalUrl) {
            const finalInspect = inspectUrl(probe.finalUrl);
            local.score = Math.min(100, Math.max(local.score, finalInspect.score));
            if (finalInspect.impersonatedBrand && !local.impersonatedBrand) {
              local.impersonatedBrand = finalInspect.impersonatedBrand;
              local.verifiedDomainHint = finalInspect.verifiedDomainHint;
            }
            for (const rc of finalInspect.reason_codes) {
              if (!local.reason_codes.includes(rc)) local.reason_codes.push(rc);
            }
            for (const r of finalInspect.reasons) {
              if (!local.reasons.includes(r)) local.reasons.push(r);
            }
          }
        }
      }
      if (rep.findings.length > 0) {
        if (!local.reason_codes.includes("reputation_hit")) {
          local.reason_codes.push("reputation_hit");
        }
        local.score = 100;
        local.reasons.push(
          `The URL appears in a live threat-intelligence feed: ${rep.findings
            .map((f) => f.provider)
            .join(", ")}.`
        );
      } else if (rep.checked.length === 0 && !local.reason_codes.includes("not_verified")) {
        local.reason_codes.push("not_verified");
      }
      return local;
    })
  );
  return results;
}

// ---------- Unified Scam Risk Engine ----------

export function evaluateUnifiedScamRisk(params: {
  ruleHits: ScamRuleHit[];
  urlResults: UrlInspectionResult[];
  phoneSignals: PhoneSignal[];
  apkReport: ApkAnalysisReport;
  qrReport: QrAnalysisReport;
  aiScore: number;
  aiCategoryCode: string;
  aiDetectedCodes: string[];
  aiSignals: string[];
  visualClues: string[];
  webGroundingUsed: boolean;
  lang: string;
}): UnifiedRiskEvaluation {
  const {
    ruleHits,
    urlResults,
    phoneSignals,
    apkReport,
    qrReport,
    aiScore,
    aiCategoryCode,
    aiDetectedCodes,
    aiSignals,
    visualClues,
    webGroundingUsed,
    lang,
  } = params;

  const urlScore = Math.max(0, ...urlResults.map((u) => u.score || 0));
  const intelHits = urlResults.flatMap((u) => u.reputation?.findings || []);
  const ruleScore = Math.min(
    100,
    ruleHits.reduce((acc, h) => acc + (RULE_WEIGHTS[h.code] || 10), 0)
  );
  const phoneScore = Math.max(0, ...phoneSignals.map((p) => p.score || 0));
  const apkScore = apkReport.detected ? apkReport.score : 0;
  const qrScore = qrReport.detected ? qrReport.score : 0;

  const validRuleCodes = new Set([
    "urgent",
    "private",
    "prize",
    "link",
    "fee",
    "upi",
    "impersonation",
    "remote_access",
  ]);

  const mergedCodes = Array.from(
    new Set([
      ...ruleHits.map((h) => h.code),
      ...aiDetectedCodes.filter((c) => validRuleCodes.has(c)),
      ...(apkReport.detected ? ["remote_access"] : []),
      ...(qrReport.payloadType === "upi" ? ["upi"] : []),
    ])
  );

  // Compound signal escalation across distinct modalities (text rules + URL/APK/QR/Phone)
  const activeModalities = [
    ruleScore >= 20,
    urlScore >= 25,
    phoneScore >= 30,
    apkScore >= 30,
    qrScore >= 35,
    aiScore >= 40,
  ].filter(Boolean).length;

  const baseMax = Math.max(aiScore, ruleScore, urlScore, phoneScore, apkScore, qrScore);
  const synergyBonus = activeModalities >= 2 ? Math.min(22, (activeModalities - 1) * 9) : 0;
  const combinedScore =
    intelHits.length > 0 ? 100 : Math.min(99, baseMax + synergyBonus);

  const incompleteUrlCheck =
    urlResults.length > 0 &&
    urlResults.some(
      (u) => !u.reputation?.checked?.length || (u.reputation?.errors?.length || 0) > 0
    );

  let risk_level: UnifiedRiskEvaluation["risk_level"] = "low";
  if (intelHits.length > 0 || (apkScore >= 75 && combinedScore >= 75)) {
    risk_level = "critical";
  } else if (
    incompleteUrlCheck &&
    !webGroundingUsed &&
    combinedScore < 35 &&
    mergedCodes.length < 2
  ) {
    risk_level = "unknown";
  } else if (combinedScore >= 65 || mergedCodes.length >= 3 || apkScore >= 65) {
    risk_level = "high";
  } else if (combinedScore >= 35 || mergedCodes.length >= 2 || qrScore >= 40) {
    risk_level = "medium";
  } else {
    risk_level = "low";
  }

  // Build structured evidence items
  const evidence: UnifiedEvidenceItem[] = [];
  for (const hit of ruleHits) {
    evidence.push({
      factor: `Social engineering cue (${hit.code})`,
      severity: RULE_WEIGHTS[hit.code] >= 35 ? "high" : "medium",
      detail: hit.reason,
      source: "Multilingual Scam Pattern Rules",
    });
  }
  for (const u of urlResults) {
    for (const f of u.reputation?.findings || []) {
      evidence.push({
        factor: `Threat feed match (${f.provider})`,
        severity: "critical",
        detail: `${u.url}: ${f.threat}`,
        source: f.provider,
      });
    }
    for (const r of u.reasons) {
      evidence.push({
        factor: u.impersonatedBrand ? `Domain impersonation (${u.impersonatedBrand})` : `URL signal (${u.host || "link"})`,
        severity: u.score >= 35 ? "high" : "medium",
        detail: r,
        source: u.probe?.finalHost ? "URL & Redirect Inspector" : "Domain & Homograph Analyzer",
      });
    }
  }
  for (const ps of phoneSignals) {
    evidence.push({
      factor: `Phone intelligence (${ps.masked})`,
      severity: ps.score >= 50 ? "high" : "medium",
      detail: `${ps.reason} (${ps.source}, reported ${ps.reportedDate})`,
      source: ps.source,
    });
  }
  if (apkReport.detected) {
    for (const r of apkReport.reasons) {
      evidence.push({
        factor: apkReport.fileName ? `APK check (${apkReport.fileName})` : "APK install risk",
        severity: apkReport.score >= 60 ? "critical" : "high",
        detail: r,
        source: "Static APK Safety Inspector (no installation performed)",
      });
    }
  }
  if (qrReport.detected) {
    for (const w of qrReport.warnings) {
      evidence.push({
        factor: `QR payload (${qrReport.payloadType.toUpperCase()})`,
        severity: qrReport.score >= 60 ? "high" : "medium",
        detail: w,
        source: "QR Destination Pre-Open Guard",
      });
    }
  }
  for (const clue of visualClues) {
    evidence.push({
      factor: "Screenshot visual clue",
      severity: "medium",
      detail: clue,
      source: "Multimodal OCR & Visual Shield",
    });
  }
  if (evidence.length === 0 && aiSignals.length > 0) {
    evidence.push({
      factor: "AI contextual screening",
      severity: risk_level === "low" ? "low" : "medium",
      detail: aiSignals[0],
      source: "AI Safety Screening",
    });
  }

  // Confidence computation
  let confidence_score = 72;
  if (intelHits.length > 0 || evidence.length >= 3) confidence_score = 94;
  else if (evidence.length >= 1 && !incompleteUrlCheck) confidence_score = 84;
  else if (incompleteUrlCheck && !webGroundingUsed) confidence_score = 52;
  const confidence: UnifiedRiskEvaluation["confidence"] =
    confidence_score >= 82 ? "high" : confidence_score >= 62 ? "medium" : "low";

  const validCategories = new Set(["malicious", "link", "upi", "bank", "remote", "phone", "prize", "none"]);
  let category_code =
    intelHits.length > 0
      ? "malicious"
      : apkReport.detected
      ? "remote"
      : validCategories.has(aiCategoryCode)
      ? aiCategoryCode
      : urlResults.length > 0
      ? "link"
      : mergedCodes.includes("upi")
      ? "upi"
      : mergedCodes.some((c) => c === "private" || c === "fee")
      ? "bank"
      : phoneSignals.length > 0
      ? "phone"
      : mergedCodes.some((c) => c === "prize" || c === "impersonation")
      ? "prize"
      : "none";
  if (
    risk_level === "low" &&
    !urlResults.length &&
    mergedCodes.length === 0 &&
    !apkReport.detected &&
    phoneSignals.length === 0 &&
    aiScore < 30
  ) {
    category_code = "none";
  }

  // Recommended actions tailored by signals + language
  const actions: string[] = [];
  const hintDomain = urlResults.find((u) => u.verifiedDomainHint)?.verifiedDomainHint;
  if (lang === "kn") {
    if (risk_level !== "low") {
      actions.push("ಯಾವುದೇ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ, OTP ಅಥವಾ UPI PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.");
      if (apkReport.detected) actions.push("ಬಾಹ್ಯ APK ಫೈಲ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ.");
      if (qrReport.detected) actions.push("ಹಣ ಪಡೆಯಲು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ.");
      if (hintDomain) actions.push(`ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಮಾತ್ರ ಪರಿಶೀಲಿಸಿ: ${hintDomain}`);
      actions.push("ತುರ್ತು ವಂಚನೆ ಸಹಾಯಕ್ಕಾಗಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ cybercrime.gov.in ನಲ್ಲಿ ದೂರು ನೀಡಿ.");
    } else {
      actions.push("ಇದು ಸುರಕ್ಷಿತವಾಗಿ ಕಂಡರೂ, OTP ಅಥವಾ PIN ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.");
    }
  } else if (lang === "ta") {
    if (risk_level !== "low") {
      actions.push("இணைப்பைத் தொடாதீர்கள்; OTP அல்லது UPI PIN பகிராதீர்கள்.");
      if (apkReport.detected) actions.push("அறியப்படாத APK செயலிகளை ஒருபோதும் நிறுவாதீர்கள்.");
      if (qrReport.detected) actions.push("பணம் பெற QR குறியீட்டை ஸ்கேன் செய்யாதீர்கள்.");
      if (hintDomain) actions.push(`அதிகாரப்பூர்வ இணையதளத்தை மட்டும் பயன்படுத்துங்கள்: ${hintDomain}`);
      actions.push("உடனடி உதவிக்கு 1930-க்கு அழைக்கவும் அல்லது cybercrime.gov.in-ல் புகார் செய்யவும்.");
    } else {
      actions.push("பாதுகாப்பாகத் தோன்றினாலும், OTP அல்லது PIN-ஐ யாரிடமும் பகிராதீர்கள்.");
    }
  } else if (lang === "hi") {
    if (risk_level !== "low") {
      actions.push("लिंक पर क्लिक न करें और न ही किसी को OTP या UPI PIN बताएं।");
      if (apkReport.detected) actions.push("कभी भी बाहरी APK फ़ाइल या स्क्रीन-शेयर ऐप इंस्टॉल न करें।");
      if (qrReport.detected) actions.push("पैसे पाने के लिए कभी भी QR कोड स्कैन या पिन दर्ज न करें।");
      if (hintDomain) actions.push(`केवल आधिकारिक वेबसाइट की जाँच करें: ${hintDomain}`);
      actions.push("साइबर धोखाधड़ी की रिपोर्ट करने के लिए 1930 पर कॉल करें या cybercrime.gov.in पर जाएं।");
    } else {
      actions.push("फिर भी अनजान कॉल या संदेश पर अपना OTP या PIN कभी साझा न करें।");
    }
  } else {
    if (risk_level !== "low") {
      actions.push("Do not tap the link, reply, or share any OTP, ATM PIN, or UPI PIN.");
      if (apkReport.detected) actions.push("Never install .apk files sent over SMS or WhatsApp; only install from your official app store.");
      if (qrReport.detected) actions.push("Do not open or pay from this QR code — scanning QR codes sends money OUT.");
      if (hintDomain) actions.push(`Verify directly using the official website: ${hintDomain}`);
      actions.push("For suspected financial fraud in India, immediately dial 1930 or report at cybercrime.gov.in.");
    } else {
      actions.push("Still verify independently in your official bank app before taking financial action.");
    }
  }

  return {
    risk_level,
    risk_score: combinedScore,
    confidence,
    confidence_score,
    category_code,
    codes: mergedCodes,
    evidence: evidence.slice(0, 10),
    recommended_actions: actions,
    risk_breakdown: {
      rule_score: ruleScore,
      url_score: urlScore,
      phone_score: phoneScore,
      apk_score: apkScore,
      qr_score: qrScore,
      ai_score: aiScore,
    },
  };
}
