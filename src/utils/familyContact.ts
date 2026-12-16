import { SCAM_CATEGORIES, SCAM_COPY, type Lang } from "../data/i18n";
import type { ScamResult } from "../services/api";

export interface TrustedFamilyContact {
  id?: string;
  name: string;
  phone: string;
  relation?: string;
}

export const MAX_FAMILY_MEMBERS = 6;

const STORAGE_KEY = "sc_trusted_family";
const STORAGE_LIST_KEY = "sc_trusted_family_list";

export type FamilyValidationError =
  | "empty"
  | "invalid_phone"
  | "duplicate_phone"
  | "limit_reached";

function createContactId(): string {
  return `fam-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function sanitizeContact(
  raw: Partial<TrustedFamilyContact> | null | undefined,
  fallbackId?: string
): TrustedFamilyContact | null {
  if (!raw || typeof raw !== "object") return null;
  const name = String(raw.name || "").trim().slice(0, 50);
  const phone = String(raw.phone || "").trim().slice(0, 24);
  const relation = String(raw.relation || "").trim().slice(0, 30);
  if (!name && !phone) return null;
  const id = String(raw.id || "").trim() || fallbackId || createContactId();
  return {
    id,
    name,
    phone,
    ...(relation ? { relation } : {}),
  };
}

export function readTrustedFamilyList(): TrustedFamilyContact[] {
  try {
    const rawList = localStorage.getItem(STORAGE_LIST_KEY);
    if (rawList) {
      const parsed = JSON.parse(rawList);
      if (Array.isArray(parsed)) {
        const sanitized = parsed
          .map((item, idx) => sanitizeContact(item as Partial<TrustedFamilyContact>, `fam-${idx + 1}`))
          .filter((item): item is TrustedFamilyContact => Boolean(item))
          .slice(0, MAX_FAMILY_MEMBERS);
        if (sanitized.length > 0) return sanitized;
      }
    }

    const rawLegacy = localStorage.getItem(STORAGE_KEY);
    if (!rawLegacy) return [];
    const legacy = sanitizeContact(JSON.parse(rawLegacy) as Partial<TrustedFamilyContact>, "fam-primary");
    if (!legacy) return [];
    localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify([legacy]));
    return [legacy];
  } catch {
    return [];
  }
}

export function saveTrustedFamilyList(contacts: TrustedFamilyContact[]): TrustedFamilyContact[] {
  const sanitized = contacts
    .map((c, idx) => sanitizeContact(c, `fam-${idx + 1}`))
    .filter((c): c is TrustedFamilyContact => Boolean(c))
    .slice(0, MAX_FAMILY_MEMBERS);
  try {
    if (sanitized.length === 0) {
      localStorage.removeItem(STORAGE_LIST_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(sanitized));
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          name: sanitized[0].name,
          phone: sanitized[0].phone,
          ...(sanitized[0].relation ? { relation: sanitized[0].relation } : {}),
        })
      );
    }
  } catch {
    // ignore storage errors
  }
  return sanitized;
}

export function validateFamilyContactInput(
  input: { name?: string; phone?: string; relation?: string },
  existingList: TrustedFamilyContact[],
  editingId?: string
):
  | { ok: true; contact: { name: string; phone: string; relation?: string } }
  | { ok: false; error: FamilyValidationError } {
  const name = String(input.name || "").trim().slice(0, 50);
  const phone = String(input.phone || "").trim().slice(0, 24);
  const relation = String(input.relation || "").trim().slice(0, 30);

  if (!editingId && existingList.length >= MAX_FAMILY_MEMBERS) {
    return { ok: false, error: "limit_reached" };
  }
  if (!name || !phone) {
    return { ok: false, error: "empty" };
  }
  if (/[^\d\s+()\-]/.test(phone)) {
    return { ok: false, error: "invalid_phone" };
  }
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return { ok: false, error: "invalid_phone" };
  }

  const normalizedIncoming = normalizeWaNumber(phone);
  const isDuplicate = existingList.some((member) => {
    if (editingId && member.id === editingId) return false;
    const normalizedExisting = normalizeWaNumber(member.phone);
    return Boolean(normalizedIncoming && normalizedExisting && normalizedIncoming === normalizedExisting);
  });
  if (isDuplicate) {
    return { ok: false, error: "duplicate_phone" };
  }

  return {
    ok: true,
    contact: {
      name,
      phone,
      ...(relation ? { relation } : {}),
    },
  };
}

export function addTrustedFamilyMember(input: {
  name?: string;
  phone?: string;
  relation?: string;
}):
  | { ok: true; list: TrustedFamilyContact[]; contact: TrustedFamilyContact }
  | { ok: false; error: FamilyValidationError; list: TrustedFamilyContact[] } {
  const current = readTrustedFamilyList();
  const check = validateFamilyContactInput(input, current);
  if (!check.ok) {
    return { ok: false, error: check.error, list: current };
  }
  const created: TrustedFamilyContact = {
    id: createContactId(),
    ...check.contact,
  };
  const saved = saveTrustedFamilyList([...current, created]);
  return { ok: true, list: saved, contact: created };
}

export function updateTrustedFamilyMember(
  id: string,
  input: { name?: string; phone?: string; relation?: string }
):
  | { ok: true; list: TrustedFamilyContact[]; contact: TrustedFamilyContact }
  | { ok: false; error: FamilyValidationError; list: TrustedFamilyContact[] } {
  const current = readTrustedFamilyList();
  const check = validateFamilyContactInput(input, current, id);
  if (!check.ok) {
    return { ok: false, error: check.error, list: current };
  }
  let updatedContact: TrustedFamilyContact = { id, ...check.contact };
  const exists = current.some((m) => m.id === id);
  const nextList = exists
    ? current.map((m) => {
        if (m.id === id) {
          updatedContact = { ...m, ...check.contact, id };
          return updatedContact;
        }
        return m;
      })
    : [...current, updatedContact];
  const saved = saveTrustedFamilyList(nextList);
  return { ok: true, list: saved, contact: updatedContact };
}

export function removeTrustedFamilyMember(id: string): TrustedFamilyContact[] {
  const current = readTrustedFamilyList();
  const next = current.filter((m) => m.id !== id);
  return saveTrustedFamilyList(next);
}

export function readTrustedFamily(): TrustedFamilyContact | null {
  return readTrustedFamilyList()[0] ?? null;
}

export function saveTrustedFamily(contact: TrustedFamilyContact | null): void {
  if (!contact || (!contact.name.trim() && !contact.phone.trim())) {
    saveTrustedFamilyList([]);
    return;
  }
  const current = readTrustedFamilyList();
  const primary: TrustedFamilyContact = {
    id: current[0]?.id || "fam-primary",
    name: contact.name.trim().slice(0, 50),
    phone: contact.phone.trim().slice(0, 24),
    ...(contact.relation?.trim() ? { relation: contact.relation.trim().slice(0, 30) } : {}),
  };
  if (current.length === 0) {
    saveTrustedFamilyList([primary]);
  } else {
    saveTrustedFamilyList([primary, ...current.slice(1)]);
  }
}

export function normalizeWaNumber(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) return cleaned.slice(1);
  if (/^[6-9]\d{9}$/.test(cleaned)) return `91${cleaned}`;
  return cleaned;
}

export function buildWhatsAppShareUrl(phone: string, text: string): string {
  const waNum = normalizeWaNumber(phone);
  const encoded = encodeURIComponent(text);
  return waNum ? `https://wa.me/${waNum}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildSmsShareUrl(phone: string, text: string): string {
  const num = phone.replace(/[^\d+]/g, "");
  const encoded = encodeURIComponent(text);
  return num ? `sms:${num}?body=${encoded}` : `sms:?body=${encoded}`;
}

