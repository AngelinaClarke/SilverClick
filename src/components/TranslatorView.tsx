import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  AudioLines,
  Check,
  Copy,
  FileAudio,
  Languages,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { LANG_NATIVE, SPEECH_LOCALES, t, type Lang } from "../data/i18n";
import { transcribeAudioFile, translateText } from "../services/api";
import { Speech, startVoiceRecognition } from "../services/speech";
import {
  Pcm24kPlayer,
  buildWsUrl,
  startMic16kStream,
  type MicStreamController,
} from "../services/liveAudio";

interface TranslatorViewProps {
  lang: Lang;
  onBackToChat: () => void;
}

type StudioTab = "live-translate" | "transcribe" | "text";

interface TranslationSegment {
  id: string;
  speakerText: string;
  translatedText: string;
}

const TARGET_LANGUAGES = [
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "es", label: "Español (Spanish)" },
  { code: "fr", label: "Français (French)" },
  { code: "de", label: "Deutsch (German)" },
  { code: "ja", label: "日本語 (Japanese)" },
  { code: "ko", label: "한국어 (Korean)" },
  { code: "ar", label: "العربية (Arabic)" },
  { code: "pt", label: "Português (Portuguese)" },
  { code: "zh", label: "中文 (Chinese)" },
] as const;

