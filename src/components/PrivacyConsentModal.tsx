import React, { useEffect, useState } from "react";
import { CheckCircle2, Download, Lock, ShieldCheck, X } from "lucide-react";
import { t, type Lang } from "../data/i18n";
import { fetchConsent, readCachedConsent, saveConsent, type ConsentSettings } from "../services/api";
import {
  prewarmOfflineRegionalPack,
  readOfflinePackStatus,
  type OfflinePackStatus,
} from "../utils/offlineCache";

interface PrivacyConsentModalProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}

export const PrivacyConsentModal: React.FC<PrivacyConsentModalProps> = ({
  lang,
  open,
  onClose,
}) => {
  const [consent, setConsent] = useState<ConsentSettings>(() => readCachedConsent());
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [offlinePack, setOfflinePack] = useState<OfflinePackStatus>(() => readOfflinePackStatus());
  const [cachingOffline, setCachingOffline] = useState(false);
  const [offlineError, setOfflineError] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSavedNotice(false);
    fetchConsent().then((c) => setConsent(c));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const updated = await saveConsent(consent);
    setConsent(updated);
    setSaving(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto sc-surface">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-[#0c7c7b] dark:text-teal-400 flex items-center justify-center shrink-0 sc-surface-muted">
              <Lock className="w-5 h-5" />
            </span>
            <h2 id="privacy-modal-title" className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {t("privacyTitle", lang)}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("privacyClose", lang)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer sc-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed sc-text-muted">
          {t("privacyIntro", lang)}
        </p>

        {/* Localized plain-language data handling guarantee */}
        <div className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/35 p-4 space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 sc-surface-muted">
          <p className="font-bold flex items-center gap-1.5 text-[#09595a] dark:text-teal-300">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t("privacyCommitmentsTitle", lang)}</span>
          </p>
          <p>• {t("privacyCommit1", lang)}</p>
          <p>• {t("privacyCommit2", lang)}</p>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 cursor-pointer sc-surface-muted">
            <input
              type="checkbox"
              checked={consent.analyticsOptIn}
              onChange={(e) =>
                setConsent((prev) => ({ ...prev, analyticsOptIn: e.target.checked }))
              }
              className="mt-1 w-5 h-5 accent-[#0c7c7b] shrink-0"
            />
            <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              {t("privacyOptSync", lang)}
            </span>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 cursor-pointer sc-surface-muted">
            <input
              type="checkbox"
              checked={consent.voiceAiOptIn}
              onChange={(e) =>
                setConsent((prev) => ({ ...prev, voiceAiOptIn: e.target.checked }))
              }
              className="mt-1 w-5 h-5 accent-[#0c7c7b] shrink-0"
            />
            <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              {t("privacyOptVoice", lang)}
            </span>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 cursor-pointer sc-surface-muted">
            <input
              type="checkbox"
              checked={consent.remoteLookupOptIn}
              onChange={(e) =>
                setConsent((prev) => ({ ...prev, remoteLookupOptIn: e.target.checked }))
              }
              className="mt-1 w-5 h-5 accent-[#0c7c7b] shrink-0"
            />
            <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              {t("privacyOptUrl", lang)}
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="sc-senior-target px-5 py-3 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] disabled:opacity-50 cursor-pointer sc-btn-primary whitespace-nowrap shrink-0"
              >
                {t("privacySave", lang)}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="sc-senior-target px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface whitespace-nowrap shrink-0"
              >
                {t("privacyClose", lang)}
              </button>
            </div>

            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t("privacySaved", lang)}</span>
              </span>
            )}
          </div>
        </form>

        {/* Offline Regional OCR & Font Pre-Caching */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/75 dark:bg-slate-800/60 p-4 space-y-2.5 sc-surface-muted">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                {t("offlinePackTitle", lang)}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
                {t("offlinePackSub", lang)}
              </p>
            </div>
            {offlinePack.ready && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-200 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t("offlinePackReady", lang)}</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={cachingOffline}
              onClick={async () => {
                setCachingOffline(true);
                setOfflineError(false);
                try {
                  const res = await prewarmOfflineRegionalPack(["en", "kn", "ta", "hi"]);
                  setOfflinePack(res.status);
                  if (!res.allSucceeded && !res.status.ready) {
                    setOfflineError(true);
                  }
                } catch {
                  setOfflineError(true);
                } finally {
                  setCachingOffline(false);
                }
              }}
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-bold text-[#09595a] dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer sc-surface"
            >
              <Download className="w-4 h-4" />
              <span>
                {cachingOffline ? t("offlinePackDownloading", lang) : t("offlinePackBtn", lang)}
              </span>
            </button>
            {offlineError && (
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                {t("offlinePackFailed", lang)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
