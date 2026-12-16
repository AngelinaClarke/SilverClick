import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  BatteryCharging,
  Signal,
  X,
} from "lucide-react";
import {
  PRACTICE_I18N,
  PRACTICE_ICONS,
  PRACTICE_IDS,
  PRACTICE_LEVELS,
  pl,
  t,
  type Lang,
  type PracticeId,
} from "../data/i18n";
import { Speech } from "../services/speech";
import { launchConfetti } from "../utils/confetti";
import {
  playKeypadClick,
  playSuccessChime,
  playWarningBuzzer,
  isSoundFeedbackEnabled,
  setSoundFeedbackEnabled,
  subscribeSoundFeedback,
} from "../utils/soundEffects";
import { WhatsAppLogo } from "./WhatsAppLogo";

const PRACTICE_BACKDROP = "/src/assets/images/practice_phone_backdrop_1796829617197.jpg";

interface PracticePhoneViewProps {
  lang: Lang;
  completedPractices: string[];
  onCompleteActivity: (id: PracticeId) => void;
  onBackHome: () => void;
}

const norm = (s: string) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

export const PracticePhoneView: React.FC<PracticePhoneViewProps> = ({
  lang,
  completedPractices,
  onCompleteActivity,
  onBackHome,
}) => {
  const px = PRACTICE_I18N[lang] || PRACTICE_I18N.en;
  const [levelFilter, setLevelFilter] = useState<"all" | "beginner" | "intermediate" | "advanced">("all");
  const [activeId, setActiveId] = useState<PracticeId | null>(null);
  const [step, setStep] = useState(0);
  const [doneSteps, setDoneSteps] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const [typedValue, setTypedValue] = useState("");
  const [hintText, setHintText] = useState("");
  const [pulseHint, setPulseHint] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: "neutral" | "good" | "bad" }>({
    text: pl("pTapHint", lang),
    tone: "neutral",
  });
  const [shakePhone, setShakePhone] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(isSoundFeedbackEnabled());

  useEffect(() => {
    return subscribeSoundFeedback(setSoundEnabled);
  }, []);

  const activeIdx = activeId ? PRACTICE_IDS.indexOf(activeId) : -1;
  const activeTask = activeIdx >= 0 ? px.tasks[activeIdx] : null;
  const stepTexts = activeTask ? activeTask[1] : [];
  const hintTexts = activeTask ? activeTask[2] : [];

  useEffect(() => {
    if (!activeId) {
      Speech.setPage(px.choose);
    }
  }, [activeId, lang, px.choose]);

  const startActivity = (id: PracticeId) => {
    playKeypadClick();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveId(id);
    setStep(0);
    setDoneSteps([]);
    setFinished(false);
    setTypedValue("");
    setHintText("");
    setPulseHint(false);
    setStatusMsg({ text: pl("pTapHint", lang), tone: "neutral" });

    const idx = PRACTICE_IDS.indexOf(id);
    const firstText = px.tasks[idx]?.[1]?.[0] || "";
    Speech.setPage(firstText);
    if (Speech.autoRead && firstText) Speech.speak(firstText);
  };

  const goToStep = (nextStep: number, currentDone: boolean[]) => {
    playKeypadClick();
    setStep(nextStep);
    setTypedValue("");
    setHintText("");
    setPulseHint(false);
    const isStepDone = !!currentDone[nextStep];
    setStatusMsg({
      text: isStepDone ? pl("pStepDone", lang) : pl("pTapHint", lang),
      tone: isStepDone ? "good" : "neutral",
    });
    const text = stepTexts[nextStep] || "";
    Speech.setPage(text);
    if (Speech.autoRead && text) Speech.speak(text);
  };

  const triggerStepSuccess = () => {
    if (doneSteps[step]) return;
    playSuccessChime();
    const nextDone = [...doneSteps];
    nextDone[step] = true;
    setDoneSteps(nextDone);
    setPulseHint(false);
    setStatusMsg({ text: pl("pStepDone", lang), tone: "good" });
  };

  const triggerStepWrong = (msgKey?: string) => {
    playWarningBuzzer();
    const text = msgKey ? pl(msgKey, lang) : t("wrongTap", lang);
    setStatusMsg({ text, tone: "bad" });
    setShakePhone(false);
    requestAnimationFrame(() => setShakePhone(true));
    setTimeout(() => setShakePhone(false), 450);
    if (msgKey && Speech.autoRead) Speech.speak(text);
  };

  const handleShowHint = () => {
    playKeypadClick();
    const hint = hintTexts[step] || "";
    setHintText(px.hintPrefix + hint);
    setPulseHint(true);
    if (hint) Speech.speak(hint);
  };

  const handleNext = () => {
    playKeypadClick();
    if (!doneSteps[step]) {
      playWarningBuzzer();
      setStatusMsg({ text: pl("pDoStep", lang), tone: "bad" });
      return;
    }
    if (step >= stepTexts.length - 1) {
      if (activeId) onCompleteActivity(activeId);
      setFinished(true);
      playSuccessChime();
      launchConfetti();
      const allCount = completedPractices.includes(activeId!)
        ? completedPractices.length
        : completedPractices.length + 1;
      const msg = `${px.done} ${activeTask?.[0] || ""}. ${allCount === PRACTICE_IDS.length ? pl("pAllDone", lang) : ""}`;
      Speech.setPage(msg);
      if (Speech.autoRead) Speech.speak(msg);
      return;
    }
    goToStep(step + 1, doneSteps);
  };

  // ---------------- Celebration Finish View ----------------
  if (activeId && activeTask && finished) {
    const allDone = completedPractices.length === PRACTICE_IDS.length;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center shadow-md space-y-6 sc-surface"
      >
        <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto">
          <Trophy className="w-10 h-10" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{px.doneTitle}</h1>
          <p className="text-slate-600 dark:text-slate-300 mt-2 sc-text-muted">
            {px.done} <strong className="text-slate-900 dark:text-slate-100">{activeTask[0]}</strong>
          </p>
        </div>

        <div className="space-y-2">
          <div className="w-full h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-700"
              style={{ width: `${Math.min(100, Math.round((completedPractices.length / PRACTICE_IDS.length) * 100))}%` }}
            />
          </div>
          <p className="text-sm font-bold tabular-nums text-slate-700 dark:text-slate-300 sc-text-muted">
            {completedPractices.length}/{PRACTICE_IDS.length} {pl("pCount", lang)}
          </p>
        </div>

        {allDone && (
          <p className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">{pl("pAllDone", lang)}</p>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setFinished(false);
            }}
            className="sc-senior-target px-6 py-3 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
          >
            {px.again}
          </button>
          <button
            type="button"
            onClick={() => startActivity(activeId)}
            className="sc-senior-target inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{pl("pRestart", lang)}</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="sc-senior-target px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
          >
            {px.home}
          </button>
        </div>
      </motion.div>
    );
  }

  // ---------------- Active Realistic Smartphone Simulator ----------------
  if (activeId && activeTask) {
    const isStepDone = !!doneSteps[step];
    const isLastStep = step === stepTexts.length - 1;
    const demoLabel = px.demo.split("·").pop()?.trim() || "DEMO";

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto space-y-6"
      >
        {/* Top Activity Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
          >
            <X className="w-4 h-4" />
            <span>{pl("pExit", lang)}</span>
          </button>

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span aria-hidden="true">{PRACTICE_ICONS[activeId]}</span>
            <span>{activeTask[0]}</span>
          </h1>

          <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sc-text-muted">
            {px.demo}
          </span>
        </div>

        {/* Step Progress Strip */}
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${stepTexts.length}, minmax(0, 1fr))` }}
          aria-label={`${px.step} ${step + 1} ${px.of} ${stepTexts.length}`}
        >
          {stepTexts.map((_, idx) => (
            <div
              key={idx}
              className={`h-2.5 rounded-full transition-colors ${
                doneSteps[idx]
                  ? "bg-emerald-500"
                  : idx === step
                  ? "bg-amber-500"
                  : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
          ))}
        </div>

        {/* Two-Zone Educational Sandbox Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Zone: Realistic Smartphone Chassis */}
          <div className="lg:col-span-6 flex justify-center">
            <div
              className={`relative sc-phone-chassis w-full max-w-[340px] rounded-[46px] p-3 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 shadow-2xl border-4 transition-all ${
                isStepDone ? "border-emerald-400" : "border-slate-700"
              } ${shakePhone ? "animate-phone-shake" : ""}`}
            >
              {/* Side Hardware Buttons (visual realism) */}
              <div aria-hidden="true" className="hidden sm:block absolute -left-2 top-24 w-1 h-10 bg-slate-600 rounded-l" />
              <div aria-hidden="true" className="hidden sm:block absolute -left-2 top-36 w-1 h-10 bg-slate-600 rounded-l" />
              <div aria-hidden="true" className="hidden sm:block absolute -right-2 top-28 w-1 h-14 bg-slate-600 rounded-r" />

              {/* Inner Bezel */}
              <div className="rounded-[36px] bg-slate-950 p-1.5">
                {/* Dynamic Island + Speaker */}
                <div className="flex items-center justify-center pt-1.5 pb-1">
                  <div className="w-24 h-5 rounded-full bg-black border border-slate-800 flex items-center justify-end pr-2">
                    <span className="w-2 h-2 rounded-full bg-slate-800" />
                  </div>
                </div>

                {/* Status Bar */}
                <div className="flex items-center justify-between px-4 pb-2 text-[11px] font-semibold text-slate-200">
                  <span className="tabular-nums">9:41</span>
                  <span className="text-[10px] tracking-wide text-teal-300 font-mono uppercase">
                    {demoLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !soundEnabled;
                        setSoundFeedbackEnabled(next);
                        setSoundEnabled(next);
                        if (next) playSuccessChime();
                      }}
                      className="cursor-pointer hover:opacity-80 transition-opacity flex items-center"
                      title={soundEnabled ? pl("soundOn", lang) : pl("soundMuted", lang)}
                      aria-label={soundEnabled ? pl("soundOn", lang) : pl("soundMuted", lang)}
                    >
                      {soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-teal-300" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    <span className="flex items-center gap-1.5">
                      <Signal className="w-3 h-3" />
                      <Wifi className="w-3 h-3" />
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
                    </span>
                  </div>
                </div>

                {/* Interactive Phone Screen */}
                <div className="relative sc-phone-screen h-[430px] overflow-y-auto rounded-[28px] bg-slate-50 text-slate-900 p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex-1 flex flex-col">
                    <PhoneScreenRenderer
                      id={activeId}
                      step={step}
                      isDone={isStepDone}
                      lang={lang}
                      typedValue={typedValue}
                      pulseHint={pulseHint}
                      onCorrect={triggerStepSuccess}
                      onWrong={triggerStepWrong}
                      onTypeChange={(val, expected) => {
                        setTypedValue(val);
                        if (norm(val) === norm(expected)) {
                          triggerStepSuccess();
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Home Bar */}
                <div className="flex justify-center pt-2.5 pb-1">
                  <div className="w-28 h-1 rounded-full bg-slate-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Zone: Control & Instruction Deck */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-5 sc-surface">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-300">
                  {px.step} {step + 1} / {stepTexts.length}
                </span>
                {isStepDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <Check className="w-4 h-4" />
                    <span>{pl("pStepDone", lang)}</span>
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                {stepTexts[step]}
              </h2>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => Speech.speak(stepTexts[step] || "")}
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
                >
                  <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                  <span>{pl("pListen", lang)}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShowHint}
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/60 cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>{px.hint}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !soundEnabled;
                    setSoundFeedbackEnabled(next);
                    setSoundEnabled(next);
                    if (next) playSuccessChime();
                  }}
                  className={`sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-semibold cursor-pointer transition-colors ${
                    soundEnabled
                      ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 sc-surface-muted"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 sc-surface"
                  }`}
                  title={soundEnabled ? pl("soundOn", lang) : pl("soundMuted", lang)}
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <span>{soundEnabled ? pl("soundOn", lang) : pl("soundMuted", lang)}</span>
                </button>
              </div>

              {hintText && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm font-semibold"
                >
                  {hintText}
                </div>
              )}

              <p
                role="status"
                className={`text-sm sm:text-base font-bold ${
                  statusMsg.tone === "good"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : statusMsg.tone === "bad"
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-600 dark:text-slate-300 sc-text-muted"
                }`}
              >
                {statusMsg.text}
              </p>

              {/* Step Navigation */}
              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => goToStep(step - 1, doneSteps)}
                  className="sc-senior-target inline-flex items-center justify-center gap-1 py-3 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{pl("pBack", lang)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => startActivity(activeId)}
                  className="sc-senior-target inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{pl("pRestart", lang)}</span>
                </button>

                <button
                  type="button"
                  disabled={!isStepDone}
                  onClick={handleNext}
                  className={`sc-senior-target inline-flex items-center justify-center gap-1 py-3 px-3 rounded-xl font-bold transition-all cursor-pointer ${
                    isStepDone
                      ? "bg-[#0c7c7b] text-white hover:bg-[#09595a] shadow-sm sc-btn-primary"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                  }`}
                >
                  <span>{isLastStep ? pl("pFinish", lang) : pl("pNext", lang)}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // ---------------- Practice Phone Menu ----------------
  const visibleTasks = PRACTICE_IDS.map((id, index) => ({ id, index })).filter(
    ({ id }) => levelFilter === "all" || PRACTICE_LEVELS[id] === levelFilter
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0c7c7b] dark:text-teal-300 hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t("home", lang)}</span>
      </button>

      {/* Hero Header */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b2a3c] to-[#0e5b63] text-white overflow-hidden shadow-md sc-hero-panel">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3">
              <Smartphone className="w-8 h-8 text-amber-300 shrink-0" />
              <span>{px.title}</span>
            </h1>
            <p className="text-teal-50/90 text-sm sm:text-base">{px.choose}</p>

            <div className="space-y-1.5 pt-1">
              <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((completedPractices.length / PRACTICE_IDS.length) * 100))}%` }}
                />
              </div>
              <p className="text-xs font-bold tabular-nums text-teal-100">
                {completedPractices.length}/{PRACTICE_IDS.length} {pl("pCount", lang)}
              </p>
            </div>
          </div>

          <div className="md:col-span-5 relative min-h-[180px] bg-slate-900/30">
            {!backdropFailed ? (
              <img
                src={PRACTICE_BACKDROP}
                alt={px.title}
                referrerPolicy="no-referrer"
                onError={() => setBackdropFailed(true)}
                className="w-full h-full object-cover min-h-[180px]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6">
                <Smartphone className="w-16 h-16 text-teal-200" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Difficulty Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-bold text-slate-700 dark:text-slate-300 sc-text-muted">
          {pl("difficulty", lang)}
        </span>
        <div
          role="group"
          aria-label={pl("difficulty", lang)}
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 sc-surface-muted"
        >
          {(
            [
              { id: "all", label: pl("levelAll", lang) },
              { id: "beginner", label: pl("levelBeginner", lang) },
              { id: "intermediate", label: pl("levelIntermediate", lang) },
              { id: "advanced", label: pl("levelAdvanced", lang) },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLevelFilter(opt.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                levelFilter === opt.id
                  ? "bg-white dark:bg-slate-900 text-[#0c7c7b] dark:text-teal-300 shadow-sm sc-surface"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white sc-text-muted"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Practice Activities Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleTasks.map(({ id, index }) => {
          const isDone = completedPractices.includes(id);
          const lvl = PRACTICE_LEVELS[id];
          const lvlLabel = pl(`level${lvl[0].toUpperCase()}${lvl.slice(1)}`, lang);

          return (
            <button
              key={id}
              type="button"
              onClick={() => startActivity(id)}
              className={`sc-senior-target group relative rounded-2xl border p-5 text-left transition-all hover:-translate-y-1 shadow-sm hover:shadow-md cursor-pointer ${
                isDone
                  ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 sc-surface-muted"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sc-surface"
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl sc-surface-muted">
                  {id === "whatsapp" ? <WhatsAppLogo variant="badge" className="w-7 h-7" /> : PRACTICE_ICONS[id]}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#0c7c7b] dark:group-hover:text-teal-300 transition-colors">
                {px.tasks[index][0]}
              </h2>

              <div className="flex items-center justify-between gap-2 mt-2 text-xs text-slate-500 dark:text-slate-400 sc-text-muted">
                <span>
                  {lvlLabel} · {px.tasks[index][1].length} {t("stepsLabel", lang)}
                </span>
                {isDone && (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                    <Check className="w-4 h-4" />
                    <span>{pl("doneBadge", lang)}</span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* UPI Safety Notice */}
      <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 p-5 flex items-start gap-3 text-amber-950 dark:text-amber-100 sc-surface-muted">
        <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-300 mt-0.5 shrink-0" />
        <p className="text-sm font-semibold">{px.upiWarning}</p>
      </div>
    </motion.div>
  );
};

