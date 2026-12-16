import type { Lang } from "../data/i18n";

declare global {
  interface Window {
    API_BASE?: string;
  }
}

export const API_BASE =
  (typeof window !== "undefined" && typeof window.API_BASE === "string" ? window.API_BASE : "") ||
  ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE as string) ||
  "";

export type AiProviderPreference = "auto" | "gemini" | "ollama";

let csrfToken = "";
let csrfPromise: Promise<void> | null = null;

export function ensureCsrf(forceRefresh = false): Promise<void> {
  if (!forceRefresh && csrfPromise && csrfToken) return csrfPromise;
  csrfPromise = fetch(`${API_BASE}/api/csrf`, { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("CSRF"))))
    .then((d) => {
      csrfToken = String(d?.token || "");
    })
    .catch(() => {
      csrfToken = "";
    });
  return csrfPromise;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const method = String(init.method || "GET").toUpperCase();
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  const perform = async () => {
    const headers = new Headers(init.headers || {});
    if (isMutation) {
      await ensureCsrf();
      if (csrfToken) {
        headers.set("X-CSRF-Token", csrfToken);
      }
    }
    return fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      credentials: init.credentials || "same-origin",
    });
  };

  let res = await perform();
  if (isMutation && res.status === 403) {
    await ensureCsrf(true);
    res = await perform();
  }
  return res;
}

async function parseJsonSafely<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface AccountUser {
  username: string;
  display_name: string;
}

