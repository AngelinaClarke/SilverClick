import "dotenv/config";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response } from "express";
import { WebSocketServer, WebSocket } from "ws";
import {
  GoogleGenAI,
  Modality,
  ThinkingLevel,
  Type,
  type LiveServerMessage,
} from "@google/genai";
import {
  evaluateUnifiedScamRisk,
  extractUrls,
  getThreatDbStatus,
  getVerifiedInstitutionDomains,
  inspectApkSignals,
  inspectPhoneNumbers,
  inspectQrPayload,
  matchScamRules,
  refreshThreatFeedNow,
  scanUrlsWithLiveFeeds,
  scheduleThreatFeedRefresh,
  type ApkMetadataInput,
} from "./server/scamIntel.ts";
import {
  CSRF_COOKIE_NAME,
  HAS_PERSISTENT_SESSION_SECRET,
  SESSION_COOKIE_NAME,
  SqlRateLimiter,
  clearAppCookie,
  createCsrfToken,
  createSessionToken,
  hashPassword,
  parseCookies,
  rateLimitMiddleware,
  sameOriginAndCsrfMiddleware,
  securityHeadersMiddleware,
  setAppCookie,
  setDistributedRateLimiter,
  verifyCsrfTokenPair,
  verifyPassword,
  verifySessionToken,
  verifyWsOrigin,
  wsTracker,
} from "./server/security.ts";
import { logger } from "./server/logger.ts";
import {
  detectScriptLanguageBase,
  isSarvamConfigured,
  synthesizeWithGeminiCascade,
  synthesizeWithGoogleTtsFallback,
  synthesizeWithSarvam,
} from "./server/tts.ts";
import { store } from "./server/store.ts";
import { getVerifiedAlerts } from "./server/alerts.ts";
import {
  AiServiceError,
  LANG_NAMES,
  getAiProvidersStatus,
  getOllamaStatus,
  resolveLanguageDisplayName,
  runChatWithAiManager,
  runScamAiAssessment,
  runTranslateBatchWithAiManager,
  runTranslateWithAiManager,
  type AiProviderPreference,
} from "./server/aiManager.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.NGINX_PORT
  ? Number(process.env.DEFAULT_APP_PORT) || 3000
  : Number(process.env.PORT || process.env.DEFAULT_APP_PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const STARTED_AT = Date.now();

function getApiKey(): string {
  return process.env.GEMINI_API_KEY || "";
}

// Module-scope Gemini clients (standard v1 + dedicated v1beta for Live API)
const ai = new GoogleGenAI({
  apiKey: getApiKey(),
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const liveAi = new GoogleGenAI({
  apiKey: getApiKey(),
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// LANG_NAMES imported from ./server/aiManager.ts covering all supported UI, translator, and Read Aloud languages.

async function getAuthenticatedUsername(req: Request): Promise<string | null> {
  const cookies = parseCookies(req);
  const verified = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!verified) return null;
  const user = await store.getUser(verified.username);
  return user ? user.username : null;
}

function parseProviderPref(raw: unknown): AiProviderPreference {
  if (raw === "gemini" || raw === "ollama") return raw;
  return "auto";
}

export function createApp() {
  setDistributedRateLimiter(
    new SqlRateLimiter(
      (key, limit, windowMs, nowMs) => store.checkRateLimit(key, limit, windowMs, nowMs),
      () => store.resetRateLimits()
    )
  );

  const app = express();
  app.set("trust proxy", 1);
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: "25mb" }));

  // CSRF Token endpoint (double-submit signed cookie + header pair)
  app.get("/api/csrf", (req, res) => {
    const cookies = parseCookies(req);
    const existing = cookies[CSRF_COOKIE_NAME];
    const token =
      existing && verifyCsrfTokenPair(existing, existing) ? existing : createCsrfToken();
    setAppCookie(req, res, CSRF_COOKIE_NAME, token, 60 * 60 * 12);
    res.json({ token });
  });

  // Apply origin + CSRF validation + rate limiting to /api/* routes
  app.use("/api", sameOriginAndCsrfMiddleware);
  app.use("/api", rateLimitMiddleware);

  // Status, Health, Threat DB & AI Provider Discovery
  app.get("/api/status", async (_req, res) => {
    const ollama = await getOllamaStatus();
    res.json({
      ok: true,
      gemini_configured: Boolean(getApiKey()),
      gemini_tts: Boolean(getApiKey()),
      sarvam_tts: isSarvamConfigured(),
      live_scam_check: true,
      session_secret_configured: HAS_PERSISTENT_SESSION_SECRET,
      ollama,
      scam_reputation: {
        openphish_feed: process.env.OPENPHISH_ENABLED !== "0",
        urlhaus_feed: Boolean(process.env.URLHAUS_AUTH_KEY),
        google_safe_browsing: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY),
        google_search_grounding: Boolean(getApiKey()),
        website_header_probe: process.env.SILVERCLICK_URL_PROBE !== "0",
      },
      threat_db: getThreatDbStatus(),
      verified_domains_count: Object.keys(getVerifiedInstitutionDomains()).length,
      persistence: await store.getStats(),
    });
  });

  app.get("/api/threat-db", (_req, res) => {
    res.json({
      threat_db: getThreatDbStatus(),
      verified_domains: getVerifiedInstitutionDomains(),
    });
  });

  app.post("/api/threat-db/refresh", async (_req, res) => {
    const threat_db = await refreshThreatFeedNow();
    res.json({ ok: true, threat_db });
  });

  app.post("/api/backups/verify", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    if (!username) {
      res.status(401).json({ error: "Please sign in first." });
      return;
    }
    try {
      const backup = await store.createBackupSnapshot();
      logger.info("backup.snapshot_verified", { file: backup.file, ok: backup.ok });
      res.json({ ok: true, backup });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Backup verification failed";
      logger.error("backup.snapshot_failed", { message });
      res.status(500).json({ error: message });
    }
  });

  app.get("/api/health", async (_req, res) => {
    const mem = process.memoryUsage();
    const [providers, persistence] = await Promise.all([getAiProvidersStatus(), store.getStats()]);
    res.json({
      ok: true,
      status: "healthy",
      uptime_seconds: Math.round((Date.now() - STARTED_AT) / 1000),
      timestamp: new Date().toISOString(),
      memory_mb: Math.round(mem.rss / (1024 * 1024)),
      persistence,
      threat_db: getThreatDbStatus(),
      providers,
    });
  });

  app.get("/api/ai/providers", async (_req, res) => {
    const snapshot = await getAiProvidersStatus();
    res.json(snapshot);
  });

  // Verified Scam-Awareness Alerts
  app.get("/api/alerts", (req, res) => {
    const lang = String(req.query.lang || "en");
    res.json({ alerts: getVerifiedAlerts(lang), lang });
  });

  // Privacy Consent Controls
  app.get("/api/consent", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    const subjectKey = username ? `user:${username}` : "anon:default";
    res.json({ consent: await store.getConsent(subjectKey) });
  });

  app.post("/api/consent", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    const subjectKey = username ? `user:${username}` : "anon:default";
    const body = (req.body || {}) as Record<string, unknown>;
    const consent = await store.saveConsent(subjectKey, {
      analyticsOptIn: typeof body.analyticsOptIn === "boolean" ? body.analyticsOptIn : undefined,
      voiceAiOptIn: typeof body.voiceAiOptIn === "boolean" ? body.voiceAiOptIn : undefined,
      remoteLookupOptIn:
        typeof body.remoteLookupOptIn === "boolean" ? body.remoteLookupOptIn : undefined,
    });
    res.json({ ok: true, consent });
  });

  // Authentication & Account Routes
  app.get("/api/account", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    if (!username) {
      res.json({ user: null });
      return;
    }
    const u = await store.getUser(username);
    if (!u) {
      clearAppCookie(req, res, SESSION_COOKIE_NAME);
      res.json({ user: null });
      return;
    }
    res.json({
      user: { username: u.username, display_name: u.displayName },
    });
  });

  app.post("/api/register", async (req, res) => {
    const rawUsername = String(req.body?.username || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const displayName = String(req.body?.display_name || "").trim().slice(0, 40);

    if (!/^[a-z0-9_.-]{3,30}$/.test(rawUsername)) {
      res.status(400).json({
        error: "Username must be 3–30 characters (letters, numbers, dot, _ or -).",
      });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: "Use a password between 8 and 128 characters.",
      });
      return;
    }
    if (!displayName) {
      res.status(400).json({ error: "Please enter your name." });
      return;
    }

    const created = await store.createUser({
      username: rawUsername,
      displayName,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    });
    if (!created.ok) {
      res.status(409).json({ error: created.error });
      return;
    }

    const token = createSessionToken(rawUsername);
    setAppCookie(req, res, SESSION_COOKIE_NAME, token, 60 * 60 * 12);
    res.json({
      ok: true,
      user: { username: rawUsername, display_name: displayName },
    });
  });

  app.post("/api/login", async (req, res) => {
    const username = String(req.body?.username || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const user = await store.getUser(username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: "Username or password is incorrect." });
      return;
    }
    const token = createSessionToken(user.username);
    setAppCookie(req, res, SESSION_COOKIE_NAME, token, 60 * 60 * 12);
    res.json({
      ok: true,
      user: { username: user.username, display_name: user.displayName },
    });
  });

  app.post("/api/logout", (req, res) => {
    clearAppCookie(req, res, SESSION_COOKIE_NAME);
    res.json({ ok: true });
  });

  app.get("/api/account/export", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    if (!username) {
      res.status(401).json({ error: "Please sign in first." });
      return;
    }
    res.json(await store.exportUserData(username));
  });

  app.post("/api/account/delete", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    if (!username) {
      res.status(401).json({ error: "Please sign in first." });
      return;
    }
    const password = String(req.body?.password || "");
    if (!password) {
      res.status(400).json({ error: "Enter your password to confirm account deletion." });
      return;
    }
    const user = await store.getUser(username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: "The password is incorrect. Your account was not deleted." });
      return;
    }
    await store.deleteUser(username);
    clearAppCookie(req, res, SESSION_COOKIE_NAME);
    res.json({ ok: true });
  });

  // Learning Progress Sync
  app.get("/api/progress", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    if (!username) {
      res.status(401).json({ error: "Please sign in first." });
      return;
    }
    res.json({ progress: await store.getProgress(username) });
  });

  app.post("/api/progress", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    if (!username) {
      res.status(401).json({ error: "Please sign in first." });
      return;
    }
    if (!req.body?.progress || typeof req.body.progress !== "object") {
      res.status(400).json({ error: "Invalid progress data." });
      return;
    }
    const merged = await store.mergeProgress(username, req.body.progress);
    res.json({ ok: true, progress: merged });
  });

  // Personal Safety Report Summary
  app.get("/api/reports/safety", async (req, res) => {
    const username = await getAuthenticatedUsername(req);
    res.json({ report: await store.getSafetyReport(username) });
  });

  // Remote Caregiver Sync Links
  app.post("/api/caregiver/links", async (req, res) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const snippet = String(body.snippet || "").trim().slice(0, 600);
      if (!snippet) {
        res.status(400).json({ error: "Flagged message snippet is required to create a caregiver link." });
        return;
      }
      const allowedLevels = new Set(["low", "medium", "high", "critical", "unknown"]);
      const riskLevelRaw = String(body.riskLevel || "medium").toLowerCase();
      const riskLevel = (allowedLevels.has(riskLevelRaw) ? riskLevelRaw : "medium") as
        | "low"
        | "medium"
        | "high"
        | "critical"
        | "unknown";
      const riskScore = Math.max(0, Math.min(100, Math.round(Number(body.riskScore) || 0)));
      const category = String(body.category || "suspicious_item").trim().slice(0, 120);
      const familyName = String(body.familyName || "Family Caregiver").trim().slice(0, 80) || "Family Caregiver";
      const ownerUsername = await getAuthenticatedUsername(req);
      const created = await store.createCaregiverReview({
        ownerUsername,
        familyName,
        riskLevel,
        riskScore,
        category,
        snippet,
      });
      res.json({ ok: true, review: created });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create caregiver sync link";
      res.status(500).json({ error: message });
    }
  });

  app.get("/api/caregiver/review", async (req, res) => {
    const token = String(req.query.token || "").trim();
    if (!token || token.length < 16 || token.length > 128) {
      res.status(400).json({ error: "Invalid caregiver review link." });
      return;
    }
    const review = await store.getCaregiverReviewByToken(token);
    if (!review) {
      res.status(404).json({ error: "This caregiver review link has expired or does not exist." });
      return;
    }
    res.json({ ok: true, review });
  });

  app.post("/api/caregiver/review", async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const token = String(body.token || "").trim();
    const decisionRaw = String(body.decision || "").trim().toLowerCase();
    const note = String(body.note || "").trim().slice(0, 400);
    if (!token || token.length < 16 || token.length > 128) {
      res.status(400).json({ error: "Invalid caregiver review token." });
      return;
    }
    if (decisionRaw !== "safe" && decisionRaw !== "block") {
      res.status(400).json({ error: "Decision must be 'safe' or 'block'." });
      return;
    }
    const updated = await store.decideCaregiverReview(token, decisionRaw, note);
    if (!updated) {
      res.status(404).json({ error: "This caregiver review link has expired or does not exist." });
      return;
    }
    res.json({ ok: true, review: updated });
  });

  app.post("/api/caregiver/status", async (req, res) => {
    const rawIds = Array.isArray(req.body?.reviewIds) ? req.body.reviewIds : [];
    const reviewIds = rawIds
      .map((id: unknown) => String(id || "").trim())
      .filter((id: string) => /^cr_[a-f0-9]{16,64}$/i.test(id))
      .slice(0, 30);
    const statuses = await store.getCaregiverReviewStatuses(reviewIds);
    res.json({ ok: true, statuses });
  });

  // SilverBot Chat via Gemini + Optional Ollama AI Manager
  app.post("/api/chat", async (req, res) => {
    try {
      const { question, lang = "en", history = [], mode = "normal", provider } = req.body || {};
      const q = String(question || "").trim();
      if (!q) {
        res.status(400).json({ error: "Question is required." });
        return;
      }
      if (q.length > 2000) {
        res.status(400).json({ error: "Please keep your question under 2000 characters." });
        return;
      }
      const result = await runChatWithAiManager({
        ai,
        question: q,
        lang: String(lang),
        history: Array.isArray(history) ? history : [],
        mode: String(mode),
        preferredProvider: parseProviderPref(provider),
      });
      res.json(result);
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      const message = err instanceof Error ? err.message : "Chat request failed";
      res.status(500).json({ error: message });
    }
  });

  const isAsciiOnlyText = (s: string) => !/[^\x00-\x7F]/.test(s);
  const LATIN_SCRIPT_LANGS = new Set(["en", "es", "fr", "de", "pt"]);
  const isCacheableTranslation = (sourceText: string, translatedText: string, targetBase: string): boolean => {
    const src = sourceText.trim();
    const out = translatedText.trim();
    if (!src || !out) return false;
    // Prevent poisoning cache when a non-Latin language accidentally falls back to untranslated ASCII English
    if (out === src && isAsciiOnlyText(src) && !LATIN_SCRIPT_LANGS.has(targetBase)) {
      return false;
    }
    return true;
  };

  // Bounded in-memory LRU cache for synthesized TTS audio (avoids repeated quota consumption)
  const ttsAudioCache = new Map<
    string,
    { buffer: Buffer; contentType: string; provider: string; detectedLang: string }
  >();
  const cacheTtsAudio = (
    key: string,
    val: { buffer: Buffer; contentType: string; provider: string; detectedLang: string }
  ) => {
    if (ttsAudioCache.size >= 80) {
      const oldestKey = ttsAudioCache.keys().next().value;
      if (oldestKey) ttsAudioCache.delete(oldestKey);
    }
    ttsAudioCache.set(key, val);
  };

  // Text Translation via Cached Store + Gemini + Optional Ollama + MyMemory Fallback
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, source_lang = "auto", target_lang = "en", provider } = req.body || {};
      const val = String(text || "").trim().slice(0, 1500);
      if (!val) {
        res.status(400).json({ error: "Text is required." });
        return;
      }
      const pref = parseProviderPref(provider);
      const targetBase = String(target_lang || "en").split(/[-_]/)[0].toLowerCase() || "en";
      const sourceBase = String(source_lang || "auto").split(/[-_]/)[0].toLowerCase();
      if (sourceBase !== "auto" && sourceBase === targetBase) {
        res.json({ text: val, engine: "identity" });
        return;
      }

      const cachedMap = await store.getCachedTranslations(targetBase, [val]);
      const cachedHit = cachedMap.get(val);
      if (cachedHit) {
        res.json({ text: cachedHit, engine: "sqlite-cache" });
        return;
      }

      if (!getApiKey() && pref !== "ollama") {
        const oStatus = await getOllamaStatus();
        if (!oStatus.available) {
          res.status(503).json({ error: "Translation AI provider is not configured on the server." });
          return;
        }
      }
      const result = await runTranslateWithAiManager({
        ai,
        text: val,
        sourceLang: String(source_lang),
        targetLang: String(target_lang),
        preferredProvider: pref,
      });
      if (isCacheableTranslation(val, result.text, targetBase)) {
        await store.saveCachedTranslations(targetBase, [{ source: val, translated: result.text }]).catch(() => {});
      }
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Translation failed";
      res.status(500).json({ error: message });
    }
  });

  // Batch Page Translation for Full-App Multilingual Mode (SQLite-cached + quota-resilient)
  app.post("/api/translate-batch", async (req, res) => {
    try {
      const { texts, source_lang = "en", target_lang = "en", provider } = req.body || {};
      if (!Array.isArray(texts) || texts.length === 0) {
        res.status(400).json({ error: "A non-empty texts array is required." });
        return;
      }
      const cleanTexts = texts
        .slice(0, 60)
        .map((item) => String(item ?? "").slice(0, 1500));

      const pref = parseProviderPref(provider);
      const targetBase = String(target_lang || "en").split(/[-_]/)[0].toLowerCase() || "en";
      const sourceBase = String(source_lang || "en").split(/[-_]/)[0].toLowerCase();
      if (sourceBase !== "auto" && sourceBase === targetBase) {
        res.json({ translations: cleanTexts, engine: "identity" });
        return;
      }

      const cachedMap = await store.getCachedTranslations(targetBase, cleanTexts);
      const uncachedSet = new Set<string>();
      for (const s of cleanTexts) {
        const trimmed = s.trim();
        if (trimmed && !cachedMap.has(trimmed)) {
          uncachedSet.add(trimmed);
        }
      }
      const uncachedList = Array.from(uncachedSet);

      if (uncachedList.length === 0) {
        res.json({
          translations: cleanTexts.map((s) => cachedMap.get(s.trim()) || s),
          engine: "sqlite-cache",
        });
        return;
      }

      if (!getApiKey() && pref !== "ollama") {
        const oStatus = await getOllamaStatus();
        if (!oStatus.available) {
          res.status(503).json({ error: "Translation AI provider is not configured on the server." });
          return;
        }
      }

      const freshRes = await runTranslateBatchWithAiManager({
        ai,
        texts: uncachedList,
        sourceLang: String(source_lang),
        targetLang: String(target_lang),
        preferredProvider: pref,
      });

      const toPersist: Array<{ source: string; translated: string }> = [];
      uncachedList.forEach((src, idx) => {
        const tr = String(freshRes.translations[idx] ?? "").trim();
        if (tr) {
          cachedMap.set(src, tr);
          if (isCacheableTranslation(src, tr, targetBase)) {
            toPersist.push({ source: src, translated: tr });
          }
        }
      });

      if (toPersist.length > 0) {
        await store.saveCachedTranslations(targetBase, toPersist).catch(() => {});
      }

      res.json({
        translations: cleanTexts.map((s) => cachedMap.get(s.trim()) || s),
        engine: freshRes.engine,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Batch translation failed";
      res.status(500).json({ error: message });
    }
  });

  // Pre-recorded / Uploaded audio transcription using gemini-3.5-transcribe
  app.post("/api/gemini/transcribe", async (req, res) => {
    try {
      if (!getApiKey()) {
        res.status(503).json({ error: "Gemini API key is not configured on the server." });
        return;
      }
      const { audioBase64, mimeType, languageHint } = req.body || {};
      const data = String(audioBase64 || "").trim();
      const mime = String(mimeType || "audio/webm").trim();
      if (!data) {
        res.status(400).json({ error: "Audio data is required." });
        return;
      }

      const prompt = languageHint
        ? `Transcribe this audio accurately. The primary spoken language may be ${languageHint}. Return only the clean transcript.`
        : "Transcribe this audio accurately. Return only the clean transcript.";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            { inlineData: { mimeType: mime, data } },
            { text: prompt },
          ],
        },
      });

      res.json({ transcript: (response.text || "").trim() });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Audio transcription failed";
      res.status(500).json({ error: message });
    }
  });

  // Multilingual Read-Aloud TTS using Sarvam Bulbul v3 (when configured) + Gemini TTS cascade + Google TTS fallback
  app.post("/api/tts", async (req, res) => {
    try {
      const hasSarvam = isSarvamConfigured();
      const hasGemini = Boolean(getApiKey());
      if (!hasSarvam && !hasGemini) {
        res.status(503).json({ error: "Cloud speech synthesis is not configured on the server." });
        return;
      }

      const {
        text,
        lang = "en",
        targetLangCode = "",
        targetLangName = "",
        skipTranslation = false,
        voiceName = "Kore",
        rate = 0.92,
        gender = "any",
        engine = "auto",
      } = req.body || {};

      let spokenText = String(text || "").trim().slice(0, 2000);
      if (!spokenText) {
        res.status(400).json({ error: "Text is required for speech synthesis." });
        return;
      }

      const detectedScript = detectScriptLanguageBase(spokenText);
      const isPureAscii = !/[^\x00-\x7F]/.test(spokenText);
      const sourceBase =
        lang === "auto"
          ? detectedScript || (isPureAscii ? "en" : "auto")
          : String(lang || detectedScript || "en").split(/[-_]/)[0].toLowerCase();
      const targetBaseRaw = String(targetLangCode || "").split(/[-_]/)[0].toLowerCase();
      const targetBase = targetBaseRaw || detectedScript || (sourceBase === "auto" ? "en" : sourceBase);
      const targetLabel =
        String(targetLangName || "").trim() || resolveLanguageDisplayName(targetLangCode || targetBase);

      const textActualBase = detectedScript || (isPureAscii && sourceBase === "en" ? "en" : sourceBase);
      const needsTranslation =
        !skipTranslation &&
        Boolean(targetLabel && targetBase) &&
        (targetBase !== textActualBase || (targetBase !== "en" && isPureAscii));

      if (needsTranslation) {
        try {
          const cachedMap = await store.getCachedTranslations(targetBase, [spokenText]);
          const cachedHit = cachedMap.get(spokenText);
          if (cachedHit) {
            spokenText = cachedHit.slice(0, 2200);
          } else {
            const trRes = await runTranslateWithAiManager({
              ai,
              text: spokenText,
              sourceLang: sourceBase,
              targetLang: targetLangCode || targetBase,
              preferredProvider: "auto",
            });
            const translated = (trRes.text || "").trim();
            if (translated) {
              if (isCacheableTranslation(spokenText, translated, targetBase)) {
                await store
                  .saveCachedTranslations(targetBase, [{ source: spokenText, translated }])
                  .catch(() => {});
              }
              spokenText = translated.slice(0, 2200);
            }
          }
        } catch (err) {
          logger.warn("tts.translate_before_speak_failed", {
            reason: err instanceof Error ? err.message : "unknown",
          });
        }
      }

      const effectiveLang = targetBaseRaw || detectScriptLanguageBase(spokenText) || targetBase || "en";
      const normalizedGender: "any" | "female" | "male" =
        gender === "female" || gender === "male" ? gender : "any";
      const pace = Math.max(0.65, Math.min(1.4, Number(rate) || 0.92));
      const requestedEngine = String(engine || "auto");
      const requestedVoice = String(voiceName || "Kore");
      const audioCacheKey = `${requestedEngine}:${effectiveLang}:${requestedVoice}:${normalizedGender}:${Math.round(
        pace * 100
      )}:${spokenText}`;

      const cachedAudio = ttsAudioCache.get(audioCacheKey);
      if (cachedAudio) {
        res.setHeader("Content-Type", cachedAudio.contentType);
        res.setHeader("X-TTS-Provider", `${cachedAudio.provider} (cached)`);
        res.setHeader("X-Detected-Lang", cachedAudio.detectedLang);
        res.setHeader("Cache-Control", "no-store");
        res.send(cachedAudio.buffer);
        return;
      }

      let audioBuffer: Buffer | null = null;
      let contentType = "audio/wav";
      let providerUsed = "gemini-3.8-flash-lite-tts";

      const preferSarvam =
        hasSarvam &&
        requestedEngine !== "gemini" &&
        (requestedEngine === "sarvam" ||
          ["kn", "ta", "hi", "te", "ml", "mr", "bn", "gu", "pa"].includes(effectiveLang));

      if (preferSarvam) {
        try {
          audioBuffer = await synthesizeWithSarvam({
            text: spokenText,
            langBase: effectiveLang,
            pace,
            gender: normalizedGender,
          });
          contentType = "audio/wav";
          providerUsed = "sarvam-bulbul-v3";
        } catch (sarvamErr) {
          logger.warn("tts.sarvam_fallback_to_gemini", {
            reason: sarvamErr instanceof Error ? sarvamErr.message : "unknown",
          });
        }
      }

      if (!audioBuffer && hasGemini) {
        try {
          const gRes = await synthesizeWithGeminiCascade({
            liveAi,
            text: spokenText,
            voiceName: requestedVoice,
            gender: normalizedGender,
            targetLangName: targetLabel,
          });
          audioBuffer = gRes.buffer;
          contentType = "audio/wav";
          providerUsed = gRes.modelUsed;
        } catch (geminiErr) {
          logger.warn("tts.gemini_fallback_to_google_tts", {
            reason: geminiErr instanceof Error ? geminiErr.message : "unknown",
          });
        }
      }

      if (!audioBuffer) {
        const fbRes = await synthesizeWithGoogleTtsFallback({
          text: spokenText,
          langBase: effectiveLang,
          rate: pace,
        });
        audioBuffer = fbRes.buffer;
        contentType = fbRes.contentType;
        providerUsed = "google-translate-tts-fallback";
      }

      cacheTtsAudio(audioCacheKey, {
        buffer: audioBuffer,
        contentType,
        provider: providerUsed,
        detectedLang: effectiveLang,
      });

      res.setHeader("Content-Type", contentType);
      res.setHeader("X-TTS-Provider", providerUsed);
      res.setHeader("X-Detected-Lang", effectiveLang);
      res.setHeader("Cache-Control", "no-store");
      res.send(audioBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Speech synthesis failed";
      logger.error("tts.failed", { message });
      res.status(500).json({ error: message });
    }
  });

  const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"]);

  // Live Scam & Website Checker (Regional Screenshot OCR + QR/APK Inspection + Redirect/Homograph URLs + OpenPhish + Search + Unified Scam Risk Engine)
  app.post("/api/scam", async (req: Request, res: Response) => {
    try {
      const rawMsg =
        typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 1400) : "";
      const rawClientOcr =
        typeof req.body?.clientOcrText === "string" ? req.body.clientOcrText.trim().slice(0, 1600) : "";
      const rawQr =
        typeof req.body?.qrPayload === "string" ? req.body.qrPayload.trim().slice(0, 800) : "";
      const rawApkObj =
        req.body?.apkMeta && typeof req.body.apkMeta === "object"
          ? (req.body.apkMeta as Record<string, unknown>)
          : undefined;
      const rawApkMeta: ApkMetadataInput | undefined = rawApkObj?.fileName
        ? {
            fileName: String(rawApkObj.fileName || "").trim().slice(0, 140),
            sizeBytes:
              typeof rawApkObj.sizeBytes === "number" && Number.isFinite(rawApkObj.sizeBytes) && rawApkObj.sizeBytes >= 0
                ? Math.min(2_000_000_000, Math.round(rawApkObj.sizeBytes))
                : undefined,
            sha256: typeof rawApkObj.sha256 === "string" ? rawApkObj.sha256.trim().slice(0, 128) : undefined,
            packageName:
              typeof rawApkObj.packageName === "string" ? rawApkObj.packageName.trim().slice(0, 140) : undefined,
            permissions: Array.isArray(rawApkObj.permissions)
              ? rawApkObj.permissions.slice(0, 40).map((p) => String(p).trim().slice(0, 80)).filter(Boolean)
              : undefined,
            hasSigningCert: typeof rawApkObj.hasSigningCert === "boolean" ? rawApkObj.hasSigningCert : undefined,
            isValidZip: typeof rawApkObj.isValidZip === "boolean" ? rawApkObj.isValidZip : undefined,
            certificateSummary:
              typeof rawApkObj.certificateSummary === "string"
                ? rawApkObj.certificateSummary.trim().slice(0, 200)
                : undefined,
          }
        : undefined;

      const rawImg =
        typeof req.body?.imageBase64 === "string" ? req.body.imageBase64.trim() : "";
      const rawMime =
        typeof req.body?.imageMimeType === "string"
          ? req.body.imageMimeType.trim().toLowerCase()
          : "image/jpeg";
      const lang = String(req.body?.lang || "en");
      const preferredProvider = parseProviderPref(req.body?.provider);

      const cleanImageBase64 = rawImg.replace(/^data:[^;]+;base64,/i, "");
      const hasImage = Boolean(cleanImageBase64);

      if (!rawMsg && !rawClientOcr && !hasImage && !rawQr && !rawApkMeta?.fileName) {
        res.status(400).json({ error: "Please provide a message, link, QR code, APK info, or screenshot to check." });
        return;
      }
      if (hasImage && !ALLOWED_IMAGE_MIMES.has(rawMime)) {
        res.status(400).json({ error: "Only raster image files (PNG, JPG, WEBP, GIF) can be scanned." });
        return;
      }
      if (cleanImageBase64.length > 10 * 1024 * 1024) {
        res.status(413).json({ error: "Uploaded screenshot is too large. Please upload an image under 7 MB." });
        return;
      }

      let extractedImageText = "";
      let visualClues: string[] = [];
      let ocrUnavailable = false;

      if (hasImage) {
        if (!getApiKey()) {
          ocrUnavailable = true;
        } else {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const ocrPromise = ai.models.generateContent({
                model: "gemini-4-hydrogen",
                contents: {
                  parts: [
                    { inlineData: { mimeType: rawMime === "image/jpg" ? "image/jpeg" : rawMime, data: cleanImageBase64 } },
                    {
                      text: `Extract ALL visible text accurately in its original language/script (including Kannada ಕನ್ನಡ, Tamil தமிழ், Hindi हिन्दी, and English), along with any URLs, QR payment text/links, sender IDs, phone numbers, rupee amounts, and UI prompts from this screenshot or photo. Also list visual fraud clues (spoofed bank logo, urgent account-block banner, fake prize banner, screen-sharing request, or a QR/UPI prompt claiming you will RECEIVE money).`,
                    },
                  ],
                },
                config: {
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                  responseMimeType: "application/json",
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      extracted_text: { type: Type.STRING },
                      visual_clues: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ["extracted_text", "visual_clues"],
                  },
                },
              });
              const ocrRes = await Promise.race([
                ocrPromise,
                new Promise<never>((_, reject) =>
                  setTimeout(() => reject(new Error("Screenshot OCR timed out")), 10_000)
                ),
              ]);
              const rawOcr = (ocrRes.text || "{}")
                .trim()
                .replace(/^```json\s*/i, "")
                .replace(/^```\s*/i, "")
                .replace(/\s*```$/i, "");
              try {
                const parsedOcr = JSON.parse(rawOcr) as {
                  extracted_text?: string;
                  visual_clues?: string[];
                };
                extractedImageText = String(parsedOcr.extracted_text || "").trim().slice(0, 1600);
                visualClues = Array.isArray(parsedOcr.visual_clues)
                  ? parsedOcr.visual_clues.filter(Boolean).slice(0, 5)
                  : [];
              } catch {
                // Fallback if model returned plain text instead of JSON
                extractedImageText = rawOcr.slice(0, 1600);
              }
              break;
            } catch (err) {
              const msgText = err instanceof Error ? err.message : String(err);
              const transient = /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(msgText);
              if (attempt === 0 && transient) {
                await new Promise((r) => setTimeout(r, 650));
                continue;
              }
              ocrUnavailable = true;
              logger.warn("scam.ocr_fallback", { message: msgText });
              break;
            }
          }
        }
      }

      const finalOcrText = extractedImageText || rawClientOcr;
      if (hasImage && ocrUnavailable && !finalOcrText && !rawMsg && !rawQr && !rawApkMeta?.fileName) {
        res.status(503).json({
          error: "Cloud screenshot OCR is temporarily unavailable; using local fallback.",
          ocr_unavailable: true,
        });
        return;
      }

      const msg = [rawMsg, rawQr, finalOcrText].filter(Boolean).join("\n").slice(0, 2400);
      if (!msg.trim() && !rawApkMeta?.fileName && !hasImage) {
        res.status(400).json({ error: "Could not read any text, QR payload, or links from the submission." });
        return;
      }

      const username = await getAuthenticatedUsername(req);
      const consent = await store.getConsent(username ? `user:${username}` : "anon:default");
      const allowRemote = consent.remoteLookupOptIn === true;

      const extractedUrls = extractUrls(msg);
      const ruleHits = matchScamRules(msg);
      const phoneSignals = inspectPhoneNumbers(msg);
      const qrReport = inspectQrPayload(rawQr || undefined, msg);

      const shouldGroundWeb =
        allowRemote && extractedUrls.length > 0 && Boolean(getApiKey()) && preferredProvider !== "ollama";

      const [urlResults, webGrounding] = await Promise.all([
        scanUrlsWithLiveFeeds(msg, {
          probeReachability: allowRemote,
          allowRemoteFeeds: allowRemote,
        }),
        shouldGroundWeb
          ? (async () => {
              try {
                const gRes = await ai.models.generateContent({
                  model: "gemini-4-hydrogen",
                  contents: `Verify claims, domains, URLs, organisations, or recent scam campaigns mentioned in this live message using Google Search. Report official domain names and whether any URL, number, or pattern matches known fraud alerts. Be concise and factual.\n\nMessage:\n${msg}\n\nExtracted URLs:\n${extractedUrls.join("\n")}`,
                  config: {
                    tools: [{ googleSearch: {} }],
                    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                  },
                });
                const chunks = gRes.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
                const sources = chunks
                  .map((c) => c.web)
                  .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
                  .slice(0, 5)
                  .map((w) => ({ title: w.title || w.uri, uri: w.uri }));
                return { summary: (gRes.text || "").trim(), sources, used: true };
              } catch {
                return { summary: "", sources: [] as Array<{ title: string; uri: string }>, used: false };
              }
            })()
          : Promise.resolve({
              summary: "",
              sources: [] as Array<{ title: string; uri: string }>,
              used: false,
            }),
      ]);

      const apkReport = inspectApkSignals({
        text: msg,
        urls: urlResults,
        apkMeta: rawApkMeta,
      });

      const emptyImageNotice =
        hasImage && !msg.trim() && visualClues.length === 0
          ? "No readable text or URLs were detected inside this image."
          : "";
      if (emptyImageNotice) {
        visualClues.push(emptyImageNotice);
      }

      const aiAssessment = await runScamAiAssessment({
        ai,
        msg:
          msg ||
          (rawApkMeta?.fileName
            ? `APK safety inspection: ${rawApkMeta.fileName}`
            : "Uploaded screenshot image contained no clear readable text."),
        lang,
        hasImage,
        visualClues,
        urlResults,
        ruleHits,
        phoneSignals,
        apkReport,
        qrReport,
        webGroundingSummary: webGrounding.summary,
        preferredProvider,
      });

      const unified = evaluateUnifiedScamRisk({
        ruleHits,
        urlResults,
        phoneSignals,
        apkReport,
        qrReport,
        aiScore: aiAssessment.ai_risk_score,
        aiCategoryCode: aiAssessment.category_code,
        aiDetectedCodes: aiAssessment.detected_codes,
        aiSignals: aiAssessment.ai_signals,
        visualClues,
        webGroundingUsed: webGrounding.used,
        lang,
      });

      if (emptyImageNotice && !rawApkMeta?.fileName && !qrReport.detected && unified.risk_score < 20) {
        unified.risk_level = "unknown";
      }

      const checkedFeeds = Array.from(
        new Set([
          ...urlResults.flatMap((u) => u.reputation?.checked || []),
          ...(urlResults.some((u) => u.probe?.probed) ? ["Safe Website Redirect Probe"] : []),
          ...(webGrounding.used ? ["Google Search Live Verification"] : []),
          ...(hasImage
            ? [rawClientOcr && !extractedImageText ? "Local Browser OCR Fallback" : "Multilingual Screenshot OCR & Visual Check"]
            : []),
          ...(qrReport.detected ? ["QR Pre-Open Safety Guard"] : []),
          ...(apkReport.detected ? ["Static APK Permission & Signing Inspector"] : []),
          aiAssessment.providerUsed,
        ])
      );

      const combinedSignals = Array.from(
        new Set([
          ...aiAssessment.ai_signals.filter(Boolean),
          ...visualClues,
          ...(apkReport.detected ? apkReport.reasons : []),
          ...(qrReport.detected ? qrReport.warnings : []),
        ])
      ).slice(0, 7);

      if (consent.analyticsOptIn) {
        await store.recordSafetyScan({
          username,
          riskLevel: unified.risk_level,
          riskScore: unified.risk_score,
          categoryCode: unified.category_code,
          hasUrl: urlResults.length > 0,
          hasImage,
          provider: aiAssessment.providerUsed,
        });
      }

      logger.info("scam.scan_completed", {
        riskLevel: unified.risk_level,
        riskScore: unified.risk_score,
        hasUrl: urlResults.length > 0,
        hasApk: apkReport.detected,
        hasQr: qrReport.detected,
        remoteEnabled: allowRemote,
      });

      res.json({
        suspicious: ["medium", "high", "critical"].includes(unified.risk_level),
        risk_level: unified.risk_level,
        risk_score: unified.risk_score,
        confidence: unified.confidence,
        confidence_score: unified.confidence_score,
        evidence: unified.evidence,
        recommended_actions: unified.recommended_actions,
        risk_breakdown: unified.risk_breakdown,
        category_code: unified.category_code,
        codes: unified.codes,
        suspicious_url: urlResults.length > 0,
        urls: urlResults,
        phone_signals: phoneSignals,
        apk_analysis: apkReport,
        qr_analysis: qrReport,
        threat_db: getThreatDbStatus(),
        remote_lookup_enabled: allowRemote,
        extracted_text: finalOcrText || undefined,
        ai_summary: aiAssessment.ai_summary || "",
        ai_signals: combinedSignals,
        safe_next_step: aiAssessment.safe_next_step || unified.recommended_actions[0] || "",
        grounding_sources: webGrounding.sources,
        live_feeds_checked: checkedFeeds,
        engine: aiAssessment.providerUsed,
        checked_at: new Date().toLocaleTimeString(),
        analysis_scope: hasImage
          ? "Analyzed live from uploaded screenshot or photo using multilingual OCR, domain/homograph inspection, APK/QR guards, and unified risk scoring."
          : "Analyzed live using Unified Scam Risk Engine, SSRF-safe redirect inspection, domain impersonation rules, and threat intelligence.",
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : "Live scam check failed";
      const isBusy = /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(rawMessage);
      logger.error("scam.scan_failed", { message: rawMessage });
      res.status(isBusy ? 503 : 500).json({
        error: isBusy
          ? "Live AI safety screening is briefly busy due to high demand. Please try again in a few seconds."
          : rawMessage,
      });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    const feedback = String(req.body?.feedback || "").trim();
    if (!feedback) {
      res.status(400).json({ error: "Feedback is required." });
      return;
    }
    await store.addFeedback(feedback);
    res.json({ ok: true });
  });

  // Always return JSON 404 for unknown /api/* paths (never leak index.html HTML)
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  return app;
}

async function startServer() {
  const app = createApp();

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: "spa",
    });
    // When HMR is disabled in dev middleware mode, Vite 8 still injects /@vite/client
    // pointing at port 24678; neutralize its HMR WebSocket transport while keeping CSS & ErrorOverlay helpers intact.
    app.get("/@vite/client", async (_req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code.replace(
          /const createWebSocketModuleRunnerTransport\s*=\s*\(options\)\s*=>\s*\{/,
          "const createWebSocketModuleRunnerTransport = (options) => { return { async connect() {}, disconnect() {}, send() {} };"
        );
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    const indexHtml = path.join(distDir, "index.html");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(503).type("html").send(`
          <!doctype html>
          <html lang="en">
            <head>
              <meta charset="utf-8">
              <title>SilverClick — Build Required</title>
              <meta name="viewport" content="width=device-width, initial-scale=1">
            </head>
            <body style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:40px auto;padding:24px;line-height:1.6;color:#0f172a;background:#f8fafc;">
              <h1 style="color:#0c7c7b;font-size:22px;margin-bottom:8px;">SilverClick Server is Running</h1>
              <p>The backend server started successfully, but the frontend static files have not been built yet (<code>dist/index.html</code> was not found).</p>
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;">
                <h2 style="font-size:15px;margin-top:0;">How to fix on your hosting service:</h2>
                <ol style="padding-left:20px;margin-bottom:0;">
                  <li>Set your <strong>Build Command</strong> to: <code>npm install && npm run build</code></li>
                  <li>Set your <strong>Start Command</strong> to: <code>npm start</code></li>
                  <li>Trigger a rebuild or redeploy.</li>
                </ol>
              </div>
            </body>
          </html>
        `);
      }
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

  server.on("upgrade", (req, socket, head) => {
    const rawUrl = req.url || "";
    const parsedUrl = new URL(rawUrl, `http://${req.headers.host || "localhost"}`);
    const pathname = parsedUrl.pathname;

    if (
      pathname === "/ws/live-translate" ||
      pathname === "/ws/live-chat" ||
      pathname === "/ws/live-transcribe"
    ) {
      const originCheck = verifyWsOrigin(req);
      if (!originCheck.ok) {
        logger.warn("ws.origin_rejected", { pathname, reason: originCheck.reason });
        socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
        socket.destroy();
        return;
      }

      const clientIp =
        String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "local")
          .split(",")[0]
          .trim() || "local";
      const acquired = wsTracker.acquire(clientIp);
      if (!acquired.ok) {
        logger.warn("ws.connection_limit", { ip: clientIp, reason: acquired.reason });
        socket.write("HTTP/1.1 429 Too Many Requests\r\n\r\n");
        socket.destroy();
        return;
      }

      wss.handleUpgrade(req, socket, head, (ws) => {
        handleLiveWebSocket(ws, pathname, parsedUrl.searchParams, clientIp);
      });
    } else {
      socket.destroy();
    }
  });

  scheduleThreatFeedRefresh();
  server.listen(PORT, "0.0.0.0", () => {
    logger.info("server.started", {
      port: PORT,
      prod: IS_PROD,
      sarvamTts: isSarvamConfigured(),
      geminiConfigured: Boolean(getApiKey()),
      persistentSessionSecret: HAS_PERSISTENT_SESSION_SECRET,
    });
    console.log(`SilverClick server listening on http://0.0.0.0:${PORT}`);
  });
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function handleLiveWebSocket(
  clientWs: WebSocket,
  pathname: string,
  params: URLSearchParams,
  clientIp = "local"
) {
  if (!getApiKey()) {
    wsTracker.release(clientIp);
    sendJson(clientWs, { error: "Gemini API key is not configured on the server." });
    clientWs.close();
    return;
  }

  let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
  let closed = false;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    wsTracker.release(clientIp);
    if (session) {
      try {
        session.close();
      } catch {
        // ignore close errors
      }
      session = null;
    }
  };

  clientWs.on("close", cleanup);
  clientWs.on("error", cleanup);

  try {
    if (pathname === "/ws/live-translate") {
      const targetLanguageCode = params.get("targetLang") || "hi";
      const voiceName = params.get("voice") || "";

      session = await liveAi.live.connect({
        model: "gemini-4-live-translate",
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          translationConfig: {
            targetLanguageCode,
            echoTargetLanguage: false,
          },
          ...(voiceName
            ? {
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName } },
                },
              }
            : {}),
        },
        callbacks: {
          onopen: () => {
            sendJson(clientWs, { ready: true });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendJson(clientWs, { inputTranscript: content.inputTranscription.text });
            }
            if (content?.outputTranscription?.text) {
              sendJson(clientWs, { outputTranscript: content.outputTranscription.text });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson(clientWs, { audio: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              sendJson(clientWs, { interrupted: true });
            }
            if (content?.turnComplete) {
              sendJson(clientWs, { turnComplete: true });
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : "Live translation error";
            sendJson(clientWs, { error: msg });
          },
          onclose: () => {
            if (!closed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    } else if (pathname === "/ws/live-chat") {
      const lang = params.get("lang") || "en";
      const voiceName = params.get("voice") || "Zephyr";
      const langName = LANG_NAMES[lang] || "English";

      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
          systemInstruction: `You are SilverBot, a warm, patient, and knowledgeable AI assistant. Speak clearly and naturally in ${langName} (or whichever language the user speaks to you). Answer any question the user asks—including general knowledge, science, daily life, cooking, travel, math, smartphones, apps, and online safety. Keep spoken replies friendly and easy to follow, and only bring up scam or OTP warnings when the question relates to security or suspicious activity.`,
        },
        callbacks: {
          onopen: () => {
            sendJson(clientWs, { ready: true });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendJson(clientWs, { inputTranscript: content.inputTranscription.text });
            }
            if (content?.outputTranscription?.text) {
              sendJson(clientWs, { outputTranscript: content.outputTranscription.text });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson(clientWs, { audio: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              sendJson(clientWs, { interrupted: true });
            }
            if (content?.turnComplete) {
              sendJson(clientWs, { turnComplete: true });
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : "Live voice conversation error";
            sendJson(clientWs, { error: msg });
          },
          onclose: () => {
            if (!closed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    } else if (pathname === "/ws/live-transcribe") {
      const langCode = params.get("lang") || "";

      session = await liveAi.live.connect({
        model: "gemini-3.5-transcribe-live",
        config: {
          responseModalities: [Modality.TEXT],
          inputAudioTranscription: {
            languageCodes: langCode ? [langCode] : [],
          },
        },
        callbacks: {
          onopen: () => {
            sendJson(clientWs, { ready: true });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.interimInputTranscription?.text) {
              sendJson(clientWs, {
                interimTranscript: content.interimInputTranscription.text,
              });
            }
            if (content?.inputTranscription?.text) {
              sendJson(clientWs, {
                transcript: content.inputTranscription.text,
              });
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : "Live transcription error";
            sendJson(clientWs, { error: msg });
          },
          onclose: () => {
            if (!closed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    }

    if (closed) {
      cleanup();
      return;
    }

    sendJson(clientWs, { ready: true });

    clientWs.on("message", (raw) => {
      if (!session || closed) return;
      try {
        const msg = JSON.parse(raw.toString()) as { audio?: string; text?: string };
        if (msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.text && pathname === "/ws/live-chat") {
          session.sendRealtimeInput({ text: msg.text });
        }
      } catch {
        // ignore malformed frames
      }
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to connect to Gemini Live API";
    sendJson(clientWs, { error: msg });
    cleanup();
    clientWs.close();
  }
}

if (process.env.SILVERCLICK_NO_LISTEN !== "1") {
  startServer();
}
