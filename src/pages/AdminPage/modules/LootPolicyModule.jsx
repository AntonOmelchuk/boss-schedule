import { Dices, Save } from "lucide-react";
import { useEffect, useState } from "react";

import useTranslation from "../../../hooks/useTranslation";
import { fetchLootPolicy, saveLootPolicy } from "../../../services/lootPolicy";
import useAuthStore from "../../../store/useAuthStore";

const LootPolicyModule = () => {
  const { t } = useTranslation();
  const labels = t.admin.lootPolicy;
  const uid = useAuthStore((state) => state.user?.discord_id);
  const [policy, setPolicy] = useState(null);
  const [minimum, setMinimum] = useState("");
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    fetchLootPolicy(controller.signal).then((value) => {
      if (controller.signal.aborted) return;
      setPolicy(value);
      setMinimum(String(value.minimum_percent));
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("loadError");
    });
    return () => controller.abort();
  }, [attempt]);

  const value = Number(minimum);
  const valid = minimum.trim() !== "" && Number.isInteger(value) && value >= 0 && value <= 100;
  const saving = status === "saving";

  async function submit(event) {
    event.preventDefault();
    if (!policy || !valid || saving || value === policy.minimum_percent) return;
    setStatus("saving");
    try {
      const saved = await saveLootPolicy(value, uid);
      setPolicy(saved);
      setMinimum(String(saved.minimum_percent));
      setStatus("saved");
    } catch {
      setStatus("saveError");
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6 space-y-4 text-left">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
        <Dices className="text-amber-400" size={22} /> {labels.title}
      </h2>
      <p role="note" className="text-xs text-amber-300">{labels.pending}</p>
      {status === "loadError" ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-rose-300 text-sm">
          {labels.loadError}
          <button className="text-amber-300 font-bold cursor-pointer" onClick={() => setAttempt((n) => n + 1)}>
            {t.retry}
          </button>
        </div>
      ) : status === "loading" ? (
        <p role="status" className="text-slate-400 text-sm">{labels.loading}</p>
      ) : policy && (
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <p className="text-xs text-slate-400">{labels.dkp}</p>
              <p className="font-black text-2xl text-cyan-400">{policy.dkp_percent}%</p>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <p className="text-xs text-slate-400">{labels.random}</p>
              <p className="font-black text-2xl text-amber-400">{policy.random_percent}%</p>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200" htmlFor="loot-minimum-percent">
              {labels.minimum}
            </label>
            <div className="flex items-center gap-2">
              <input id="loot-minimum-percent" name="minimum_percent" type="number" min={0} max={100} step={1}
                required disabled={saving} value={minimum}
                onChange={(event) => { setMinimum(event.target.value); setStatus("ready"); }}
                className="w-28 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-base text-white
                  focus:outline-amber-400" />
              <span className="text-slate-300 font-semibold">%</span>
            </div>
            <p className="text-xs text-slate-400">{labels.minimumHint}</p>
          </div>
          <p className="text-xs text-slate-400">{labels.period}</p>
          <div className="flex items-center flex-wrap gap-3">
            <button type="submit" disabled={!valid || saving || value === policy.minimum_percent}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm
                font-bold text-slate-950 disabled:opacity-50 cursor-pointer">
              <Save size={16} /> {saving ? labels.saving : labels.save}
            </button>
            {status === "saved" && <span role="status" className="text-emerald-300 text-sm">{labels.saved}</span>}
            {status === "saveError" && <span role="alert" className="text-rose-300 text-sm">{labels.saveError}</span>}
          </div>
        </form>
      )}
    </section>
  );
};

export default LootPolicyModule;
