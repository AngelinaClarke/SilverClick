import React, { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Languages,
  LifeBuoy,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from "lucide-react";
import {
  LESSONS,
  getLessonTitle,
  t,
  type Lang,
  type LessonItem,
} from "../data/i18n";
import type { ViewId } from "./Navbar";
import { ScamAlertsSection } from "./ScamAlertsSection";
import { AnimatedNumber } from "./ui";
import { WhatsAppLogo } from "./WhatsAppLogo";

const HERO_WEB_IMAGE = "/src/assets/images/silverclick_web_hero_1796835510847.jpg";
const VOICE_STUDIO_IMAGE = "/src/assets/images/silverclick_voice_studio_1796835511997.jpg";
const SILVERBOT_AVATAR = "/src/assets/images/silverbot_avatar_1796829615093.jpg";

const LESSON_THEMES: Record<LessonItem["id"], { bg: string; sub: string }> = {
  phone: { bg: "from-blue-600 to-indigo-800", sub: "text-blue-100" },
  net: { bg: "from-teal-500 to-teal-800", sub: "text-teal-100" },
  wa: { bg: "from-emerald-500 to-green-800", sub: "text-emerald-100" },
  pay: { bg: "from-amber-500 to-orange-700", sub: "text-amber-100" },
  safe: { bg: "from-rose-500 to-pink-800", sub: "text-rose-100" },
};

interface HomeViewProps {
  lang: Lang;
  scores: Record<string, number>;
  practiceCount: number;
  profileName: string;
  seniorMode: boolean;
  onNavigate: (view: ViewId) => void;
  onOpenLesson: (id: LessonItem["id"]) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  lang,
  scores,
  practiceCount,
  profileName,
  seniorMode,
  onNavigate,
  onOpenLesson,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [botImgFailed, setBotImgFailed] = useState(false);
  const [voiceImgFailed, setVoiceImgFailed] = useState(false);
  const [showFullInSenior, setShowFullInSenior] = useState(false);

  const triedLessons = LESSONS.filter((l) => scores[l.id] !== undefined);
  const doneCount = triedLessons.length;
  const avgScore = doneCount
    ? Math.round(triedLessons.reduce((acc, l) => acc + (scores[l.id] || 0), 0) / doneCount)
    : 0;

  let mission = LESSONS.find((l) => scores[l.id] === undefined);
  let missionKey = "missionNew";
  if (!mission) {
    mission = LESSONS.reduce(
      (minL, l) => ((scores[l.id] ?? 0) < (scores[minL.id] ?? 0) ? l : minL),
      LESSONS[0]
    );
    missionKey = (scores[mission.id] ?? 0) >= 100 ? "missionDone" : "missionRetry";
  }

  const scrollToLessons = () => {
    document.getElementById("lessons-section")?.scrollIntoView({ behavior: "smooth" });
  };

  if (seniorMode && !showFullInSenior) {
    return (
      <div className="space-y-6">
        <section className="rounded-3xl bg-gradient-to-br from-[#0e2a42] via-[#11505e] to-[#087d7c] text-white p-6 sm:p-8 shadow-xl space-y-3 sc-hero-panel">
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-300">
            {t("seniorHeroBadge", lang)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            {t("welcome", lang)}
            {profileName ? `, ${profileName}` : ""}!
          </h1>
          <p className="text-base sm:text-lg text-teal-50/95">{t("seniorQuickSub", lang)}</p>
        </section>

        {/* Oversized 4-Action Senior Quick Launch Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={() => onNavigate("scam")}
            className="sc-senior-target rounded-3xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/75 dark:bg-emerald-950/40 p-7 text-left flex items-center gap-5 shadow-sm hover:shadow-md transition-all cursor-pointer sc-surface"
          >
            <span className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-9 h-9" />
            </span>
            <div className="space-y-1 flex-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{t("scam", lang)}</h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 sc-text-muted">
                {t("toolScamSub", lang)}
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-emerald-700 dark:text-emerald-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("chat")}
            className="sc-senior-target rounded-3xl border-2 border-teal-300 dark:border-teal-700 bg-teal-50/75 dark:bg-teal-950/40 p-7 text-left flex items-center gap-5 shadow-sm hover:shadow-md transition-all cursor-pointer sc-surface"
          >
            <span className="w-16 h-16 rounded-2xl bg-[#0c7c7b] text-white flex items-center justify-center shrink-0">
              <Bot className="w-9 h-9" />
            </span>
            <div className="space-y-1 flex-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{t("helper", lang)}</h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 sc-text-muted">
                {t("helperTagline", lang)}
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-[#0c7c7b] dark:text-teal-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("practice")}
            className="sc-senior-target rounded-3xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50/75 dark:bg-amber-950/40 p-7 text-left flex items-center gap-5 shadow-sm hover:shadow-md transition-all cursor-pointer sc-surface"
          >
            <span className="w-16 h-16 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-9 h-9" />
            </span>
            <div className="space-y-1 flex-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{t("practice", lang)}</h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 sc-text-muted">
                {t("toolPracticeSub", lang)}
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-amber-700 dark:text-amber-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("sos")}
            className="sc-senior-target rounded-3xl border-2 border-rose-400 dark:border-rose-700 bg-rose-50/85 dark:bg-rose-950/40 p-7 text-left flex items-center gap-5 shadow-sm hover:shadow-md transition-all cursor-pointer sc-surface"
          >
            <span className="w-16 h-16 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <LifeBuoy className="w-9 h-9" />
            </span>
            <div className="space-y-1 flex-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">{t("sos", lang)}</h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 sc-text-muted">
                {t("toolSosSub", lang)}
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-rose-700 dark:text-rose-300 shrink-0" />
          </button>
        </section>

        {/* Guided Today's Mission */}
        <section className="rounded-2xl border border-teal-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-sm flex items-center gap-4 sc-surface">
          <div className="w-14 h-14 rounded-2xl bg-teal-100 dark:bg-slate-800 text-3xl flex items-center justify-center shrink-0 sc-surface-muted">
            {mission.id === "wa" ? <WhatsAppLogo variant="badge" className="w-9 h-9" /> : mission.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
              {t("mission", lang)}
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white truncate">
              {getLessonTitle(mission, lang)}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 sc-text-muted">{t(missionKey, lang)}</p>
          </div>
          {missionKey !== "missionDone" && (
            <button
              type="button"
              onClick={() => onOpenLesson(mission.id)}
              className="sc-senior-target shrink-0 px-5 py-3 rounded-xl bg-[#0c7c7b] text-white font-bold inline-flex items-center gap-2 cursor-pointer sc-btn-primary"
            >
              <span>{t("startLearning", lang)}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </section>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowFullInSenior(true)}
            className="sc-senior-target px-6 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer sc-surface"
          >
            {t("seniorShowFull", lang)}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {seniorMode && showFullInSenior && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowFullInSenior(false)}
            className="sc-senior-target px-5 py-2.5 rounded-xl border border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/40 text-[#09595a] dark:text-teal-200 font-bold hover:bg-teal-100 cursor-pointer sc-surface"
          >
            {t("seniorShowSimple", lang)}
          </button>
        </div>
      )}

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b253b] via-[#0e4a59] to-[#087d7c] text-white shadow-xl sc-hero-panel">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute right-[10%] -top-44 w-80 h-80 rounded-full border border-white/15 animate-orbit-slow" />
          <div className="absolute right-[14%] -top-32 w-56 h-56 rounded-full border border-amber-300/20" />
          <div className="absolute -left-16 -bottom-24 w-96 h-96 rounded-full bg-amber-300/10 blur-3xl animate-float-slow" />
          <div className="absolute right-0 bottom-0 w-72 h-72 rounded-full bg-teal-300/15 blur-3xl" />
        </div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-6 sm:p-10 lg:p-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 space-y-5"
          >
            <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-teal-200">
              {t("tagline", lang)}
            </p>

            <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight max-w-2xl">
              {t("welcome", lang)}
              {profileName ? `, ${profileName}` : ""}!{" "}
              <motion.span
                aria-hidden="true"
                className="inline-block origin-[70%_70%]"
                animate={{ rotate: [0, 14, -8, 12, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 3 }}
              >
                👋
              </motion.span>
            </h1>

            <p className="text-base sm:text-lg text-teal-50/95 max-w-xl leading-relaxed">
              {t("sub", lang)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={scrollToLessons}
                className="sc-senior-target inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 text-slate-950 font-extrabold hover:bg-amber-300 transition-all hover:-translate-y-0.5 shadow-lg cursor-pointer whitespace-nowrap shrink-0 sc-btn-primary"
              >
                <span>{t("startLearning", lang)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {!seniorMode && (
                <button
                  type="button"
                  onClick={() => onNavigate("dashboard")}
                  className="sc-senior-target inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 border border-white/35 text-white font-semibold hover:bg-white/25 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>{t("myDash", lang)}</span>
                </button>
              )}

              {!seniorMode && (
                <button
                  type="button"
                  onClick={() => onNavigate("account")}
                  className="sc-senior-target inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 border border-white/35 text-white font-semibold hover:bg-white/25 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4" />
                  <span>{t("account", lang)}</span>
                </button>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-md animate-float-slow">
              <div className="rounded-3xl overflow-hidden border-2 border-white/25 bg-slate-950/35 shadow-2xl aspect-[16/10]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_WEB_IMAGE}
                    alt="SilverClick web learning dashboard and smartphone protected by a digital safety shield"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-teal-700 to-slate-900">
                    <ShieldCheck className="w-16 h-16 text-amber-300 mb-2" />
                    <p className="font-bold text-white">{t("title", lang)}</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Today's Guided Mission Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="rounded-2xl border border-teal-200 dark:border-slate-700 bg-gradient-to-r from-white via-teal-50/45 to-amber-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/80 p-5 sm:p-6 shadow-sm flex items-center gap-4 sm:gap-5 sc-surface"
      >
        <div
          aria-hidden="true"
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-teal-100/80 dark:bg-slate-800 text-3xl flex items-center justify-center shrink-0 animate-float-slow sc-surface-muted"
        >
          {mission.id === "wa" ? <WhatsAppLogo variant="badge" className="w-10 h-10" /> : mission.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
            {t("mission", lang)}
          </p>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 truncate">
            {getLessonTitle(mission, lang)}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 sc-text-muted">{t(missionKey, lang)}</p>
        </div>
        {missionKey !== "missionDone" && (
          <button
            type="button"
            onClick={() => onOpenLesson(mission.id)}
            aria-label={getLessonTitle(mission, lang)}
            className="sc-senior-target shrink-0 px-5 py-3 rounded-xl bg-gradient-to-r from-[#087c83] to-[#16aaa2] text-white font-bold inline-flex items-center gap-1.5 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer sc-btn-primary whitespace-nowrap"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </motion.section>

      {/* 3. Animated Progress Stats Row */}
      <section className="grid grid-cols-3 gap-3 sm:gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 text-center shadow-sm hover:-translate-y-1 hover:shadow-md transition-all sc-surface">
          <strong className="block text-2xl sm:text-4xl font-extrabold tabular-nums bg-gradient-to-r from-[#087d83] to-[#1ea79c] bg-clip-text text-transparent">
            <AnimatedNumber value={doneCount} />/{LESSONS.length}
          </strong>
          <span className="block text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
            {t("lessonsAtt", lang)}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 text-center shadow-sm hover:-translate-y-1 hover:shadow-md transition-all sc-surface">
          <strong className="block text-2xl sm:text-4xl font-extrabold tabular-nums bg-gradient-to-r from-[#087d83] to-[#1ea79c] bg-clip-text text-transparent">
            <AnimatedNumber value={avgScore} suffix="%" />
          </strong>
          <span className="block text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
            {t("avgScore", lang)}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 text-center shadow-sm hover:-translate-y-1 hover:shadow-md transition-all sc-surface">
          <strong className="block text-2xl sm:text-4xl font-extrabold tabular-nums bg-gradient-to-r from-[#087d83] to-[#1ea79c] bg-clip-text text-transparent">
            <AnimatedNumber value={practiceCount} />
          </strong>
          <span className="block text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
            {t("practiceDone", lang)}
          </span>
        </div>
      </section>

      {/* 4. Learn Step by Step — Lessons Grid */}
      <section id="lessons-section" className="space-y-4 pt-1">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#0c7c7b] dark:text-teal-400" />
            <span>{t("learnTitle", lang)}</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">{t("learnSub", lang)}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LESSONS.map((lesson, idx) => {
            const pct = scores[lesson.id];
            const theme = LESSON_THEMES[lesson.id];
            const radius = 20;
            const circ = 2 * Math.PI * radius;
            const offset = circ - ((pct || 0) / 100) * circ;

            return (
              <motion.button
                key={lesson.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                onClick={() => onOpenLesson(lesson.id)}
                className={`sc-senior-target group relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.bg} text-white p-5 flex items-center gap-4 text-left shadow-md hover:shadow-xl hover:-translate-y-1.5 transition-all cursor-pointer sc-surface`}
              >
                <span
                  aria-hidden="true"
                  className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl shrink-0 group-hover:scale-110 transition-transform"
                >
                  {lesson.id === "wa" ? <WhatsAppLogo variant="badge" className="w-9 h-9" /> : lesson.icon}
                </span>

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-extrabold leading-snug text-white">
                    {getLessonTitle(lesson, lang)}
                  </h3>
                  <span className={`text-xs font-medium ${theme.sub}`}>
                    {lesson.steps.length} {t("stepsLabel", lang)}
                  </span>
                </div>

                {/* Progress Ring */}
                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      fill="none"
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      fill="none"
                      stroke="#fde047"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                    />
                  </svg>
                  <span className="absolute text-[11px] font-extrabold tabular-nums">
                    {pct !== undefined ? `${pct}%` : "0%"}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 5. Helpful Tools */}
      <section className="space-y-4 pt-1">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t("toolsTitle", lang)}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
            {t("homeSpeak", lang)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate("chat")}
            className="sc-senior-target group relative overflow-hidden text-left rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4 shadow-sm hover:shadow-lg hover:border-teal-300 hover:-translate-y-1.5 transition-all cursor-pointer sc-surface"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                {!botImgFailed ? (
                  <img
                    src={SILVERBOT_AVATAR}
                    alt="SilverBot digital safety companion"
                    referrerPolicy="no-referrer"
                    onError={() => setBotImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Bot className="w-7 h-7 text-indigo-600" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{t("helper", lang)}</h3>
                <p className="text-xs font-semibold text-[#0c7c7b] dark:text-teal-400 mt-0.5">
                  {t("helperTagline", lang)}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 sc-text-muted">
                  {t("toolHelperSub", lang)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0c7c7b] dark:text-teal-400">
              <span>{t("helper", lang)}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("scam")}
            className="sc-senior-target group relative overflow-hidden text-left rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4 shadow-sm hover:shadow-lg hover:border-emerald-300 hover:-translate-y-1.5 transition-all cursor-pointer sc-surface"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center justify-center group-hover:scale-105 transition-transform sc-surface-muted">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{t("scam", lang)}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 sc-text-muted">
                  {t("toolScamSub", lang)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
              <span>{t("scam", lang)}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("practice")}
            className="sc-senior-target group relative overflow-hidden text-left rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4 shadow-sm hover:shadow-lg hover:border-amber-300 hover:-translate-y-1.5 transition-all cursor-pointer sc-surface"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 flex items-center justify-center group-hover:scale-105 transition-transform sc-surface-muted">
                <Smartphone className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{t("practice", lang)}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 sc-text-muted">
                  {t("toolPracticeSub", lang)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700 dark:text-amber-400">
              <span>{t("practice", lang)}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("sos")}
            className="sc-senior-target group relative overflow-hidden text-left rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4 shadow-sm hover:shadow-lg hover:border-rose-300 hover:-translate-y-1.5 transition-all cursor-pointer sc-surface"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform sc-surface-muted">
                <LifeBuoy className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{t("sos", lang)}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 sc-text-muted">
                  {t("toolSosSub", lang)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 dark:text-rose-400">
              <span>{t("sos", lang)}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </div>

        {/* Voice Translation & Audio Studio Ribbon */}
        <button
          type="button"
          onClick={() => onNavigate("translator")}
          className="sc-senior-target group w-full text-left overflow-hidden rounded-3xl border border-teal-200 dark:border-slate-700 bg-gradient-to-r from-white via-teal-50/50 to-sky-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/90 grid grid-cols-1 md:grid-cols-12 items-center shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer sc-surface"
        >
          <div className="md:col-span-8 p-6 flex flex-col justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
              <Languages className="w-4 h-4" />
              <span>{t("voiceStudioBadge", lang)}</span>
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t("voiceStudioTitle", lang)}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 sc-text-muted">
              {t("voiceStudioSub", lang)}
            </p>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0c7c7b] dark:text-teal-400 pt-1">
              <span>{t("voiceStudioBtn", lang)}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
          <div className="md:col-span-4 h-40 md:h-full bg-slate-900 overflow-hidden">
            {!voiceImgFailed ? (
              <img
                src={VOICE_STUDIO_IMAGE}
                alt="SilverClick live voice translation and audio transcription studio"
                referrerPolicy="no-referrer"
                onError={() => setVoiceImgFailed(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-700 to-slate-900">
                <Sparkles className="w-10 h-10 text-amber-300" />
              </div>
            )}
          </div>
        </button>
      </section>

      {/* 6. Verified Scam-Awareness Alerts */}
      <ScamAlertsSection lang={lang} compact onOpenScamChecker={() => onNavigate("scam")} />
    </div>
  );
};
