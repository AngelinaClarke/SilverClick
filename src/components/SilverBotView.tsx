import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Flag,
  Languages,
  Sparkles,
  PhoneCall,
  PhoneOff,
  MessageSquare,
  AudioLines,
  Cpu,
  RotateCcw,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { SPEECH_LOCALES, t, type Lang } from "../data/i18n";
import {
  askSilverBot,
  fetchAiProviders,
  submitFeedback,
  type AiProviderPreference,
  type AiProvidersSnapshot,
  type ChatGroundSource,
  type ChatMessageItem,
} from "../services/api";
import { Speech, startVoiceRecognition } from "../services/speech";
import {
  Pcm24kPlayer,
  buildWsUrl,
  startMic16kStream,
  type MicStreamController,
} from "../services/liveAudio";

const SILVERBOT_AVATAR = "/src/assets/images/silverbot_avatar_1796829615093.jpg";
const LIVE_VOICES = ["Zephyr", "Kore", "Puck", "Charon", "Fenrir"] as const;

interface UiMessage {
  id: string;
  role: "user" | "assistant" | "error";
  content: string;
  sources?: ChatGroundSource[];
  retryQuestion?: string;
}

interface LiveTurn {
  id: string;
  speaker: "user" | "bot";
  text: string;
}

interface SilverBotViewProps {
  lang: Lang;
  chatHistory: ChatMessageItem[];
  onUpdateHistory: (next: ChatMessageItem[]) => void;
  onOpenTranslator: () => void;
}

