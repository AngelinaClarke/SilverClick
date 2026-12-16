/**
 * Multilingual Speech Synthesis (TTS) adapter for SilverClick.
 * Supports:
 *  1) Optional Sarvam Bulbul v3 REST API (SARVAM_API_KEY) for native Indian regional pronunciation
 *     (Kannada kn-IN, Tamil ta-IN, Hindi hi-IN, Indian English en-IN, Telugu, Malayalam, etc.)
 *  2) Gemini Neural TTS (gemini-3.8-flash-lite-tts via v1beta client) for all supported languages.
 */
import type { GoogleGenAI } from "@google/genai";

const SARVAM_LANG_MAP: Record<string, string> = {
  en: "en-IN",
  kn: "kn-IN",
  ta: "ta-IN",
  hi: "hi-IN",
  te: "te-IN",
  ml: "ml-IN",
  mr: "mr-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  pa: "pa-IN",
};

const SARVAM_FEMALE_SPEAKERS: Record<string, string> = {
  en: "ishita",
  kn: "ishita",
  ta: "ishita",
  hi: "priya",
  te: "ishita",
  ml: "ishita",
  mr: "priya",
  bn: "ishita",
  gu: "priya",
  pa: "priya",
};

const SARVAM_MALE_SPEAKERS: Record<string, string> = {
  en: "aditya",
  kn: "aditya",
  ta: "aditya",
  hi: "shubh",
  te: "aditya",
  ml: "aditya",
  mr: "shubh",
  bn: "aditya",
  gu: "shubh",
  pa: "shubh",
};

export function isSarvamConfigured(): boolean {
  return Boolean((process.env.SARVAM_API_KEY || "").trim());
}

export function detectScriptLanguageBase(text: string): string | null {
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

export async function synthesizeWithSarvam(params: {
  text: string;
  langBase: string;
  pace?: number;
  gender?: "any" | "female" | "male";
}): Promise<Buffer> {
  const key = (process.env.SARVAM_API_KEY || "").trim();
  if (!key) throw new Error("SARVAM_API_KEY not configured");
  const langKey = params.langBase in SARVAM_LANG_MAP ? params.langBase : "en";
  const envOverride = process.env[`SARVAM_SPEAKER_${langKey.toUpperCase()}`];
  const defaultSpeaker =
    params.gender === "male"
      ? SARVAM_MALE_SPEAKERS[langKey] || "aditya"
      : SARVAM_FEMALE_SPEAKERS[langKey] || "ishita";

  const payload = {
    text: params.text.slice(0, 2400),
    language_code: SARVAM_LANG_MAP[langKey],
    model: process.env.SARVAM_TTS_MODEL || "bulbul:v3",
    speaker: envOverride || defaultSpeaker,
    pace: Math.max(0.65, Math.min(1.4, Number(params.pace) || 0.92)),
    temperature: 0.55,
    speech_sample_rate: 22050,
    output_audio_codec: "wav",
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": key,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Sarvam TTS HTTP ${res.status}`);
    }
    const data = (await res.json()) as { audios?: string[] };
    const b64 = data.audios?.[0];
    if (!b64) throw new Error("Sarvam TTS returned empty audio");
    return Buffer.from(b64, "base64");
  } finally {
    clearTimeout(timer);
  }
}

export async function synthesizeWithGemini(params: {
  liveAi: GoogleGenAI;
  text: string;
  voiceName: string;
  gender?: "any" | "female" | "male";
  targetLangName?: string;
}): Promise<Buffer> {
  const { buffer } = await synthesizeWithGeminiCascade(params);
  return buffer;
}