export interface ProgressPayload {
  scores: Record<string, number>;
  practice_count: number;
  completed_practices: string[];
  history: string[];
  preferred_lang?: Lang;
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

export interface BackendStatus {
  gemini_configured?: boolean;
  gemini_tts?: boolean;
  sarvam_tts?: boolean;
  session_secret_configured?: boolean;
  threat_db?: ThreatDbStatus;
  verified_domains_count?: number;
  ollama?: {
    configuredUrl: string;
    model: string;
    available: boolean;
    model_ready: boolean;
    note: string;
  };
  [key: string]: unknown;
}

export interface AiProvidersSnapshot {
  gemini: {
    configured: boolean;
    model: string;
    live_voice_model: string;
  };
  ollama: {
    configuredUrl: string;
    model: string;
    available: boolean;
    model_ready: boolean;
    note: string;
  };
  active_strategy: string;
}

export interface HealthStatus {
  ok: boolean;
  status: string;
  uptime_seconds: number;
  timestamp: string;
  memory_mb: number;
  threat_db?: ThreatDbStatus;
  persistence?: {
    backend: string;
    postgres_schema_ready: boolean;
    users_count: number;
    safety_scans_logged: number;
    last_backup_at?: string | null;
  };
  providers?: AiProvidersSnapshot;
}

export interface ScamAlertItem {
  id: string;
  severity: "critical" | "high" | "advisory";
  category: string;
  title: string;
  summary: string;
  redFlag: string;
  actionTip: string;
  source: string;
  verifiedDate: string;
}

export interface ConsentSettings {
  analyticsOptIn: boolean;
  voiceAiOptIn: boolean;
  remoteLookupOptIn: boolean;
  updatedAt?: string;
}

export interface SafetyReport {
  total_scans: number;
  threats_blocked: number;
  breakdown: {
    low: number;
    medium: number;
    high: number;
    critical: number;
    unknown: number;
  };
  top_categories: Record<string, number>;
  recent_scans: Array<{
    id: string;
    riskLevel: string;
    riskScore: number;
    categoryCode: string;
    hasUrl: boolean;
    hasImage: boolean;
    provider: string;
    createdAt: string;
  }>;
}

export interface WebsiteProbeInfo {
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

export interface ScamUrlCheck {
  url?: string;
  host?: string;
  score?: number;
  reason_codes?: string[];
  reasons?: string[];
  signals?: string[];
  impersonatedBrand?: string;
  verifiedDomainHint?: string;
  probe?: WebsiteProbeInfo;
  reputation?: {
    checked?: string[];
    findings?: Array<{ provider: string; threat: string }>;
    errors?: string[];
    feed_updated?: string;
  };
}

export interface PhoneSignalItem {
  masked: string;
  score?: number;
  reason: string;
  source?: string;
  reportedDate?: string;
  riskType?: string;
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

export interface UnifiedEvidenceItem {
  factor: string;
  severity: "low" | "medium" | "high" | "critical";
  detail: string;
  source: string;
}

export interface ScamGroundingSource {
  title: string;
  uri: string;
}

export interface ScamResult {
  risk_score: number;
  risk_level: "low" | "medium" | "high" | "critical" | "unknown";
  confidence?: "high" | "medium" | "low";
  confidence_score?: number;
  evidence?: UnifiedEvidenceItem[];
  recommended_actions?: string[];
  risk_breakdown?: {
    rule_score: number;
    url_score: number;
    phone_score: number;
    apk_score?: number;
    qr_score?: number;
    ai_score: number;
  };
  category_code: string;
  codes: string[];
  suspicious_url?: boolean;
  urls?: ScamUrlCheck[];
  phone_signals?: PhoneSignalItem[];
  apk_analysis?: ApkAnalysisReport;
  qr_analysis?: QrAnalysisReport;
  threat_db?: ThreatDbStatus;
  remote_lookup_enabled?: boolean;
  extracted_text?: string;
  ai_summary?: string;
  ai_signals?: string[];
  safe_next_step?: string;
  grounding_sources?: ScamGroundingSource[];
  live_feeds_checked?: string[];
  engine?: string;
  analysis_scope?: string;
  checked_at?: string;
}

const LOCAL_SCAN_LOG_KEY = "sc_local_scan_log";
const LOCAL_CONSENT_KEY = "sc_privacy_consent";
const LATEST_SCAN_SESSION_KEY = "sc_latest_scan_snapshot";

export interface LatestScanSnapshot {
  scanned_at_iso: string;
  input_preview: string;
  qr_payload?: string;
  apk_file?: string;
  has_image: boolean;
  result: ScamResult;
}

export function readLatestScanSnapshot(): LatestScanSnapshot | null {
  try {
    const raw = sessionStorage.getItem(LATEST_SCAN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LatestScanSnapshot;
    return parsed?.result ? parsed : null;
  } catch {
    return null;
  }
}

export function writeLatestScanSnapshot(snapshot: LatestScanSnapshot | null): void {
  try {
    if (!snapshot) {
      sessionStorage.removeItem(LATEST_SCAN_SESSION_KEY);
      return;
    }
    sessionStorage.setItem(LATEST_SCAN_SESSION_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore sessionStorage quota errors
  }
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType = "application/json;charset=utf-8"
): boolean {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 2500);
    return true;
  } catch {
    return false;
  }
}

export interface LocalScanSummary {
  id: string;
  riskLevel: ScamResult["risk_level"];
  riskScore: number;
  categoryCode: string;
  hasUrl: boolean;
  hasImage: boolean;
  engine: string;
  createdAt: string;
}

export function readLocalScanLog(): LocalScanSummary[] {
  try {
    const raw = localStorage.getItem(LOCAL_SCAN_LOG_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as LocalScanSummary[]) : [];
  } catch {
    return [];
  }
}

function recordLocalScanSummary(result: ScamResult, hasImage: boolean): void {
  try {
    const consent = readCachedConsent();
    if (!consent.analyticsOptIn) return;
    const prev = readLocalScanLog();
    const nextItem: LocalScanSummary = {
      id: `loc_${Date.now()}`,
      riskLevel: result.risk_level,
      riskScore: Math.round(Number(result.risk_score || 0)),
      categoryCode: result.category_code || "none",
      hasUrl: Boolean(result.urls && result.urls.length > 0),
      hasImage,
      engine: result.engine || "local-screening",
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_SCAN_LOG_KEY, JSON.stringify([...prev.slice(-99), nextItem]));
  } catch {
    // ignore storage quota errors
  }
}

// Strictly opt-in by default until user explicitly grants consent
export function readCachedConsent(): ConsentSettings {
  try {
    const raw = localStorage.getItem(LOCAL_CONSENT_KEY);
    if (!raw) {
      return { analyticsOptIn: false, voiceAiOptIn: false, remoteLookupOptIn: false };
    }
    const parsed = JSON.parse(raw) as Partial<ConsentSettings>;
    return {
      analyticsOptIn: parsed.analyticsOptIn === true,
      voiceAiOptIn: parsed.voiceAiOptIn === true,
      remoteLookupOptIn: parsed.remoteLookupOptIn === true,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return { analyticsOptIn: false, voiceAiOptIn: false, remoteLookupOptIn: false };
  }
}

function writeCachedConsent(c: ConsentSettings): void {
  try {
    localStorage.setItem(LOCAL_CONSENT_KEY, JSON.stringify(c));
  } catch {
    // ignore
  }
}

export async function fetchStatus(): Promise<BackendStatus> {
  try {
    const r = await apiFetch("/api/status");
    if (!r.ok) return {};
    return (await parseJsonSafely<BackendStatus>(r)) || {};
  } catch {
    return {};
  }
}

export async function fetchHealthStatus(): Promise<HealthStatus | null> {
  try {
    const r = await apiFetch("/api/health");
    if (!r.ok) return null;
    return await parseJsonSafely<HealthStatus>(r);
  } catch {
    return null;
  }
}

export async function fetchThreatDbStatus(): Promise<{
  threat_db?: ThreatDbStatus;
  verified_domains?: Record<string, string[]>;
} | null> {
  try {
    const r = await apiFetch("/api/threat-db");
    if (!r.ok) return null;
    return await parseJsonSafely(r);
  } catch {
    return null;
  }
}

export async function refreshThreatDb(): Promise<ThreatDbStatus | null> {
  try {
    const r = await apiFetch("/api/threat-db/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const d = await parseJsonSafely<{ threat_db?: ThreatDbStatus }>(r);
    return r.ok ? d?.threat_db || null : null;
  } catch {
    return null;
  }
}

export async function fetchAiProviders(): Promise<AiProvidersSnapshot | null> {
  try {
    const r = await apiFetch("/api/ai/providers");
    if (!r.ok) return null;
    return await parseJsonSafely<AiProvidersSnapshot>(r);
  } catch {
    return null;
  }
}

export async function fetchScamAlerts(lang: Lang): Promise<ScamAlertItem[]> {
  try {
    const r = await apiFetch(`/api/alerts?lang=${encodeURIComponent(lang)}`);
    if (!r.ok) return [];
    const d = await parseJsonSafely<{ alerts?: ScamAlertItem[] }>(r);
    return Array.isArray(d?.alerts) ? d.alerts : [];
  } catch {
    return [];
  }
}

export async function fetchConsent(): Promise<ConsentSettings> {
  const local = readCachedConsent();
  try {
    const r = await apiFetch("/api/consent");
    if (!r.ok) return local;
    const d = await parseJsonSafely<{ consent?: ConsentSettings }>(r);
    if (d?.consent) {
      writeCachedConsent(d.consent);
      return d.consent;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveConsent(input: ConsentSettings): Promise<ConsentSettings> {
  writeCachedConsent(input);
  try {
    const r = await apiFetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const d = await parseJsonSafely<{ consent?: ConsentSettings }>(r);
    if (r.ok && d?.consent) {
      writeCachedConsent(d.consent);
      return d.consent;
    }
  } catch {
    // offline cache already persisted
  }
  return input;
}

export async function fetchSafetyReport(): Promise<SafetyReport | null> {
  const r = await apiFetch("/api/reports/safety");
  if (!r.ok) {
    throw new Error("Could not load personal safety summary right now.");
  }
  const d = await parseJsonSafely<{ report?: SafetyReport }>(r);
  return d?.report || null;
}

export async function fetchAccount(): Promise<AccountUser | null> {
  try {
    const r = await apiFetch("/api/account");
    if (!r.ok) return null;
    const d = await parseJsonSafely<{ user?: AccountUser }>(r);
    return d?.user || null;
  } catch {
    return null;
  }
}

export async function fetchProgress(): Promise<ProgressPayload | null> {
  try {
    const r = await apiFetch("/api/progress");
    if (!r.ok) return null;
    const d = await parseJsonSafely<{ progress?: ProgressPayload }>(r);
    return d?.progress || null;
  } catch {
    return null;
  }
}

export async function saveProgressToServer(progress: ProgressPayload): Promise<void> {
  try {
    await apiFetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress }),
    });
  } catch {
    // Silent fallback when offline
  }
}

export async function loginAccount(username: string, password: string): Promise<AccountUser> {
  const r = await apiFetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const d = await parseJsonSafely<{ user?: AccountUser; error?: string }>(r);
  if (!r.ok || !d?.user) {
    throw new Error(d?.error || "Could not sign in right now. Please make sure the server is running.");
  }
  return d.user;
}

export async function registerAccount(
  display_name: string,
  username: string,
  password: string
): Promise<AccountUser> {
  const r = await apiFetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ display_name, username, password }),
  });
  const d = await parseJsonSafely<{ user?: AccountUser; error?: string }>(r);
  if (!r.ok || !d?.user) {
    throw new Error(d?.error || "Could not register account right now. Please make sure the server is running.");
  }
  return d.user;
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiFetch("/api/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
  } catch {
    // ignore
  }
}

