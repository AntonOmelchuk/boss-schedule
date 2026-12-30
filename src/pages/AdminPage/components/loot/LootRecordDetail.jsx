import { FlaskConical, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

import useTranslation from "../../../../hooks/useTranslation";
import { deleteLootTest, fetchLootRecord, voidLootRecord } from "../../../../services/lootAdmin";

const LootRecordDetail = ({ uid, scope, id, onClose, onChanged }) => {
  const { t } = useTranslation();
  const l = t.admin.lootHistory;
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reason, setReason] = useState("");
  const [acting, setActing] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setRecord(null);
    setLoading(true);
    setError(false);
    fetchLootRecord(uid, scope, id, controller.signal)
      .then((value) => { if (!controller.signal.aborted) setRecord(value); })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [uid, scope, id, revision]);

  async function act(event) {
    event.preventDefault();
    if (acting || !record || (scope === "official" && (!reason.trim() || record.voided))) return;
    if (!window.confirm(scope === "test" ? l.deleteConfirm : l.voidConfirm)) return;
    setActing(true);
    setActionError(false);
    try {
      if (scope === "test") await deleteLootTest(uid, id);
      else await voidLootRecord(uid, id, reason.trim());
      onChanged();
    } catch {
      setActionError(true);
    } finally {
      setActing(false);
    }
  }

  const draw = record?.draw;
  const weighted = draw?.weighted;
  const first = new Map((weighted?.rounds?.[0] ?? []).map(({ name, chance }) => [name.toLowerCase(), chance]));
  const points = new Map((weighted?.parties ?? []).map((party) => [party.name.toLowerCase(), party.points]));
  const percent = (chance) => Number.isFinite(chance) ? (chance * 100).toFixed(2) + "%" : "—";

  return (
    <section className="space-y-4 rounded-xl border border-slate-700 bg-black/40 p-3 sm:p-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-100">{l.details}</h3>
        <button type="button" disabled={acting} onClick={onClose} aria-label={t.close}
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 cursor-pointer"><X size={18} /></button>
      </div>
      {loading && <p role="status" className="text-sm text-slate-400">{t.loading}</p>}
      {error && <div role="alert" className="flex gap-2 text-sm text-rose-300">
        {l.loadError}
        <button type="button" onClick={() => setRevision((n) => n + 1)}
          className="text-amber-300 cursor-pointer">{t.retry}</button>
      </div>}
      {record && (
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
            <span>{record.manual ? record.manual.draw_date : new Date(record.saved_at).toLocaleString()}</span>
            <span>{draw.mode === "weighted" ? t.loot.weightedMode : t.loot.classicMode}</span>
            <span className="text-xs text-slate-400">{l.savedBy}: {record.saved_by}</span>
            {scope === "test" && <span className="flex items-center gap-1 text-violet-300">
              <FlaskConical size={14} /> {t.loot.testResult}
            </span>}
            {record.voided && <span className="font-bold text-rose-300">{l.voided}</span>}
          </div>
          {record.manual && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
              <p className="font-bold">{l.manual.label}</p>
              <p>{record.manual.reason}</p>
              <p>{l.manual.recorded}: {new Date(record.saved_at).toLocaleString()}</p>
              {draw.mode === "weighted" && <p>{l.manual.noSnapshot}</p>}
            </div>
          )}
          {record.voided && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm
              text-rose-200 wrap-anywhere">
              <p>{record.voided.reason}</p>
              <p className="mt-1 text-xs text-slate-400">
                {new Date(record.voided.at).toLocaleString()} · {record.voided.by}
              </p>
            </div>
          )}
          {weighted && (
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-cyan-300">
              <span>{weighted.week_start} — {weighted.week_end} UTC</span>
              <span>{t.loot.leaderPoints}: {weighted.reference_points} DKP</span>
              <span>{t.loot.minimumPoints}: {weighted.minimum_points} DKP ({weighted.policy.minimum_percent}%)</span>
            </div>
          )}
          <details className="rounded-lg border border-slate-800 p-3">
            <summary className="cursor-pointer font-semibold text-slate-200">
              {l.participants} · {draw.participants.length}
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {draw.participants.map((name) => (
                <div key={name} className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-900 p-2 text-sm">
                  <span className="min-w-0 wrap-anywhere text-slate-200">{name}</span>
                  {weighted && <span className="font-semibold tabular-nums text-cyan-300">
                    {points.get(name.toLowerCase())} DKP · {percent(first.get(name.toLowerCase()))}
                  </span>}
                </div>
              ))}
            </div>
          </details>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {draw.lots.map((lot, index) => (
              <div key={index} className="min-w-0 space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
                  <span>{t.loot.lotHeader} #{index + 1}</span>
                  {weighted && <span className="text-cyan-300">
                    {percent(weighted.rounds[index]?.find((entry) => entry.name === lot.winner)?.chance)}
                  </span>}
                </div>
                {lot.items.map((item, i) => <p key={i} className="text-sm text-slate-200 wrap-anywhere">
                  {item.name} × {item.count}
                </p>)}
                {lot.description && <p className="text-sm text-slate-200 wrap-anywhere">{lot.description}</p>}
                <p className="font-bold text-amber-300 wrap-anywhere">{lot.winner}</p>
                {weighted && (
                  <details className="text-xs text-slate-400">
                    <summary className="cursor-pointer">{l.chances}</summary>
                    {weighted.rounds[index]?.map(({ name, chance }) => (
                      <div key={name} className="flex justify-between gap-2 py-1">
                        <span className="wrap-anywhere">{name}</span><span>{percent(chance)}</span>
                      </div>
                    ))}
                  </details>
                )}
              </div>
            ))}
          </div>
          {!record.voided && (
            <form className="flex flex-wrap items-end gap-2 border-t border-slate-800 pt-3" onSubmit={act}>
              {scope === "official" && (
                <label className="min-w-0 flex-1 text-sm text-slate-300">
                  {l.reason}
                  <input required maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)}
                    disabled={acting} className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-950
                    px-3 py-2 text-base text-white" />
                </label>
              )}
              <button type="submit" disabled={acting || (scope === "official" && !reason.trim())}
                className="flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2
                  text-sm font-bold text-rose-300 cursor-pointer disabled:opacity-50">
                <Trash2 size={16} /> {scope === "test" ? l.deleteTest : l.voidDraw}
              </button>
              {actionError && <p role="alert" className="w-full text-sm text-rose-300">{l.actionError}</p>}
            </form>
          )}
        </>
      )}
    </section>
  );
};

export default LootRecordDetail;
