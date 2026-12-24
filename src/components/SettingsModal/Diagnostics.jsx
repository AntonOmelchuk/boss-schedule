import { useEffect, useSyncExternalStore } from "react";
import toast from "react-hot-toast";

import { diagnostics } from "../../constants/diagnostics";
import useTranslation from "../../hooks/useTranslation";
import { watchActivity } from "../../services/activity";
import { getInstallation, setSharing } from "../../services/diagnosticPreference";
import { canReport, reportActivity } from "../../services/systemStatus";
import useAuthStore from "../../store/useAuthStore";

const eventName = "diagnostics-choice";

function listen(listener) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
  };
}

function useChoice() {
  const uid = useAuthStore((state) => state.isAuthenticated ? state.user?.discord_id : null);
  const installation = useSyncExternalStore(listen, () => canReport ? getInstallation(uid) : null);
  return { uid, installation };
}

export function ActivityReporter() {
  const { uid, installation } = useChoice();
  useEffect(() => {
    if (installation) return watchActivity(() => reportActivity(uid, installation));
  }, [uid, installation]);
  return null;
}

export function DiagnosticsSetting() {
  const { uid, installation } = useChoice();
  const { language } = useTranslation();
  const copy = diagnostics[language] || diagnostics.en;
  if (!canReport) return null;

  function choose(enabled) {
    try {
      setSharing(uid, enabled);
      window.dispatchEvent(new Event(eventName));
      if (installation && !enabled) {
        reportActivity(uid, installation, true).catch(() => toast.error(copy.removeError));
      }
    } catch {
      toast.error(copy.storageError);
    }
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-left">
      <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 font-semibold text-slate-200">
        <span className="text-sm">{copy.title}</span>
        <input type="checkbox" role="switch" checked={Boolean(installation)} aria-describedby="diagnostics-info"
          className="peer sr-only" onChange={(e) => choose(e.target.checked)} />
        <span aria-hidden="true" className="flex h-6 w-11 shrink-0 items-center rounded-full bg-slate-700 px-1
          peer-checked:bg-emerald-600 peer-focus-visible:outline-2 peer-focus-visible:outline-sky-300
          after:size-4 after:rounded-full after:bg-white motion-safe:after:transition-transform
          peer-checked:after:translate-x-5" />
      </label>
      <div id="diagnostics-info" className="space-y-1 text-xs leading-5 text-slate-400">
        <p>{uid ? copy.member : copy.guest}</p>
        <p className="text-slate-300">{copy.duration}</p>
      </div>
    </div>
  );
}
