import { CheckCircle2, RefreshCw } from "lucide-react";

import { version } from "../../../package.json";
import { appUpdateTranslations } from "../../constants/appUpdateTranslations";
import useTranslation from "../../hooks/useTranslation";
import useAppUpdateStore from "../../store/useAppUpdateStore";

export default function AppUpdates({ editing }) {
  const { language } = useTranslation();
  const copy = appUpdateTranslations[language] || appUpdateTranslations.en;
  const { status, release, policy, policyStatus, check, update } = useAppUpdateStore();
  const busy = status === "checking" || status === "updating";
  const policyText = policyStatus === "loading" ? copy.policyLoading
    : policyStatus === "error" ? copy.policyUnavailable
      : policy.enabled ? copy.enabled + " · " + policy.intervalMinutes + " " + copy.minutes : copy.disabled;

  return (
    <section className="space-y-3 rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5 text-left">
      <h3 className="flex items-center gap-2 font-bold text-slate-100">
        <RefreshCw size={17} className="text-sky-400" aria-hidden="true" /> {copy.title}
      </h3>
      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-400">{copy.version}</dt>
          <dd className="font-mono font-semibold text-slate-200">v{version}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="text-slate-400">{copy.automatic}</dt>
          <dd className={policy?.enabled ? "text-emerald-300" : "text-slate-400"}>{policyText}</dd>
        </div>
      </dl>
      <p role="status" className="flex items-center gap-2 text-xs text-slate-300">
        {status === "current" && <CheckCircle2 size={16} className="text-emerald-400" aria-hidden="true" />}
        {import.meta.env.PROD ? copy[status] : copy.devNote}
        {release && status === "available" && <strong className="text-amber-300">v{release.version}</strong>}
      </p>
      <button type="button" onClick={check} disabled={busy || !import.meta.env.PROD}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl
          border border-sky-400/30 bg-sky-400/10 px-3 text-sm font-bold text-sky-300 disabled:opacity-50">
        <RefreshCw size={16} className={status === "checking" ? "animate-spin" : ""} aria-hidden="true" />
        {copy.check}
      </button>
      {release && <>
        <button type="button" onClick={update} disabled={busy || editing}
          className="min-h-11 w-full cursor-pointer rounded-xl bg-amber-400 px-3 text-sm font-bold
            text-slate-950 disabled:opacity-50">
          {status === "updating" ? copy.updating : copy.update}
        </button>
        <p className="text-xs leading-relaxed text-slate-400">{copy.reloadHint}</p>
      </>}
    </section>
  );
}
