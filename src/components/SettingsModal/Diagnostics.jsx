import { useEffect, useSyncExternalStore } from "react";
import toast from "react-hot-toast";

import { diagnostics } from "../../constants/diagnostics";
import useTranslation from "../../hooks/useTranslation";
import { watchActivity } from "../../services/activity";
import { canReport, reportActivity } from "../../services/systemStatus";
import useAuthStore from "../../store/useAuthStore";

const eventName = "diagnostics-choice";
const toastId = "diagnostics-consent";

function listen(listener) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
  };
}

function useChoice() {
  const { language } = useTranslation();
  const copy = diagnostics[language] || diagnostics.en;
  const uid = useAuthStore((state) => state.isAuthenticated ? state.user?.discord_id : null);
  const key = "diagnostics:v1:" + (uid || "guest");
  const choice = useSyncExternalStore(listen, () => {
    if (!canReport) return "off";
    try {
      return localStorage.getItem(key);
    } catch {
      return "off";
    }
  });
  const installation = choice && choice !== "off" ? choice : null;

  function choose(enabled) {
    try {
      localStorage.setItem(key, enabled ? crypto.randomUUID() : "off");
      window.dispatchEvent(new Event(eventName));
      if (installation && !enabled) {
        reportActivity(uid, installation, true).catch(() => toast.error(copy.removeError));
      }
    } catch {
      toast.error(copy.storageError);
    }
  }

  return { uid, choice, choose, installation, copy };
}

function ConsentPrompt() {
  const { uid, copy, choose } = useChoice();
  return (
    <div role="region" aria-label={copy.title}
      className="mb-24 max-w-sm rounded-2xl md:mb-0 border border-sky-500/40 bg-slate-950 p-4 text-left shadow-xl">
      <strong className="text-sm text-sky-300">{copy.title}</strong>
      <p className="mt-1 text-xs leading-5 text-slate-200">{uid ? copy.member : copy.guest}</p>
      <p className="mt-1 text-xs text-slate-400">{copy.settings}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold text-white">
        <button type="button" onClick={() => choose(false)}
          className="min-h-10 cursor-pointer rounded-lg bg-slate-800 hover:bg-slate-700">{copy.no}</button>
        <button type="button" onClick={() => choose(true)}
          className="min-h-10 cursor-pointer rounded-lg bg-sky-800 hover:bg-sky-700">{copy.yes}</button>
      </div>
    </div>
  );
}

export function ActivityReporter() {
  const { uid, choice, installation } = useChoice();
  useEffect(() => {
    if (installation) return watchActivity(() => reportActivity(uid, installation));
    if (choice !== null) return;
    const timer = setTimeout(() => {
      toast.custom(<ConsentPrompt />, { id: toastId, duration: Infinity, position: "bottom-center" });
    }, 10000);
    return () => {
      clearTimeout(timer);
      toast.remove(toastId);
    };
  }, [uid, choice, installation]);
  return null;
}

export function DiagnosticsSetting() {
  const { uid, copy, choose, installation } = useChoice();
  if (!canReport) return null;
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-left">
      <label className="flex cursor-pointer items-center justify-between gap-2 text-sm font-semibold text-slate-200">
        {copy.title}
        <span className="flex items-center gap-2 text-xs text-slate-400">
          {installation ? copy.enabled : copy.disabled}
          <input type="checkbox" checked={Boolean(installation)} aria-describedby="diagnostics-info"
            className="size-5 shrink-0 cursor-pointer accent-sky-400" onChange={(e) => choose(e.target.checked)} />
        </span>
      </label>
      <p id="diagnostics-info" className="mt-2 text-xs leading-5 text-slate-400">
        {uid ? copy.member : copy.guest}
      </p>
    </div>
  );
}
