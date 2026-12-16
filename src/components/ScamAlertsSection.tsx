import React, { useEffect, useState } from "react";
import { AlertTriangle, ShieldAlert, Info, Volume2, ShieldCheck } from "lucide-react";
import { t, type Lang } from "../data/i18n";
import { fetchScamAlerts, type ScamAlertItem } from "../services/api";
import { Speech } from "../services/speech";

const OFFLINE_FALLBACK_ALERT: ScamAlertItem = {
  id: "offline-1930-rule",
  severity: "critical",
  category: "Cyber Safety Rule",
  title: "Never Share OTP, UPI PIN, or Screen Access",
  summary:
    "Banks, police, and electricity boards never ask for your 6-digit OTP, UPI PIN, or AnyDesk access over calls or SMS links.",
  redFlag: "Urgent threats to block your bank account or SIM today.",
  actionTip: "Cut the call immediately and dial India Helpline 1930.",
  source: "Cyber Crime Helpline 1930 Advisory",
  verifiedDate: "Verified 2026 Advisory",
};

interface ScamAlertsSectionProps {
  lang: Lang;
  compact?: boolean;
  onOpenScamChecker?: () => void;
}

export const ScamAlertsSection: React.FC<ScamAlertsSectionProps> = ({
  lang,
  compact = false,
  onOpenScamChecker,
}) => {
  const [alerts, setAlerts] = useState<ScamAlertItem[]>([OFFLINE_FALLBACK_ALERT]);

  useEffect(() => {
    let active = true;
    fetchScamAlerts(lang).then((list) => {
      if (active && list.length > 0) {
        setAlerts(list);
      }
    });
    return () => {
      active = false;
    };
  }, [lang]);

  const items = compact ? alerts.slice(0, 2) : alerts;

  const severityStyles = (sev: ScamAlertItem["severity"]) => {
    if (sev === "critical") {
      return {
        border: "border-rose-300 dark:border-rose-800",
        surface: "bg-rose-50/60 dark:bg-rose-950/35",
        icon: <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />,
        labelColor: "text-rose-800 dark:text-rose-200",
      };
    }
    if (sev === "high") {
      return {
        border: "border-amber-300 dark:border-amber-800",
        surface: "bg-amber-50/60 dark:bg-amber-950/35",
        icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />,
        labelColor: "text-amber-900 dark:text-amber-200",
      };
    }
    return {
      border: "border-teal-200 dark:border-teal-800",
      surface: "bg-teal-50/50 dark:bg-teal-950/35",
      icon: <Info className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400 shrink-0" />,
      labelColor: "text-[#09595a] dark:text-teal-200",
    };
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{t("alertsTitle", lang)}</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">
            {t("alertsSub", lang)}
          </p>
        </div>

        {onOpenScamChecker && (
          <button
            type="button"
            onClick={onOpenScamChecker}
            className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0c7c7b] text-white text-sm font-bold hover:bg-[#09595a] transition-colors cursor-pointer sc-btn-primary whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t("scam", lang)}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((alert) => {
          const st = severityStyles(alert.severity);
          const speakText = `${alert.title}. ${alert.summary} ${t("alertsRedFlag", lang)}: ${alert.redFlag}. ${t("alertsAction", lang)}: ${alert.actionTip}`;
          return (
            <article
              key={alert.id}
              className={`rounded-2xl border ${st.border} ${st.surface} p-5 flex flex-col justify-between gap-3 shadow-sm sc-surface`}
            >
              <div className="space-y-2">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5">{st.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-extrabold uppercase tracking-wider ${st.labelColor}`}>
                      {alert.category} · {alert.verifiedDate}
                    </p>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 leading-snug">
                      {alert.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed sc-text-muted">
                  {alert.summary}
                </p>

                <div className="rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-3 space-y-1 text-xs sm:text-sm sc-surface">
                  <p className="text-slate-800 dark:text-slate-100">
                    <strong className="text-rose-700 dark:text-rose-400">{t("alertsRedFlag", lang)}:</strong>{" "}
                    {alert.redFlag}
                  </p>
                  <p className="text-slate-800 dark:text-slate-100">
                    <strong className="text-[#09595a] dark:text-teal-400">{t("alertsAction", lang)}:</strong>{" "}
                    {alert.actionTip}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400 sc-text-muted">
                  {t("alertsSource", lang)}: {alert.source}
                </span>

                <button
                  type="button"
                  onClick={() => Speech.speak(speakText)}
                  className="sc-senior-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer sc-surface whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#0c7c7b] dark:text-teal-400" />
                  <span>{t("alertsRead", lang)}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
