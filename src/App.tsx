import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { t, type Lang, type LessonItem, type PracticeId } from "./data/i18n";
import {
  fetchAccount,
  fetchProgress,
  fetchStatus,
  saveProgressToServer,
  writeLatestScanSnapshot,
  type AccountUser,
  type ChatMessageItem,
  type ProgressPayload,
} from "./services/api";
import { Speech } from "./services/speech";
import { PageTranslator } from "./services/pageTranslator";
import { Navbar, type ViewId } from "./components/Navbar";
import { VoiceDock } from "./components/VoiceDock";
import { HomeView } from "./components/HomeView";
import { OfflineSosBanner } from "./components/PWAControls";
import { PrivacyConsentModal } from "./components/PrivacyConsentModal";
import { DashboardSkeleton } from "./components/ui";
import { BrandLogo } from "./components/BrandLogo";

const LessonView = lazy(() =>
  import("./components/LessonView").then((m) => ({ default: m.LessonView }))
);
const DashboardView = lazy(() =>
  import("./components/DashboardView").then((m) => ({ default: m.DashboardView }))
);
const AccountView = lazy(() =>
  import("./components/AccountView").then((m) => ({ default: m.AccountView }))
);
const ScamCheckerView = lazy(() =>
  import("./components/ScamCheckerView").then((m) => ({ default: m.ScamCheckerView }))
);
const SilverBotView = lazy(() =>
  import("./components/SilverBotView").then((m) => ({ default: m.SilverBotView }))
);
const TranslatorView = lazy(() =>
  import("./components/TranslatorView").then((m) => ({ default: m.TranslatorView }))
);
const PracticePhoneView = lazy(() =>
  import("./components/PracticePhoneView").then((m) => ({ default: m.PracticePhoneView }))
);
const SosView = lazy(() =>
  import("./components/SosView").then((m) => ({ default: m.SosView }))
);
const CaregiverReviewView = lazy(() =>
  import("./components/CaregiverReviewView").then((m) => ({ default: m.CaregiverReviewView }))
);

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readStorageStr(key: string, fallback = ""): string {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = readStorageStr("lang", "en");
    return saved === "kn" || saved === "ta" || saved === "hi" ? saved : "en";
  });

  const [view, setView] = useState<ViewId>("home");
  const [activeLessonId, setActiveLessonId] = useState<LessonItem["id"]>("phone");
  const [caregiverToken, setCaregiverToken] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return (new URLSearchParams(window.location.search).get("caregiver") || "").trim();
  });

  const [seniorMode, setSeniorMode] = useState<boolean>(() => readStorageStr("sc_senior") === "1");
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    const saved = readStorageStr("sc_contrast");
    if (saved === "1") return true;
    if (saved === "0") return false;
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-contrast: more)").matches;
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = readStorageStr("sc_dark_mode");
    if (saved === "1") return true;
    if (saved === "0") return false;
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    const saved = readStorageStr("sc_reduced_motion");
    if (saved === "1") return true;
    if (saved === "0") return false;
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  });
  const [fontSize, setFontSize] = useState<number>(18);

  const [scores, setScores] = useState<Record<string, number>>(() =>
    readStorageJson("scores", {})
  );
  const [practiceCount, setPracticeCount] = useState<number>(() =>
    Number(readStorageStr("silverclick_practice_count", "0")) || 0
  );
  const [completedPractices, setCompletedPractices] = useState<string[]>(() =>
    readStorageJson("silverclick_practice_done", [])
  );
  const [profileName, setProfileName] = useState<string>(() =>
    readStorageStr("silverclick_name", "")
  );
  const [recentHistory, setRecentHistory] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<AccountUser | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessageItem[]>([]);
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(false);
  const [readLang, setReadLang] = useState<string>(() => Speech.getSnapshot().readLang);

  useEffect(() => {
    return Speech.subscribe((s) => {
      setReadLang(s.readLang);
    });
  }, []);

  // Sync Read Aloud language selection to complete web-page translation
  useEffect(() => {
    if (!readLang || readLang === "auto") {
      PageTranslator.setTargetLanguage(null, lang);
      return;
    }
    const base = readLang.split(/[-_]/)[0].toLowerCase();
    if (base === "en" || base === "kn" || base === "ta" || base === "hi") {
      if (lang !== base) {
        setLang(base as Lang);
      }
      PageTranslator.setTargetLanguage(null, base);
      return;
    }
    if (lang !== "en") {
      setLang("en");
      return;
    }
    PageTranslator.setTargetLanguage(readLang, "en");
  }, [readLang, lang]);

  // Apply language & document title
  useEffect(() => {
    if (!PageTranslator.getSnapshot().targetCode) {
      document.documentElement.lang = lang;
      document.documentElement.dir = "ltr";
    }
    Speech.setLang(lang);
    try {
      localStorage.setItem("lang", lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Apply Dark Mode, Reduced Motion, Senior Citizen Mode, High Contrast & root font size
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.classList.toggle("reduced-motion", reducedMotion);
    document.body.classList.toggle("senior-mode", seniorMode);
    document.body.classList.toggle("contrast-mode", highContrast);
    const effectivePx = seniorMode ? Math.max(fontSize, 22) : fontSize;
    document.documentElement.style.fontSize = `${effectivePx}px`;
  }, [darkMode, reducedMotion, seniorMode, highContrast, fontSize]);

  // Initial backend sync (CSRF, status, account, progress)
  useEffect(() => {
    fetchStatus().then((s) => Speech.setStatus(s));

    fetchAccount().then(async (user) => {
      if (user) {
        setCurrentUser(user);
        const serverProg = await fetchProgress();
        if (serverProg) mergeServerProgress(serverProg);
      }
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") Speech.stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const mergeServerProgress = (server: ProgressPayload) => {
    if (
      server.preferred_lang &&
      (server.preferred_lang === "en" ||
        server.preferred_lang === "kn" ||
        server.preferred_lang === "ta" ||
        server.preferred_lang === "hi")
    ) {
      setLang(server.preferred_lang);
    }

    setScores((prev) => {
      const merged: Record<string, number> = {};
      const keys = new Set([...Object.keys(prev), ...Object.keys(server.scores || {})]);
      keys.forEach((k) => {
        merged[k] = Math.max(Number(prev[k] ?? 0), Number(server.scores?.[k] ?? 0));
      });
      try {
        localStorage.setItem("scores", JSON.stringify(merged));
      } catch {
        // ignore
      }
      return merged;
    });

    setCompletedPractices((prev) => {
      const next = Array.from(
        new Set([...prev, ...(Array.isArray(server.completed_practices) ? server.completed_practices : [])])
      );
      try {
        localStorage.setItem("silverclick_practice_done", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    setPracticeCount((prev) => {
      const next = Math.max(prev, Number(server.practice_count) || 0);
      try {
        localStorage.setItem("silverclick_practice_count", String(next));
      } catch {
        // ignore
      }
      return next;
    });

    if (Array.isArray(server.history) && server.history.length) {
      setRecentHistory(server.history);
    }
  };

  const syncProgress = (
    label: string,
    nextScores = scores,
    nextCount = practiceCount,
    nextCompleted = completedPractices,
    preferredLang: Lang = lang
  ) => {
    const nextHist = [
      ...recentHistory.slice(-29),
      ...(label ? [`${new Date().toLocaleString()} — ${label}`] : []),
    ];
    if (label) setRecentHistory(nextHist);
    if (currentUser) {
      saveProgressToServer({
        scores: nextScores,
        practice_count: nextCount,
        completed_practices: nextCompleted,
        history: nextHist,
        preferred_lang: preferredLang,
      });
    }
  };

  const handleNavigate = (nextView: ViewId, scrollToLessons = false) => {
    Speech.stop();
    if (caregiverToken) {
      setCaregiverToken("");
      if (typeof window !== "undefined") {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("caregiver");
        window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
    }
    if (scrollToLessons) {
      setView("home");
      setTimeout(() => {
        document.getElementById("lessons-section")?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }, 60);
      return;
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const handleOpenLesson = (id: LessonItem["id"]) => {
    Speech.stop();
    setActiveLessonId(id);
    setView("lesson");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const handleQuizComplete = (lessonId: string, pct: number) => {
    const nextScores = { ...scores, [lessonId]: pct };
    setScores(nextScores);
    try {
      localStorage.setItem("scores", JSON.stringify(nextScores));
    } catch {
      // ignore
    }
    syncProgress(`Quiz completed: ${lessonId} (${pct}%)`, nextScores);
  };

  const handleCompletePractice = (id: PracticeId) => {
    const nextCompleted = completedPractices.includes(id)
      ? completedPractices
      : [...completedPractices, id];
    const nextCount = practiceCount + 1;
    setCompletedPractices(nextCompleted);
    setPracticeCount(nextCount);
    try {
      localStorage.setItem("silverclick_practice_done", JSON.stringify(nextCompleted));
      localStorage.setItem("silverclick_practice_count", String(nextCount));
    } catch {
      // ignore
    }
    syncProgress(`Practice Phone completed: ${id}`, scores, nextCount, nextCompleted);
  };

  const handleSaveProfileName = (name: string) => {
    const safe = name.slice(0, 40);
    setProfileName(safe);
    try {
      localStorage.setItem("silverclick_name", safe);
    } catch {
      // ignore
    }
  };

  const handleToggleSenior = () => {
    setSeniorMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sc_senior", next ? "1" : "0");
      } catch {
        // ignore
      }
      if (next) {
        Speech.setRate(0.75);
      } else if (Speech.getSnapshot().rate <= 0.78) {
        Speech.setRate(0.92);
      }
      return next;
    });
  };

  useEffect(() => {
    if (view === "home") {
      Speech.setPage(t("homeSpeak", lang));
    }
  }, [view, lang]);

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="min-h-screen overflow-x-hidden flex flex-col bg-[#f5f7fa] dark:bg-slate-950 text-[#0f2437] dark:text-slate-100 transition-colors">
        <Navbar
          currentView={view}
          lang={lang}
          readLang={readLang}
          seniorMode={seniorMode}
          highContrast={highContrast}
          darkMode={darkMode}
          reducedMotion={reducedMotion}
          fontSize={seniorMode ? Math.max(fontSize, 22) : fontSize}
          userNameDisplay={currentUser?.display_name || profileName}
          onNavigate={handleNavigate}
          onChangeLang={(next) => {
            Speech.stop();
            const base = next.split(/[-_]/)[0].toLowerCase();
            const isUiLang = next === "en" || next === "kn" || next === "ta" || next === "hi";
            if (isUiLang) {
              const curReadBase = readLang === "auto" ? "" : readLang.split(/[-_]/)[0].toLowerCase();
              if (readLang !== "auto" && curReadBase !== base) {
                Speech.setReadLang("auto");
              }
              PageTranslator.setTargetLanguage(null, next);
              setLang(next as Lang);
              if (currentUser) {
                saveProgressToServer({
                  scores,
                  practice_count: practiceCount,
                  completed_practices: completedPractices,
                  history: recentHistory,
                  preferred_lang: next as Lang,
                });
              }
            } else {
              Speech.setReadLang(next);
            }
          }}
          onToggleSenior={handleToggleSenior}
          onToggleDarkMode={() =>
            setDarkMode((d) => {
              const next = !d;
              try {
                localStorage.setItem("sc_dark_mode", next ? "1" : "0");
              } catch {
                // ignore
              }
              return next;
            })
          }
          onToggleReducedMotion={() =>
            setReducedMotion((r) => {
              const next = !r;
              try {
                localStorage.setItem("sc_reduced_motion", next ? "1" : "0");
              } catch {
                // ignore
              }
              return next;
            })
          }
          onToggleContrast={() =>
            setHighContrast((c) => {
              const next = !c;
              try {
                localStorage.setItem("sc_contrast", next ? "1" : "0");
              } catch {
                // ignore
              }
              return next;
            })
          }
          onChangeFontSize={(delta) =>
            setFontSize((f) => Math.min(28, Math.max(16, f + delta)))
          }
        />

        <OfflineSosBanner lang={lang} onOpenSos={() => handleNavigate("sos")} />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-6 pb-32 lg:pb-24 outline-none"
        >
          <Suspense fallback={<DashboardSkeleton label={t("vLoading", lang)} />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={
                  caregiverToken
                    ? `caregiver-${caregiverToken}`
                    : view === "lesson" || view === "quiz"
                    ? `${view}-${activeLessonId}`
                    : view
                }
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {caregiverToken ? (
                  <CaregiverReviewView
                    token={caregiverToken}
                    lang={lang}
                    onDone={() => handleNavigate("home")}
                  />
                ) : (
                  <>
                    {view === "home" && (
                      <HomeView
                        lang={lang}
                        scores={scores}
                        practiceCount={practiceCount}
                        profileName={profileName || currentUser?.display_name || ""}
                        seniorMode={seniorMode}
                        onNavigate={handleNavigate}
                        onOpenLesson={handleOpenLesson}
                      />
                    )}

                    {(view === "lesson" || view === "quiz") && (
                      <LessonView
                        lessonId={activeLessonId}
                        mode={view}
                        lang={lang}
                        onBackHome={() => handleNavigate("home")}
                        onSwitchMode={(m) => setView(m)}
                        onQuizComplete={handleQuizComplete}
                      />
                    )}

                    {view === "dashboard" && (
                      <DashboardView
                        lang={lang}
                        scores={scores}
                        practiceCount={practiceCount}
                        completedPractices={completedPractices}
                        recentHistory={recentHistory}
                        profileName={profileName}
                        currentUser={currentUser}
                        onSaveProfileName={handleSaveProfileName}
                        onNavigate={handleNavigate}
                        onOpenLesson={handleOpenLesson}
                      />
                    )}

                    {view === "account" && (
                      <AccountView
                        lang={lang}
                        currentUser={currentUser}
                        onBackHome={() => handleNavigate("home")}
                        onOpenPrivacy={() => setPrivacyOpen(true)}
                        onAuthSuccess={async (user) => {
                          setCurrentUser(user);
                          const serverProg = await fetchProgress();
                          if (serverProg) mergeServerProgress(serverProg);
                          handleNavigate("dashboard");
                        }}
                        onLoggedOut={() => {
                          setCurrentUser(null);
                          writeLatestScanSnapshot(null);
                          handleNavigate("home");
                        }}
                        onAccountDeleted={() => {
                          setCurrentUser(null);
                          writeLatestScanSnapshot(null);
                          setChatHistory([]);
                          setScores({});
                          setCompletedPractices([]);
                          setPracticeCount(0);
                          setProfileName("");
                          try {
                            [
                              "scores",
                              "silverclick_practice_done",
                              "silverclick_practice_count",
                              "silverclick_name",
                            ].forEach((k) => localStorage.removeItem(k));
                          } catch {
                            // ignore
                          }
                          handleNavigate("home");
                        }}
                      />
                    )}

                    {view === "scam" && <ScamCheckerView lang={lang} />}

                    {view === "chat" && (
                      <SilverBotView
                        lang={lang}
                        chatHistory={chatHistory}
                        onUpdateHistory={setChatHistory}
                        onOpenTranslator={() => handleNavigate("translator")}
                      />
                    )}

                    {view === "translator" && (
                      <TranslatorView lang={lang} onBackToChat={() => handleNavigate("chat")} />
                    )}

                    {view === "practice" && (
                      <PracticePhoneView
                        lang={lang}
                        completedPractices={completedPractices}
                        onCompleteActivity={handleCompletePractice}
                        onBackHome={() => handleNavigate("home")}
                      />
                    )}

                    {view === "sos" && <SosView lang={lang} />}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>

        <footer className="border-t border-slate-200/80 dark:border-slate-800 py-6 px-4 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-14 lg:mb-0 flex flex-wrap items-center justify-center gap-4 sc-text-muted">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <BrandLogo size={20} className="shrink-0" />
            <span>SilverClick · {t("sub", lang)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="font-semibold text-[#0c7c7b] dark:text-teal-400 hover:underline cursor-pointer"
          >
            {t("privacyBtn", lang)}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setDarkMode((v) => !v)}
            className="font-semibold text-[#0c7c7b] dark:text-teal-400 hover:underline cursor-pointer"
          >
            {t("darkMode", lang)}: {darkMode ? "✓" : "○"}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setHighContrast((v) => !v)}
            className="font-semibold text-[#0c7c7b] dark:text-teal-400 hover:underline cursor-pointer"
          >
            {t("contrastMode", lang)}: {highContrast ? "✓" : "○"}
          </button>
        </footer>

        <VoiceDock lang={lang} />
        <PrivacyConsentModal lang={lang} open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      </div>
    </MotionConfig>
  );
}