export async function exportAccountJson(): Promise<unknown> {
  const r = await apiFetch("/api/account/export");
  const d = await parseJsonSafely<Record<string, unknown>>(r);
  if (!r.ok || !d) throw new Error((d?.error as string) || "Export failed");
  return d;
}

export async function verifyAccountBackup(): Promise<{
  file: string;
  sha256: string;
  usersCount: number;
  safetyLogsCount: number;
  createdAt: string;
} | null> {
  const r = await apiFetch("/api/backups/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const d = await parseJsonSafely<{ backup?: any; error?: string }>(r);
  if (!r.ok) throw new Error(d?.error || "Backup verification failed");
  return d?.backup || null;
}

export async function deleteAccountRequest(password: string): Promise<void> {
  const r = await apiFetch("/api/account/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const d = await parseJsonSafely<{ error?: string }>(r);
  if (!r.ok) throw new Error(d?.error || "Delete failed");
}

export function resolveOcrLangCodes(lang: Lang): string {
  switch (lang) {
    case "kn":
      return "eng+kan";
    case "ta":
      return "eng+tam";
    case "hi":
      return "eng+hin";
    default:
      return "eng";
  }
}

async function extractTextLocallyFromImage(
  base64: string,
  mimeType: string,
  lang: Lang = "en"
): Promise<string> {
  const dataUrl = `data:${mimeType || "image/png"};base64,${base64}`;
  const runRecognize = async (langCode: string, timeoutMs: number): Promise<string> => {
    const tesseract = await import("tesseract.js");
    const result = await Promise.race([
      tesseract.recognize(dataUrl, langCode),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Local OCR timed out")), timeoutMs)
      ),
    ]);
    return String(result?.data?.text || "").trim().slice(0, 1600);
  };

  const preferred = resolveOcrLangCodes(lang);
  try {
    const extracted = await runRecognize(preferred, preferred === "eng" ? 12_000 : 16_000);
    if (extracted) return extracted;
  } catch {
    // Fall back to English traineddata when offline or regional traineddata fails to fetch
  }

  if (preferred !== "eng") {
    try {
      return await runRecognize("eng", 12_000);
    } catch {
      return "";
    }
  }
  return "";
}

function inspectPhoneNumbersClientFallback(raw: string): PhoneSignalItem[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const signals: PhoneSignalItem[] = [];
  const seen = new Set<string>();
  const strippedStandalone = trimmed.replace(/[\s\-().+]/g, "");
  const isStandalone = /^\d{3,15}$/.test(strippedStandalone) || /^(?:tel:)?\+?\d[\d\s\-()]{5,18}$/i.test(trimmed);
  const hasContext = /(customer care|helpline|bank|kyc|refund|police|support|call|dial|number|whatsapp|ಕರೆ|ಸಹಾಯವಾಣಿ|அழைக்க|உதவி|कॉल|नंबर)/i.test(
    trimmed
  );

  if (isStandalone && /^(1930|112|100|1091|1947|1800112211|18004253800)$/.test(strippedStandalone)) {
    return [
      {
        masked: strippedStandalone,
        score: 5,
        reason: "Verified official public or bank helpline number.",
        source: "SilverClick Official Helpline Registry",
        reportedDate: "2026-03-15",
        riskType: "verified_official_helpline",
      },
    ];
  }

  const intlMatches = trimmed.match(/\+(?!91\b)(?:92|855|84|63|234|[1-9]\d{0,2})[\s-]?\d[\d\s-]{6,13}/g) || [];
  for (const rawNum of intlMatches) {
    const norm = rawNum.replace(/[\s-]/g, "");
    if (!seen.has(norm)) {
      seen.add(norm);
      signals.push({
        masked: `${norm.slice(0, 4)}****${norm.slice(-3)}`,
        score: 62,
        reason: "Foreign country-code number detected. Indian police and banks do not call from foreign numbers.",
        source: "I4C / Chakshu Cross-Border Fraud Advisory",
        reportedDate: "2026-03-10",
        riskType: "international_voip_impersonation",
      });
    }
  }

  if (isStandalone || hasContext) {
    const tenMatches = trimmed.match(/(?:\+?91[\s-]?)?[6-9]\d{9}|(?:140|160)\d{7}|1800\d{6,7}/g) || [];
    for (const rawNum of tenMatches) {
      const clean = rawNum.replace(/[^\d]/g, "").slice(-10);
      if (!seen.has(clean)) {
        seen.add(clean);
        const isTele = /^(140|160|1800)/.test(clean);
        signals.push({
          masked: `${"*".repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`,
          score: isTele ? 44 : 38,
          reason: isTele
            ? "Telemarketer or unverified 1800 series; verify using your bank's official card number."
            : "Unverified mobile number checked; official banks never use personal mobile numbers for support.",
          source: "NPCI / TRAI Chakshu Offline Pattern Check",
          reportedDate: "2026-03-15",
          riskType: isTele ? "telemarketing_or_spoof" : "unverified_mobile_contact",
        });
      }
    }
  }
  return signals.slice(0, 4);
}

function clientScamFallback(
  message: string,
  qrPayload?: string,
  apkMeta?: ApkMetadataInput,
  extractedOcrText?: string
): ScamResult {
  const combined = [message, qrPayload, extractedOcrText].filter(Boolean).join("\n");
  const text = combined.toLowerCase();
  const codes: string[] = [];
  const evidence: UnifiedEvidenceItem[] = [];
  let score = 8;

  if (/(urgent|immediately|today|blocked|suspended|expire|act now|24 hours|ತಕ್ಷಣ|உடனே|तुरंत)/.test(text)) {
    codes.push("urgent");
    score += 22;
    evidence.push({
      factor: "Urgency pressure",
      severity: "medium",
      detail: "Text tries to rush you into acting without checking.",
      source: "Offline Rule Engine",
    });
  }
  if (/(otp|pin|password|cvv|kyc|aadhaar|pan card|bank account|verify account|ಒಟಿಪಿ|ஓடிபி|ओटीपी)/.test(text)) {
    codes.push("private");
    score += 28;
    evidence.push({
      factor: "Sensitive credentials requested",
      severity: "high",
      detail: "Asks for OTP, PIN, password, or KYC details.",
      source: "Offline Rule Engine",
    });
  }
  if (/(won|prize|lottery|reward|jackpot|gift|bonus|cashback|rs\.?\s*50,?000|ಬಹುಮಾನ|பரிசு|इनाम)/.test(text)) {
    codes.push("prize");
    score += 26;
  }
  if (/(processing fee|pay small|registration fee|pay now|send rs)/.test(text)) {
    codes.push("fee");
    score += 22;
  }
  if (/(anydesk|teamviewer|quicksupport|screen share|remote|\.apk\b)/.test(text) || apkMeta?.fileName) {
    codes.push("remote_access");
    score += 42;
    evidence.push({
      factor: "APK / Remote-access indicator",
      severity: "critical",
      detail: apkMeta?.fileName
        ? `Local static inspection of ${apkMeta.fileName} (not installed).`
        : "Mentions remote screen sharing or external APK installation.",
      source: "Offline APK & Remote Safety Guard",
    });
  }
  if (/(upi|collect request|refund|gpay|phonepe|paytm|upi:\/\/)/.test(text) && /(link|click|pin|receive|upi:\/\/)/.test(text)) {
    codes.push("upi");
    score += 30;
  }

  const phoneSignals = inspectPhoneNumbersClientFallback(combined);
  const maxPhoneScore = Math.max(0, ...phoneSignals.map((p) => p.score || 0));
  if (maxPhoneScore > 0) {
    score = Math.max(score, maxPhoneScore);
    for (const ps of phoneSignals) {
      evidence.push({
        factor: `Phone intelligence (${ps.masked})`,
        severity: (ps.score || 0) >= 50 ? "high" : "medium",
        detail: ps.reason,
        source: ps.source || "Offline Phone Intelligence",
      });
    }
  }

  const urlMatches = combined.match(/https?:\/\/[^\s]+/gi) || [];
  const urls: ScamUrlCheck[] = [];
  let suspiciousUrl = false;
  let maxUrlScore = 0;

  for (const rawUrl of urlMatches) {
    try {
      const parsed = new URL(rawUrl);
      const uCodes: string[] = [];
      let uScore = 10;
      if (parsed.protocol === "http:") {
        uCodes.push("no_https");
        uScore += 20;
      }
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname)) {
        uCodes.push("ip");
        uScore += 35;
      }
      if (/(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy)/i.test(parsed.hostname)) {
        uCodes.push("shortener");
        uScore += 25;
      }
      if (/\.(xyz|top|click|club|loan|tk|ml|ga)$/i.test(parsed.hostname)) {
        uCodes.push("risky_tld");
        uScore += 25;
      }
      if (
        /(sbi|hdfc|icici|paytm|amazon|flipkart|uidai)/i.test(parsed.hostname) &&
        !/(sbi\.co\.in|onlinesbi\.sbi|hdfcbank\.com|icicibank\.com|paytm\.com|amazon\.in|flipkart\.com|uidai\.gov\.in)$/i.test(
          parsed.hostname
        )
      ) {
        uCodes.push("brand_mismatch");
        uScore += 32;
      }
      if (/(login|kyc|verify|update|claim)/i.test(parsed.pathname)) {
        uCodes.push("sensitive_path");
        uScore += 18;
      }
      if (/\.apk(\?|$)/i.test(parsed.pathname)) {
        uCodes.push("remote_access");
        uScore += 42;
      }
      if (uScore > 20) suspiciousUrl = true;
      maxUrlScore = Math.max(maxUrlScore, Math.min(100, uScore));
      score = Math.max(score, Math.min(96, score + Math.round(uScore * 0.4)));
      urls.push({
        url: rawUrl,
        host: parsed.hostname,
        score: Math.min(100, uScore),
        reason_codes: uCodes,
        reputation: { checked: [] },
      });
    } catch {
      // malformed URL
    }
  }

  if (urlMatches.length > 0) codes.push("link");

  const apkScore = apkMeta?.fileName ? (apkMeta.hasSigningCert === false ? 72 : 52) : 0;
  const qrScore = qrPayload ? (/^upi:\/\/collect/i.test(qrPayload) ? 75 : 40) : 0;
  const bounded = Math.min(98, Math.max(5, score, apkScore, qrScore, maxPhoneScore));
  let risk_level: ScamResult["risk_level"] = "low";
  if (bounded >= 70) risk_level = "high";
  else if (bounded >= 35) risk_level = "medium";
  else if (urlMatches.length > 0 && codes.length <= 1) risk_level = "unknown";

  let category_code = "none";
  if (codes.includes("remote_access")) category_code = "remote";
  else if (codes.includes("prize")) category_code = "prize";
  else if (codes.includes("upi")) category_code = "upi";
  else if (codes.includes("private")) category_code = "bank";
  else if (phoneSignals.length > 0) category_code = "phone";
  else if (urlMatches.length > 0) category_code = "link";

  return {
    risk_score: bounded,
    risk_level,
    confidence: evidence.length >= 2 ? "medium" : "low",
    confidence_score: evidence.length >= 2 ? 70 : 54,
    evidence,
    recommended_actions: [
      "Do not tap unknown links, install APK files, or share OTP/PIN codes.",
      "For suspected fraud in India, dial 1930 or report at cybercrime.gov.in.",
    ],
    risk_breakdown: {
      rule_score: bounded,
      url_score: maxUrlScore,
      phone_score: maxPhoneScore,
      apk_score: apkScore,
      qr_score: qrScore,
      ai_score: bounded,
    },
    category_code,
    codes: Array.from(new Set(codes)),
    suspicious_url: suspiciousUrl || urlMatches.length > 0,
    urls,
    phone_signals: phoneSignals,
    extracted_text: extractedOcrText || undefined,
    apk_analysis: apkMeta?.fileName
      ? {
          detected: true,
          score: apkScore,
          fileName: apkMeta.fileName,
          packageName: apkMeta.packageName,
          sha256: apkMeta.sha256,
          sizeBytes: apkMeta.sizeBytes,
          riskyPermissions: apkMeta.permissions || [],
          signingStatus: apkMeta.hasSigningCert ? "present" : "missing",
          certificateSummary: apkMeta.certificateSummary,
          reasons: ["Local offline APK inspection completed; file was never installed."],
          neverAutoInstalled: true,
        }
      : undefined,
    qr_analysis: qrPayload
      ? {
          detected: true,
          payloadType: /^upi:\/\//i.test(qrPayload)
            ? "upi"
            : /^https?:\/\//i.test(qrPayload)
            ? "url"
            : /^(?:javascript:|data:|vbscript:|intent:)/i.test(qrPayload)
            ? "unsafe"
            : "text",
          rawPreview: qrPayload.slice(0, 140),
          score: qrScore,
          warnings: ["Verify this QR destination carefully before opening or sending money."],
          requiresWarningBeforeOpen: true,
        }
      : undefined,
    engine: extractedOcrText ? "offline-browser-ocr+rules" : "offline-pattern-screening",
    checked_at: new Date().toLocaleTimeString(),
    analysis_scope: "Local offline pattern screening (connect SilverClick backend for live threat-intelligence feeds).",
  };
}

