import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { SCAM_COPY, t, type Lang } from "../data/i18n";
import {
  fetchRemoteCaregiverReview,
  submitRemoteCaregiverDecision,
  type RemoteCaregiverReview,
} from "../services/api";
import { Speech } from "../services/speech";
import { BrandLogo } from "./BrandLogo";

interface CaregiverReviewViewProps {
  token: string;
  lang: Lang;
  onDone: () => void;
}

export const CaregiverReviewView: React.FC<CaregiverReviewViewProps> = ({
  token,
  lang,
  onDone,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState<RemoteCaregiverReview | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchRemoteCaregiverReview(token)
      .then((rev) => {
        if (!cancelled) {
          setReview(rev);
          setNote(rev.caregiverNote || "");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t("caregiverExpired", lang));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, lang]);

  useEffect(() => {
    if (review) {
      Speech.setPage(
        `${t("caregiverPageTitle", lang)}. ${review.category}. ${review.snippet}`
      );
    } else {
      Speech.setPage(`${t("caregiverPageTitle", lang)}. ${t("caregiverPageSub", lang)}`);
    }
  }, [review, lang]);

  const handleDecision = async (decision: "safe" | "block") => {
    setSubmitting(true);
    setError("");
    try {
      const updated = await submitRemoteCaregiverDecision(token, decision, note);
      setReview(updated);
      setSavedBanner(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your decision.");
    } finally {
      setSubmitting(false);
    }
  };

  const scamCopy = SCAM_COPY[lang] || SCAM_COPY.en;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6 py-4"
    >
      <section className="rounded-3xl bg-gradient-to-br from-[#0b2a3c] to-[#0a6b69] text-white p-6 sm:p-8 shadow-md space-y-2 sc-hero-panel">
        <div className="flex items-center gap-3.5">
          <BrandLogo size={40} className="shrink-0 drop-shadow-sm" />
          <h1 className="text-2xl sm:text-3xl font-extrabold">{t("caregiverPageTitle", lang)}</h1>
        </div>
        <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed">
          {t("caregiverPageSub", lang)}
        </p>
      </section>

      {loading && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex items-center gap-3 sc-surface">
          <div className="w-6 h-6 rounded-full border-3 border-teal-200 border-t-[#0c7c7b] animate-spin shrink-0" />
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {t("caregiverLoading", lang)}
          </span>
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold text-rose-900 dark:text-rose-100">{error}</p>
              <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                {t("caregiverExpired", lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDone}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t("caregiverBackApp", lang)}</span>
          </button>
        </div>
      )}

      {review && !loading && (
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-sm space-y-5 sc-surface">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold border ${
                review.decision === "safe"
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800"
                  : review.decision === "block"
                  ? "bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800"
                  : "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800"
              }`}
            >
              {review.decision === "safe" ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : review.decision === "block" ? (
                <ShieldAlert className="w-3.5 h-3.5" />
              ) : (
                <Clock className="w-3.5 h-3.5" />
              )}
              <span>
                {review.decision === "safe"
                  ? t("familyConfirmedSafe", lang)
                  : review.decision === "block"
                  ? t("familyBlockNow", lang)
                  : t("familyPending", lang)}
              </span>
            </span>

            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums sc-text-muted">
              {review.category} · {review.riskScore}/100 (
              {scamCopy[review.riskLevel] || review.riskLevel.toUpperCase()})
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950 p-4 space-y-1.5 sc-surface-muted">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {review.familyName}
            </p>
            <p className="text-sm sm:text-base font-mono text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words">
              “{review.snippet}”
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="caregiver-note-input"
              className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              {t("familyNotePlaceholder", lang)}
            </label>
            <input
              id="caregiver-note-input"
              type="text"
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("familyNotePlaceholder", lang)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision("safe")}
              className="sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t("familyConfirmSafeBtn", lang)}</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision("block")}
              className="sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{t("familyBlockNowBtn", lang)}</span>
            </button>
            {review.decision === "block" && (
              <a
                href="tel:1930"
                className="sc-senior-target inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-400 text-slate-950 font-extrabold hover:bg-amber-300"
              >
                <PhoneCall className="w-4 h-4" />
                <span>1930</span>
              </a>
            )}
          </div>

          {savedBanner && (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-100"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t("caregiverSavedConfirm", lang)}</span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onDone}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer sc-surface"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t("caregiverBackApp", lang)}</span>
            </button>
          </div>
        </section>
      )}
    </motion.div>
  );
};