export function buildScamShareText(
  result: ScamResult,
  snippet: string,
  lang: Lang,
  familyName?: string,
  shareUrl?: string
): string {
  const copy = SCAM_COPY[lang] || SCAM_COPY.en;
  const verdict = copy[result.risk_level] || copy.unknown;
  const category =
    SCAM_CATEGORIES[lang]?.[result.category_code] ||
    SCAM_CATEGORIES.en[result.category_code] ||
    result.category_code;
  const safeSnippet = (snippet || result.extracted_text || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 220);

  const greeting = familyName ? `Hi ${familyName}, ` : "";
  const lines = [
    `${greeting}I checked a message on SilverClick Scam Checker. Could you please look at it with me?`,
    `Result: ${verdict} (${Math.round(result.risk_score || 0)}/100)`,
    `Category: ${category}`,
  ];
  if (result.ai_summary) {
    lines.push(`Why: ${result.ai_summary}`);
  }
  if (safeSnippet) {
    lines.push(`Message checked: "${safeSnippet}"`);
  }
  if (shareUrl) {
    lines.push(`Review & respond safely here: ${shareUrl}`);
  }
  return lines.join("\n");
}

export function buildSosFamilyText(lang: Lang, familyName?: string): string {
  const greeting = familyName ? `${familyName}, ` : "";
  switch (lang) {
    case "kn":
      return `${greeting}ನನಗೆ ಒಂದು ಸಂಶಯಾಸ್ಪದ ಸಂದೇಶ/ಕರೆ ಬಂದಿದೆ ಮತ್ತು ವಂಚನೆಯಾಗಿರಬಹುದು ಎಂದು ಅನಿಸುತ್ತಿದೆ. ದಯವಿಟ್ಟು ತಕ್ಷಣ ನನಗೆ ಕರೆ ಮಾಡಿ.`;
    case "ta":
      return `${greeting}எனக்கு ஒரு சந்தேகமான செய்தி/அழைப்பு வந்தது, மோசடியாக இருக்கலாம் என்று பயமாக உள்ளது. தயவுசெய்து உடனே எனக்கு போன் செய்யுங்கள்.`;
    case "hi":
      return `${greeting}मुझे एक संदिग्ध संदेश/कॉल आया है और मुझे लगता है कि यह धोखाधड़ी हो सकती है। कृपया मुझे तुरंत फ़ोन करें।`;
    default:
      return `${greeting}I think I may have received a scam message or call and need help checking it. Please call me back as soon as you can.`;
  }
}

