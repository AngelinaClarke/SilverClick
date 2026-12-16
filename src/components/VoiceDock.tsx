import React, { useEffect, useMemo, useState } from "react";
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Languages,
  Sparkles,
} from "lucide-react";
import { inferVoiceGender, Speech, type SpeechSnapshot, type VoiceGender } from "../services/speech";
import { PageTranslator, type PageTranslationSnapshot } from "../services/pageTranslator";
import { READ_ALOUD_LANGUAGES, SPEECH_LOCALES, t, type Lang } from "../data/i18n";

interface VoiceDockProps {
  lang: Lang;
}

const AI_VOICES: Array<{ id: string; label: string; gender: "female" | "male"; engine: "gemini" | "sarvam" }> = [
  { id: "gemini:Kore", label: "Kore (Clear)", gender: "female", engine: "gemini" },
  { id: "gemini:Zephyr", label: "Zephyr (Warm)", gender: "female", engine: "gemini" },
  { id: "gemini:Puck", label: "Puck (Bright)", gender: "male", engine: "gemini" },
  { id: "gemini:Charon", label: "Charon (Calm)", gender: "male", engine: "gemini" },
  { id: "gemini:Fenrir", label: "Fenrir (Deep)", gender: "male", engine: "gemini" },
  { id: "sarvam:priya", label: "Priya (Sarvam)", gender: "female", engine: "sarvam" },
  { id: "sarvam:kavya", label: "Kavya (Sarvam)", gender: "female", engine: "sarvam" },
  { id: "sarvam:shubh", label: "Shubh (Sarvam)", gender: "male", engine: "sarvam" },
  { id: "sarvam:rahul", label: "Rahul (Sarvam)", gender: "male", engine: "sarvam" },
];

