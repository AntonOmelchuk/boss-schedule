import "./settings.css";

import { ArrowLeft, ChartNoAxesCombined, ChevronRight, Settings, ShieldCheck, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useMatch } from "react-router-dom";

import { beginDiscordLogin, hasProfileIdentity } from "../../constants/auth";
import { canAccessAdmin } from "../../constants/roles";
import { useIsPWA } from "../../hooks/useIsPWA";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import { partyLink } from "../../utils/partyLink";
import ProfileIdentityForm from "../FormControls/ProfileIdentityForm";
import AlertsSlider from "./AlertsSlider";
import AppUpdates from "./AppUpdates";
import ContentBadgeToggle from "./ContentBadgeToggle";
import DeveloperCredits from "./DeveloperCredits";
import LanguageSwitcher from "./LanguageSwitcher";
import RoleBadge from "./RoleBadge";

const SettingsModal = ({ isOpen, onClose }) => {
  const { t, language } = useTranslation();
  const isPWA = useIsPWA();
  const onAdminPage = useMatch("/admin");
  const { user, isAuthenticated, logout } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const dialogRef = useRef(null);
  const titleId = useId();

  function closeSettings() {
    dialogRef.current?.close();
    setEditing(false);
    setSaved(false);
    onClose();
  }

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const { style } = document.documentElement;
    const previous = style.overflow;
    style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        closeSettings();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeSettings();
      }}
      className="settings-surface fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none
        overflow-hidden border-0 bg-black text-slate-200 shadow-2xl
        backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm
        md:left-auto md:right-0 md:w-[30rem] md:border-l md:border-slate-700"
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-800 bg-black
          pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]
          pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 md:px-5">
          <button
            type="button"
            aria-label={t.close}
            onClick={closeSettings}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl
              text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-2
              focus-visible:outline-sky-300 md:order-last md:ml-auto"
          >
            <ArrowLeft size={22} aria-hidden="true" className="md:hidden" />
            <X size={22} aria-hidden="true" className="hidden md:block" />
          </button>
          <h2 id={titleId} className="flex min-w-0 items-center gap-2 text-xl font-bold text-slate-100">
            <Settings size={21} aria-hidden="true" className="hidden shrink-0 text-slate-400 md:block" />
            {t.settingsTitle}
          </h2>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain
          pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]
          pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:px-5">
          {/* Section 1: User Profile Block */}
          {isAuthenticated && user ? (
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-3.5 space-y-3">
              {/* Discord Info Header */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/60 pb-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={
                      user.avatar_url ||
                      "https://cdn.discordapp.com/embed/avatars/0.png"
                    }
                    alt="Avatar"
                    className="size-10 shrink-0 rounded-full border border-amber-500/40"
                  />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="wrap-anywhere text-sm text-left font-bold text-amber-400">
                        {user.char_name || user.username}
                      </span>
                      <RoleBadge role={user.role} size="sm" />
                    </div>
                    <span className="wrap-anywhere text-[10px] text-slate-500 text-left font-mono">
                      @{user.username}
                    </span>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={() => { setEditing(false); setSaved(false); logout(); }}
                  className="shrink-0 px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400
                    border border-red-500/20 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  {t.logout}
                </button>
              </div>

              {editing ? (
                <ProfileIdentityForm
                  key={user.discord_id}
                  user={user}
                  onCancel={() => setEditing(false)}
                  onSaved={() => { setEditing(false); setSaved(true); }}
                />
              ) : (
                <div className="space-y-2">
                  <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-left text-xs">
                    <dt className="text-slate-400">{t.cpNameLabel}</dt>
                    <dd className="text-right font-semibold break-words">
                      {user.cp_name?.trim() || t.profileIdentity.noCp}
                    </dd>
                    <dt className="text-slate-400">{t.profileIdentity.nickname}</dt>
                    <dd className="text-right font-semibold break-words">{user.char_name || "—"}</dd>
                  </dl>
                  <button
                    type="button"
                    className="w-full rounded-lg border border-amber-500/30 px-3 py-2
                        text-xs font-bold text-amber-300
                      hover:bg-amber-500/10"
                    onClick={() => { setSaved(false); setEditing(true); }}
                  >
                    {hasProfileIdentity(user) ? t.profileIdentity.edit : t.profileIdentity.complete}
                  </button>
                  {typeof user.cp_name === "string" && user.cp_name.trim() && (
                    <Link to={partyLink(user.cp_name)} onClick={closeSettings}
                      className="flex min-h-11 items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-400/10
                        px-3 py-2 text-sm font-semibold text-sky-300 hover:bg-sky-400/20">
                      <ChartNoAxesCombined size={18} /> {t.attendancePeriod.mine} · {t.navStatistics}
                      <ChevronRight className="ml-auto" size={16} />
                    </Link>
                  )}
                  {!onAdminPage && canAccessAdmin({ isAuthenticated, user }) && (
                    <Link
                      to="/admin"
                      onClick={closeSettings}
                      className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-sky-400/30
                        bg-sky-400/10 px-3 py-2 text-sm font-semibold text-sky-300 transition-colors
                        hover:bg-sky-400/20 focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      <ShieldCheck size={18} aria-hidden="true" />
                      {t.admin.title}
                      <ChevronRight className="ml-auto" size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}
              {saved && <p role="status" className="text-xs text-emerald-300">{t.profileIdentity.saved}</p>}
            </div>
          ) : (
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-4 text-center space-y-3">
              <p className="text-xs text-slate-400">{t.loginDescription}</p>
              <button
                type="button"
                onClick={() => beginDiscordLogin()}
                className="inline-flex items-center justify-center gap-2 w-full py-2 bg-[#5865F2]
                  hover:bg-[#4752C4] text-white font-bold text-xs rounded-xl shadow-lg shadow-[#5865F2]/20 transition"
              >
                {t.loginViaDiscord}
              </button>
            </div>
          )}

          {/* Section 2: Language Switcher */}
          <LanguageSwitcher />

          <ContentBadgeToggle />

          {/* Section 3: Default Push Notification Lead Time Slider */}
          {isPWA && <AlertsSlider />}

          {/* Section 4: App & Developer Credits */}
          <AppUpdates editing={editing} />
          <DeveloperCredits />
          <p className="text-xs leading-relaxed text-slate-400">
            {language === "ua"
              ? "Застосунок рахує запуски. Після входу в System Status до 7 днів видно ваш нік, " +
                "версію, тип пристрою та режим запуску (браузер або PWA)."
              : "The app counts launches. When you sign in, System Status shows your nickname, version, " +
                "device type and launch mode (browser or PWA) for up to 7 days."}
          </p>
        </div>
      </div>
    </dialog>, document.body
  );
};

export default SettingsModal;
