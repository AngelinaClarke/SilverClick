import React from "react";
import {
  Home,
  BookOpen,
  Smartphone,
  ShieldAlert,
  Bot,
  PhoneCall,
  UserCheck,
  Contrast,
  Accessibility,
  Minus,
  Plus,
  Moon,
  Sun,
  ZapOff,
} from "lucide-react";
import { READ_ALOUD_LANGUAGES, t, type Lang } from "../data/i18n";
import { PWAInstallButton } from "./PWAControls";
import { BrandLogo } from "./BrandLogo";

export type ViewId =
  | "home"
  | "lesson"
  | "quiz"
  | "dashboard"
  | "account"
  | "scam"
  | "chat"
  | "translator"
  | "practice"
  | "sos";

interface NavbarProps {
  currentView: ViewId;
  lang: Lang;
  readLang?: string;
  seniorMode: boolean;
  highContrast: boolean;
  darkMode: boolean;
  reducedMotion: boolean;
  fontSize: number;
  userNameDisplay: string;
  onNavigate: (view: ViewId, scrollToLessons?: boolean) => void;
  onChangeLang: (lang: string) => void;
  onToggleSenior: () => void;
  onToggleContrast: () => void;
  onToggleDarkMode: () => void;
  onToggleReducedMotion: () => void;
  onChangeFontSize: (delta: number) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  lang,
  readLang = "auto",
  seniorMode,
  highContrast,
  darkMode,
  reducedMotion,
  fontSize,
  userNameDisplay,
  onNavigate,
  onChangeLang,
  onToggleSenior,
  onToggleContrast,
  onToggleDarkMode,
  onToggleReducedMotion,
  onChangeFontSize,
}) => {
  const isActive = (views: ViewId[]) => views.includes(currentView);

  const mobileItems: Array<{ id: ViewId; label: string; icon: React.ReactNode; scrollLessons?: boolean }> =
    seniorMode
      ? [
          { id: "home", label: t("nHome", lang), icon: <Home className="w-5 h-5" /> },
          { id: "practice", label: t("nPractice", lang), icon: <Smartphone className="w-5 h-5" /> },
          { id: "scam", label: t("nScam", lang), icon: <ShieldAlert className="w-5 h-5" /> },
          { id: "sos", label: t("nSos", lang), icon: <PhoneCall className="w-5 h-5" /> },
        ]
      : [
          { id: "home", label: t("nHome", lang), icon: <Home className="w-5 h-5" /> },
          { id: "lesson", label: t("nLearn", lang), icon: <BookOpen className="w-5 h-5" />, scrollLessons: true },
          { id: "practice", label: t("nPractice", lang), icon: <Smartphone className="w-5 h-5" /> },
          { id: "scam", label: t("nScam", lang), icon: <ShieldAlert className="w-5 h-5" /> },
          { id: "chat", label: t("nHelper", lang), icon: <Bot className="w-5 h-5" /> },
          { id: "sos", label: t("nSos", lang), icon: <PhoneCall className="w-5 h-5" /> },
        ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-slate-900 focus:text-white"
      >
        {t("skipToContent", lang)}
      </a>

      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sc-surface transition-colors">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Custom Brand Emblem + Text Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#0f2437] dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
          >
            <BrandLogo size={34} className="shrink-0 drop-shadow-xs" />
            <span>SilverClick</span>
          </button>

          {/* Zone 2: Single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === "home"
                  ? "border-[#0c7c7b] text-[#0c7c7b] dark:border-teal-400 dark:text-teal-300"
                  : "border-transparent hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t("nHome", lang)}
            </button>

            {!seniorMode && (
              <button
                type="button"
                onClick={() => onNavigate("home", true)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive(["lesson", "quiz"])
                    ? "border-[#0c7c7b] text-[#0c7c7b] dark:border-teal-400 dark:text-teal-300"
                    : "border-transparent hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {t("nLearn", lang)}
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate("practice")}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === "practice"
                  ? "border-[#0c7c7b] text-[#0c7c7b] dark:border-teal-400 dark:text-teal-300"
                  : "border-transparent hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t("practice", lang)}
            </button>

            <button
              type="button"
              onClick={() => onNavigate("scam")}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === "scam"
                  ? "border-[#0c7c7b] text-[#0c7c7b] dark:border-teal-400 dark:text-teal-300"
                  : "border-transparent hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t("scam", lang)}
            </button>

            {!seniorMode && (
              <button
                type="button"
                onClick={() => onNavigate("chat")}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive(["chat", "translator"])
                    ? "border-[#0c7c7b] text-[#0c7c7b] dark:border-teal-400 dark:text-teal-300"
                    : "border-transparent hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {t("helper", lang)}
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                isActive(["dashboard", "account"])
                  ? "border-[#0c7c7b] text-[#0c7c7b] dark:border-teal-400 dark:text-teal-300"
                  : "border-transparent hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t("myDash", lang)}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("sos")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t("nSos", lang)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dedicated Accessibility & Language Utility Strip */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 sc-surface-muted transition-colors">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden sc-surface">
                <button
                  type="button"
                  onClick={() => onChangeFontSize(-2)}
                  disabled={fontSize <= 16}
                  aria-label={t("decreaseFont", lang)}
                  className="px-2.5 py-1.5 min-h-[38px] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                  <span>A</span>
                </button>
                <span className="px-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-300 border-x border-slate-200 dark:border-slate-700">
                  {fontSize}px
                </span>
                <button
                  type="button"
                  onClick={() => onChangeFontSize(2)}
                  disabled={fontSize >= 28}
                  aria-label={t("increaseFont", lang)}
                  className="px-2.5 py-1.5 min-h-[38px] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>A</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-pressed={darkMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  darkMode
                    ? "bg-slate-800 text-amber-300 border-slate-600 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100 sc-surface"
                }`}
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{t("darkMode", lang)}</span>
              </button>

              <button
                type="button"
                onClick={onToggleContrast}
                aria-pressed={highContrast}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  highContrast
                    ? "bg-amber-400 text-slate-950 border-amber-500 sc-btn-primary shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 sc-surface"
                }`}
              >
                <Contrast className="w-4 h-4" />
                <span>{t("contrastMode", lang)}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSenior}
                aria-pressed={seniorMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  seniorMode
                    ? "bg-[#0c7c7b] text-white border-[#09595a] shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 sc-surface"
                }`}
              >
                <Accessibility className="w-4 h-4" />
                <span>{t("seniorMode", lang)}</span>
              </button>

              <button
                type="button"
                onClick={onToggleReducedMotion}
                aria-pressed={reducedMotion}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  reducedMotion
                    ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 sc-surface"
                }`}
              >
                <ZapOff className="w-4 h-4" />
                <span className="hidden sm:inline">{t("reducedMotion", lang)}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <PWAInstallButton lang={lang} />
              <label htmlFor="lang-select" className="sr-only">
                {t("langL", lang)}
              </label>
              <select
                id="lang-select"
                data-no-translate="true"
                value={
                  readLang &&
                  readLang !== "auto" &&
                  !["en", "kn", "ta", "hi"].includes(readLang.split(/[-_]/)[0].toLowerCase())
                    ? readLang
                    : lang
                }
                onChange={(e) => onChangeLang(e.target.value)}
                className="min-h-[38px] max-w-[175px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer sc-surface"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ</option>
                <option value="ta">தமிழ்</option>
                <option value="hi">हिन्दी</option>
                {READ_ALOUD_LANGUAGES.filter(
                  (opt) => !["en", "kn", "ta", "hi"].includes(opt.code.split("-")[0].toLowerCase())
                ).map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onNavigate(userNameDisplay ? "dashboard" : "account")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-100 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer sc-surface"
              >
                <UserCheck className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                <span className="truncate max-w-[120px]">
                  {userNameDisplay || t("account", lang)}
                </span>
              </button>
            </div>
          </div>
      </div>

      {/* Mobile Bottom Navigation Bar (<= 56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-1 sc-surface"
      >
        {mobileItems.map((item) => {
          const active =
            item.id === "lesson"
              ? isActive(["lesson", "quiz"])
              : item.id === "chat"
              ? isActive(["chat", "translator"])
              : currentView === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id, item.scrollLessons)}
              aria-current={active ? "page" : undefined}
              className={`flex-1 h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer min-w-0 ${
                active
                  ? "text-[#0c7c7b] dark:text-teal-400"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white sc-text-muted"
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