export const VoiceDock: React.FC<VoiceDockProps> = ({ lang }) => {
  const [snap, setSnap] = useState<SpeechSnapshot>(Speech.getSnapshot());
  const [trSnap, setTrSnap] = useState<PageTranslationSnapshot>(PageTranslator.getSnapshot());
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const unsubSpeech = Speech.subscribe(setSnap);
    const unsubTr = PageTranslator.subscribe(setTrSnap);
    return () => {
      unsubSpeech();
      unsubTr();
    };
  }, []);

  const activeLocale =
    snap.readLang === "auto" ? SPEECH_LOCALES[lang] || "en-IN" : snap.readLang;
  const activeBase = activeLocale.split("-")[0].toLowerCase();

  const readAloudOptions = useMemo(() => {
    const knownCodes = new Set(READ_ALOUD_LANGUAGES.map((o) => o.code.toLowerCase()));
    const knownBases = new Set(READ_ALOUD_LANGUAGES.map((o) => o.code.split("-")[0].toLowerCase()));
    const extras: Array<{ code: string; label: string }> = [];
    const seenExtraBases = new Set<string>();

    let displayNames: Intl.DisplayNames | null = null;
    try {
      displayNames = new Intl.DisplayNames([lang, "en"], { type: "language" });
    } catch {
      displayNames = null;
    }

    for (const v of snap.voices) {
      const normalized = String(v.lang || "").replace("_", "-").trim();
      if (!normalized) continue;
      const lower = normalized.toLowerCase();
      const base = lower.split("-")[0];
      if (!base || knownCodes.has(lower) || knownBases.has(base) || seenExtraBases.has(base)) {
        continue;
      }
      seenExtraBases.add(base);
      const friendly = displayNames?.of(normalized) || displayNames?.of(base) || normalized;
      extras.push({ code: normalized, label: `${friendly} (${normalized})` });
    }

    extras.sort((a, b) => a.label.localeCompare(b.label));
    return [...READ_ALOUD_LANGUAGES.map((o) => ({ code: o.code, label: o.label })), ...extras];
  }, [snap.voices, lang]);

  const matchesGenderFilter = (g: "female" | "male" | "unknown") =>
    snap.voiceGender === "any" || g === snap.voiceGender || g === "unknown";

  const availableAiVoices = AI_VOICES.filter((v) => {
    if (v.engine === "gemini" && !snap.geminiTtsAvailable) return false;
    if (v.engine === "sarvam" && !snap.sarvamAvailable) return false;
    return snap.voiceGender === "any" || v.gender === snap.voiceGender;
  });

  const matchingBrowserVoices = snap.voices.filter(
    (v) =>
      String(v.lang || "").replace("_", "-").toLowerCase().startsWith(activeBase) &&
      matchesGenderFilter(inferVoiceGender(v.name))
  );

  const otherBrowserVoices = snap.voices.filter(
    (v) =>
      !String(v.lang || "").replace("_", "-").toLowerCase().startsWith(activeBase) &&
      matchesGenderFilter(inferVoiceGender(v.name))
  );

  const isBusy = snap.state !== "idle";
  const statusText =
    snap.notice ||
    (snap.state === "speaking"
      ? t("vSpeaking", lang)
      : snap.state === "paused"
      ? t("vPaused", lang)
      : snap.state === "loading"
      ? t("vLoading", lang)
      : trSnap.translating
      ? t("wait", lang)
      : "");

  return (
    <div
      role="region"
      aria-label={t("vGroup", lang)}
      className="fixed bottom-16 lg:bottom-5 right-3 sm:right-6 z-30 max-w-[calc(100vw-24px)]"
    >
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg px-3 py-2 sc-surface transition-colors">
        <div className="flex items-center gap-2 flex-wrap">
          {snap.state === "speaking" ? (
            <button
              type="button"
              onClick={() => Speech.pause()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pause className="w-4 h-4" />
              <span>{t("vPause", lang)}</span>
            </button>
          ) : snap.state === "paused" ? (
            <button
              type="button"
              onClick={() => Speech.resume()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              <span>{t("vResume", lang)}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => Speech.playPage()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[40px] rounded-xl bg-[#0c7c7b] text-white font-bold text-xs sm:text-sm hover:bg-[#09595a] transition-colors cursor-pointer whitespace-nowrap shrink-0 sc-btn-primary"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t("read", lang)}</span>
            </button>
          )}

          {isBusy && (
            <button
              type="button"
              onClick={() => Speech.stop()}
              aria-label={t("vStop", lang)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[40px] rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">{t("vStop", lang)}</span>
            </button>
          )}

          <label className="inline-flex items-center gap-1 px-2 py-1 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-100 sc-surface-muted">
            <Languages className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t("vLang", lang)}</span>
            <select
              aria-label={t("vLang", lang)}
              data-no-translate="true"
              value={snap.readLang}
              onChange={(e) => Speech.setReadLang(e.target.value)}
              className="max-w-[120px] sm:max-w-[155px] bg-transparent text-slate-800 dark:text-slate-100 font-semibold outline-none cursor-pointer"
            >
              <option value="auto">{t("vAutoLang", lang)}</option>
              {readAloudOptions.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            aria-label={t("vSettings", lang)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer sc-surface"
          >
            {snap.auto ? (
              <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>

        {(statusText || snap.needsVoiceConsent) && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg flex flex-wrap items-center justify-between gap-2 ${
              snap.notice
                ? "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-100 border border-amber-200 dark:border-amber-800"
                : "text-slate-600 dark:text-slate-300 sc-text-muted"
            }`}
          >
            <span>{statusText}</span>
            {snap.needsVoiceConsent && (
              <button
                type="button"
                onClick={() => Speech.enableCloudVoiceAndSpeak()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer whitespace-nowrap sc-btn-primary"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t("vEnableCloud", lang)}</span>
              </button>
            )}
          </div>
        )}

        {expanded && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-700 grid gap-2.5 text-xs min-w-[270px]">
            <label className="flex items-center justify-between gap-2 font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              <span>{t("vLang", lang)}</span>
              <select
                data-no-translate="true"
                value={snap.readLang}
                onChange={(e) => Speech.setReadLang(e.target.value)}
                className="max-w-[155px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 sc-surface"
              >
                <option value="auto">{t("vAutoLang", lang)}</option>
                {readAloudOptions.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center justify-between gap-2 font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              <span>{t("vSpeed", lang)}</span>
              <select
                value={String(snap.rate)}
                onChange={(e) => Speech.setRate(parseFloat(e.target.value) || 0.92)}
                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 sc-surface"
              >
                <option value="0.75">{t("vSlow", lang)}</option>
                <option value="0.92">{t("vNormal", lang)}</option>
                <option value="1.1">{t("vFast", lang)}</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-2 font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              <span>{t("vGender", lang)}</span>
              <select
                value={snap.voiceGender}
                onChange={(e) => Speech.setGender(e.target.value as VoiceGender)}
                className="max-w-[155px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 sc-surface"
              >
                <option value="any">{t("vGenderAny", lang)}</option>
                <option value="female">{t("vGenderFemale", lang)}</option>
                <option value="male">{t("vGenderMale", lang)}</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-2 font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              <span>{t("vVoice", lang)}</span>
              <select
                data-no-translate="true"
                value={snap.selectedVoiceName}
                onChange={(e) => Speech.setVoiceName(e.target.value)}
                className="max-w-[155px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 sc-surface"
              >
                <option value="">
                  {snap.geminiTtsAvailable || snap.sarvamAvailable
                    ? `Built-in Web AI (${t("vAutoVoice", lang)})`
                    : t("vAutoVoice", lang)}
                </option>
                {availableAiVoices.length > 0 && (
                  <optgroup label={t("vAiVoices", lang)}>
                    {availableAiVoices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                {matchingBrowserVoices.length > 0 && (
                  <optgroup label={`${t("vDeviceVoices", lang)} (${activeLocale})`}>
                    {matchingBrowserVoices.map((v) => (
                      <option key={`${v.name}-${v.lang}`} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
                {otherBrowserVoices.length > 0 && (
                  <optgroup label={t("vOtherVoices", lang)}>
                    {otherBrowserVoices.map((v) => (
                      <option key={`${v.name}-${v.lang}`} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer sc-text-muted">
                <input
                  type="checkbox"
                  checked={snap.auto}
                  onChange={(e) => Speech.setAuto(e.target.checked)}
                  className="w-4 h-4 accent-[#0c7c7b] rounded"
                />
                <span>{t("vAuto", lang)}</span>
              </label>

              <button
                type="button"
                onClick={() => Speech.testPronunciation()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer sc-surface"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                <span>{t("vTest", lang)}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
