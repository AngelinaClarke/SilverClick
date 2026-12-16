import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import {
  RULE_WEIGHTS,
  type ApkAnalysisReport,
  type PhoneSignal,
  type QrAnalysisReport,
  type ScamRuleHit,
  type UrlInspectionResult,
} from "./scamIntel.ts";

export type AiProviderPreference = "auto" | "gemini" | "ollama";

export interface OllamaStatus {
  configuredUrl: string;
  model: string;
  available: boolean;
  model_ready: boolean;
  note: string;
}

export interface AiProvidersSnapshot {
  gemini: {
    configured: boolean;
    model: string;
    live_voice_model: string;
  };
  ollama: OllamaStatus;
  active_strategy: string;
}

export const LANG_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  kn: "Kannada",
  ta: "Tamil",
  te: "Telugu",
  ml: "Malayalam",
  mr: "Marathi",
  bn: "Bengali",
  gu: "Gujarati",
  pa: "Punjabi",
  ur: "Urdu",
  es: "Spanish",
  fr: "French",
  de: "German",
  ar: "Arabic",
  ja: "Japanese",
  ko: "Korean",
  pt: "Portuguese",
  zh: "Chinese",
};

export function resolveLanguageDisplayName(code: string): string {
  const clean = String(code || "").trim();
  if (!clean || clean === "auto") return "English";
  const base = clean.split(/[-_]/)[0].toLowerCase();
  if (LANG_NAMES[base]) return LANG_NAMES[base];
  try {
    const names = new Intl.DisplayNames(["en"], { type: "language" });
    return names.of(base) || clean;
  } catch {
    return clean;
  }
}

function getGeminiKey(): string {
  return process.env.GEMINI_API_KEY || "";
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getOllamaUrl(): string {
  return (process.env.OLLAMA_URL || "http://127.0.0.1:11434").trim().replace(/\/+$/, "");
}

function getOllamaModel(): string {
  return (process.env.OLLAMA_MODEL || "gemma3:4b").trim();
}

let cachedOllamaStatus: { atMs: number; value: OllamaStatus } | null = null;

export async function getOllamaStatus(forceRefresh = false): Promise<OllamaStatus> {
  const url = getOllamaUrl();
  const model = getOllamaModel();
  if (!forceRefresh && cachedOllamaStatus && Date.now() - cachedOllamaStatus.atMs < 30_000) {
    return cachedOllamaStatus.value;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 900);
  try {
    const res = await fetch(`${url}/api/tags`, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { models?: Array<{ name?: string }> };
    const names = (json.models || []).map((m) => String(m.name || ""));
    const modelBase = model.split(":", 1)[0];
    const ready = names.some((n) => n === model || n.split(":", 1)[0] === modelBase);
    const val: OllamaStatus = {
      configuredUrl: url,
      model,
      available: true,
      model_ready: ready,
      note: ready
        ? `Connected to Ollama (${model})`
        : `Ollama running, pull model with: ollama pull ${model}`,
    };
    cachedOllamaStatus = { atMs: Date.now(), value: val };
    return val;
  } catch {
    const val: OllamaStatus = {
      configuredUrl: url,
      model,
      available: false,
      model_ready: false,
      note: "Ollama daemon not detected at configured URL (optional self-hosted fallback).",
    };
    cachedOllamaStatus = { atMs: Date.now(), value: val };
    return val;
  } finally {
    clearTimeout(timer);
  }
}

export async function getAiProvidersStatus(): Promise<AiProvidersSnapshot> {
  const ollama = await getOllamaStatus();
  const geminiConfigured = Boolean(getGeminiKey());
  return {
    gemini: {
      configured: geminiConfigured,
      model: "gemini-4-hydrogen",
      live_voice_model: "gemini-4-live",
    },
    ollama,
    active_strategy: ollama.available
      ? geminiConfigured
        ? "hybrid-gemini-primary-ollama-fallback"
        : "ollama-local"
      : geminiConfigured
      ? "gemini-primary-rule-fallback"
      : "rule-engine-fallback",
  };
}

async function callOllamaChat(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  timeoutMs = 20_000
): Promise<string> {
  const url = getOllamaUrl();
  const model = getOllamaModel();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${url}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        messages,
        options: { temperature: 0.2, num_ctx: 4096 },
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = (await res.json()) as { message?: { content?: string } };
    const text = String(data.message?.content || "").trim();
    if (!text) throw new Error("Empty response from Ollama");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export class AiServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "AiServiceError";
    this.status = status;
  }
}

export interface ChatGroundSource {
  title: string;
  uri: string;
}

function classifyAiError(err: unknown): { status: number; message: string; retryable: boolean } {
  if (err instanceof AiServiceError) {
    return {
      status: err.status,
      message: err.message,
      retryable: err.status === 429 || err.status === 503,
    };
  }
  const raw = err instanceof Error ? err.message : String(err || "AI request failed");
  const lower = raw.toLowerCase();
  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("permission_denied") ||
    lower.includes("unauthenticated") ||
    lower.includes("401") ||
    lower.includes("403")
  ) {
    return {
      status: 503,
      message: "AI chat authentication failed on the server. Please verify the Gemini API key.",
      retryable: false,
    };
  }
  if (lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return {
      status: 429,
      message: "SilverBot is handling many questions right now. Please wait a few seconds and try again.",
      retryable: true,
    };
  }
  if (
    lower.includes("timed out") ||
    lower.includes("503") ||
    lower.includes("unavailable") ||
    lower.includes("overloaded") ||
    lower.includes("econnreset") ||
    lower.includes("fetch failed")
  ) {
    return {
      status: 503,
      message: "SilverBot could not reach the AI service just now. Please tap Retry.",
      retryable: true,
    };
  }
  return {
    status: 502,
    message: raw || "SilverBot could not complete this question right now. Please try again.",
    retryable: false,
  };
}

