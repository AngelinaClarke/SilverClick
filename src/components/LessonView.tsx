import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Check, X, Volume2, ClipboardCheck, Award } from "lucide-react";
import {
  LESSONS,
  getLessonQuiz,
  getLessonSteps,
  getLessonTitle,
  t,
  type Lang,
  type LessonItem,
} from "../data/i18n";
import { Speech } from "../services/speech";
import { readCachedConsent } from "../services/api";
import { launchConfetti } from "../utils/confetti";
import { WhatsAppLogo } from "./WhatsAppLogo";

interface LessonViewProps {
  lessonId: LessonItem["id"];
  mode: "lesson" | "quiz";
  lang: Lang;
  onBackHome: () => void;
  onSwitchMode: (mode: "lesson" | "quiz") => void;
  onQuizComplete: (lessonId: string, pct: number) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lessonId,
  mode,
  lang,
  onBackHome,
  onSwitchMode,
  onQuizComplete,
}) => {
  const lesson = LESSONS.find((l) => l.id === lessonId) || LESSONS[0];
  const steps = getLessonSteps(lesson, lang);
  const title = getLessonTitle(lesson, lang);

  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizError, setQuizError] = useState("");
  const [resultPct, setResultPct] = useState<number | null>(null);
  const [displayPct, setDisplayPct] = useState(0);

  const shuffledQuiz = useMemo(() => {
    const raw = getLessonQuiz(lesson, lang);
    return raw.map((q) => {
      const pairs = q.o.map((opt, idx) => ({ opt, idx, r: Math.random() }));
      pairs.sort((a, b) => a.r - b.r);
      return { ...q, options: pairs };
    });
  }, [lesson, lang, mode]);

  useEffect(() => {
    setTicked({});
    setAnswers({});
    setQuizError("");
    setResultPct(null);
    if (mode === "lesson") {
      Speech.setPage(steps.join(" "));
    } else {
      Speech.setPage(t("quizSpeak", lang));
    }
  }, [lessonId, mode, lang]);

  useEffect(() => {
    if (resultPct === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayPct(resultPct);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 900);
      setDisplayPct(Math.round(resultPct * k));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [resultPct]);

  const toggleTick = (idx: number) => {
    setTicked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(answers).length < shuffledQuiz.length) {
      setQuizError(t("quizAnswerAll", lang));
      return;
    }
    setQuizError("");
    let right = 0;
    shuffledQuiz.forEach((q, idx) => {
      if (answers[idx] === q.a) right++;
    });
    const pct = Math.round((right / shuffledQuiz.length) * 100);
    setResultPct(pct);
    onQuizComplete(lesson.id, pct);
    const msg = pct >= 80 ? t("well", lang) : t("tryagain", lang);
    Speech.setPage(`${t("score", lang)} ${pct}%. ${msg}`);
    if (pct >= 80) launchConfetti();
  };

  if (mode === "quiz" && resultPct !== null) {
    const rightCount = shuffledQuiz.reduce(
      (acc, q, idx) => (answers[idx] === q.a ? acc + 1 : acc),
      0
    );
    const stars = resultPct >= 100 ? 3 : resultPct >= 60 ? 2 : resultPct > 0 ? 1 : 0;
    const feedback = resultPct >= 80 ? t("well", lang) : t("tryagain", lang);
    const radius = 56;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (displayPct / 100) * circ;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 text-center shadow-sm space-y-6 sc-surface"
      >
        <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-700" strokeWidth="10" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={resultPct >= 80 ? "#16a34a" : "#d97706"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          <span className="absolute text-3xl font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
            {displayPct}%
          </span>
        </div>

        <div className="flex justify-center gap-3 text-3xl" aria-hidden="true">
          {[1, 2, 3].map((k) => (
            <span key={k} className={k <= stars ? "opacity-100 scale-110 transition-transform" : "opacity-25 grayscale"}>
              ⭐
            </span>
          ))}
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
            {t("score", lang)}: {resultPct}%
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#0c7c7b] dark:text-teal-300 mt-1 tabular-nums">
            {rightCount} / {shuffledQuiz.length} {t("quizCorrectOf", lang)}
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-2 text-lg sc-text-muted">{feedback}</p>
        </div>

        <div className="text-left rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/75 dark:bg-slate-950/60 p-4 sm:p-6 space-y-3 sc-surface-muted">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            {t("quizReviewTitle", lang)}
          </h3>
          <ul className="space-y-3">
            {shuffledQuiz.map((q, qIdx) => {
              const chosenIdx = answers[qIdx];
              const isCorrect = chosenIdx === q.a;
              const chosenText = chosenIdx !== undefined ? q.o[chosenIdx] : "—";
              const correctText = q.o[q.a];
              return (
                <li
                  key={qIdx}
                  className={`rounded-xl border p-4 space-y-1.5 text-sm ${
                    isCorrect
                      ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30"
                      : "border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30"
                  }`}
                >
                  <p className="font-bold text-slate-900 dark:text-slate-100 flex items-start gap-2.5">
                    {isCorrect ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <X className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span className="flex-1 min-w-0">
                      {qIdx + 1}. {q.q}
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 pl-6.5">
                    <span className="font-semibold">{t("quizYourChoice", lang)}:</span> {chosenText}
                  </p>
                  {!isCorrect && (
                    <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 font-semibold pl-6.5">
                      <span>{t("quizCorrectChoice", lang)}:</span> {correctText}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              const reviewSummary = [
                `${t("score", lang)}: ${resultPct}%. ${rightCount} / ${shuffledQuiz.length} ${t("quizCorrectOf", lang)}. ${feedback}`,
                ...shuffledQuiz.map((q, idx) => {
                  const chosenIdx = answers[idx];
                  const isOk = chosenIdx === q.a;
                  const chosen = chosenIdx !== undefined ? q.o[chosenIdx] : "";
                  return isOk
                    ? `${idx + 1}. ${q.q}. ${t("quizYourChoice", lang)}: ${chosen}.`
                    : `${idx + 1}. ${q.q}. ${t("quizYourChoice", lang)}: ${chosen}. ${t("quizCorrectChoice", lang)}: ${q.o[q.a]}.`;
                }),
              ].join(" ");
              void Speech.speak(reviewSummary, {
                allowAiVoice: readCachedConsent().voiceAiOptIn,
              });
            }}
            className="sc-senior-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/40 text-[#09595a] dark:text-teal-200 font-bold hover:bg-teal-100 dark:hover:bg-teal-900/50 cursor-pointer whitespace-nowrap sc-surface"
          >
            <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
            <span>{t("quizReadReview", lang)}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setResultPct(null);
              onSwitchMode("lesson");
            }}
            className="sc-senior-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap sc-surface"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{t("back", lang)}</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="sc-senior-target inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer whitespace-nowrap sc-btn-primary"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>{t("home", lang)}</span>
          </button>
        </div>
      </motion.div>
    );
  }

  if (mode === "quiz") {
    const answeredCount = Object.keys(answers).length;
    const progressPct =
      shuffledQuiz.length > 0 ? Math.round((answeredCount / shuffledQuiz.length) * 100) : 0;

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSwitchMode("lesson")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c7c7b] dark:text-teal-300 hover:underline cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{t("back", lang)}</span>
          </button>
        </div>

        <header className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm sc-surface space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-3 min-w-0">
              <ClipboardCheck className="w-7 h-7 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
              <span className="min-w-0">
                {t("quizT", lang)} · {title}
              </span>
            </h1>
            <p className="text-sm font-bold text-[#0c7c7b] dark:text-teal-300 tabular-nums whitespace-nowrap shrink-0">
              {answeredCount} / {shuffledQuiz.length} {t("quizQuestionsLabel", lang)}
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden" aria-hidden="true">
            <div
              className="h-full rounded-full bg-[#0c7c7b] dark:bg-teal-400 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${Math.max(0.02, progressPct / 100)})` }}
            />
          </div>
        </header>

        <div className="space-y-5">
          {shuffledQuiz.map((q, qIdx) => {
            const questionSpeech = [
              `${qIdx + 1}. ${q.q}`,
              ...q.options.map((o, oIdx) => `${t("quizOptionPrefix", lang)} ${oIdx + 1}: ${o.opt}`),
            ].join(". ");

            return (
              <fieldset
                key={qIdx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm sc-surface"
              >
                <legend className="sr-only">
                  {qIdx + 1}. {q.q}
                </legend>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[#0c7c7b] dark:text-teal-300 font-extrabold text-sm tabular-nums flex items-center justify-center shrink-0 mt-0.5"
                    >
                      {qIdx + 1}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug min-w-0">
                      {q.q}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      Speech.speak(questionSpeech, {
                        allowAiVoice: readCachedConsent().voiceAiOptIn,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-teal-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0 self-start sc-surface-muted"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
                    <span>{t("quizReadQuestion", lang)}</span>
                  </button>
                </div>

                <div className="grid gap-2.5 pt-4">
                  {q.options.map(({ opt, idx }) => {
                    const selected = answers[qIdx] === idx;
                    return (
                      <label
                        key={idx}
                        className={`sc-senior-target flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? "border-[#0c7c7b] dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-slate-900 dark:text-slate-100 font-semibold sc-surface-muted"
                            : "border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 sc-surface"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${qIdx}`}
                          value={idx}
                          checked={selected}
                          onChange={() => {
                            setQuizError("");
                            setAnswers((prev) => ({ ...prev, [qIdx]: idx }));
                          }}
                          className="w-5 h-5 accent-[#0c7c7b] shrink-0"
                        />
                        <span className="flex-1 min-w-0 text-sm sm:text-base leading-snug">
                          {opt}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 sc-surface">
          <div className="min-w-0">
            {quizError ? (
              <p role="alert" className="text-rose-600 dark:text-rose-400 font-bold text-sm sm:text-base">
                {quizError}
              </p>
            ) : (
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums sc-text-muted">
                {answeredCount} / {shuffledQuiz.length} {t("quizQuestionsLabel", lang)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmitQuiz}
            className="sc-senior-target w-full sm:w-auto sm:min-w-[180px] inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-[#0c7c7b] text-white font-bold text-base hover:bg-[#09595a] shadow-sm cursor-pointer whitespace-nowrap shrink-0 sc-btn-primary"
          >
            {t("submit", lang)}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0c7c7b] dark:text-teal-300 hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 shrink-0" />
        <span>{t("home", lang)}</span>
      </button>

      <div className="rounded-3xl bg-gradient-to-br from-[#0b2a3c] to-[#0a7674] text-white p-6 sm:p-8 flex items-center gap-4 shadow-md sc-hero-panel">
        <span
          aria-hidden="true"
          className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center text-4xl shrink-0"
        >
          {lesson.id === "wa" ? <WhatsAppLogo variant="badge" className="w-10 h-10" /> : lesson.icon}
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
            {steps.length} {t("stepsLabel", lang)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">{title}</h1>
        </div>
      </div>

      <ol className="space-y-3">
        {steps.map((stepText, idx) => {
          const isDone = !!ticked[idx];
          return (
            <li key={idx}>
              <button
                type="button"
                aria-pressed={isDone}
                onClick={() => toggleTick(idx)}
                className={`sc-senior-target w-full text-left rounded-2xl border p-4 sm:p-5 flex items-center gap-4 transition-all cursor-pointer ${
                  isDone
                    ? "border-emerald-500 dark:border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/35 sc-surface-muted"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#0c7c7b] dark:hover:border-teal-400 shadow-sm sc-surface"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm tabular-nums shrink-0 ${
                    isDone
                      ? "bg-emerald-600 text-white"
                      : "bg-teal-50 dark:bg-teal-950/60 text-[#0c7c7b] dark:text-teal-300 border border-teal-200 dark:border-teal-800"
                  }`}
                >
                  {isDone ? <Check className="w-5 h-5" /> : idx + 1}
                </span>
                <span className="flex-1 text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100">
                  {stepText}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <p className="text-sm text-slate-600 dark:text-slate-400 sc-text-muted">{t("lessonTick", lang)}</p>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => Speech.playPage()}
          className="sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap sc-surface"
        >
          <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
          <span>{t("read", lang)}</span>
        </button>

        <button
          type="button"
          onClick={() => onSwitchMode("quiz")}
          className="sc-senior-target inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] shadow-sm cursor-pointer whitespace-nowrap sc-btn-primary"
        >
          <ClipboardCheck className="w-4 h-4 shrink-0" />
          <span>{t("quiz", lang)}</span>
        </button>
      </div>
    </motion.div>
  );
};
