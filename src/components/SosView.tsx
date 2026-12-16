import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  MessageSquare,
  Pencil,
  PhoneCall,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  Volume2,
} from "lucide-react";
import { t, type Lang } from "../data/i18n";
import { Speech } from "../services/speech";
import { WhatsAppLogo } from "./WhatsAppLogo";
import {
  fetchRemoteCaregiverStatuses,
  readCachedConsent,
  readLatestScanSnapshot,
} from "../services/api";
import {
  MAX_FAMILY_MEMBERS,
  addTrustedFamilyMember,
  applyRemoteCaregiverStatuses,
  buildEmergency1930Script,
  buildSmsShareUrl,
  buildSosFamilyText,
  buildWhatsAppShareUrl,
  readFamilyCheckIns,
  readTrustedFamilyList,
  removeTrustedFamilyMember,
  updateFamilyCheckInDecision,
  updateTrustedFamilyMember,
  type FamilyAlertCheckIn,
  type FamilyValidationError,
  type TrustedFamilyContact,
} from "../utils/familyContact";

interface SosViewProps {
  lang: Lang;
}

export const SosView: React.FC<SosViewProps> = ({ lang }) => {
  const steps = [1, 2, 3, 4, 5].map((i) => t(`s${i}`, lang));
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const [familyList, setFamilyList] = useState<TrustedFamilyContact[]>(() => readTrustedFamilyList());
  const [formOpen, setFormOpen] = useState<boolean>(() => readTrustedFamilyList().length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [famName, setFamName] = useState("");
  const [famRelation, setFamRelation] = useState("");
  const [famPhone, setFamPhone] = useState("");
  const [famError, setFamError] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [scriptCopied, setScriptCopied] = useState(false);
  const [checkIns, setCheckIns] = useState<FamilyAlertCheckIn[]>(() => readFamilyCheckIns());

  useEffect(() => {
    Speech.setPage(steps.join(" "));
  }, [lang]);

  useEffect(() => {
    const ids = checkIns.map((c) => c.reviewId).filter((id): id is string => Boolean(id));
    if (!ids.length) return;
    fetchRemoteCaregiverStatuses(ids).then((statuses) => {
      if (statuses.length) {
        setCheckIns(applyRemoteCaregiverStatuses(statuses));
      }
    });
  }, []);

  const mapFamilyError = (err: FamilyValidationError): string => {
    if (err === "duplicate_phone") return t("familyDuplicateError", lang);
    if (err === "limit_reached") return t("familyLimitNote", lang);
    return t("familyInvalidError", lang);
  };

  const openAddForm = () => {
    setEditingId(null);
    setFamName("");
    setFamRelation("");
    setFamPhone("");
    setFamError("");
    setFormOpen(true);
  };

  const openEditForm = (member: TrustedFamilyContact) => {
    setEditingId(member.id || null);
    setFamName(member.name);
    setFamRelation(member.relation || "");
    setFamPhone(member.phone);
    setFamError("");
    setFormOpen(true);
  };

  const handleSaveFamily = (e: React.FormEvent) => {
    e.preventDefault();
    setFamError("");
    const outcome = editingId
      ? updateTrustedFamilyMember(editingId, {
          name: famName,
          phone: famPhone,
          relation: famRelation,
        })
      : addTrustedFamilyMember({
          name: famName,
          phone: famPhone,
          relation: famRelation,
        });

    if (!outcome.ok) {
      setFamError(mapFamilyError(outcome.error));
      return;
    }

    setFamilyList(outcome.list);
    setEditingId(null);
    setFamName("");
    setFamRelation("");
    setFamPhone("");
    setFormOpen(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleRemoveFamily = (id?: string) => {
    if (!id) return;
    const next = removeTrustedFamilyMember(id);
    setFamilyList(next);
    if (editingId === id) {
      setEditingId(null);
      setFamName("");
      setFamRelation("");
      setFamPhone("");
    }
    if (next.length === 0) {
      setFormOpen(true);
    }
  };

  const doneCount = steps.filter((_, idx) => !!checked[idx]).length;
  const activeAlerts = checkIns.filter((c) => c.decision === "block" || c.decision === "pending");
  const latestSnapshot = readLatestScanSnapshot();
  const latestSuspiciousSummary =
    activeAlerts[0]?.snippet || latestSnapshot?.input_preview || "";
  const script1930 = buildEmergency1930Script(lang, latestSuspiciousSummary);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <section className="rounded-3xl bg-gradient-to-br from-rose-700 to-rose-900 text-white p-6 sm:p-8 shadow-md space-y-2 sc-hero-panel">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-amber-300 shrink-0" />
          <h1 className="text-2xl sm:text-3xl font-extrabold">{t("sosTitle", lang)}</h1>
        </div>
        <p className="text-xs sm:text-sm text-rose-100 flex items-center gap-1.5 pt-1">
          <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{t("offlineSosReady", lang)}</span>
        </p>
      </section>

      <a
        href="tel:1930"
        className="sc-senior-target w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-rose-600 text-white text-xl font-extrabold hover:bg-rose-700 transition-colors shadow-md"
      >
        <PhoneCall className="w-6 h-6" />
        <span>{t("callBtn", lang)}</span>
      </a>

      {/* Trusted Family Contacts — One-Tap Offline Call & Alert */}
      <section className="rounded-3xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/35 p-5 sm:p-6 shadow-sm space-y-4 sc-surface">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400" />
              <span>
                {t("familyCardTitle", lang)}
                {familyList.length > 0 ? ` (${familyList.length}/${MAX_FAMILY_MEMBERS})` : ""}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
              {t("familyCardSub", lang)}
            </p>
          </div>
          {!formOpen && familyList.length < MAX_FAMILY_MEMBERS && (
            <button
              type="button"
              onClick={openAddForm}
              className="sc-senior-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0c7c7b] text-white text-xs sm:text-sm font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
            >
              <Plus className="w-4 h-4" />
              <span>{t("familyAddBtn", lang)}</span>
            </button>
          )}
        </div>

        {familyList.length > 0 && (
          <div className="space-y-3">
            {familyList.map((member, idx) => {
              const memberAlertText = buildSosFamilyText(lang, member.name);
              return (
                <div
                  key={member.id || `${member.name}-${idx}`}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-3 sc-surface"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-extrabold text-base text-slate-900 dark:text-white">
                          {member.name || t("familyCardTitle", lang)}
                        </p>
                        {member.relation && (
                          <span className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {member.relation}
                          </span>
                        )}
                        {idx === 0 && familyList.length > 1 && (
                          <span className="px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-bold text-[#09595a] dark:text-teal-300">
                            {t("familyPrimaryBadge", lang)}
                          </span>
                        )}
                      </div>
                      {member.phone && (
                        <p className="text-sm font-mono text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
                          {member.phone}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(member)}
                        aria-label={`${t("editBtn", lang)} ${member.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer sc-surface"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>{t("editBtn", lang)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFamily(member.id)}
                        aria-label={`${t("familyRemoveBtn", lang)} ${member.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t("familyRemoveBtn", lang)}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {member.phone && (
                      <a
                        href={`tel:${member.phone.replace(/[^\d+]/g, "")}`}
                        className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>
                          {t("familyCall", lang)} {member.name || ""}
                        </span>
                      </a>
                    )}
                    <a
                      href={buildWhatsAppShareUrl(member.phone, memberAlertText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
                    >
                      <WhatsAppLogo variant="raw" className="w-4 h-4 shrink-0" />
                      <span>{t("familyWa", lang)}</span>
                    </a>
                    <a
                      href={buildSmsShareUrl(member.phone, memberAlertText)}
                      className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{t("familySms", lang)}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSaveFamily}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 p-4 space-y-3 sc-surface"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="sos-fam-name" className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {t("familyNameL", lang)}
                </label>
                <input
                  id="sos-fam-name"
                  value={famName}
                  onChange={(e) => {
                    setFamName(e.target.value);
                    if (famError) setFamError("");
                  }}
                  placeholder={t("familyNameL", lang)}
                  maxLength={50}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="sos-fam-relation" className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {t("familyRelationL", lang)}
                </label>
                <input
                  id="sos-fam-relation"
                  value={famRelation}
                  onChange={(e) => setFamRelation(e.target.value)}
                  placeholder="Son / Daughter / Spouse"
                  maxLength={30}
                  list="sos-family-relations"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
                <datalist id="sos-family-relations">
                  <option value="Son" />
                  <option value="Daughter" />
                  <option value="Spouse" />
                  <option value="Sibling" />
                  <option value="Caregiver" />
                </datalist>
              </div>
              <div>
                <label htmlFor="sos-fam-phone" className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {t("familyPhoneL", lang)}
                </label>
                <input
                  id="sos-fam-phone"
                  value={famPhone}
                  onChange={(e) => {
                    setFamPhone(e.target.value);
                    if (famError) setFamError("");
                  }}
                  placeholder="+91 98XXXXXXXX"
                  maxLength={24}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {famError && (
              <p
                role="alert"
                className="text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl px-3 py-2"
              >
                {famError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="sc-senior-target inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
              >
                <Save className="w-4 h-4" />
                <span>{t("familySave", lang)}</span>
              </button>
              {familyList.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                    setFamError("");
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
                >
                  {t("cancelBtn", lang)}
                </button>
              )}
            </div>
          </form>
        )}

        {savedNotice && (
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t("familySaved", lang)}</span>
          </p>
        )}
      </section>

      {activeAlerts.length > 0 && (
        <section className="rounded-3xl border border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35 p-5 space-y-3 sc-surface">
          <h2 className="text-base sm:text-lg font-extrabold text-rose-900 dark:text-rose-100 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{t("familyLoopTitle", lang)}</span>
          </h2>
          <div className="space-y-2.5">
            {activeAlerts.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 p-3.5 space-y-2 sc-surface"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className={item.decision === "block" ? "text-rose-700 dark:text-rose-300" : "text-amber-800 dark:text-amber-300"}>
                    {item.decision === "block" ? t("familyBlockNow", lang) : t("familyPending", lang)}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.category} · {item.riskScore}/100
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 break-words">
                  “{item.snippet}”
                </p>
                {item.decision === "pending" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckIns(updateFamilyCheckInDecision(item.id, "safe"))}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      {t("familyConfirmSafeBtn", lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckIns(updateFamilyCheckInDecision(item.id, "block"))}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                    >
                      {t("familyBlockNowBtn", lang)}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick-Lock Progress & 5-Step Emergency Checklist */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            {t("sosChecklistProgress", lang)}
          </span>
          <span className="px-3 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs sm:text-sm font-extrabold text-rose-800 dark:text-rose-200 tabular-nums">
            {doneCount} / {steps.length}
          </span>
        </div>

        <ol className="space-y-3">
          {steps.map((stepText, idx) => {
            const isDone = !!checked[idx];
            return (
              <li key={idx}>
                <button
                  type="button"
                  aria-pressed={isDone}
                  onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className={`sc-senior-target w-full text-left rounded-2xl border p-4 sm:p-5 flex items-center gap-4 transition-all cursor-pointer ${
                    isDone
                      ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 sc-surface-muted"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-rose-300 shadow-sm sc-surface"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                      isDone ? "bg-emerald-600 text-white" : "bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200"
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
      </div>

      {/* Digital Quick-Lock Guidance + 1930 Call Script */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5 sc-surface">
        <div className="space-y-2.5">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Lock className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{t("sosQuickFreezeTitle", lang)}</span>
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 sc-text-muted">
            <li className="flex items-start gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 sc-surface-muted">
              <span className="font-extrabold text-rose-600 dark:text-rose-400">1.</span>
              <span>{t("sosQuickFreezeBank", lang)}</span>
            </li>
            <li className="flex items-start gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 sc-surface-muted">
              <span className="font-extrabold text-rose-600 dark:text-rose-400">2.</span>
              <span>{t("sosQuickFreezeUpi", lang)}</span>
            </li>
            <li className="flex items-start gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 sc-surface-muted">
              <span className="font-extrabold text-rose-600 dark:text-rose-400">3.</span>
              <span>{t("sosQuickFreezeApps", lang)}</span>
            </li>
          </ul>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0c7c7b] dark:text-teal-400 shrink-0" />
              <span>{t("sos1930ScriptTitle", lang)}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 sc-text-muted">
              {t("sos1930ScriptSub", lang)}
            </p>
          </div>

          <pre className="whitespace-pre-wrap break-words rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/35 p-4 text-xs sm:text-sm font-sans leading-relaxed text-slate-900 dark:text-slate-100 sc-surface-muted">
            {script1930}
          </pre>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                Speech.speak(script1930, {
                  allowAiVoice: readCachedConsent().voiceAiOptIn,
                })
              }
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer sc-surface"
            >
              <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
              <span>{t("sosReadScript", lang)}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(script1930);
                  setScriptCopied(true);
                  setTimeout(() => setScriptCopied(false), 2200);
                } catch {
                  // ignore clipboard unavailable
                }
              }}
              className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0c7c7b] text-white text-sm font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
            >
              {scriptCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{scriptCopied ? t("sosScriptCopied", lang) : t("sosCopyScript", lang)}</span>
            </button>
          </div>
        </div>
      </section>

      <a
        href="https://cybercrime.gov.in"
        target="_blank"
        rel="noopener noreferrer"
        className="sc-senior-target w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-sky-700 text-white font-bold hover:bg-sky-800 transition-colors shadow-sm"
      >
        <span>{t("webBtn", lang)}</span>
        <ExternalLink className="w-4 h-4" />
      </a>

      <p className="text-sm text-slate-600 dark:text-slate-300 sc-text-muted">{t("sosNote", lang)}</p>

      <button
        type="button"
        onClick={() => Speech.playPage()}
        className="sc-senior-target inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 cursor-pointer sc-surface"
      >
        <Volume2 className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
        <span>{t("read", lang)}</span>
      </button>
    </motion.div>
  );
};