function buildGeminiChatContents(
  history: Array<{ role?: string; content?: string }>,
  question: string
): Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> {
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  for (const item of Array.isArray(history) ? history.slice(-8) : []) {
    const text = String(item?.content || "").trim();
    if (!text) continue;
    const role: "user" | "model" = item?.role === "user" ? "user" : "model";
    if (contents.length === 0 && role === "model") {
      // Skip leading model greeting if no prior user prompt
      continue;
    }
    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${text.slice(0, 1500)}`;
    } else {
      contents.push({ role, parts: [{ text: text.slice(0, 1500) }] });
    }
  }
  const prev = contents[contents.length - 1];
  if (prev && prev.role === "user") {
    prev.parts[0].text = `${prev.parts[0].text}\n\n${question}`;
  } else {
    contents.push({ role: "user", parts: [{ text: question }] });
  }
  return contents;
}

export async function runChatWithAiManager(params: {
  ai: GoogleGenAI;
  question: string;
  lang: string;
  history: Array<{ role?: string; content?: string }>;
  mode: string;
  preferredProvider?: AiProviderPreference;
}): Promise<{ answer: string; engine: string; sources?: ChatGroundSource[] }> {
  const { ai, question, lang, history, mode, preferredProvider = "auto" } = params;
  const langLabel = LANG_NAMES[lang] || "English";
  const styleNote =
    mode === "simple"
      ? "Use very simple, everyday words and 2-4 short sentences."
      : mode === "steps"
      ? "Reply with clear numbered or bulleted step-by-step instructions."
      : "Be warm, clear, thorough, and easy to read.";

  const systemInstruction = `You are SilverBot, a helpful, knowledgeable, and friendly AI assistant. Answer ANY question the user asks accurately and helpfully—including general knowledge, science, history, math, cooking, recipes, travel, weather, writing, daily life, health awareness, coding, smartphones, apps, and online safety. Reply in ${langLabel}. ${styleNote} Only mention scam warnings or cybercrime helplines (such as dialing 1930 or cybercrime.gov.in in India) when the user's question is actually about scams, fraud, suspicious links/messages, or online security. Never ask the user for passwords, PINs, or OTPs.`;

  const tryGemini = async (): Promise<{ answer: string; sources: ChatGroundSource[]; modelUsed: string }> => {
    if (!getGeminiKey()) {
      throw new AiServiceError(
        503,
        "AI chat is not configured on the server yet. Please add a Gemini API key or connect local Ollama."
      );
    }
    const contents = buildGeminiChatContents(history, question);
    const attempts: Array<{ model: string; useSearch: boolean }> = [
      { model: "gemini-4-hydrogen", useSearch: true },
      { model: "gemini-3.5-flash-lite", useSearch: true },
      { model: "gemini-3.5-flash-lite", useSearch: false },
    ];
    let lastErr: unknown;

    for (let i = 0; i < attempts.length; i++) {
      const { model, useSearch } = attempts[i];
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
              ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
            },
          }),
          22_000,
          "Gemini chat"
        );
        const text = (response.text || "").trim();
        if (!text) {
          throw new AiServiceError(502, "SilverBot received an empty answer. Please try asking again.");
        }
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const seenUris = new Set<string>();
        const sources: ChatGroundSource[] = [];
        if (Array.isArray(chunks)) {
          for (const chunk of chunks) {
            const uri = String(chunk?.web?.uri || "").trim();
            const title = String(chunk?.web?.title || uri).trim();
            if (uri && /^https?:\/\//i.test(uri) && !seenUris.has(uri)) {
              seenUris.add(uri);
              sources.push({ title, uri });
              if (sources.length >= 5) break;
            }
          }
        }
        return { answer: text, sources, modelUsed: model };
      } catch (err) {
        lastErr = err;
        const classified = classifyAiError(err);
        const isLast = i >= attempts.length - 1;
        const canCascade = classified.retryable || (useSearch && i < attempts.length - 1);
        if (!canCascade || isLast) {
          throw new AiServiceError(classified.status, classified.message);
        }
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    const classified = classifyAiError(lastErr);
    throw new AiServiceError(classified.status, classified.message);
  };

  const tryOllama = async (): Promise<string> => {
    const msgs: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: systemInstruction },
    ];
    for (const m of (history || []).slice(-8)) {
      if ((m.role === "user" || m.role === "assistant") && m.content) {
        msgs.push({ role: m.role, content: String(m.content).slice(0, 1500) });
      }
    }
    msgs.push({ role: "user", content: question });
    return await callOllamaChat(msgs);
  };

  if (preferredProvider === "ollama") {
    try {
      return { answer: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
    } catch (ollamaErr) {
      if (getGeminiKey()) {
        const res = await tryGemini();
        return {
          answer: res.answer,
          engine: `${res.modelUsed} (fallback)`,
          sources: res.sources.length > 0 ? res.sources : undefined,
        };
      }
      const msg = ollamaErr instanceof Error ? ollamaErr.message : "Ollama request failed";
      throw new AiServiceError(
        503,
        `Local Ollama at ${getOllamaUrl()} is unreachable (${msg}) and no Gemini API key is configured.`
      );
    }
  }

  if (preferredProvider === "gemini") {
    const res = await tryGemini();
    return {
      answer: res.answer,
      engine: res.modelUsed,
      sources: res.sources.length > 0 ? res.sources : undefined,
    };
  }

  // "auto": prefer Gemini if configured, fall back to local Ollama if available
  if (getGeminiKey()) {
    try {
      const res = await tryGemini();
      return {
        answer: res.answer,
        engine: res.modelUsed,
        sources: res.sources.length > 0 ? res.sources : undefined,
      };
    } catch (geminiErr) {
      const oStatus = await getOllamaStatus();
      if (oStatus.available) {
        try {
          return { answer: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
        } catch {
          // fall through and report Gemini error
        }
      }
      throw geminiErr;
    }
  }

  const oStatus = await getOllamaStatus();
  if (oStatus.available) {
    try {
      return { answer: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
    } catch (ollamaErr) {
      const msg = ollamaErr instanceof Error ? ollamaErr.message : "Ollama chat failed";
      throw new AiServiceError(503, `Local Ollama could not answer (${msg}).`);
    }
  }

  throw new AiServiceError(
    503,
    "AI chat provider is not configured on the server. Add GEMINI_API_KEY or run local Ollama so SilverBot can answer all questions."
  );
}

function detectTranslationScriptBase(text: string): string | null {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml";
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu";
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa";
  if (/[\u0600-\u06FF]/.test(text)) {
    return /[\u0679\u067E\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(text) ? "ur" : "ar";
  }
  if (/[\u3040-\u30FF]/.test(text)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(text)) return "ko";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  return null;
}

function toMyMemoryLangCode(code: string, sampleText = ""): string {
  const clean = String(code || "").trim();
  if (!clean || clean === "auto") {
    return detectTranslationScriptBase(sampleText) || "en";
  }
  const base = clean.split(/[-_]/)[0].toLowerCase();
  if (base === "zh") {
    return /tw|hk|hant/i.test(clean) ? "zh-TW" : "zh-CN";
  }
  return base || "en";
}

async function fetchMyMemorySegment(segment: string, srcCode: string, tgtCode: string): Promise<string> {
  const trimmed = segment.trim();
  if (!trimmed) return "";
  if (srcCode.split("-")[0] === tgtCode.split("-")[0]) return trimmed;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7_000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      trimmed
    )}&langpair=${encodeURIComponent(`${srcCode}|${tgtCode}`)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const data = (await res.json()) as {
      responseStatus?: number;
      responseDetails?: string;
      responseData?: { translatedText?: string };
    };
    const out = String(data.responseData?.translatedText || "").trim();
    if (
      data.responseStatus !== 200 ||
      !out ||
      /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE/i.test(out)
    ) {
      throw new Error(data.responseDetails || `MyMemory error ${data.responseStatus ?? ""}`);
    }
    return out;
  } finally {
    clearTimeout(timer);
  }
}

export async function translateViaMyMemory(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const tgt = toMyMemoryLangCode(targetLang);
  const src = toMyMemoryLangCode(sourceLang, text);
  if (src.split("-")[0] === tgt.split("-")[0]) return text;

  const clean = text.trim();
  if (clean.length <= 450) {
    return await fetchMyMemorySegment(clean, src, tgt);
  }

  // Split long paragraphs cleanly at sentence/word boundaries <= 450 chars
  const pieces = clean.match(/[^.!?।\n]+[.!?।]*/g) || [clean];
  const chunks: string[] = [];
  let buf = "";
  for (const raw of pieces) {
    const p = raw.trim();
    if (!p) continue;
    if (p.length > 450) {
      if (buf) {
        chunks.push(buf);
        buf = "";
      }
      let rest = p;
      while (rest.length > 450) {
        let cut = rest.lastIndexOf(" ", 450);
        if (cut < 80) cut = 450;
        chunks.push(rest.slice(0, cut));
        rest = rest.slice(cut).trim();
      }
      if (rest) chunks.push(rest);
      continue;
    }
    if ((buf ? `${buf} ${p}` : p).length > 450) {
      chunks.push(buf);
      buf = p;
    } else {
      buf = buf ? `${buf} ${p}` : p;
    }
  }
  if (buf) chunks.push(buf);

  const translatedParts: string[] = [];
  for (const chunk of chunks) {
    translatedParts.push(await fetchMyMemorySegment(chunk, src, tgt));
  }
  return translatedParts.join(" ").trim();
}

async function translateBatchViaMyMemory(
  texts: string[],
  sourceLang: string,
  targetLang: string
): Promise<string[]> {
  const results = [...texts];
  const uniqueMap = new Map<string, number[]>();
  texts.forEach((txt, idx) => {
    const key = String(txt ?? "");
    const list = uniqueMap.get(key);
    if (list) list.push(idx);
    else uniqueMap.set(key, [idx]);
  });

  const entries = Array.from(uniqueMap.entries());
  let successCount = 0;
  let lastError: unknown = null;

  // Bounded concurrency (4) so full-page batches translate cleanly without triggering rate caps
  for (let i = 0; i < entries.length; i += 4) {
    const slice = entries.slice(i, i + 4);
    await Promise.all(
      slice.map(async ([orig, indices]) => {
        const clean = orig.trim();
        if (!clean) return;
        try {
          const translated = await translateViaMyMemory(clean, sourceLang, targetLang);
          if (translated) {
            successCount++;
            for (const idx of indices) {
              results[idx] = translated;
            }
          }
        } catch (err) {
          lastError = err;
        }
      })
    );
  }

  if (successCount === 0 && entries.some(([s]) => s.trim().length > 0)) {
    throw lastError instanceof Error ? lastError : new Error("Translation fallback unavailable");
  }
  return results;
}

export async function runTranslateWithAiManager(params: {
  ai: GoogleGenAI;
  text: string;
  sourceLang: string;
  targetLang: string;
  preferredProvider?: AiProviderPreference;
}): Promise<{ text: string; engine: string }> {
  const { ai, text, sourceLang, targetLang, preferredProvider = "auto" } = params;
  const targetName = resolveLanguageDisplayName(targetLang);
  const sourceHint =
    sourceLang === "auto"
      ? "the detected source language"
      : resolveLanguageDisplayName(sourceLang);
  const prompt = `Translate the following text from ${sourceHint} into ${targetName}. Return only the clear, natural translation:\n\n${text}`;

  const tryGemini = async (): Promise<{ text: string; model: string }> => {
    if (!getGeminiKey()) throw new Error("No Gemini key");
    const candidates: Array<{ model: string; config?: Record<string, unknown> }> = [
      { model: "gemini-3.5-flash-lite", config: { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } } },
      { model: "gemini-4-hydrogen", config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } },
    ];
    let lastErr: unknown;
    for (const candidate of candidates) {
      try {
        const res = await withTimeout(
          ai.models.generateContent({
            model: candidate.model,
            contents: prompt,
            config: candidate.config,
          }),
          14_000,
          `Gemini translate (${candidate.model})`
        );
        const out = (res.text || "").trim();
        if (!out) throw new Error("Empty translation");
        return { text: out, model: candidate.model };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error("Gemini translate failed");
  };

  const tryOllama = async () => {
    return await callOllamaChat([
      {
        role: "system",
        content: `Translate faithfully from ${sourceHint} into ${targetName}. Return only the translated text.`,
      },
      { role: "user", content: text },
    ]);
  };

  if (preferredProvider === "ollama") {
    try {
      return { text: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
    } catch {
      if (getGeminiKey()) {
        const gRes = await tryGemini();
        return { text: gRes.text, engine: `${gRes.model} (fallback)` };
      }
      throw new Error("Local Ollama is unavailable at the configured URL.");
    }
  }

  try {
    const gRes = await tryGemini();
    return { text: gRes.text, engine: gRes.model };
  } catch (err) {
    if (preferredProvider === "auto") {
      const oStatus = await getOllamaStatus();
      if (oStatus.available) {
        try {
          return { text: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
        } catch {
          // continue to REST translation fallback
        }
      }
    }
    try {
      const mmText = await translateViaMyMemory(text, sourceLang, targetLang);
      if (mmText) return { text: mmText, engine: "mymemory-fallback" };
    } catch {
      // fall through and rethrow original error
    }
    throw err;
  }
}

export async function runTranslateBatchWithAiManager(params: {
  ai: GoogleGenAI;
  texts: string[];
  sourceLang: string;
  targetLang: string;
  preferredProvider?: AiProviderPreference;
}): Promise<{ translations: string[]; engine: string }> {
  const { ai, texts, sourceLang, targetLang, preferredProvider = "auto" } = params;
  if (!texts.length) return { translations: [], engine: "noop" };

  const targetName = resolveLanguageDisplayName(targetLang);
  const sourceHint =
    sourceLang === "auto"
      ? "the detected source language"
      : resolveLanguageDisplayName(sourceLang);

  const tryGemini = async (): Promise<{ translations: string[]; model: string }> => {
    if (!getGeminiKey()) throw new Error("No Gemini key");
    const prompt = `Translate EVERY string in this JSON array from ${sourceHint} into natural, warm, easy-to-read ${targetName} suitable for older adults using the SilverClick digital-safety web app.
Rules:
- Return a JSON object with a single property "translations" containing an array of EXACTLY ${texts.length} strings in the exact same order.
- Preserve numbers, percentages, phone numbers (1930, 112), brand names/acronyms (SilverClick, WhatsApp, UPI, OTP, PIN, KYC, APK, QR, SOS, Wi-Fi), and punctuation accurately.
- Keep UI labels concise so buttons and menus remain clean.

Input JSON array (${texts.length} items):
${JSON.stringify(texts)}`;

    const candidates: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
      { model: "gemini-3.5-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
      { model: "gemini-4-hydrogen", thinkingLevel: ThinkingLevel.LOW },
    ];

    let lastErr: unknown;
    for (const candidate of candidates) {
      try {
        const res = await withTimeout(
          ai.models.generateContent({
            model: candidate.model,
            contents: prompt,
            config: {
              thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  translations: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["translations"],
              },
            },
          }),
          18_000,
          `Gemini batch translate (${candidate.model})`
        );
        const parsed = JSON.parse((res.text || "{}").trim()) as { translations?: unknown };
        const arr = Array.isArray(parsed.translations) ? parsed.translations : [];
        if (arr.length !== texts.length) {
          throw new Error(`Batch translation count mismatch (${arr.length} vs ${texts.length})`);
        }
        return {
          translations: texts.map((orig, idx) => {
            const val = String(arr[idx] ?? "").trim();
            return val || orig;
          }),
          model: candidate.model,
        };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error("Gemini batch translation failed");
  };

  const tryOllama = async (): Promise<string[]> => {
    const raw = await callOllamaChat([
      {
        role: "system",
        content: `Translate all items from ${sourceHint} into ${targetName}. Return ONLY valid JSON: {"translations":[...]} with exactly ${texts.length} strings.`,
      },
      { role: "user", content: JSON.stringify(texts) },
    ]);
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : raw) as { translations?: unknown };
    const arr = Array.isArray(parsed.translations) ? parsed.translations : [];
    if (arr.length !== texts.length) {
      throw new Error("Ollama batch translation count mismatch");
    }
    return texts.map((orig, idx) => {
      const val = String(arr[idx] ?? "").trim();
      return val || orig;
    });
  };

  if (preferredProvider === "ollama") {
    try {
      return { translations: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
    } catch {
      if (getGeminiKey()) {
        const gRes = await tryGemini();
        return { translations: gRes.translations, engine: `${gRes.model} (fallback)` };
      }
      throw new Error("Local Ollama is unavailable at the configured URL.");
    }
  }

  try {
    const gRes = await tryGemini();
    return { translations: gRes.translations, engine: gRes.model };
  } catch (err) {
    if (preferredProvider === "auto") {
      const oStatus = await getOllamaStatus();
      if (oStatus.available) {
        try {
          return { translations: await tryOllama(), engine: `ollama (${getOllamaModel()})` };
        } catch {
          // continue to REST translation fallback
        }
      }
    }
    try {
      const mmList = await translateBatchViaMyMemory(texts, sourceLang, targetLang);
      return { translations: mmList, engine: "mymemory-fallback" };
    } catch {
      // fall through and rethrow original error
    }
    throw err;
  }
}

export interface ScamAiAssessmentResult {
  ai_risk_score: number;
  category_code: string;
  detected_codes: string[];
  ai_summary: string;
  ai_signals: string[];
  safe_next_step: string;
  providerUsed: string;
}

export function buildDeterministicScamAssessment(params: {
  msg: string;
  lang: string;
  ruleHits: ScamRuleHit[];
  urlResults: UrlInspectionResult[];
  phoneSignals: PhoneSignal[];
  visualClues: string[];
  apkReport?: ApkAnalysisReport;
  qrReport?: QrAnalysisReport;
}): ScamAiAssessmentResult {
  const { lang, ruleHits, urlResults, phoneSignals, visualClues, apkReport, qrReport } = params;
  const intelHits = urlResults.flatMap((u) => u.reputation?.findings || []);
  const urlScore = Math.max(0, ...urlResults.map((u) => u.score || 0));
  const ruleScore = Math.min(
    100,
    ruleHits.reduce((acc, h) => acc + (RULE_WEIGHTS[h.code] || 10), 0)
  );
  const phoneScore = Math.max(0, ...phoneSignals.map((p) => p.score || 0));
  const apkScore = apkReport?.detected ? apkReport.score : 0;
  const qrScore = qrReport?.detected ? qrReport.score : 0;
  const compoundBoost =
    ruleScore >= 25 && (urlScore >= 25 || apkScore >= 30 || qrScore >= 35)
      ? Math.round(Math.min(ruleScore, Math.max(urlScore, apkScore, qrScore)) * 0.45)
      : 0;
  const score =
    intelHits.length > 0
      ? 100
      : Math.min(99, Math.max(ruleScore, urlScore, phoneScore, apkScore, qrScore) + compoundBoost);

  const codes = ruleHits.map((h) => h.code);
  const categoryCode =
    intelHits.length > 0
      ? "malicious"
      : apkReport?.detected
      ? "remote"
      : urlResults.length > 0
      ? "link"
      : qrReport?.payloadType === "upi" || codes.includes("upi")
      ? "upi"
      : codes.includes("remote_access")
      ? "remote"
      : codes.some((c) => c === "private" || c === "fee")
      ? "bank"
      : phoneSignals.length > 0
      ? "phone"
      : codes.some((c) => c === "prize" || c === "impersonation")
      ? "prize"
      : "none";

  const isRisky = score >= 35 || codes.length >= 2 || intelHits.length > 0 || apkScore >= 40 || qrScore >= 40;

  let summary = "";
  let nextStep = "";
  if (lang === "hi") {
    summary = isRisky
      ? "लाइव नियम, लिंक और सुरक्षा जाँच में इस संदेश में धोखाधड़ी के स्पष्ट संकेत मिले हैं।"
      : "संदेश में अभी कोई बड़ा खतरा नहीं दिखा, फिर भी किसी भी अनजान लिंक या कॉल पर भरोसा न करें।";
    nextStep = isRisky
      ? "किसी लिंक पर क्लिक न करें, APK इंस्टॉल न करें, OTP/PIN साझा न करें और संदेह हो तो 1930 पर कॉल करें।"
      : "अधिक निश्चित होने के लिए केवल अपने बैंक के आधिकारिक ऐप से जाँच करें।";
  } else if (lang === "kn") {
    summary = isRisky
      ? "ನೇರ ನಿಯಮ, ಲಿಂಕ್ ಮತ್ತು ಭದ್ರತಾ ಪರಿಶೀಲನೆಯಲ್ಲಿ ಈ ಸಂದೇಶದಲ್ಲಿ ವಂಚನೆಯ ಚಿಹ್ನೆಗಳು ಕಂಡುಬಂದಿವೆ."
      : "ಈ ಸಂದೇಶದಲ್ಲಿ ತಕ್ಷಣದ ಅಪಾಯದ ಚಿಹ್ನೆ ಕಂಡುಬಂದಿಲ್ಲ, ಆದರೂ ಎಚ್ಚರಿಕೆಯಿಂದಿರಿ.";
    nextStep = isRisky
      ? "ಯಾವುದೇ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ, APK ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ, OTP/PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ ಮತ್ತು ಅನುಮಾನವಿದ್ದರೆ 1930 ಗೆ ಕರೆ ಮಾಡಿ."
      : "ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ನಿಮ್ಮ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ಬಳಸಿ.";
  } else if (lang === "ta") {
    summary = isRisky
      ? "நேரடி விதிகள், இணைப்பு மற்றும் பாதுகாப்புச் சோதனையில் இந்தச் செய்தியில் மோசடி அறிகுறிகள் காணப்பட்டன."
      : "இந்தச் செய்தியில் பெரிய எச்சரிக்கை அறிகுறிகள் இல்லை; இருப்பினும் கவனமாக இருங்கள்.";
    nextStep = isRisky
      ? "எந்த இணைப்பையும் தொடாதீர்கள், APK நிறுவாதீர்கள், OTP/PIN பகிராதீர்கள்; சந்தேகம் இருந்தால் 1930-க்கு அழைக்கவும்."
      : "உறுதிப்படுத்த உங்கள் அதிகாரப்பூர்வ வங்கி செயலியை மட்டுமே பார்க்கவும்.";
  } else {
    summary = isRisky
      ? "Live rule, link, and technical safety checks detected strong fraud indicators in this submission."
      : "Live rule and website screening found no obvious scam trigger, though unexpected messages still merit caution.";
    nextStep = isRisky
      ? "Do not tap links, install APKs, scan QR to receive money, or share OTP/PIN. Verify directly in your official bank app."
      : "Still double-check the sender before acting, and never share OTPs or PINs.";
  }

  const signals = Array.from(
    new Set([
      ...ruleHits.map((r) => r.reason),
      ...urlResults.flatMap((u) => u.reasons),
      ...phoneSignals.map((p) => p.reason),
      ...(apkReport?.reasons || []),
      ...(qrReport?.warnings || []),
      ...visualClues,
    ])
  ).slice(0, 6);

  return {
    ai_risk_score: score,
    category_code: categoryCode,
    detected_codes: codes,
    ai_summary: summary,
    ai_signals: signals.length ? signals : [summary],
    safe_next_step: nextStep,
    providerUsed: "rule-engine+threat-feeds",
  };
}

export async function runScamAiAssessment(params: {
  ai: GoogleGenAI;
  msg: string;
  lang: string;
  hasImage: boolean;
  visualClues: string[];
  urlResults: UrlInspectionResult[];
  ruleHits: ScamRuleHit[];
  phoneSignals: PhoneSignal[];
  apkReport?: ApkAnalysisReport;
  qrReport?: QrAnalysisReport;
  webGroundingSummary: string;
  preferredProvider?: AiProviderPreference;
}): Promise<ScamAiAssessmentResult> {
  const {
    ai,
    msg,
    lang,
    hasImage,
    visualClues,
    urlResults,
    ruleHits,
    phoneSignals,
    apkReport,
    qrReport,
    webGroundingSummary,
    preferredProvider = "auto",
  } = params;
  const langLabel = LANG_NAMES[lang] || "English";

  const prompt = `Analyze this live ${hasImage ? "screenshot/photo and text" : "message, URL, APK, or QR payload"} submitted by a user for scam, phishing, or fraud risk. Do NOT rely on static memorized assumptions; evaluate the actual intent, social engineering, URLs, and live findings below.

Submitted text / regional OCR transcription:
"""
${msg}
"""
${visualClues.length ? `\nVisual observations from screenshot:\n- ${visualClues.join("\n- ")}` : ""}

Live threat-feed, domain impersonation, APK & QR intelligence:
- Extracted URLs: ${JSON.stringify(
    urlResults.map((u) => ({
      url: u.url,
      host: u.host,
      redirect_chain: u.probe?.redirectChain,
      final_host: u.probe?.finalHost,
      redirect_hops: u.probe?.redirectHops,
      reachable: u.probe?.reachable,
      impersonated_brand: u.impersonatedBrand,
      verified_domain_hint: u.verifiedDomainHint,
      technical_score: u.score,
      technical_reasons: u.reasons,
      live_feeds_checked: u.reputation?.checked || [],
      live_feed_hits: u.reputation?.findings || [],
    }))
  )}
- Multilingual rule flags: ${JSON.stringify(ruleHits)}
- Phone intelligence warnings: ${JSON.stringify(phoneSignals)}
- APK static safety inspection: ${apkReport?.detected ? JSON.stringify(apkReport) : "None"}
- QR destination / UPI pre-open analysis: ${qrReport?.detected ? JSON.stringify(qrReport) : "None"}
- Live Google Search verification summary: ${webGroundingSummary || "Not needed / unavailable"}

Important guidance:
- Normal personal messages ("Hi, dinner at 8 pm") or legitimate bank alerts that explicitly warn "Do not share this OTP with anyone" WITHOUT any suspicious link/callback number should receive a low score (0-20) and category_code "none".
- Requests to click unverified/lookalike/homograph links, share OTP/PIN/CVV/KYC, scan QR/approve UPI collect to receive money, pay upfront fees, install APK/remote-access apps (AnyDesk/TeamViewer), or impersonating police/banks/utilities should be scored appropriately high.
- Write ai_summary, ai_signals, and safe_next_step in clear, warm, easy-to-read ${langLabel} for an older adult.`;

  const runGemini = async (): Promise<ScamAiAssessmentResult> => {
    if (!getGeminiKey()) throw new Error("Gemini API key missing");
    const candidates: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
      { model: "gemini-4-hydrogen", thinkingLevel: ThinkingLevel.LOW },
      { model: "gemini-3.5-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
    ];
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      try {
        const res = await withTimeout(
          ai.models.generateContent({
            model: candidate.model,
            contents: prompt,
            config: {
              thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  ai_risk_score: { type: Type.INTEGER },
                  category_code: { type: Type.STRING },
                  detected_codes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  ai_summary: { type: Type.STRING },
                  ai_signals: { type: Type.ARRAY, items: { type: Type.STRING } },
                  safe_next_step: { type: Type.STRING },
                },
                required: [
                  "ai_risk_score",
                  "category_code",
                  "detected_codes",
                  "ai_summary",
                  "ai_signals",
                  "safe_next_step",
                ],
              },
            },
          }),
          9_000,
          "Gemini scam analysis"
        );
        const parsed = JSON.parse((res.text || "{}").trim()) as Partial<ScamAiAssessmentResult>;
        return {
          ai_risk_score: Math.max(0, Math.min(100, Math.round(Number(parsed.ai_risk_score ?? 0)))),
          category_code: String(parsed.category_code || "none"),
          detected_codes: Array.isArray(parsed.detected_codes) ? parsed.detected_codes : [],
          ai_summary: String(parsed.ai_summary || ""),
          ai_signals: Array.isArray(parsed.ai_signals) ? parsed.ai_signals : [],
          safe_next_step: String(parsed.safe_next_step || ""),
          providerUsed: candidate.model,
        };
      } catch (err) {
        const msgText = err instanceof Error ? err.message : String(err);
        const transient = /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|quota/i.test(msgText);
        if (i < candidates.length - 1 && transient) {
          await new Promise((r) => setTimeout(r, 250));
          continue;
        }
        throw err;
      }
    }
    throw new Error("Gemini unreachable");
  };

  const runOllama = async (): Promise<ScamAiAssessmentResult> => {
    const raw = await callOllamaChat([
      {
        role: "system",
        content:
          "You are a cyber-safety analyst. Return ONLY valid JSON with keys: ai_risk_score (0-100 int), category_code (one of malicious,link,upi,bank,remote,phone,prize,none), detected_codes (array), ai_summary (string), ai_signals (array of 2-4 strings), safe_next_step (string).",
      },
      { role: "user", content: prompt },
    ]);
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : raw) as Partial<ScamAiAssessmentResult>;
    return {
      ai_risk_score: Math.max(0, Math.min(100, Math.round(Number(parsed.ai_risk_score ?? 0)))),
      category_code: String(parsed.category_code || "none"),
      detected_codes: Array.isArray(parsed.detected_codes) ? parsed.detected_codes : [],
      ai_summary: String(parsed.ai_summary || ""),
      ai_signals: Array.isArray(parsed.ai_signals) ? parsed.ai_signals : [],
      safe_next_step: String(parsed.safe_next_step || ""),
      providerUsed: `ollama (${getOllamaModel()})`,
    };
  };

  if (preferredProvider === "ollama") {
    try {
      return await runOllama();
    } catch {
      try {
        return await runGemini();
      } catch {
        return buildDeterministicScamAssessment({
          msg,
          lang,
          ruleHits,
          urlResults,
          phoneSignals,
          visualClues,
          apkReport,
          qrReport,
        });
      }
    }
  }

  try {
    return await runGemini();
  } catch {
    if (preferredProvider === "auto") {
      const oStatus = await getOllamaStatus();
      if (oStatus.available) {
        try {
          return await runOllama();
        } catch {
          // fall through
        }
      }
    }
    return buildDeterministicScamAssessment({
      msg,
      lang,
      ruleHits,
      urlResults,
      phoneSignals,
      visualClues,
      apkReport,
      qrReport,
    });
  }
}