export async function scanScamMessage(
  message: string,
  lang: Lang,
  image?: { base64: string; mimeType: string } | null,
  provider: AiProviderPreference = "auto",
  extra?: { qrPayload?: string; apkMeta?: ApkMetadataInput; clientOcrText?: string; ocrLang?: Lang }
): Promise<ScamResult> {
  const ocrTargetLang = extra?.ocrLang || lang;
  const saveSnapshot = (result: ScamResult) => {
    recordLocalScanSummary(result, Boolean(image?.base64));
    writeLatestScanSnapshot({
      scanned_at_iso: new Date().toISOString(),
      input_preview: (message || result.extracted_text || extra?.qrPayload || extra?.apkMeta?.fileName || "").slice(
        0,
        240
      ),
      qr_payload: extra?.qrPayload || undefined,
      apk_file: extra?.apkMeta?.fileName || undefined,
      has_image: Boolean(image?.base64),
      result,
    });
  };

  try {
    const postScan = (clientOcrText?: string) =>
      apiFetch("/api/scam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          lang,
          provider,
          ...(clientOcrText ? { clientOcrText } : {}),
          ...(extra?.qrPayload ? { qrPayload: extra.qrPayload } : {}),
          ...(extra?.apkMeta ? { apkMeta: extra.apkMeta } : {}),
          ...(image?.base64
            ? { imageBase64: image.base64, imageMimeType: image.mimeType || "image/jpeg" }
            : {}),
        }),
      });

    let r = await postScan(extra?.clientOcrText);
    let d = await parseJsonSafely<ScamResult & { error?: string; ocr_unavailable?: boolean }>(r);

    if (r.status === 503 && d?.ocr_unavailable && image?.base64 && !extra?.clientOcrText) {
      const localOcr = await extractTextLocallyFromImage(image.base64, image.mimeType, ocrTargetLang);
      if (localOcr) {
        r = await postScan(localOcr);
        d = await parseJsonSafely<ScamResult & { error?: string; ocr_unavailable?: boolean }>(r);
      } else {
        const fallbackEmpty = clientScamFallback(
          message,
          extra?.qrPayload,
          extra?.apkMeta,
          ""
        );
        fallbackEmpty.risk_level = "unknown";
        fallbackEmpty.ai_summary =
          "Could not extract clear text from this screenshot while cloud OCR is offline. Please try cropping the message closer or pasting the text.";
        saveSnapshot(fallbackEmpty);
        return fallbackEmpty;
      }
    }

    if (r.ok && d && typeof d.risk_score === "number") {
      saveSnapshot(d);
      return d;
    }
    if (r.status === 404 || !d) {
      const localOcr =
        image?.base64 && !message.trim() && !extra?.qrPayload
          ? await extractTextLocallyFromImage(image.base64, image.mimeType, ocrTargetLang)
          : "";
      const fallback = clientScamFallback(message, extra?.qrPayload, extra?.apkMeta, localOcr);
      if (image?.base64 && !localOcr && !message.trim() && !extra?.qrPayload) {
        fallback.risk_level = "unknown";
      }
      saveSnapshot(fallback);
      return fallback;
    }
    throw new Error(d.error || "Scan failed");
  } catch (err) {
    if (err instanceof TypeError) {
      const localOcr =
        image?.base64 && !message.trim() && !extra?.qrPayload
          ? await extractTextLocallyFromImage(image.base64, image.mimeType)
          : "";
      const fallback = clientScamFallback(message, extra?.qrPayload, extra?.apkMeta, localOcr);
      if (image?.base64 && !localOcr && !message.trim() && !extra?.qrPayload) {
        fallback.risk_level = "unknown";
      }
      saveSnapshot(fallback);
      return fallback;
    }
    throw err;
  }
}