export type FamilyCheckInDecision = "pending" | "safe" | "block";

export interface FamilyAlertCheckIn {
  id: string;
  createdAt: string;
  riskLevel: ScamResult["risk_level"];
  riskScore: number;
  category: string;
  snippet: string;
  familyName: string;
  channel: "whatsapp" | "sms" | "share" | "copy" | "manual";
  decision: FamilyCheckInDecision;
  decidedAt?: string;
  caregiverNote?: string;
  reviewId?: string;
  shareUrl?: string;
  syncedAt?: string;
}

const CHECKIN_STORAGE_KEY = "sc_family_checkins";

export function readFamilyCheckIns(): FamilyAlertCheckIn[] {
  try {
    const raw = localStorage.getItem(CHECKIN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is FamilyAlertCheckIn => Boolean(item && typeof item === "object" && item.id))
      .slice(0, 12);
  } catch {
    return [];
  }
}

function writeFamilyCheckIns(items: FamilyAlertCheckIn[]): FamilyAlertCheckIn[] {
  const capped = items.slice(0, 12);
  try {
    localStorage.setItem(CHECKIN_STORAGE_KEY, JSON.stringify(capped));
  } catch {
    // ignore storage quota errors
  }
  return capped;
}

export function recordFamilyCheckIn(params: {
  result: ScamResult;
  snippet: string;
  lang: Lang;
  familyName?: string;
  channel: FamilyAlertCheckIn["channel"];
  reviewId?: string;
  shareUrl?: string;
}): FamilyAlertCheckIn[] {
  const existing = readFamilyCheckIns();
  const cleanSnippet = (params.snippet || params.result.extracted_text || params.result.ai_summary || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  const category =
    SCAM_CATEGORIES[params.lang]?.[params.result.category_code] ||
    SCAM_CATEGORIES.en[params.result.category_code] ||
    params.result.category_code;

  // Avoid duplicate consecutive pending entries for the exact same message check
  const recentSame = existing.find(
    (item) =>
      item.decision === "pending" &&
      item.snippet === cleanSnippet &&
      Math.round(item.riskScore) === Math.round(params.result.risk_score || 0)
  );
  if (recentSame) {
    const updated = existing.map((item) =>
      item.id === recentSame.id
        ? {
            ...item,
            channel: params.channel,
            ...(params.reviewId ? { reviewId: params.reviewId } : {}),
            ...(params.shareUrl ? { shareUrl: params.shareUrl } : {}),
          }
        : item
    );
    return writeFamilyCheckIns(updated);
  }

  const entry: FamilyAlertCheckIn = {
    id: `fam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    riskLevel: params.result.risk_level,
    riskScore: Math.round(Number(params.result.risk_score || 0)),
    category,
    snippet: cleanSnippet || category,
    familyName: (params.familyName || "").trim().slice(0, 40),
    channel: params.channel,
    decision: "pending",
    ...(params.reviewId ? { reviewId: params.reviewId } : {}),
    ...(params.shareUrl ? { shareUrl: params.shareUrl } : {}),
  };
  return writeFamilyCheckIns([entry, ...existing]);
}

export function applyRemoteCaregiverStatuses(
  statuses: Array<{
    id: string;
    decision: "pending" | "safe" | "block";
    caregiverNote: string;
    decidedAt: string | null;
  }>
): FamilyAlertCheckIn[] {
  const existing = readFamilyCheckIns();
  if (!statuses.length || !existing.length) return existing;
  const byReviewId = new Map(statuses.map((s) => [s.id, s]));
  const nowIso = new Date().toISOString();
  const updated = existing.map((item) => {
    if (!item.reviewId) return item;
    const remote = byReviewId.get(item.reviewId);
    if (!remote || remote.decision === "pending") return item;
    return {
      ...item,
      decision: remote.decision,
      decidedAt: remote.decidedAt || item.decidedAt || nowIso,
      caregiverNote: remote.caregiverNote || item.caregiverNote,
      syncedAt: nowIso,
    };
  });
  return writeFamilyCheckIns(updated);
}

export function updateFamilyCheckInDecision(
  id: string,
  decision: "safe" | "block",
  caregiverNote?: string
): FamilyAlertCheckIn[] {
  const existing = readFamilyCheckIns();
  const note = (caregiverNote || "").trim().slice(0, 160);
  const updated = existing.map((item) =>
    item.id === id
      ? {
          ...item,
          decision,
          decidedAt: new Date().toISOString(),
          ...(note ? { caregiverNote: note } : {}),
        }
      : item
  );
  return writeFamilyCheckIns(updated);
}

export function clearResolvedFamilyCheckIns(): FamilyAlertCheckIn[] {
  const remaining = readFamilyCheckIns().filter((item) => item.decision === "pending");
  return writeFamilyCheckIns(remaining);
}

export function buildEmergency1930Script(
  lang: Lang,
  latestSummary?: string
): string {
  const extraLine = latestSummary
    ? `\n• ${lang === "kn" ? "ಸಂಶಯಾಸ್ಪದ ವಿವರ" : lang === "ta" ? "சந்தேக விவரம்" : lang === "hi" ? "संदिग्ध विवरण" : "Suspected detail"}: ${latestSummary.slice(0, 160)}`
    : "";

  switch (lang) {
    case "kn":
      return [
        "ನಮಸ್ಕಾರ, ನನಗೆ ಆನ್‌ಲೈನ್ ಹಣಕಾಸು ವಂಚನೆ / ಸೈಬರ್ ವಂಚನೆ ನಡೆದಿದೆ ಎಂದು ಅನಿಸುತ್ತಿದೆ. ದಯವಿಟ್ಟು ತಕ್ಷಣ ಹಣವನ್ನು ಫ್ರೀಜ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡಿ.",
        "• ನನ್ನ ಹೆಸರು ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ / UPI ಐಡಿ: [ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಬ್ಯಾಂಕ್ ಹೆಸರು ಹೇಳಿ]",
        "• ವಹಿವಾಟು ನಡೆದ ದಿನಾಂಕ, ಸಮಯ ಮತ್ತು ಮೊತ್ತ: [ದಿನಾಂಕ, ಸಮಯ, ₹ ಮೊತ್ತ]",
        "• UTR / ವಹಿವಾಟು ಸಂಖ್ಯೆ (SMS ನಲ್ಲಿ ಇರುತ್ತದೆ): [12 ಅಂಕಿಗಳ UTR ಸಂಖ್ಯೆ]",
        "• ವಂಚಕರ ಫೋನ್ ಸಂಖ್ಯೆ / UPI ಐಡಿ / ಲಿಂಕ್: [ಬಂದ ಸಂಖ್ಯೆ ಅಥವಾ ಲಿಂಕ್]",
        "• ದಯವಿಟ್ಟು ನನಗೆ ದೂರು ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆ (Acknowledgement Number) ನೀಡಿ." + extraLine,
      ].join("\n");
    case "ta":
      return [
        "வணக்கம், எனக்கு ஆன்லைன் / சைபர் நிதி மோசடி நடந்துள்ளது என நினைக்கிறேன். பணத்தை உடனே முடக்க (Freeze) உதவுங்கள்.",
        "• என் பெயர் மற்றும் வங்கி / UPI விவரம்: [உங்கள் பெயர் மற்றும் வங்கி பெயர்]",
        "• பணம் சென்ற தேதி, நேரம் மற்றும் தொகை: [தேதி, நேரம், ₹ தொகை]",
        "• UTR / பரிவர்த்தனை எண் (SMS-ல் இருக்கும்): [12 இலக்க UTR எண்]",
        "• மோசடியாளர் அழைப்பு எண் / UPI ID / லிங்க்: [வந்த எண் அல்லது லிங்க்]",
        "• தயவுசெய்து புகார் ஒப்புகை எண்ணை (Acknowledgement Number) கொடுங்கள்." + extraLine,
      ].join("\n");
    case "hi":
      return [
        "नमस्ते, मेरे साथ ऑनलाइन / साइबर धोखाधड़ी हुई है। कृपया पैसे को तुरंत फ्रीज़ (होल्ड) करने में मदद करें।",
        "• मेरा नाम और बैंक / UPI विवरण: [अपना नाम और बैंक का नाम बताएँ]",
        "• लेनदेन की तारीख, समय और राशि: [तारीख, समय, ₹ राशि]",
        "• UTR / ट्रांज़ैक्शन नंबर (SMS में देखें): [12 अंकों का UTR नंबर]",
        "• ठग का फ़ोन नंबर / UPI ID / लिंक: [कॉल नंबर या लिंक]",
        "• कृपया मुझे शिकायत का पावती नंबर (Acknowledgement Number) दें।" + extraLine,
      ].join("\n");
    default:
      return [
        "Hello, I believe I am a victim of an online financial scam. Please register an urgent complaint and place a hold on the transaction.",
        "• My name and bank / UPI app: [State your full name and bank]",
        "• Date, time, and exact amount: [Date, time, and ₹ amount]",
        "• UTR / Transaction Reference ID (from bank SMS): [12-digit UTR number]",
        "• Scammer's phone number / UPI ID / link: [Caller number or link]",
        "• Please provide my 1930 Complaint Acknowledgement Number so I can share it with my bank." + extraLine,
      ].join("\n");
  }
}