export const SilverBotView: React.FC<SilverBotViewProps> = ({
  lang,
  chatHistory,
  onUpdateHistory,
  onOpenTranslator,
}) => {
  const [activeTab, setActiveTab] = useState<"text" | "live">("text");

  const [messages, setMessages] = useState<UiMessage[]>(() => {
    if (chatHistory.length > 0) {
      return chatHistory.map((m, idx) => ({
        id: `hist-${idx}`,
        role: m.role,
        content: m.content,
      }));
    }
    return [{ id: "welcome", role: "assistant", content: t("chatEx", lang) }];
  });
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"normal" | "simple" | "steps">("normal");
  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [micWarning, setMicWarning] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportNotice, setReportNotice] = useState("");
  const [provider, setProvider] = useState<AiProviderPreference>("auto");
  const [providersInfo, setProvidersInfo] = useState<AiProvidersSnapshot | null>(null);

  const [liveVoice, setLiveVoice] = useState<string>("Zephyr");
  const [liveStatus, setLiveStatus] = useState<"idle" | "connecting" | "active">("idle");
  const [liveError, setLiveError] = useState("");
  const [micLevel, setMicLevel] = useState(0);
  const [liveTurns, setLiveTurns] = useState<LiveTurn[]>([]);
  const [liveTextInput, setLiveTextInput] = useState("");

  const wsRef = useRef<WebSocket | null>(null);
  const micRef = useRef<MicStreamController | null>(null);
  const playerRef = useRef<Pcm24kPlayer | null>(null);

  const logRef = useRef<HTMLDivElement | null>(null);
  const liveLogRef = useRef<HTMLDivElement | null>(null);
  const stopRecRef = useRef<(() => void) | null>(null);

  // Keep default welcome message synchronized when UI language changes
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === "welcome"
        ? [{ id: "welcome", role: "assistant", content: t("chatEx", lang) }]
        : prev
    );
  }, [lang]);

  useEffect(() => {
    Speech.setPage(t("chatIntro", lang));
    return () => {
      stopRecRef.current?.();
      stopLiveSession();
    };
  }, [lang]);

  useEffect(() => {
    fetchAiProviders().then((p) => {
      if (p) setProvidersInfo(p);
    });
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  useEffect(() => {
    if (liveLogRef.current) {
      liveLogRef.current.scrollTop = liveLogRef.current.scrollHeight;
    }
  }, [liveTurns]);

  const appendLiveTranscript = (speaker: "user" | "bot", delta: string) => {
    if (!delta) return;
    setLiveTurns((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        return [
          ...prev.slice(0, -1),
          { ...last, text: `${last.text}${delta}` },
        ];
      }
      return [...prev, { id: `${speaker}-${Date.now()}-${Math.random()}`, speaker, text: delta }];
    });
  };

  const stopLiveSession = () => {
    if (micRef.current) {
      micRef.current.stop();
      micRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    if (playerRef.current) {
      playerRef.current.close();
      playerRef.current = null;
    }
    setLiveStatus("idle");
    setMicLevel(0);
  };

  const startLiveSession = async () => {
    if (liveStatus !== "idle") return;
    Speech.stop();
    setLiveError("");
    setLiveStatus("connecting");

    try {
      const player = new Pcm24kPlayer();
      playerRef.current = player;

      const wsUrl = buildWsUrl("/ws/live-chat", { lang, voice: liveVoice });
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = async () => {
        try {
          const mic = await startMic16kStream(
            (base64) => {
              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ audio: base64 }));
              }
            },
            (lvl) => setMicLevel(lvl)
          );
          micRef.current = mic;
          setLiveStatus("active");
        } catch {
          setLiveError(t("micDenied", lang));
          stopLiveSession();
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
            setLiveError(msg.error);
            stopLiveSession();
            return;
          }
          if (msg.interrupted) {
            playerRef.current?.interrupt();
          }
          if (msg.inputTranscript) {
            appendLiveTranscript("user", msg.inputTranscript);
          }
          if (msg.outputTranscript) {
            appendLiveTranscript("bot", msg.outputTranscript);
          }
          if (msg.audio) {
            playerRef.current?.enqueueBase64(msg.audio);
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onerror = () => {
        setLiveError(t("sbLiveConnectErr", lang));
        stopLiveSession();
      };

      ws.onclose = () => {
        if (micRef.current) {
          micRef.current.stop();
          micRef.current = null;
        }
        setLiveStatus("idle");
        setMicLevel(0);
      };
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : t("sbLiveConnectErr", lang));
      stopLiveSession();
    }
  };

  const sendLiveText = (e: React.FormEvent) => {
    e.preventDefault();
    const val = liveTextInput.trim();
    if (!val || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ text: val }));
    setLiveTurns((prev) => [...prev, { id: `u-${Date.now()}`, speaker: "user", text: val }]);
    setLiveTextInput("");
  };

  const sendQuestion = async (rawQuestion?: string) => {
    const q = (rawQuestion ?? input).trim();
    if (!q || thinking) return;

    Speech.stop();
    setMicWarning("");
    if (!rawQuestion) setInput("");

    const userMsg: UiMessage = { id: `u-${Date.now()}`, role: "user", content: q };
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    try {
      const reply = await askSilverBot(q, lang, chatHistory, mode, provider);
      const nextHistory: ChatMessageItem[] = [
        ...chatHistory,
        { role: "user" as const, content: q },
        { role: "assistant" as const, content: reply.answer },
      ].slice(-8);
      onUpdateHistory(nextHistory);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: reply.answer,
          sources: reply.sources,
        },
      ]);
      Speech.setPage(reply.answer);
      if (Speech.autoRead) {
        Speech.speak(reply.answer);
      }
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : t("helperOffline", lang);
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "error", content: msg, retryQuestion: q },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const resetChat = () => {
    Speech.stop();
    onUpdateHistory([]);
    setMessages([{ id: "welcome", role: "assistant", content: t("chatEx", lang) }]);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      stopRecRef.current?.();
      setListening(false);
      return;
    }
    setMicWarning("");
    setListening(true);
    stopRecRef.current = startVoiceRecognition(
      SPEECH_LOCALES[lang] || "en-IN",
      (transcript) => {
        setInput(transcript);
      },
      (errKey) => {
        setMicWarning(t(errKey, lang));
      },
      () => {
        setListening(false);
      }
    );
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    try {
      await submitFeedback(reportReason.trim());
      setReportNotice(t("reportThanks", lang));
      setReportReason("");
      setTimeout(() => {
        setReportTargetId(null);
        setReportNotice("");
      }, 1500);
    } catch {
      setReportNotice(t("reportFail", lang));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-5"
    >
      {/* SilverBot Identity Header */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b2a3c] via-[#0e4b56] to-[#0a7674] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-md sc-hero-panel">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white/90 border-2 border-teal-200/60 shrink-0 shadow-md flex items-center justify-center">
            {!avatarFailed ? (
              <img
                src={SILVERBOT_AVATAR}
                alt="SilverBot companion avatar"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Sparkles className="w-9 h-9 text-[#0c7c7b]" />
            )}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{t("helper", lang)}</h1>
            <p className="text-amber-200 font-semibold text-sm sm:text-base">
              {t("helperTagline", lang)}
            </p>
            <p className="text-teal-50/85 text-xs sm:text-sm mt-1 max-w-xl">{t("chatIntro", lang)}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopLiveSession();
            onOpenTranslator();
          }}
          className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white text-sm font-semibold hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <Languages className="w-4 h-4" />
          <span>{t("trOpen", lang)}</span>
        </button>
      </section>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label={t("sbTabText", lang)}
        className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 sc-surface-muted"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "text"}
          onClick={() => {
            stopLiveSession();
            setActiveTab("text");
          }}
          className={`sc-senior-target inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "text"
              ? "bg-white dark:bg-slate-900 text-[#0c7c7b] dark:text-teal-300 shadow-sm sc-surface"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>{t("sbTabText", lang)}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "live"}
          onClick={() => setActiveTab("live")}
          className={`sc-senior-target inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "live"
              ? "bg-[#0c7c7b] text-white shadow-sm sc-btn-primary"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
          }`}
        >
          <AudioLines className="w-4 h-4" />
          <span>{t("sbTabLive", lang)}</span>
        </button>
      </div>

      {activeTab === "live" ? (
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6 sc-surface">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {t("sbLiveTitle", lang)}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
                {t("sbLiveSub", lang)}
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 sc-text-muted">
              <span>{t("sbLiveVoiceLabel", lang)}</span>
              <select
                value={liveVoice}
                disabled={liveStatus !== "idle"}
                onChange={(e) => setLiveVoice(e.target.value)}
                className="min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60 sc-surface"
              >
                {LIVE_VOICES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {liveStatus === "idle" ? (
              <button
                type="button"
                onClick={startLiveSession}
                className="sc-senior-target w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[#0c7c7b] text-white font-bold text-base hover:bg-[#09595a] shadow-md transition-all cursor-pointer sc-btn-primary"
              >
                <PhoneCall className="w-5 h-5" />
                <span>{t("sbLiveStart", lang)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopLiveSession}
                className="sc-senior-target w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-rose-600 text-white font-bold text-base hover:bg-rose-700 shadow-md transition-all cursor-pointer"
              >
                <PhoneOff className="w-5 h-5" />
                <span>
                  {liveStatus === "connecting" ? t("sbLiveConnecting", lang) : t("sbLiveEnd", lang)}
                </span>
              </button>
            )}

            {liveStatus === "active" && (
              <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 sc-surface-muted">
                <Mic className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
                <div className="flex-1 h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0c7c7b] transition-transform duration-75 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.06, micLevel)})` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#09595a] dark:text-teal-300 whitespace-nowrap">
                  {t("sbLiveActive", lang)}
                </span>
              </div>
            )}
          </div>

          {liveError && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm font-semibold"
            >
              {liveError}
            </div>
          )}

          <div
            ref={liveLogRef}
            aria-live="polite"
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-4 min-h-[220px] max-h-[38vh] overflow-y-auto space-y-3 sc-surface-muted"
          >
            {liveTurns.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-12 sc-text-muted">
                {liveStatus === "active" ? t("sbLiveListening", lang) : t("sbLiveIdlePrompt", lang)}
              </p>
            ) : (
              liveTurns.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex ${turn.speaker === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm sm:text-base ${
                      turn.speaker === "user"
                        ? "bg-[#0c7c7b] text-white sc-btn-primary"
                        : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 sc-surface"
                    }`}
                  >
                    <span className="block text-[11px] font-bold opacity-75 mb-0.5">
                      {turn.speaker === "user" ? t("sbYou", lang) : t("helper", lang)}
                    </span>
                    <p>{turn.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {liveStatus === "active" && (
            <form onSubmit={sendLiveText} className="flex gap-2">
              <input
                value={liveTextInput}
                onChange={(e) => setLiveTextInput(e.target.value)}
                placeholder={t("sbLiveTypePh", lang)}
                className="flex-1 min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm"
              />
              <button
                type="submit"
                disabled={!liveTextInput.trim()}
                className="px-4 py-2 rounded-xl bg-[#0c7c7b] text-white font-bold text-sm disabled:opacity-50 cursor-pointer sc-btn-primary"
              >
                {t("send", lang)}
              </button>
            </form>
          )}
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "q1", label: t("chip1", lang), q: t("q1", lang) },
                { id: "q2", label: t("chip2", lang), q: t("q2", lang) },
                { id: "q3", label: t("chip3", lang), q: t("q3", lang) },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => sendQuestion(chip.q)}
                  className="sc-senior-target px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold hover:border-[#0c7c7b] hover:bg-teal-50/50 dark:hover:bg-slate-800 transition-colors cursor-pointer sc-surface"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={t("normal", lang)}
                className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 sc-surface-muted"
              >
                {(
                  [
                    { id: "normal", label: t("normal", lang) },
                    { id: "simple", label: t("explainSimple", lang) },
                    { id: "steps", label: t("stepByStep", lang) },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      mode === opt.id
                        ? "bg-white dark:bg-slate-900 text-[#0c7c7b] dark:text-teal-300 shadow-sm sc-surface"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 sc-text-muted">
                <Cpu className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                <select
                  aria-label={t("scamEngineLabel", lang)}
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as AiProviderPreference)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold sc-surface"
                >
                  <option value="auto">{t("scamEngineAuto", lang)}</option>
                  <option value="gemini">{t("scamEngineGemini", lang)}</option>
                  <option value="ollama">
                    {t("scamEngineOllama", lang)}
                    {providersInfo?.ollama?.available ? " ✓" : ""}
                  </option>
                </select>
              </label>

              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={resetChat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer sc-surface"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t("clear", lang)}</span>
                </button>
              )}
            </div>
          </div>

          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 min-h-[320px] max-h-[54vh] overflow-y-auto space-y-4 shadow-sm sc-surface"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const isErr = msg.role === "error";

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div className="w-9 h-9 rounded-full overflow-hidden border border-teal-200 dark:border-slate-700 bg-teal-50 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                      {!avatarFailed ? (
                        <img
                          src={SILVERBOT_AVATAR}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[#0c7c7b]" />
                      )}
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm sm:text-base leading-relaxed ${
                      isUser
                        ? "bg-[#0c7c7b] text-white rounded-br-sm sc-btn-primary"
                        : isErr
                        ? "bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-bl-sm"
                        : "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-bl-sm sc-surface-muted"
                    }`}
                  >
                    <SafeMarkdown text={msg.id === "welcome" ? t("chatEx", lang) : msg.content} />

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700 flex flex-wrap gap-1.5">
                        {msg.sources.map((src, sIdx) => (
                          <a
                            key={`${src.uri}-${sIdx}`}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-[#0c7c7b] dark:text-teal-300 hover:underline sc-surface"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="max-w-[180px] truncate">{src.title || src.uri}</span>
                          </a>
                        ))}
                      </div>
                    )}

                    {isErr && msg.retryQuestion && (
                      <div className="mt-2.5 pt-2 border-t border-rose-200/80 dark:border-rose-800/80">
                        <button
                          type="button"
                          disabled={thinking}
                          onClick={() => sendQuestion(msg.retryQuestion)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t("retry", lang)}</span>
                        </button>
                      </div>
                    )}

                    {msg.role === "assistant" && msg.id !== "welcome" && (
                      <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => Speech.speak(msg.content)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer sc-surface"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                          <span>{t("listenAns", lang)}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setReportTargetId(reportTargetId === msg.id ? null : msg.id);
                            setReportNotice("");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer sc-text-muted"
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span>{t("report", lang)}</span>
                        </button>
                      </div>
                    )}

                    {reportTargetId === msg.id && (
                      <form onSubmit={handleReportSubmit} className="mt-2 space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{t("reportAsk", lang)}</p>
                        <div className="flex gap-2">
                          <input
                            value={reportReason}
                            onChange={(e) => setReportReason(e.target.value)}
                            maxLength={300}
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg bg-[#0c7c7b] text-white text-xs font-bold cursor-pointer"
                          >
                            {t("submit", lang)}
                          </button>
                        </div>
                        {reportNotice && <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{reportNotice}</p>}
                      </form>
                    )}
                  </div>
                </div>
              );
            })}

            {thinking && (
              <div className="flex items-end gap-3">
                <div className="w-9 h-9 rounded-full overflow-hidden border border-teal-200 dark:border-slate-700 bg-teal-50 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                </div>
                <div
                  aria-label={t("thinking", lang)}
                  className="px-4 py-3 rounded-2xl rounded-bl-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 sc-surface-muted"
                >
                  <span className="w-2 h-2 rounded-full bg-[#0c7c7b] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#0c7c7b] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-[#0c7c7b] animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              aria-label={t("chatPh", lang)}
              placeholder={listening ? t("listening", lang) : t("chatPh", lang)}
              autoComplete="off"
              className="sc-senior-target flex-1 min-w-[200px] min-h-[50px] px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm focus:border-[#0c7c7b]"
            />

            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={t("voiceIn", lang)}
              aria-pressed={listening}
              className={`sc-senior-target min-h-[50px] px-4 rounded-2xl border font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
                listening
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 sc-surface"
              }`}
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />}
              <span className="hidden sm:inline">{t("voiceIn", lang)}</span>
            </button>

            <button
              type="submit"
              disabled={thinking || !input.trim()}
              className="sc-senior-target min-h-[50px] px-6 rounded-2xl bg-[#0c7c7b] text-white font-bold inline-flex items-center gap-2 hover:bg-[#09595a] disabled:opacity-50 transition-colors cursor-pointer shrink-0 shadow-sm sc-btn-primary"
            >
              <span>{t("send", lang)}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>

          {micWarning && (
            <p role="alert" className="text-sm font-semibold text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-4 py-2.5 rounded-xl">
              {micWarning}
            </p>
          )}
        </>
      )}
    </motion.div>
  );
};

const SafeMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const bulletMatch = line.match(/^\s*[*-]\s+(.*)$/);
        const content = bulletMatch ? `• ${bulletMatch[1]}` : line;
        const parts = content.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i} className="min-h-[1em]">
            {parts.map((part, j) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return <strong key={j}>{part.slice(2, -2)}</strong>;
              }
              return <React.Fragment key={j}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
};
