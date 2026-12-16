import React, { useState } from "react";
import { Download, PhoneCall, Share, Smartphone, WifiOff, X } from "lucide-react";
import { t, type Lang } from "../data/i18n";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWA";

export const PWAInstallButton: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { canPromptInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (canPromptInstall) {
      const ok = await promptInstall();
      if (!ok) setShowGuide(true);
    } else {
      setShowGuide((prev) => !prev);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-[#09595a] dark:text-teal-200 font-semibold hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer sc-surface"
      >
        <Download className="w-4 h-4" />
        <span>{t("pwaInstallBtn", lang)}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-label={t("pwaInstallBtn", lang)}
          className="fixed sm:absolute right-4 sm:right-0 top-20 sm:top-11 z-50 w-[min(92vw,320px)] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xl text-slate-800 dark:text-slate-100 space-y-2.5 sc-surface"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <Smartphone className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
              <span>{t("pwaGuideTitle", lang)}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label={t("privacyClose", lang)}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 sc-text-muted">
            {isIOS ? (
              <span className="inline-flex items-center gap-1 flex-wrap">
                <Share className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400 inline" />
                {t("pwaGuideIos", lang)}
              </span>
            ) : (
              t("pwaGuideBrowser", lang)
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export const OfflineSosBanner: React.FC<{
  lang: Lang;
  onOpenSos: () => void;
}> = ({ lang, onOpenSos }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-amber-100 dark:bg-amber-950/70 border-b border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 px-4 py-2.5 text-xs sm:text-sm"
    >
      <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <WifiOff className="w-4 h-4 text-amber-800 dark:text-amber-300 shrink-0" />
          <span>{t("offlineBannerText", lang)}</span>
        </div>
        <button
          type="button"
          onClick={onOpenSos}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer whitespace-nowrap shrink-0"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>{t("offlineOpenSos", lang)}</span>
        </button>
      </div>
    </div>
  );
};