// ---------------- Interactive Pretend-Phone Screen Renderer ----------------

interface PhoneScreenProps {
  id: PracticeId;
  step: number;
  isDone: boolean;
  lang: Lang;
  typedValue: string;
  pulseHint: boolean;
  onCorrect: () => void;
  onWrong: (msgKey?: string) => void;
  onTypeChange: (value: string, expected: string) => void;
}

const APPS: Array<[string, string, string, string]> = [
  ["settings", "⚙️", "settings", "from-slate-500 to-slate-700"],
  ["contacts", "👥", "contacts", "from-amber-500 to-orange-600"],
  ["phone", "📞", "phone", "from-emerald-500 to-green-700"],
  ["whatsapp", "💬", "whatsapp", "from-green-500 to-teal-700"],
  ["maps", "🗺️", "maps", "from-teal-400 to-blue-600"],
  ["browser", "🌐", "browser", "from-sky-400 to-blue-700"],
  ["messages", "✉️", "messages", "from-blue-400 to-indigo-700"],
  ["pay", "💳", "pay", "from-violet-500 to-purple-700"],
  ["bank", "🏦", "bankPortalTitle", "from-blue-600 to-indigo-800"],
  ["camera", "📷", "camera", "from-slate-600 to-slate-900"],
  ["clock", "⏰", "clock", "from-orange-400 to-red-600"],
];