export interface ChatMessageItem {
  role: "user" | "assistant";
  content: string;
}

export interface ChatGroundSource {
  title: string;
  uri: string;
}

export interface SilverBotReply {
  answer: string;
  engine?: string;
  sources?: ChatGroundSource[];
}

export async function askSilverBot(
  question: string,
  lang: Lang,
  history: ChatMessageItem[],
  mode: "normal" | "simple" | "steps",
  provider: AiProviderPreference = "auto"
): Promise<SilverBotReply> {
  const r = await apiFetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, lang, history: history.slice(-8), mode, provider }),
  });
  const d = await parseJsonSafely<{
    answer?: string;
    engine?: string;
    sources?: ChatGroundSource[];
    error?: string;
  }>(r);
  if (r.ok && d?.answer) {
    return {
      answer: String(d.answer),
      engine: d.engine,
      sources: Array.isArray(d.sources) ? d.sources : undefined,
    };
  }
  throw new Error(d?.error || `SilverBot could not answer right now (HTTP ${r.status}).`);
}

export async function translateText(
  text: string,
  source_lang: string,
  target_lang: string,
  provider: AiProviderPreference = "auto"
): Promise<string> {
  const r = await apiFetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, source_lang, target_lang, provider }),
  });
  const d = await parseJsonSafely<{ text?: string; error?: string }>(r);
  if (r.ok && d?.text) return String(d.text);
  throw new Error(d?.error || "Translation is unavailable right now.");
}