const VOICE_PRESETS = [
  { value: "", mirror: true, label: "" },
  { value: "Zephyr", mirror: false, label: "Zephyr" },
  { value: "Kore", mirror: false, label: "Kore" },
  { value: "Puck", mirror: false, label: "Puck" },
  { value: "Charon", mirror: false, label: "Charon" },
  { value: "Fenrir", mirror: false, label: "Fenrir" },
] as const;

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x2000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export const TranslatorView: React.FC<TranslatorViewProps> = ({ lang, onBackToChat }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>("live-translate");

  const [targetLangCode, setTargetLangCode] = useState<string>(lang === "en" ? "hi" : lang);
  const [translateVoice, setTranslateVoice] = useState<string>("");
  const [ltStatus, setLtStatus] = useState<"idle" | "connecting" | "active">("idle");
  const [ltError, setLtError] = useState("");
  const [ltLevel, setLtLevel] = useState(0);
  const [ltSegments, setLtSegments] = useState<TranslationSegment[]>([]);

  const ltWsRef = useRef<WebSocket | null>(null);
  const ltMicRef = useRef<MicStreamController | null>(null);
  const ltPlayerRef = useRef<Pcm24kPlayer | null>(null);
  const ltFeedRef = useRef<HTMLDivElement | null>(null);

  const [transcribeLangHint, setTranscribeLangHint] = useState<string>("");
  const [liveTxStatus, setLiveTxStatus] = useState<"idle" | "connecting" | "active">("idle");
  const [liveTxLevel, setLiveTxLevel] = useState(0);
  const [liveTxError, setLiveTxError] = useState("");
  const [committedTranscript, setCommittedTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [copiedLiveTx, setCopiedLiveTx] = useState(false);

  const txWsRef = useRef<WebSocket | null>(null);
  const txMicRef = useRef<MicStreamController | null>(null);

  const [clipRecording, setClipRecording] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileTranscript, setFileTranscript] = useState("");
  const [fileError, setFileError] = useState("");
  const [copiedFileTx, setCopiedFileTx] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recorderStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [srcLang, setSrcLang] = useState<string>("auto");
  const [sourceText, setSourceText] = useState("");
  const [resultText, setResultText] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [listening, setListening] = useState(false);
  const stopRecRef = useRef<(() => void) | null>(null);

  const stopLiveTranslate = () => {
    if (ltMicRef.current) {
      ltMicRef.current.stop();
      ltMicRef.current = null;
    }
    if (ltWsRef.current) {
      try {
        ltWsRef.current.close();
      } catch {
        // ignore
      }
      ltWsRef.current = null;
    }
    if (ltPlayerRef.current) {
      ltPlayerRef.current.close();
      ltPlayerRef.current = null;
    }
    setLtStatus("idle");
    setLtLevel(0);
  };

  const stopLiveTranscribe = () => {
    if (txMicRef.current) {
      txMicRef.current.stop();
      txMicRef.current = null;
    }
    if (txWsRef.current) {
      try {
        txWsRef.current.close();
      } catch {
        // ignore
      }
      txWsRef.current = null;
    }
    setLiveTxStatus("idle");
    setLiveTxLevel(0);
    setInterimTranscript("");
  };

  const stopClipRecorderStream = () => {
    if (recorderStreamRef.current) {
      recorderStreamRef.current.getTracks().forEach((tr) => tr.stop());
      recorderStreamRef.current = null;
    }
  };

  const stopAllAudio = () => {
    stopLiveTranslate();
    stopLiveTranscribe();
    stopRecRef.current?.();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    stopClipRecorderStream();
    setClipRecording(false);
  };

  useEffect(() => {
    Speech.setPage(t("trTitle", lang));
    return () => {
      stopAllAudio();
    };
  }, [lang]);

  useEffect(() => {
    if (ltFeedRef.current) {
      ltFeedRef.current.scrollTop = ltFeedRef.current.scrollHeight;
    }
  }, [ltSegments]);

  const handleTabSwitch = (nextTab: StudioTab) => {
    if (nextTab === activeTab) return;
    stopAllAudio();
    setActiveTab(nextTab);
  };

  const appendTranslationChunk = (kind: "input" | "output", chunk: string) => {
    if (!chunk) return;
    setLtSegments((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: `seg-${Date.now()}`,
            speakerText: kind === "input" ? chunk : "",
            translatedText: kind === "output" ? chunk : "",
          },
        ];
      }
      const last = prev[prev.length - 1];
      if (kind === "input") {
        if (last.translatedText.trim().length > 0 && last.speakerText.trim().length > 0) {
          return [
            ...prev,
            {
              id: `seg-${Date.now()}-${Math.random()}`,
              speakerText: chunk,
              translatedText: "",
            },
          ];
        }
        return [
          ...prev.slice(0, -1),
          { ...last, speakerText: `${last.speakerText}${chunk}` },
        ];
      }
      return [
        ...prev.slice(0, -1),
        { ...last, translatedText: `${last.translatedText}${chunk}` },
      ];
    });
  };

  const startLiveTranslate = async () => {
    if (ltStatus !== "idle") return;
    Speech.stop();
    setLtError("");
    setLtStatus("connecting");

    try {
      const player = new Pcm24kPlayer();
      ltPlayerRef.current = player;

      const wsUrl = buildWsUrl("/ws/live-translate", {
        targetLang: targetLangCode,
        voice: translateVoice,
      });
      const ws = new WebSocket(wsUrl);
      ltWsRef.current = ws;

      ws.onopen = async () => {
        try {
          const mic = await startMic16kStream(
            (base64) => {
              if (ltWsRef.current && ltWsRef.current.readyState === WebSocket.OPEN) {
                ltWsRef.current.send(JSON.stringify({ audio: base64 }));
              }
            },
            (lvl) => setLtLevel(lvl)
          );
          ltMicRef.current = mic;
          setLtStatus("active");
        } catch {
          setLtError(t("micDenied", lang));
          stopLiveTranslate();
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            audio?: string;
            inputTranscript?: string;
            outputTranscript?: string;
            interrupted?: boolean;
            error?: string;
          };
          if (msg.error) {
            setLtError(msg.error);
            stopLiveTranslate();
            return;
          }
          if (msg.interrupted) {
            ltPlayerRef.current?.interrupt();
          }
          if (msg.inputTranscript) {
            appendTranslationChunk("input", msg.inputTranscript);
          }
          if (msg.outputTranscript) {
            appendTranslationChunk("output", msg.outputTranscript);
          }
          if (msg.audio) {
            ltPlayerRef.current?.enqueueBase64(msg.audio);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        setLtError(t("trError", lang));
        stopLiveTranslate();
      };

      ws.onclose = () => {
        if (ltMicRef.current) {
          ltMicRef.current.stop();
          ltMicRef.current = null;
        }
        setLtStatus("idle");
        setLtLevel(0);
      };
    } catch (err) {
      setLtError(err instanceof Error ? err.message : t("trError", lang));
      stopLiveTranslate();
    }
  };

  const startLiveTranscribe = async () => {
    if (liveTxStatus !== "idle") return;
    Speech.stop();
    setLiveTxError("");
    setLiveTxStatus("connecting");

    try {
      const wsUrl = buildWsUrl("/ws/live-transcribe", {
        lang: transcribeLangHint,
      });
      const ws = new WebSocket(wsUrl);
      txWsRef.current = ws;

      ws.onopen = async () => {
        try {
          const mic = await startMic16kStream(
            (base64) => {
              if (txWsRef.current && txWsRef.current.readyState === WebSocket.OPEN) {
                txWsRef.current.send(JSON.stringify({ audio: base64 }));
              }
            },
            (lvl) => setLiveTxLevel(lvl)
          );
          txMicRef.current = mic;
          setLiveTxStatus("active");
        } catch {
          setLiveTxError(t("micDenied", lang));
          stopLiveTranscribe();
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            interimTranscript?: string;
            transcript?: string;
            error?: string;
          };
          if (msg.error) {
            setLiveTxError(msg.error);
            stopLiveTranscribe();
            return;
          }
          if (typeof msg.interimTranscript === "string") {
            setInterimTranscript(msg.interimTranscript);
          }
          if (typeof msg.transcript === "string" && msg.transcript.trim()) {
            setInterimTranscript("");
            setCommittedTranscript((prev) =>
              prev ? `${prev.trimEnd()} ${msg.transcript!.trim()}` : msg.transcript!.trim()
            );
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        setLiveTxError(t("micFail", lang));
        stopLiveTranscribe();
      };

      ws.onclose = () => {
        if (txMicRef.current) {
          txMicRef.current.stop();
          txMicRef.current = null;
        }
        setLiveTxStatus("idle");
        setLiveTxLevel(0);
      };
    } catch (err) {
      setLiveTxError(err instanceof Error ? err.message : t("micFail", lang));
      stopLiveTranscribe();
    }
  };

  const processAudioBlob = async (blob: Blob, label: string) => {
    setFileBusy(true);
    setFileError("");
    setFileName(label);
    try {
      const base64 = await blobToBase64(blob);
      const mimeType = blob.type || "audio/webm";
      const result = await transcribeAudioFile(base64, mimeType, transcribeLangHint || undefined);
      setFileTranscript(result || t("vNothing", lang));
      if (result) Speech.setPage(result);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : t("micFail", lang));
    } finally {
      setFileBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 16 * 1024 * 1024) {
      setFileError(t("micFail", lang));
      return;
    }
    await processAudioBlob(file, file.name);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleClipRecording = async () => {
    if (clipRecording && recorderRef.current) {
      recorderRef.current.stop();
      setClipRecording(false);
      return;
    }

    setFileError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorderStreamRef.current = stream;
      const mimeCandidate = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType: mimeCandidate });
      recordedChunksRef.current = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (evt) => {
        if (evt.data.size > 0) recordedChunksRef.current.push(evt.data);
      };

      recorder.onstop = async () => {
        stopClipRecorderStream();
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size > 0) {
          await processAudioBlob(blob, t("trRecordClip", lang));
        }
      };

      recorder.start();
      setClipRecording(true);
    } catch {
      setFileError(t("micDenied", lang));
      stopClipRecorderStream();
      setClipRecording(false);
    }
  };

  const handleTranslate = async () => {
    const val = sourceText.trim();
    if (!val) return;
    setBusy(true);
    setErrorMsg("");
    try {
      const translated = await translateText(val, srcLang, lang);
      setResultText(translated);
      Speech.setPage(translated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("trError", lang));
    } finally {
      setBusy(false);
    }
  };

  const handleSpeakInput = () => {
    const code =
      srcLang === "auto"
        ? SPEECH_LOCALES[lang]
        : SPEECH_LOCALES[srcLang as Lang] || "en-IN";
    setListening(true);
    setErrorMsg("");
    stopRecRef.current = startVoiceRecognition(
      code,
      (transcript) => setSourceText(transcript),
      (errKey) => setErrorMsg(t(errKey, lang)),
      () => setListening(false)
    );
  };

  const copyText = (value: string, which: "live" | "file") => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    if (which === "live") {
      setCopiedLiveTx(true);
      setTimeout(() => setCopiedLiveTx(false), 1800);
    } else {
      setCopiedFileTx(true);
      setTimeout(() => setCopiedFileTx(false), 1800);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <button
        type="button"
        onClick={() => {
          stopAllAudio();
          onBackToChat();
        }}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0c7c7b] dark:text-teal-400 hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t("trBack", lang)}</span>
      </button>

      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b2a3c] via-[#0e4b56] to-[#0a7674] text-white p-6 sm:p-8 shadow-md sc-hero-panel">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
            <Languages className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{t("trStudioTitle", lang)}</h1>
            <p className="text-teal-50/90 text-sm sm:text-base mt-1">{t("trStudioSub", lang)}</p>
          </div>
        </div>
      </section>

      {/* Studio Mode Tabs */}
      <div
        role="tablist"
        aria-label={t("trStudioTitle", lang)}
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 sc-surface-muted"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "live-translate"}
          onClick={() => handleTabSwitch("live-translate")}
          className={`sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "live-translate"
              ? "bg-[#0c7c7b] text-white shadow-sm sc-btn-primary"
              : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>{t("trTabLive", lang)}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "transcribe"}
          onClick={() => handleTabSwitch("transcribe")}
          className={`sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "transcribe"
              ? "bg-[#0c7c7b] text-white shadow-sm sc-btn-primary"
              : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
          }`}
        >
          <AudioLines className="w-4 h-4" />
          <span>{t("trTabTranscribe", lang)}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "text"}
          onClick={() => handleTabSwitch("text")}
          className={`sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "text"
              ? "bg-white dark:bg-slate-900 text-[#0c7c7b] dark:text-teal-300 shadow-sm sc-surface"
              : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
          }`}
        >
          <Languages className="w-4 h-4" />
          <span>{t("trTitle", lang)}</span>
        </button>
      </div>

      {/* TAB 1: LIVE SPEECH TRANSLATION */}
      {activeTab === "live-translate" && (
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6 sc-surface">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t("trLiveTitle", lang)}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
              {t("trLiveSub", lang)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              {t("trLiveTargetLabel", lang)}
              <select
                data-no-translate="true"
                value={targetLangCode}
                disabled={ltStatus !== "idle"}
                onChange={(e) => setTargetLangCode(e.target.value)}
                className="mt-1.5 w-full min-h-[46px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60 sc-surface"
              >
                {TARGET_LANGUAGES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              {t("trLiveVoiceLabel", lang)}
              <select
                value={translateVoice}
                disabled={ltStatus !== "idle"}
                onChange={(e) => setTranslateVoice(e.target.value)}
                className="mt-1.5 w-full min-h-[46px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60 sc-surface"
              >
                {VOICE_PRESETS.map((v) => (
                  <option key={v.value || "mirror"} value={v.value}>
                    {v.mirror ? t("trLiveMirrorVoice", lang) : v.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {ltStatus === "idle" ? (
              <button
                type="button"
                onClick={startLiveTranslate}
                className="sc-senior-target w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#0c7c7b] text-white font-bold text-base hover:bg-[#09595a] shadow-md transition-all cursor-pointer sc-btn-primary"
              >
                <Mic className="w-5 h-5" />
                <span>{t("trLiveStart", lang)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopLiveTranslate}
                className="sc-senior-target w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-rose-600 text-white font-bold text-base hover:bg-rose-700 shadow-md transition-all cursor-pointer"
              >
                <PhoneOff className="w-5 h-5" />
                <span>
                  {ltStatus === "connecting" ? t("sbLiveConnecting", lang) : t("trLiveStop", lang)}
                </span>
              </button>
            )}

            {ltStatus === "active" && (
              <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 sc-surface-muted">
                <Mic className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
                <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0c7c7b] transition-transform duration-75 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.06, ltLevel)})` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#09595a] dark:text-teal-300 whitespace-nowrap">
                  {t("trLiveListeningBadge", lang)}
                </span>
              </div>
            )}
          </div>

          {ltError && (
            <p role="alert" className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm font-semibold">
              {ltError}
            </p>
          )}

          <div
            ref={ltFeedRef}
            aria-live="polite"
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-4 min-h-[200px] max-h-[38vh] overflow-y-auto space-y-3 sc-surface-muted"
          >
            {ltSegments.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-10 sc-text-muted">
                {ltStatus === "active" ? t("trLiveSpeakNow", lang) : t("trLiveIdlePrompt", lang)}
              </p>
            ) : (
              ltSegments.map((seg) => (
                <div
                  key={seg.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2 shadow-xs sc-surface"
                >
                  {seg.speakerText && (
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sc-text-muted">
                        {t("trSpokenLabel", lang)}
                      </span>
                      <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200">{seg.speakerText}</p>
                    </div>
                  )}
                  {seg.translatedText && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
                        {t("trTranslationLabel", lang)} ({TARGET_LANGUAGES.find((l) => l.code === targetLangCode)?.label || targetLangCode})
                      </span>
                      <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{seg.translatedText}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 2: TRANSCRIBE AUDIO */}
      {activeTab === "transcribe" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 sc-surface">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {t("trSpeechLangTitle", lang)}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 sc-text-muted">
                {t("trSpeechLangSub", lang)}
              </p>
            </div>
            <select
              aria-label={t("trSpeechLangTitle", lang)}
              data-no-translate="true"
              value={transcribeLangHint}
              disabled={liveTxStatus !== "idle" || fileBusy}
              onChange={(e) => setTranscribeLangHint(e.target.value)}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold disabled:opacity-60 sc-surface"
            >
              <option value="">{t("trAutoDetect", lang)}</option>
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
            </select>
          </div>

          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5 sc-surface">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <AudioLines className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />
                  <span>{t("trLiveMicTitle", lang)}</span>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
                  {t("trLiveMicSub", lang)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {committedTranscript && (
                  <>
                    <button
                      type="button"
                      onClick={() => copyText(committedTranscript, "live")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer sc-surface"
                    >
                      {copiedLiveTx ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedLiveTx ? t("familyCopied", lang) : t("trCopy", lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommittedTranscript("");
                        setInterimTranscript("");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-700 cursor-pointer sc-surface"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{t("trClear", lang)}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              {liveTxStatus === "idle" ? (
                <button
                  type="button"
                  onClick={startLiveTranscribe}
                  className="sc-senior-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] shadow-sm cursor-pointer sc-btn-primary"
                >
                  <Mic className="w-5 h-5" />
                  <span>{t("trStartDictation", lang)}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopLiveTranscribe}
                  className="sc-senior-target w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-rose-600 text-white font-bold hover:bg-rose-700 shadow-sm cursor-pointer"
                >
                  <MicOff className="w-5 h-5" />
                  <span>
                    {liveTxStatus === "connecting" ? t("sbLiveConnecting", lang) : t("trStopDictation", lang)}
                  </span>
                </button>
              )}

              {liveTxStatus === "active" && (
                <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 sc-surface-muted">
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0c7c7b] transition-transform duration-75 origin-left"
                      style={{ transform: `scaleX(${Math.max(0.06, liveTxLevel)})` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#09595a] dark:text-teal-300">
                    {t("trTranscribing", lang)}
                  </span>
                </div>
              )}
            </div>

            {liveTxError && (
              <p role="alert" className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm font-semibold">
                {liveTxError}
              </p>
            )}

            <div
              aria-live="polite"
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-5 min-h-[140px] max-h-[30vh] overflow-y-auto text-base leading-relaxed sc-surface-muted"
            >
              {!committedTranscript && !interimTranscript ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 sc-text-muted">
                  {liveTxStatus === "active" ? t("trDictationListening", lang) : t("trDictationIdle", lang)}
                </p>
              ) : (
                <p className="text-slate-900 dark:text-white whitespace-pre-wrap">
                  <span>{committedTranscript}</span>
                  {interimTranscript && (
                    <span className="italic text-slate-500 dark:text-slate-400 sc-text-muted">
                      {committedTranscript ? " " : ""}
                      {interimTranscript}
                    </span>
                  )}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5 sc-surface">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <FileAudio className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />
                <span>{t("trFileTitle", lang)}</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
                {t("trFileSub", lang)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={fileBusy || clipRecording}
                onClick={() => fileInputRef.current?.click()}
                className="sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 disabled:opacity-50 cursor-pointer sc-surface"
              >
                <Upload className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                <span>{t("trUploadAudio", lang)}</span>
              </button>

              <button
                type="button"
                disabled={fileBusy}
                onClick={toggleClipRecording}
                className={`sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                  clipRecording
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "bg-[#0c7c7b] text-white hover:bg-[#09595a] sc-btn-primary"
                }`}
              >
                {clipRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{clipRecording ? t("trStopClip", lang) : t("trRecordClip", lang)}</span>
              </button>

              {fileBusy && (
                <span className="text-sm font-semibold text-[#0c7c7b] dark:text-teal-400">
                  {t("trTranscribing", lang)} {fileName ? `(${fileName})` : ""}
                </span>
              )}
            </div>

            {fileError && (
              <p role="alert" className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm font-semibold">
                {fileError}
              </p>
            )}

            {fileTranscript && (
              <div className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/35 p-5 space-y-3 sc-surface">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
                    {t("trTranscriptLabel", lang)} · {fileName}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => Speech.speak(fileTranscript)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer sc-surface"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                      <span>{t("read", lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(fileTranscript, "file")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer sc-surface"
                    >
                      {copiedFileTx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedFileTx ? t("familyCopied", lang) : t("trCopy", lang)}</span>
                    </button>
                  </div>
                </div>
                <p className="text-base font-medium text-slate-900 dark:text-white whitespace-pre-wrap">
                  {fileTranscript}
                </p>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: TEXT TRANSLATOR */}
      {activeTab === "text" && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-4 sc-surface">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Languages className="w-6 h-6 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("trTitle", lang)}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
                {t("trSource", lang)}
                <select
                  data-no-translate="true"
                  value={srcLang}
                  onChange={(e) => setSrcLang(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white sc-surface"
                >
                  <option value="auto">{t("trAutoDetect", lang)}</option>
                  <option value="en">English</option>
                  <option value="kn">ಕನ್ನಡ</option>
                  <option value="ta">தமிழ்</option>
                  <option value="hi">हिन्दी</option>
                </select>
              </label>

              <div className="flex flex-col justify-end pb-2 text-sm font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
                <span>
                  {t("trTarget", lang)}: <strong className="text-[#0c7c7b] dark:text-teal-400">{LANG_NATIVE[lang]}</strong>
                </span>
              </div>
            </div>

            <textarea
              rows={5}
              maxLength={1500}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder={t("trPlaceholder", lang)}
              className="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base focus:border-[#0c7c7b]"
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSpeakInput}
                disabled={listening}
                className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
              >
                <Mic className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                <span>{listening ? t("listening", lang) : t("trListen", lang)}</span>
              </button>

              <button
                type="button"
                onClick={handleTranslate}
                disabled={busy || !sourceText.trim()}
                className="sc-senior-target inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] disabled:opacity-50 cursor-pointer sc-btn-primary"
              >
                <span>{busy ? t("trBusy", lang) : t("trTranslate", lang)}</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 sc-text-muted">{t("trVoiceHelp", lang)}</p>

          {errorMsg && (
            <p role="alert" className="text-sm font-semibold text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-4 rounded-xl">
              {errorMsg}
            </p>
          )}

          {resultText && (
            <div
              aria-live="polite"
              className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/35 p-6 space-y-3 sc-surface"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
                {t("trResult", lang)}
              </h3>
              <p className="text-lg font-medium text-slate-900 dark:text-white whitespace-pre-line">{resultText}</p>
              <button
                type="button"
                onClick={() => Speech.playPage()}
                className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
              >
                <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                <span>{t("trRepeat", lang)}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