const PhoneScreenRenderer: React.FC<PhoneScreenProps> = ({
  id,
  step,
  isDone,
  lang,
  typedValue,
  pulseHint,
  onCorrect,
  onWrong,
  onTypeChange,
}) => {
  const tapClass = (ok: boolean) =>
    ok && pulseHint
      ? "ring-4 ring-amber-400 ring-offset-2 animate-pulse"
      : "";

  const PhoneHome = (targetApp: string) => (
    <div className="flex-1 flex flex-col justify-between">
      <div className="grid grid-cols-3 gap-x-2 gap-y-4 pt-2">
        {APPS.map(([appId, icon, labelKey, grad]) => {
          const isTarget = appId === targetApp;
          return (
            <button
              key={appId}
              type="button"
              onClick={() => {
                playKeypadClick();
                if (isTarget) onCorrect();
                else onWrong();
              }}
              className={`flex flex-col items-center gap-1.5 p-1 rounded-2xl transition-transform active:scale-95 cursor-pointer ${tapClass(
                isTarget
              )}`}
            >
              <span
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${grad} text-white flex items-center justify-center text-2xl shadow-md`}
              >
                {appId === "whatsapp" ? <WhatsAppLogo variant="raw" className="w-7 h-7 text-white" /> : icon}
              </span>
              <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center line-clamp-1">
                {pl(labelKey, lang)}
              </span>
            </button>
          );
        })}
      </div>
      {isDone && <Toast text="✓" />}
    </div>
  );

  const TopBar = ({ title, back = true, icon }: { title: string; back?: boolean; icon?: React.ReactNode }) => (
    <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-200 text-slate-900">
      {back && <span className="text-slate-400 font-bold">‹</span>}
      {icon}
      <strong className="text-sm font-extrabold truncate">{title}</strong>
    </div>
  );

  const ChatTopBar = ({ who, actions }: { who: string; actions?: React.ReactNode }) => (
    <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-200">
      <span className="text-slate-400 font-bold">‹</span>
      <span className="w-7 h-7 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
        {who[0]}
      </span>
      <strong className="text-sm font-bold flex-1 truncate">{who}</strong>
      {actions}
    </div>
  );

  const RowBtn = ({
    label,
    icon,
    ok,
    msgKey,
    extraClass = "",
  }: {
    label: string;
    icon: string;
    ok: boolean;
    msgKey?: string;
    extraClass?: string;
  }) => (
    <button
      type="button"
      onClick={() => {
        playKeypadClick();
        if (ok) onCorrect();
        else onWrong(msgKey);
      }}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 my-1 rounded-xl bg-white border border-slate-200 text-left text-xs font-semibold text-slate-800 shadow-xs active:scale-[0.98] transition-transform cursor-pointer ${extraClass} ${tapClass(
        ok
      )}`}
    >
      <span className="text-base">{icon}</span>
      <span className="flex-1 leading-snug">{label}</span>
      <span className="text-slate-400">›</span>
    </button>
  );

  const TypeBox = ({
    expected,
    placeholder,
    chip,
    doneShown,
  }: {
    expected: string;
    placeholder: string;
    chip: string;
    doneShown: string;
  }) => (
    <div className="space-y-1.5 my-2">
      <div className="flex gap-1.5">
        <input
          value={isDone ? doneShown : typedValue}
          readOnly={isDone}
          onChange={(e) => {
            playKeypadClick();
            onTypeChange(e.target.value, expected);
          }}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="flex-1 min-w-0 min-h-[40px] px-2.5 py-1.5 rounded-xl border-2 border-slate-300 bg-white text-xs text-slate-900"
        />
        <button
          type="button"
          onClick={() => {
            playKeypadClick();
            if (!isDone) onTypeChange(chip, expected);
          }}
          className={`px-2.5 py-1.5 rounded-xl border-2 border-blue-600 bg-blue-50 text-blue-700 text-xs font-extrabold cursor-pointer shrink-0 ${
            pulseHint ? "ring-4 ring-amber-400 animate-pulse" : ""
          }`}
        >
          {chip}
        </button>
      </div>
      <p className="text-[11px] text-slate-500">{pl("pTypeTip", lang)}</p>
    </div>
  );

  // Render by activity id & step
  if (id === "wifi") {
    if (step === 0) return PhoneHome("settings");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("settings", lang)} />
          <RowBtn label={pl("wifi", lang)} icon="📶" ok={true} />
          <RowBtn label={pl("bluetooth", lang)} icon="🔷" ok={false} />
          <RowBtn label={pl("display", lang)} icon="🔆" ok={false} />
          <RowBtn label={pl("sound", lang)} icon="🔊" ok={false} />
        </div>
      );
    if (step === 2)
      return (
        <div>
          <TopBar title={pl("wifi", lang)} />
          <RowBtn label="HomeNet" icon="📶" ok={true} />
          <RowBtn label="Neighbour_WiFi" icon="🔒" ok={false} />
          <RowBtn label="CafeGuest" icon="📶" ok={false} />
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title="HomeNet" />
          <div className="rounded-2xl bg-white p-4 text-center border border-slate-200 my-2">
            <div className="text-4xl mb-1">📶</div>
            <strong className="text-sm">HomeNet</strong>
          </div>
          <BigBtn label={pl("connect", lang)} color="green" ok={true} pulse={pulseHint} onTap={onCorrect} />
          <BigBtn label={pl("cancel", lang)} color="grey" ok={false} pulse={false} onTap={() => onWrong()} />
        </div>
        {isDone && <Toast text={pl("connectedTo", lang)} />}
      </div>
    );
  }

  if (id === "contact") {
    if (step === 0) return PhoneHome("contacts");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("contacts", lang)} />
          <RowBtn label="Daughter" icon="👩" ok={false} />
          <RowBtn label="Rahul" icon="👨" ok={false} />
          <BigBtn label={`＋ ${pl("addContact", lang)}`} color="blue" ok={true} pulse={pulseHint} onTap={onCorrect} />
        </div>
      );
    if (step === 2)
      return (
        <div>
          <TopBar title={pl("newContact", lang)} />
          <p className="text-[11px] font-bold text-slate-600 mt-1">{pl("name", lang)}</p>
          <TypeBox expected="alex" placeholder={pl("name", lang)} chip="Alex" doneShown="Alex" />
          <p className="text-[11px] font-bold text-slate-600 mt-2">{pl("number", lang)}</p>
          <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-400">
            98XXXXXXXX
          </div>
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title={pl("newContact", lang)} />
          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs mb-2">
            <strong>{pl("name", lang)}:</strong> Alex
          </div>
          <BigBtn label={pl("save", lang)} color="green" ok={true} pulse={pulseHint} onTap={onCorrect} />
          <BigBtn label={pl("cancel", lang)} color="grey" ok={false} pulse={false} onTap={() => onWrong()} />
        </div>
        {isDone && <Toast text={pl("savedMsg", lang)} />}
      </div>
    );
  }

  if (id === "call") {
    if (step === 0) return PhoneHome("phone");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("phone", lang)} />
          <RowBtn label="Daughter" icon="👩" ok={true} />
          <RowBtn label="Dr. Rao" icon="🩺" ok={false} />
          <RowBtn label="Rahul" icon="👨" ok={false} />
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center my-4">
            <div className="text-5xl mb-2">👩</div>
            <strong className="text-base">Daughter</strong>
          </div>
          <div className="flex justify-center gap-8 mt-6">
            <button
              type="button"
              aria-label={pl("call", lang)}
              onClick={onCorrect}
              className={`w-14 h-14 rounded-full bg-emerald-600 text-white text-2xl flex items-center justify-center shadow-md cursor-pointer ${tapClass(
                true
              )}`}
            >
              📞
            </button>
            <button
              type="button"
              aria-label={pl("cancel", lang)}
              onClick={() => onWrong()}
              className="w-14 h-14 rounded-full bg-rose-600 text-white text-xl flex items-center justify-center shadow-md cursor-pointer"
            >
              ✖
            </button>
          </div>
        </div>
        {isDone && <Toast text={pl("calling", lang)} />}
      </div>
    );
  }

  if (id === "whatsapp") {
    if (step === 0) return PhoneHome("whatsapp");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("whatsapp", lang)} icon={<WhatsAppLogo variant="badge" className="w-5 h-5 shrink-0" />} />
          <RowBtn label="Friend" icon="🧑" ok={false} />
          <RowBtn label="Grandson" icon="👦" ok={true} />
          <RowBtn label="Daughter" icon="👩" ok={false} />
        </div>
      );
    if (step === 2)
      return (
        <div className="flex-1 flex flex-col justify-between">
          <ChatTopBar who="Grandson" />
          <div className="flex-1" />
          <TypeBox expected="hello" placeholder={pl("typeMsg", lang)} chip="Hello!" doneShown="Hello!" />
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <ChatTopBar who="Grandson" />
          <div className="min-h-[210px] flex flex-col justify-end p-2">
            {isDone && (
              <div className="self-end bg-emerald-100 text-slate-900 px-3 py-1.5 rounded-xl rounded-br-none text-xs font-semibold shadow-xs">
                Hello! ✓✓
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
              Hello!
            </div>
            <button
              type="button"
              aria-label={pl("send", lang)}
              onClick={onCorrect}
              className={`w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center cursor-pointer ${tapClass(
                true
              )}`}
            >
              ➤
            </button>
            <button
              type="button"
              aria-label="mic"
              onClick={() => onWrong()}
              className="w-10 h-10 rounded-full bg-slate-400 text-white flex items-center justify-center cursor-pointer"
            >
              🎤
            </button>
          </div>
        </div>
        {isDone && <Toast text={pl("sentMsg", lang)} />}
      </div>
    );
  }

  if (id === "photo") {
    if (step === 0) return PhoneHome("whatsapp");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("whatsapp", lang)} icon={<WhatsAppLogo variant="badge" className="w-5 h-5 shrink-0" />} />
          <RowBtn label="Friend" icon="🧑" ok={true} />
          <RowBtn label="Grandson" icon="👦" ok={false} />
          <RowBtn label="Daughter" icon="👩" ok={false} />
        </div>
      );
    if (step === 2)
      return (
        <div className="flex-1 flex flex-col justify-between">
          <ChatTopBar who="Friend" />
          <div className="flex items-center gap-1.5">
            <div className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-400">
              {pl("typeMsg", lang)}
            </div>
            <button
              type="button"
              aria-label={pl("attach", lang)}
              onClick={onCorrect}
              className={`w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center cursor-pointer ${tapClass(
                true
              )}`}
            >
              📎
            </button>
            <button
              type="button"
              onClick={() => onWrong()}
              className="w-10 h-10 rounded-full bg-slate-400 text-white flex items-center justify-center cursor-pointer"
            >
              🎤
            </button>
          </div>
        </div>
      );
    if (step === 3)
      return (
        <div>
          <TopBar title={pl("photos", lang)} />
          <div className="grid grid-cols-3 gap-2">
            {["🌸", "🏞️", "🎂", "👨‍👩‍👧", "🐶", "🍛"].map((pic, i) => (
              <button
                key={i}
                type="button"
                onClick={onCorrect}
                className={`aspect-square rounded-xl bg-white border border-slate-200 text-3xl flex items-center justify-center shadow-xs cursor-pointer ${tapClass(
                  true
                )}`}
              >
                {pic}
              </button>
            ))}
          </div>
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title={pl("photos", lang)} />
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-6xl my-2">
            🌸
          </div>
          <BigBtn label={`➤ ${pl("send", lang)}`} color="green" ok={true} pulse={pulseHint} onTap={onCorrect} />
          <BigBtn label={pl("cancel", lang)} color="grey" ok={false} pulse={false} onTap={() => onWrong()} />
        </div>
        {isDone && <Toast text={pl("photoSent", lang)} />}
      </div>
    );
  }

  if (id === "video") {
    if (step === 0) return PhoneHome("whatsapp");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("whatsapp", lang)} icon={<WhatsAppLogo variant="badge" className="w-5 h-5 shrink-0" />} />
          <RowBtn label="Friend" icon="🧑" ok={false} />
          <RowBtn label="Grandson" icon="👦" ok={false} />
          <RowBtn label="Daughter" icon="👩" ok={true} />
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <ChatTopBar
          who="Daughter"
          actions={
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={pl("voiceCall", lang)}
                onClick={() => onWrong()}
                className="w-8 h-8 rounded-full bg-slate-300 text-xs flex items-center justify-center cursor-pointer"
              >
                📞
              </button>
              <button
                type="button"
                aria-label={pl("videoCall", lang)}
                onClick={onCorrect}
                className={`w-8 h-8 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center cursor-pointer ${tapClass(
                  true
                )}`}
              >
                🎥
              </button>
            </div>
          }
        />
        {isDone && <Toast text={pl("videoCalling", lang)} />}
      </div>
    );
  }

  if (id === "maps") {
    if (step === 0) return PhoneHome("maps");
    if (step === 1)
      return (
        <div>
          <div className="h-44 rounded-2xl bg-gradient-to-br from-emerald-200 to-sky-200 flex items-center justify-center text-5xl mb-3">
            🗺️
          </div>
          <button
            type="button"
            onClick={onCorrect}
            className={`w-full text-left px-3.5 py-2.5 rounded-full bg-white border border-slate-200 text-xs text-slate-500 shadow-sm cursor-pointer ${tapClass(
              true
            )}`}
          >
            🔍 {pl("searchHere", lang)}
          </button>
        </div>
      );
    if (step === 2)
      return (
        <div>
          <div className="px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs text-slate-600 mb-2">
            🔍 City
          </div>
          <RowBtn label="City Library" icon="📚" ok={true} />
          <RowBtn label="Bus Stand" icon="🚌" ok={false} />
          <RowBtn label="Hospital" icon="🏥" ok={false} />
        </div>
      );
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="h-28 rounded-2xl bg-gradient-to-br from-emerald-200 to-sky-200 flex items-center justify-center text-4xl mb-2">
            🗺️
          </div>
          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs mb-2">
            <strong>City Library</strong>
            <p className="text-slate-500">1.2 km</p>
          </div>
          <BigBtn label={`➜ ${pl("directions", lang)}`} color="blue" ok={true} pulse={pulseHint} onTap={onCorrect} />
          <BigBtn label={pl("share", lang)} color="grey" ok={false} pulse={false} onTap={() => onWrong()} />
        </div>
        {isDone && <Toast text={pl("route", lang)} />}
      </div>
    );
  }

  if (id === "search") {
    if (step === 0) return PhoneHome("browser");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("browser", lang)} back={false} />
          <button
            type="button"
            onClick={onCorrect}
            className={`w-full text-left px-3.5 py-2.5 rounded-full bg-white border border-slate-200 text-xs text-slate-500 shadow-sm cursor-pointer ${tapClass(
              true
            )}`}
          >
            🔍 {pl("searchBar", lang)}
          </button>
        </div>
      );
    if (step === 2)
      return (
        <div>
          <TopBar title={pl("browser", lang)} back={false} />
          <TypeBox
            expected="weather today"
            placeholder={pl("searchBar", lang)}
            chip="weather today"
            doneShown="weather today"
          />
        </div>
      );
    return (
      <div>
        <TopBar title={pl("browser", lang)} back={false} />
        <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs mb-2">
          weather today
        </div>
        <BigBtn label={`🔍 ${pl("search", lang)}`} color="blue" ok={true} pulse={pulseHint} onTap={onCorrect} />
        {isDone && (
          <div className="p-3 rounded-xl bg-white border border-emerald-300 text-xs font-bold mt-2">
            ☀️ {pl("results", lang)}
          </div>
        )}
      </div>
    );
  }

  if (id === "upi") {
    if (step === 0) return PhoneHome("pay");
    if (step === 1)
      return (
        <div>
          <TopBar title={pl("pay", lang)} />
          <span className="inline-block px-2 py-0.5 rounded-md bg-purple-600 text-white text-[10px] font-extrabold mb-1">
            DEMO
          </span>
          <RowBtn label="Demo Shop" icon="🏪" ok={true} />
          <RowBtn label="+91 98XXXXXXXX" icon="❓" ok={false} />
        </div>
      );
    if (step === 2)
      return (
        <div>
          <TopBar title={`${pl("payTo", lang)} · Demo Shop`} />
          <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center my-2">
            <span className="text-xs text-slate-500">{pl("amount", lang)}</span>
            <div className="text-3xl font-extrabold text-slate-900">₹10</div>
          </div>
          <BigBtn label={pl("review", lang)} color="blue" ok={true} pulse={pulseHint} onTap={onCorrect} />
          <BigBtn label={pl("enterPin", lang)} color="grey" ok={false} pulse={false} onTap={() => onWrong("pinWarn")} />
        </div>
      );
    return (
      <div>
        <TopBar title={pl("payDemo", lang)} />
        <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center my-2 space-y-1">
          <div className="text-3xl">✅</div>
          <strong className="text-sm block">Demo Shop · ₹10</strong>
          <p className="text-xs text-slate-600">{pl("noMoney", lang)}</p>
        </div>
        <BigBtn label={pl("understand", lang)} color="green" ok={true} pulse={pulseHint} onTap={onCorrect} />
        <BigBtn label={pl("enterPin", lang)} color="grey" ok={false} pulse={false} onTap={() => onWrong("pinWarn")} />
      </div>
    );
  }

  if (id === "scamcall") {
    if (step === 0) {
      return (
        <div className="flex-1 flex flex-col justify-between">
          <div className="rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 text-white p-4 text-center space-y-2.5 shadow-md my-1">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-rose-300">
              {pl("incomingScamCall", lang)}
            </span>
            <div className="w-16 h-16 rounded-full bg-rose-600/25 border-2 border-rose-400 text-3xl flex items-center justify-center mx-auto animate-pulse">
              ☎️
            </div>
            <div>
              <strong className="text-sm block">{pl("unknownCaller", lang)}</strong>
              <span className="text-[11px] font-mono text-slate-300">+91 70XXXXXX12</span>
            </div>
            <p className="text-[11px] leading-snug bg-white/10 rounded-xl p-2.5 text-slate-100">
              {pl("callerQuote", lang)}
            </p>
          </div>

          <BigBtn
            label={`🔊 ${pl("listenCaller", lang)}`}
            color="blue"
            ok={true}
            pulse={pulseHint}
            onTap={() => {
              Speech.speak(pl("callerAudioScript", lang));
              onCorrect();
            }}
          />
          {isDone && <Toast text={pl("callerHeard", lang)} />}
        </div>
      );
    }

    if (step === 1) {
      return (
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <TopBar title={pl("phone", lang)} />
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-950 mb-2">
              ☎️ {pl("callerQuote", lang)}
            </div>
            <BigBtn
              label={`🚫 ${pl("hangUpBlock", lang)}`}
              color="red"
              ok={true}
              pulse={pulseHint}
              onTap={onCorrect}
            />
            <BigBtn
              label={`🔢 ${pl("replyOtp", lang)}`}
              color="grey"
              ok={false}
              pulse={false}
              onTap={() => onWrong("otpWarn")}
            />
            <BigBtn
              label={`🔗 ${pl("openLink", lang)}`}
              color="grey"
              ok={false}
              pulse={false}
              onTap={() => onWrong("linkWarn")}
            />
          </div>
          {isDone && <Toast text={pl("blockedToast", lang)} />}
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title={pl("phone", lang)} />
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1.5 my-2">
            <div className="text-3xl">🏦</div>
            <p className="text-xs font-bold text-slate-800">{pl("reminderB", lang)}</p>
          </div>
          <BigBtn
            label={`🏦 ${pl("callCardNum", lang)}`}
            color="green"
            ok={true}
            pulse={pulseHint}
            onTap={onCorrect}
          />
          <BigBtn
            label={`📞 ${pl("callBackUnknown", lang)}`}
            color="grey"
            ok={false}
            pulse={false}
            onTap={() => onWrong("scamCallbackWarn")}
          />
        </div>
        {isDone && <Toast text="✓" />}
      </div>
    );
  }

  if (id === "upitrap") {
    if (step === 0) return PhoneHome("pay");
    if (step === 1) {
      return (
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <TopBar title={pl("pay", lang)} />
            <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-3.5 text-center space-y-1.5 my-1">
              <div className="text-2xl">🚨</div>
              <strong className="text-xs font-extrabold text-rose-900 block">
                {pl("upiTrapTitle", lang)}
              </strong>
              <p className="text-[11px] text-slate-700">{pl("upiTrapMsg", lang)}</p>
              <div className="text-2xl font-extrabold text-rose-700">₹5,000</div>
              <p className="text-[11px] font-bold text-rose-900 bg-white/80 rounded-lg p-1.5 border border-rose-200">
                {pl("upiTrapSub", lang)}
              </p>
            </div>
            <BigBtn
              label={`🛡️ ${pl("declineBlock", lang)}`}
              color="green"
              ok={true}
              pulse={pulseHint}
              onTap={onCorrect}
            />
            <BigBtn
              label={`✅ ${pl("acceptEnterPin", lang)}`}
              color="grey"
              ok={false}
              pulse={false}
              onTap={() => onWrong("upiPinTrapWarn")}
            />
          </div>
          {isDone && <Toast text={pl("upiTrapDeclined", lang)} />}
        </div>
      );
    }
    return (
      <div>
        <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-center space-y-2 my-3">
          <div className="text-4xl">🛡️</div>
          <h3 className="text-base font-extrabold">{pl("upiRuleTitle", lang)}</h3>
          <p className="text-xs text-slate-700">{pl("upiRuleBody", lang)}</p>
        </div>
        <BigBtn label={pl("understand", lang)} color="green" ok={true} pulse={pulseHint} onTap={onCorrect} />
      </div>
    );
  }

  if (id === "banklogin") {
    if (step === 0) return PhoneHome("browser");
    if (step === 1) {
      return (
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <TopBar title={pl("bankPortalTitle", lang)} />
            <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 mb-2.5 text-xs text-slate-700">
              <span className="font-bold">{pl("search", lang)}:</span> "safe bank login portal"
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  playKeypadClick();
                  onCorrect();
                }}
                className={`w-full text-left p-3 rounded-xl border-2 border-emerald-500 bg-emerald-50/90 transition-all cursor-pointer shadow-xs ${tapClass(
                  true
                )}`}
              >
                <div className="flex items-center gap-1.5 text-xs font-black text-emerald-900">
                  <span>🔒</span>
                  <span className="font-mono truncate">{pl("officialBankUrl", lang)}</span>
                </div>
                <div className="text-[11px] font-bold text-slate-900 mt-1">
                  {pl("verifiedBank", lang)}
                </div>
                <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                  {pl("officialBankDesc", lang)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  playKeypadClick();
                  onWrong("phishingWarn");
                }}
                className="w-full text-left p-3 rounded-xl border border-rose-300 bg-rose-50/80 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                  <span>⚠️</span>
                  <span className="font-mono truncate">{pl("fakeBankUrl", lang)}</span>
                </div>
                <div className="text-[11px] font-bold text-slate-800 mt-1">
                  {pl("urgentKycSample", lang)}
                </div>
                <p className="text-[10px] text-rose-700 font-semibold mt-0.5">
                  {pl("unsecuredHttpSample", lang)}
                </p>
              </button>
            </div>
          </div>
          {isDone && <Toast text={pl("verifiedPortalToast", lang)} />}
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <TopBar title={pl("verifiedBank", lang)} />
            <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs mb-2 text-center">
              <div className="text-3xl mb-1">🏦</div>
              <strong className="text-xs text-slate-900">{pl("bankPortalTitle", lang)}</strong>
              <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-700 font-bold mt-0.5">
                <span>🔒 {pl("sslProtectedLabel", lang)}</span>
              </div>
            </div>

            <p className="text-[11px] font-bold text-slate-600 mb-1">{pl("sampleUserIdLabel", lang)}</p>
            <TypeBox
              expected="senior77"
              placeholder="senior77"
              chip="senior77"
              doneShown="senior77"
            />

            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-bold mt-2">
              ⚠️ {pl("passwordNoSaveNotice", lang)}
            </div>
          </div>
          <div>
            <BigBtn
              label={`🔒 ${pl("loginSafelyBtn", lang)}`}
              color="green"
              ok={true}
              pulse={pulseHint}
              onTap={onCorrect}
            />
          </div>
        </div>
      );
    }
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title={pl("verifiedBank", lang)} />
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-center space-y-2 my-2">
            <div className="text-4xl">🛡️</div>
            <h3 className="text-sm font-extrabold text-emerald-950">{pl("twoFaSafetyTitle", lang)}</h3>
            <p className="text-xs text-slate-800 font-semibold">{pl("otpPhoneWarn", lang)}</p>
          </div>
          <BigBtn
            label={`🚪 ${pl("logOutSafelyBtn", lang)}`}
            color="green"
            ok={true}
            pulse={pulseHint}
            onTap={onCorrect}
          />
        </div>
        {isDone && <Toast text={pl("loggedOutSafeToast", lang)} />}
      </div>
    );
  }

  if (id === "fakewifi") {
    if (step === 0) return PhoneHome("settings");
    if (step === 1) {
      return (
        <div>
          <TopBar title={pl("wifi", lang)} />
          <p className="text-[11px] font-bold text-slate-500 mb-2">{pl("nearbyWifiLabel", lang)}</p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                playKeypadClick();
                onCorrect();
              }}
              className={`w-full text-left p-3 rounded-xl border-2 border-rose-400 bg-rose-50 transition-all cursor-pointer ${tapClass(
                true
              )}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-rose-900">
                  ⚠️ {pl("fakeWifiRogue", lang)}
                </span>
                <span className="text-[10px] font-bold text-rose-700 uppercase bg-rose-100 px-1.5 py-0.5 rounded">
                  {pl("openWifiTag", lang)}
                </span>
              </div>
              <p className="text-[10px] text-rose-800 mt-1 font-semibold">
                {pl("fakeWifiRogueSub", lang)}
              </p>
            </button>

            <RowBtn
              label={pl("fakeWifiCardTrap", lang)}
              icon="⚠️"
              ok={true}
              msgKey="fakeWifiTrapWarn"
              extraClass="border-rose-200 bg-rose-50/50"
            />

            <RowBtn
              label={pl("verifiedWifi", lang)}
              icon="📶"
              ok={false}
              extraClass="border-slate-200"
            />
          </div>
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <TopBar title={pl("wifi", lang)} />
            <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-400 text-center space-y-1.5 my-1">
              <div className="text-3xl">🛜</div>
              <strong className="text-xs font-black text-rose-950 block">
                {pl("suspiciousHotspotTitle", lang)}
              </strong>
              <p className="text-[11px] text-slate-800 font-semibold">
                {pl("suspiciousHotspotDesc", lang)}
              </p>
            </div>
            <BigBtn
              label={`🚫 ${pl("avoidFakeWifiBtn", lang)}`}
              color="red"
              ok={true}
              pulse={pulseHint}
              onTap={onCorrect}
            />
          </div>
          {isDone && <Toast text={pl("avoidedFakeWifiToast", lang)} />}
        </div>
      );
    }
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title={pl("wifi", lang)} />
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-center space-y-2 my-2">
            <div className="text-4xl">🔒</div>
            <h3 className="text-sm font-extrabold text-emerald-950">{pl("safeWifiRuleTitle", lang)}</h3>
            <p className="text-xs text-slate-800 font-semibold">{pl("publicWifiRule", lang)}</p>
          </div>
          <BigBtn
            label={`📶 ${pl("connectedSecureWifiToast", lang)}`}
            color="green"
            ok={true}
            pulse={pulseHint}
            onTap={onCorrect}
          />
        </div>
        {isDone && <Toast text={pl("connectedSecureWifiToast", lang)} />}
      </div>
    );
  }

  // id === "sms"
  if (step === 0) return PhoneHome("messages");
  if (step === 1)
    return (
      <div>
        <TopBar title={pl("messages", lang)} />
        <RowBtn label={pl("smsMom", lang)} icon="👩" ok={false} msgKey="safeMsg" />
        <RowBtn label={pl("smsOtp", lang)} icon="🏦" ok={false} msgKey="safeMsg" />
        <RowBtn
          label={pl("smsPrize", lang)}
          icon="🎁"
          ok={true}
          extraClass="border-amber-300 bg-amber-50/70"
        />
      </div>
    );
  if (step === 2)
    return (
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <TopBar title={pl("messages", lang)} />
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold mb-2">
            🎁 {pl("smsPrize", lang)}
          </div>
          <BigBtn label={`🚩 ${pl("report", lang)}`} color="red" ok={true} pulse={pulseHint} onTap={onCorrect} />
          <BigBtn label={`🔗 ${pl("openLink", lang)}`} color="grey" ok={false} pulse={false} onTap={() => onWrong("linkWarn")} />
          <BigBtn label={`↩ ${pl("replyOtp", lang)}`} color="grey" ok={false} pulse={false} onTap={() => onWrong("otpWarn")} />
        </div>
        {isDone && <Toast text={pl("reported", lang)} />}
      </div>
    );
  return (
    <div>
      <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-center space-y-2 my-3">
        <div className="text-4xl">🛡️</div>
        <h3 className="text-base font-extrabold">{pl("reminderT", lang)}</h3>
        <p className="text-xs text-slate-700">{pl("reminderB", lang)}</p>
      </div>
      <BigBtn label={pl("understand", lang)} color="green" ok={true} pulse={pulseHint} onTap={onCorrect} />
    </div>
  );
};

const BigBtn: React.FC<{
  label: string;
  color: "green" | "blue" | "grey" | "red";
  ok: boolean;
  pulse: boolean;
  onTap: () => void;
}> = ({ label, color, ok, pulse, onTap }) => {
  const palette = {
    green: "bg-emerald-600 text-white",
    blue: "bg-blue-600 text-white",
    grey: "bg-slate-400 text-white",
    red: "bg-rose-600 text-white",
  }[color];

  return (
    <button
      type="button"
      onClick={() => {
        playKeypadClick();
        onTap();
      }}
      className={`w-full py-2.5 px-3 my-1.5 rounded-xl font-bold text-xs shadow-sm active:scale-[0.98] transition-transform cursor-pointer ${palette} ${
        ok && pulse ? "ring-4 ring-amber-400 ring-offset-2 animate-pulse" : ""
      }`}
    >
      {label}
    </button>
  );
};

const Toast: React.FC<{ text: string }> = ({ text }) => (
  <div className="mt-2 py-2 px-3 rounded-xl bg-emerald-600 text-white text-xs font-extrabold text-center shadow-md">
    {text}
  </div>
);