export async function translateBatch(
  texts: string[],
  source_lang: string,
  target_lang: string,
  provider: AiProviderPreference = "auto"
): Promise<string[]> {
  if (!texts.length) return [];
  const r = await apiFetch("/api/translate-batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts, source_lang, target_lang, provider }),
  });
  const d = await parseJsonSafely<{ translations?: string[]; error?: string }>(r);
  if (r.ok && Array.isArray(d?.translations)) return d.translations;
  throw new Error(d?.error || `Batch translation unavailable (HTTP ${r.status})`);
}

export async function submitFeedback(feedback: string): Promise<void> {
  const r = await apiFetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ feedback }),
  });
  if (!r.ok) {
    throw new Error("Could not submit feedback");
  }
}

export async function transcribeAudioFile(
  audioBase64: string,
  mimeType: string,
  languageHint?: string
): Promise<string> {
  const r = await apiFetch("/api/gemini/transcribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ audioBase64, mimeType, languageHint }),
  });
  const d = await parseJsonSafely<{ transcript?: string; error?: string }>(r);
  if (r.ok && d && typeof d.transcript === "string") {
    return d.transcript;
  }
  throw new Error(d?.error || "Audio transcription failed.");
}

export interface RemoteCaregiverReview {
  id: string;
  familyName: string;
  riskLevel: ScamResult["risk_level"];
  riskScore: number;
  category: string;
  snippet: string;
  decision: "pending" | "safe" | "block";
  caregiverNote: string;
  decidedAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface RemoteCaregiverCreated extends RemoteCaregiverReview {
  token: string;
}

export interface RemoteCaregiverStatusItem {
  id: string;
  decision: "pending" | "safe" | "block";
  caregiverNote: string;
  decidedAt: string | null;
}

export async function createRemoteCaregiverLink(payload: {
  familyName: string;
  riskLevel: ScamResult["risk_level"];
  riskScore: number;
  category: string;
  snippet: string;
}): Promise<RemoteCaregiverCreated | null> {
  try {
    const r = await apiFetch("/api/caregiver/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await parseJsonSafely<{ review?: RemoteCaregiverCreated }>(r);
    return r.ok && d?.review ? d.review : null;
  } catch {
    return null;
  }
}

export async function fetchRemoteCaregiverReview(token: string): Promise<RemoteCaregiverReview> {
  const r = await apiFetch(`/api/caregiver/review?token=${encodeURIComponent(token)}`);
  const d = await parseJsonSafely<{ review?: RemoteCaregiverReview; error?: string }>(r);
  if (!r.ok || !d?.review) {
    throw new Error(d?.error || "Could not load caregiver review link.");
  }
  return d.review;
}

export async function submitRemoteCaregiverDecision(
  token: string,
  decision: "safe" | "block",
  note: string
): Promise<RemoteCaregiverReview> {
  const r = await apiFetch("/api/caregiver/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, decision, note }),
  });
  const d = await parseJsonSafely<{ review?: RemoteCaregiverReview; error?: string }>(r);
  if (!r.ok || !d?.review) {
    throw new Error(d?.error || "Could not submit decision.");
  }
  return d.review;
}

export async function fetchRemoteCaregiverStatuses(
  reviewIds: string[]
): Promise<RemoteCaregiverStatusItem[]> {
  if (!reviewIds.length) return [];
  try {
    const r = await apiFetch("/api/caregiver/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewIds }),
    });
    const d = await parseJsonSafely<{ statuses?: RemoteCaregiverStatusItem[] }>(r);
    return r.ok && Array.isArray(d?.statuses) ? d.statuses : [];
  } catch {
    return [];
  }
}

