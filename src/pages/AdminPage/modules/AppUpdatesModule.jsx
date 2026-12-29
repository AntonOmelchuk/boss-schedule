import { RefreshCw } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import NativeSelect from "../../../components/UI/NativeSelect";
import { DEFAULT_UPDATE_POLICY, UPDATE_INTERVALS } from "../../../constants/appUpdates";
import { appUpdateTranslations } from "../../../constants/appUpdateTranslations";
import useTranslation from "../../../hooks/useTranslation";
import { saveAppUpdatePolicy } from "../../../services/appUpdatePolicy";
import useAppUpdateStore from "../../../store/useAppUpdateStore";

export default function AppUpdatesModule() {
  const { language } = useTranslation();
  const copy = appUpdateTranslations[language] || appUpdateTranslations.en;
  const { policy, policyStatus } = useAppUpdateStore();
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const settings = draft || policy || DEFAULT_UPDATE_POLICY;
  const ready = policyStatus === "ready";

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    try {
      await saveAppUpdatePolicy(settings);
      setDraft(null);
      toast.success(copy.saved);
    } catch {
      toast.error(copy.saveError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="max-w-xl space-y-5 rounded-2xl border border-slate-800 bg-slate-950 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <RefreshCw size={23} className="mt-0.5 shrink-0 text-sky-400" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold text-slate-100">{copy.adminTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{copy.adminDescription}</p>
        </div>
      </div>
      {!ready && <p role="status" className="text-sm text-amber-300">
        {policyStatus === "loading" ? copy.policyLoading : copy.policyUnavailable}
      </p>}
      <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-800 p-3">
        <span className="font-semibold text-slate-200">{copy.automatic}</span>
        <input type="checkbox" role="switch" checked={settings.enabled} disabled={!ready || saving}
          onChange={(event) => setDraft({ ...settings, enabled: event.target.checked })}
          className="size-5 shrink-0 cursor-pointer accent-sky-400 disabled:opacity-50" />
      </label>
      <div className="space-y-2">
        <label htmlFor="app-update-interval" className="text-sm font-semibold text-slate-300">{copy.interval}</label>
        <NativeSelect id="app-update-interval" name="app-update-interval" wrapperClassName="w-full"
          disabled={!ready || saving || !settings.enabled} value={settings.intervalMinutes}
          onChange={(event) => setDraft({ ...settings, intervalMinutes: Number(event.target.value) })}
          className="h-12 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 pr-10 text-slate-100">
          {UPDATE_INTERVALS.map((minutes) => <option key={minutes} value={minutes}>
            {minutes} {copy.minutes}
          </option>)}
        </NativeSelect>
      </div>
      <p className="text-xs leading-relaxed text-slate-400">{copy.adminNote}</p>
      <button type="button" disabled={!ready || !draft || saving} onClick={save}
        className="min-h-11 w-full cursor-pointer rounded-xl bg-sky-400 px-4 font-bold text-slate-950
          disabled:cursor-not-allowed disabled:opacity-50">{copy.save}</button>
    </section>
  );
}
