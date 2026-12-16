import React, { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Save,
  User,
  BookOpen,
  Smartphone,
  ShieldCheck,
  Download,
  FileCheck2,
  ShieldAlert,
  Check,
} from "lucide-react";
import { LESSONS, PRACTICE_IDS, getLessonTitle, t, type Lang, type LessonItem } from "../data/i18n";
import {
  fetchSafetyReport,
  readLatestScanSnapshot,
  readLocalScanLog,
  triggerFileDownload,
  type AccountUser,
  type SafetyReport,
} from "../services/api";
import type { ViewId } from "./Navbar";
import { AnimatedNumber, ErrorBanner, SkeletonBlock } from "./ui";
import { Speech } from "../services/speech";
import { WhatsAppLogo } from "./WhatsAppLogo";

interface DashboardViewProps {
  lang: Lang;
  scores: Record<string, number>;
  practiceCount: number;
  completedPractices: string[];
  recentHistory: string[];
  profileName: string;
  currentUser: AccountUser | null;
  onSaveProfileName: (name: string) => void;
  onNavigate: (view: ViewId) => void;
  onOpenLesson: (id: LessonItem["id"]) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  scores,
  practiceCount,
  completedPractices,
  recentHistory,
  profileName,
  currentUser,
  onSaveProfileName,
  onNavigate,
  onOpenLesson,
}) => {
  const [nameInput, setNameInput] = useState(profileName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [serverSafety, setServerSafety] = useState<SafetyReport | null>(null);
  const [reportLoading, setReportLoading] = useState(true);
  const [reportError, setReportError] = useState("");
  const [reportDownloaded, setReportDownloaded] = useState<"" | "safety" | "latest">("");
  const localScans = readLocalScanLog();
  const latestScan = readLatestScanSnapshot();

  const loadSafetyReport = useCallback(() => {
    setReportLoading(true);
    setReportError("");
    fetchSafetyReport()
      .then((r) => {
        if (r) setServerSafety(r);
      })
      .catch(() => {
        setReportError(t("dashReportError", lang));
      })
      .finally(() => setReportLoading(false));
  }, [lang]);

  useEffect(() => {
    loadSafetyReport();
  }, [currentUser, loadSafetyReport]);

  const triedLessons = LESSONS.filter((l) => scores[l.id] !== undefined);
  const doneCount = triedLessons.length;
  const avgScore = doneCount
    ? Math.round(triedLessons.reduce((acc, l) => acc + (scores[l.id] || 0), 0) / doneCount)
    : 0;

  const localThreats = localScans.filter((s) =>
    ["medium", "high", "critical"].includes(s.riskLevel)
  ).length;
  const latestIsThreat =
    latestScan && ["medium", "high", "critical"].includes(latestScan.result.risk_level) ? 1 : 0;
  const totalScans = Math.max(
    serverSafety?.total_scans || 0,
    localScans.length,
    latestScan ? 1 : 0
  );
  const threatsFlagged = Math.max(
    serverSafety?.threats_blocked || 0,
    localThreats,
    latestIsThreat
  );

  const readinessPct = Math.min(
    100,
    Math.round(
      (doneCount / LESSONS.length) * 45 +
        (Math.min(completedPractices.length, PRACTICE_IDS.length) / PRACTICE_IDS.length) * 45 +
        (totalScans > 0 ? 10 : 0)
    )
  );

  useEffect(() => {
    Speech.setPage(
      `${t("dashTitle", lang)}. ${t("lessonsAtt", lang)} ${doneCount} of ${LESSONS.length}. ${t("avgScore", lang)} ${avgScore}%. ${t("practiceDone", lang)} ${completedPractices.length} of ${PRACTICE_IDS.length}.`
    );
  }, [lang, doneCount, avgScore, completedPractices.length]);

  const nextLesson = LESSONS.find((l) => scores[l.id] === undefined);
  const missingCriticalDrill =
    !completedPractices.includes("scamcall") || !completedPractices.includes("upitrap");

  const handleDownloadSafetyReport = () => {
    const payload = {
      report_version: 2,
      generated_at: new Date().toISOString(),
      learner: currentUser?.display_name || profileName || "Guest",
      readiness_percent: readinessPct,
      lessons_completed: `${doneCount}/${LESSONS.length}`,
      average_quiz_score_percent: avgScore,
      practice_drills_completed: `${completedPractices.length}/${PRACTICE_IDS.length}`,
      completed_practice_ids: completedPractices,
      scam_checks_done: totalScans,
      suspicious_items_flagged: threatsFlagged,
      latest_scan: latestScan || null,
      recent_local_scans: localScans.slice(-10),
    };
    if (
      triggerFileDownload(
        "silverclick-personal-safety-report.json",
        JSON.stringify(payload, null, 2),
        "application/json;charset=utf-8"
      )
    ) {
      setReportDownloaded("safety");
      window.setTimeout(() => setReportDownloaded(""), 2400);
    }
  };

  const handleDownloadLatestScan = () => {
    if (!latestScan) return;
    const stamp = latestScan.scanned_at_iso.replace(/[:.]/g, "-");
    const payload = {
      report_version: 2,
      generated_at: new Date().toISOString(),
      ...latestScan,
    };
    if (
      triggerFileDownload(
        `silverclick-latest-scan-${stamp}.json`,
        JSON.stringify(payload, null, 2),
        "application/json;charset=utf-8"
      )
    ) {
      setReportDownloaded("latest");
      window.setTimeout(() => setReportDownloaded(""), 2400);
    }
  };

  const badgeList = [
    { id: "first", icon: "🌱", key: "bFirst", earned: doneCount >= 1 },
    { id: "net", icon: "🌐", key: "bNet", earned: scores.net !== undefined },
    { id: "wa", icon: "💬", key: "bWa", earned: scores.wa !== undefined },
    { id: "pay", icon: "💳", key: "bPay", earned: scores.pay !== undefined },
    { id: "safe", icon: "🛡️", key: "bSafe", earned: scores.safe !== undefined },
    { id: "master", icon: "🏆", key: "bMaster", earned: doneCount === 5 && practiceCount >= 3 },
    { id: "prac", icon: "📲", key: "bPractice", earned: completedPractices.length >= PRACTICE_IDS.length },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfileName(nameInput.trim());
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0c7c7b] dark:text-teal-400 hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t("home", lang)}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {t("dashTitle", lang)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
            {currentUser ? t("synced", lang) : t("localOnly", lang)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("account")}
          className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer sc-surface"
        >
          <User className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
          <span>{currentUser ? currentUser.display_name : t("account", lang)}</span>
        </button>
      </div>

      {reportError && (
        <ErrorBanner
          message={reportError}
          retryLabel={t("retryBtn", lang)}
          onRetry={loadSafetyReport}
        />
      )}

      {/* KPI Cards with AnimatedNumber */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sc-surface">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-300 text-sm font-semibold sc-text-muted">
            <span>{t("lessonsAtt", lang)}</span>
            <BookOpen className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-2">
            <AnimatedNumber value={doneCount} /> / {LESSONS.length}
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-4 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0c7c7b] transition-all duration-500"
              style={{ width: `${(doneCount / LESSONS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sc-surface">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-300 text-sm font-semibold sc-text-muted">
            <span>{t("avgScore", lang)}</span>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-2">
            <AnimatedNumber value={avgScore} suffix="%" />
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-4 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-500"
              style={{ width: `${avgScore}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sc-surface">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-300 text-sm font-semibold sc-text-muted">
            <span>{t("practiceDone", lang)}</span>
            <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-2">
            <AnimatedNumber value={completedPractices.length} /> / {PRACTICE_IDS.length}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-300 ml-2 sc-text-muted">
              ({practiceCount} {t("totalLabel", lang)})
            </span>
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-4 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((completedPractices.length / PRACTICE_IDS.length) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Personal Safety Report */}
      <section className="rounded-2xl border border-teal-200 dark:border-slate-700 bg-gradient-to-br from-white to-teal-50/45 dark:from-slate-900 dark:to-slate-800/70 p-6 shadow-sm space-y-4 sc-surface">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("safetyReportTitle", lang)}</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 sc-text-muted">
              {t("safetyReportSub", lang)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadSafetyReport}
            className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer sc-surface whitespace-nowrap shrink-0"
          >
            {reportDownloaded === "safety" ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Download className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
            )}
            <span>{reportDownloaded === "safety" ? t("savedBtn", lang) : t("safetyDownloadReport", lang)}</span>
          </button>
        </div>

        {reportLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sc-surface">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-300 sc-text-muted">
                {t("safetyReadiness", lang)}
              </span>
              <p className="text-2xl font-extrabold tabular-nums text-[#0c7c7b] dark:text-teal-400 mt-1">
                <AnimatedNumber value={readinessPct} suffix="%" />
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sc-surface">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-300 sc-text-muted">
                {t("safetyScansLabel", lang)}
              </span>
              <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-1">
                <AnimatedNumber value={totalScans} />
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sc-surface">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-300 sc-text-muted flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{t("safetyThreatsBlocked", lang)}</span>
              </span>
              <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-1">
                <AnimatedNumber value={threatsFlagged} />
              </p>
            </div>
          </div>
        )}

        {latestScan && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 sc-surface">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0c7c7b] dark:text-teal-400">
                Latest Scam Scan · {String(latestScan.result.risk_level || "unknown").toUpperCase()} (
                {Math.round(Number(latestScan.result.risk_score || 0))}/100)
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 truncate sc-text-muted">
                {latestScan.input_preview || latestScan.result.ai_summary || t("scam", lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadLatestScan}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer sc-surface"
              >
                {reportDownloaded === "latest" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                )}
                <span>{reportDownloaded === "latest" ? t("savedBtn", lang) : t("scamDownloadReport", lang)}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("scam")}
                className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                {t("scam", lang)}
              </button>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3 sc-surface">
          <div className="text-sm text-slate-800 dark:text-slate-100">
            <strong className="text-[#09595a] dark:text-teal-400">{t("safetyNextRec", lang)}:</strong>{" "}
            {missingCriticalDrill
              ? `${t("practice", lang)} — ${t("toolPracticeSub", lang)}`
              : nextLesson
              ? getLessonTitle(nextLesson, lang)
              : t("scamHero", lang)}
          </div>
          <button
            type="button"
            onClick={() =>
              missingCriticalDrill
                ? onNavigate("practice")
                : nextLesson
                ? onOpenLesson(nextLesson.id)
                : onNavigate("scam")
            }
            className="px-4 py-2 rounded-xl bg-[#0c7c7b] text-white text-xs sm:text-sm font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary whitespace-nowrap shrink-0"
          >
            {missingCriticalDrill
              ? t("practice", lang)
              : nextLesson
              ? t("startLearning", lang)
              : t("scam", lang)}
          </button>
        </div>
      </section>

      {/* Lesson Progress + Profile Name */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4 sc-surface">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("lessonProgress", lang)}</h2>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {LESSONS.map((lesson) => {
              const scoreVal = scores[lesson.id];
              return (
                <div
                  key={lesson.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center gap-4"
                >
                  <span className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shrink-0 sc-surface-muted">
                    {lesson.id === "wa" ? <WhatsAppLogo variant="badge" className="w-7 h-7" /> : lesson.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(lesson.id)}
                        className="font-bold text-slate-900 dark:text-white hover:text-[#0c7c7b] dark:hover:text-teal-400 text-left truncate cursor-pointer"
                      >
                        {getLessonTitle(lesson, lang)}
                      </button>
                      <span className="text-xs font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300 shrink-0 sc-text-muted">
                        {scoreVal === undefined ? t("notAttempted", lang) : `${scoreVal}%`}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-2 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0c7c7b] transition-all duration-500"
                        style={{ width: `${scoreVal || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Profile & Shortcuts */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3 sc-surface"
          >
            <label htmlFor="profile-name" className="block text-sm font-bold text-slate-800 dark:text-slate-100">
              {t("yourName", lang)}
            </label>
            <div className="flex gap-2">
              <input
                id="profile-name"
                maxLength={40}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t("nameL", lang)}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="sc-senior-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
              >
                <Save className="w-4 h-4" />
                <span>{t("saveProfile", lang)}</span>
              </button>
            </div>
            {savedNotice && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t("savedBtn", lang)}</span>
              </p>
            )}
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3 sc-surface">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t("toolsTitle", lang)}</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate("practice")}
                className="sc-senior-target p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0c7c7b] text-left transition-colors cursor-pointer sc-surface"
              >
                <Smartphone className="w-5 h-5 text-amber-600 dark:text-amber-400 mb-1.5" />
                <p className="font-bold text-sm text-slate-900 dark:text-white">{t("practice", lang)}</p>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("scam")}
                className="sc-senior-target p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#0c7c7b] text-left transition-colors cursor-pointer sc-surface"
              >
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-1.5" />
                <p className="font-bold text-sm text-slate-900 dark:text-white">{t("scam", lang)}</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("badgesT", lang)}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {badgeList.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 text-center transition-all ${
                b.earned
                  ? "border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/35 shadow-sm sc-surface-muted"
                  : "border-dashed border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 opacity-60 grayscale sc-surface"
              }`}
            >
              <span className="h-9 flex items-center justify-center text-3xl mb-1.5" aria-hidden="true">
                {b.id === "wa" ? <WhatsAppLogo variant="badge" className="w-8 h-8" /> : b.icon}
              </span>
              <p className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{t(b.key, lang)}</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
                {b.earned ? t("earned", lang) : t("notEarned", lang)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-3 sc-surface">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />
          <span>{t("recent", lang)}</span>
        </h2>
        {recentHistory.length > 0 ? (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm text-slate-700 dark:text-slate-200 sc-text-muted">
            {recentHistory
              .slice(-6)
              .reverse()
              .map((item, idx) => (
                <li key={idx} className="py-2.5 tabular-nums">
                  {item}
                </li>
              ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400 sc-text-muted">{t("noActivity", lang)}</p>
        )}
      </section>
    </motion.div>
  );
};