export async function synthesizeWithGeminiCascade(params: {
  liveAi: GoogleGenAI;
  text: string;
  voiceName: string;
  gender?: "any" | "female" | "male";
  targetLangName?: string;
}): Promise<{ buffer: Buffer; modelUsed: string }> {
  const validVoices = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);
  let chosen = validVoices.has(params.voiceName) ? params.voiceName : "Kore";
  if (!validVoices.has(params.voiceName)) {
    chosen = params.gender === "male" ? "Charon" : "Kore";
  }
  const langStyle = params.targetLangName
    ? `Warm, patient, clear articulation in ${params.targetLangName}, easy for older adults to understand`
    : "Warm, patient, clear articulation easy for older adults to understand";

  const models = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"];
  let lastErr: unknown = null;

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 16_000);
      let ttsResponse;
      try {
        ttsResponse = await Promise.race([
          params.liveAi.models.generateContent({
            model,
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: params.text.slice(0, 2200),
                    speechMetadata: {
                      style: langStyle,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: chosen },
                },
              },
            },
          }),
          new Promise<never>((_, reject) => {
            controller.signal.addEventListener("abort", () =>
              reject(new Error(`Gemini TTS timed out (${model})`))
            );
          }),
        ]);
      } finally {
        clearTimeout(timer);
      }

      const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error(`No audio returned from speech model (${model}).`);
      }
      return { buffer: Buffer.from(base64Audio, "base64"), modelUsed: model };
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("Gemini speech synthesis failed.");
}

function splitTtsChunks(text: string, maxLen = 175): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.match(/[^.!?।\n]+[.!?।]*/g) || [clean];
  const chunks: string[] = [];
  let cur = "";

  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if (s.length > maxLen) {
      if (cur) {
        chunks.push(cur);
        cur = "";
      }
      let rest = s;
      while (rest.length > maxLen) {
        let cut = rest.lastIndexOf(" ", maxLen);
        if (cut < 40) cut = maxLen;
        chunks.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      if (rest) chunks.push(rest);
      continue;
    }
    if ((cur ? `${cur} ${s}` : s).length > maxLen) {
      chunks.push(cur);
      cur = s;
    } else {
      cur = cur ? `${cur} ${s}` : s;
    }
  }
  if (cur) chunks.push(cur);
  return chunks.slice(0, 14);
}

function resolveGoogleTtsLang(langBase: string): string {
  const base = String(langBase || "en").split(/[-_]/)[0].toLowerCase();
  if (base === "zh") return "zh-CN";
  return base || "en";
}

export async function synthesizeWithGoogleTtsFallback(params: {
  text: string;
  langBase: string;
  rate?: number;
}): Promise<{ buffer: Buffer; contentType: "audio/mpeg" }> {
  const tl = resolveGoogleTtsLang(params.langBase);
  const chunks = splitTtsChunks(params.text, 175);
  if (chunks.length === 0) {
    throw new Error("No text provided for speech fallback.");
  }
  const speed = Math.max(0.5, Math.min(1.25, Number(params.rate) || 0.92)).toFixed(2);
  const audioChunks: Buffer[] = new Array(chunks.length);

  for (let i = 0; i < chunks.length; i += 3) {
    const slice = chunks.slice(i, i + 3);
    await Promise.all(
      slice.map(async (chunk, offset) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10_000);
        try {
          const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
            tl
          )}&ttsspeed=${encodeURIComponent(speed)}&q=${encodeURIComponent(chunk)}`;
          const res = await fetch(url, {
            signal: controller.signal,
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
              Referer: "https://translate.google.com/",
            },
          });
          if (!res.ok) throw new Error(`Fallback TTS HTTP ${res.status}`);
          const ctype = (res.headers.get("content-type") || "").toLowerCase();
          if (ctype.includes("text/html")) {
            throw new Error("Fallback TTS returned HTML instead of audio");
          }
          const arrBuf = await res.arrayBuffer();
          const buf = Buffer.from(arrBuf);
          if (buf.length < 64) {
            throw new Error("Fallback TTS returned empty audio");
          }
          audioChunks[i + offset] = buf;
        } finally {
          clearTimeout(timer);
        }
      })
    );
  }

  return {
    buffer: Buffer.concat(audioChunks.filter(Boolean)),
    contentType: "audio/mpeg",
  };
}
