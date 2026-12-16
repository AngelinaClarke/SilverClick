import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Download, Lock, LogOut, Trash2, UserCheck, AlertTriangle } from "lucide-react";
import { t, type Lang } from "../data/i18n";
import {
  deleteAccountRequest,
  exportAccountJson,
  loginAccount,
  logoutAccount,
  registerAccount,
  triggerFileDownload,
  type AccountUser,
} from "../services/api";
import { Speech } from "../services/speech";

interface AccountViewProps {
  lang: Lang;
  currentUser: AccountUser | null;
  onBackHome: () => void;
  onAuthSuccess: (user: AccountUser) => Promise<void>;
  onLoggedOut: () => void;
  onAccountDeleted: () => void;
  onOpenPrivacy?: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  lang,
  currentUser,
  onBackHome,
  onAuthSuccess,
  onLoggedOut,
  onAccountDeleted,
  onOpenPrivacy,
}) => {
  const [regName, setRegName] = useState("");
  const [regUser, setRegUser] = useState("");
  const [regPass, setRegPass] = useState("");
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [deletePass, setDeletePass] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const summary = currentUser
      ? `${t("accTitle", lang)}. ${t("signedAs", lang)} ${currentUser.display_name}.`
      : `${t("accTitle", lang)}. ${t("createAcc", lang)}. ${t("accHint", lang)}`;
    Speech.setPage(summary);
  }, [lang, currentUser]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(t("wait", lang));
    setBusy(true);
    try {
      const user = await registerAccount(regName.trim(), regUser.trim(), regPass);
      await onAuthSuccess(user);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(t("wait", lang));
    setBusy(true);
    try {
      const user = await loginAccount(loginUser.trim(), loginPass);
      await onAuthSuccess(user);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    await logoutAccount();
    setBusy(false);
    onLoggedOut();
  };

  const handleExport = async () => {
    setMsg("");
    try {
      const data = await exportAccountJson();
      triggerFileDownload(
        "silverclick-account-export.json",
        JSON.stringify(data, null, 2),
        "application/json;charset=utf-8"
      );
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Export failed");
    }
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletePass) {
      setMsg(t("deletePassword", lang));
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    setMsg(t("wait", lang));
    try {
      await deleteAccountRequest(deletePass);
      onAccountDeleted();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0c7c7b] dark:text-teal-300 hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t("home", lang)}</span>
      </button>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">{t("accTitle", lang)}</h1>

      {currentUser ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4 sc-surface">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#0c7c7b] dark:text-teal-300 flex items-center justify-center sc-surface-muted">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 sc-text-muted">
                  {t("signedAs", lang)}
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {currentUser.display_name}{" "}
                  <span className="text-sm font-normal text-slate-500 dark:text-slate-400 sc-text-muted">
                    @{currentUser.username}
                  </span>
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleExport}
                className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
              >
                <Download className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                <span>{t("exportData", lang)}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={busy}
                className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
              >
                <LogOut className="w-4 h-4" />
                <span>{t("signOut", lang)}</span>
              </button>

              {onOpenPrivacy && (
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
                >
                  <Lock className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
                  <span>{t("privacyBtn", lang)}</span>
                </button>
              )}
            </div>
          </div>

          <form
            onSubmit={handleDelete}
            className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/30 p-6 space-y-4 sc-surface"
          >
            <h3 className="text-lg font-bold text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>{t("deleteAccount", lang)}</span>
            </h3>
            <p className="text-sm text-rose-900/90 dark:text-rose-200/90 sc-text-muted">{t("deleteWarning", lang)}</p>

            <div>
              <label htmlFor="delete-pass" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t("deletePassword", lang)}
              </label>
              <input
                id="delete-pass"
                type="password"
                maxLength={128}
                autoComplete="current-password"
                value={deletePass}
                onChange={(e) => {
                  setDeletePass(e.target.value);
                  setConfirmDelete(false);
                }}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="sc-senior-target inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{confirmDelete ? t("deleteConfirm", lang) : t("deleteAccount", lang)}</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleRegister}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4 sc-surface"
          >
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("createAcc", lang)}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 sc-text-muted">{t("accHint", lang)}</p>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t("nameL", lang)}
              </label>
              <input
                id="reg-name"
                maxLength={40}
                autoComplete="name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                required
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="reg-user" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t("userL", lang)}
              </label>
              <input
                id="reg-user"
                maxLength={30}
                autoComplete="username"
                value={regUser}
                onChange={(e) => setRegUser(e.target.value)}
                required
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="reg-pass" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t("passL", lang)}
              </label>
              <input
                id="reg-pass"
                type="password"
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                required
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="sc-senior-target w-full py-3 rounded-xl bg-[#0c7c7b] text-white font-bold hover:bg-[#09595a] cursor-pointer sc-btn-primary"
            >
              {t("createBtn", lang)}
            </button>
          </form>

          <form
            onSubmit={handleLogin}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4 sc-surface"
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("haveAcc", lang)}</h2>

            <div>
              <label htmlFor="login-user" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t("userL", lang)}
              </label>
              <input
                id="login-user"
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="login-pass" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t("passL", lang)}
              </label>
              <input
                id="login-pass"
                type="password"
                autoComplete="current-password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="sc-senior-target w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-900 dark:bg-slate-800 text-white font-bold hover:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
            >
              {t("signIn", lang)}
            </button>
          </form>
        </div>
      )}

      {!currentUser && onOpenPrivacy && (
        <div className="flex justify-start">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="sc-senior-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer sc-surface"
          >
            <Lock className="w-4 h-4 text-[#0c7c7b] dark:text-teal-400" />
            <span>{t("privacyBtn", lang)}</span>
          </button>
        </div>
      )}

      {msg && (
        <p role="status" className="text-sm font-bold text-rose-600 dark:text-rose-400">
          {msg}
        </p>
      )}
    </motion.div>
  );
};
