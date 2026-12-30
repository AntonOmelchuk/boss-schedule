import { Calendar, ChevronLeft, ChevronRight, FlaskConical, Search, Trophy, Users } from "lucide-react";
import { useEffect, useState } from "react";

import NativeSelect from "../../../../components/UI/NativeSelect";
import { isSharedDev } from "../../../../constants/deployment";
import useTranslation from "../../../../hooks/useTranslation";
import { fetchLootHistory } from "../../../../services/lootAdmin";
import useAuthStore from "../../../../store/useAuthStore";
import LootRecordDetail from "./LootRecordDetail";

const initialFilters = () => ({ scope: isSharedDev ? "test" : "official", mode: "all", cp: "", start: "", end: "" });
const inputStyle = "w-full min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200";
const pageSize = 25;

const LootHistoryPanel = ({ view, initialOfficial = false }) => {
  const { t } = useTranslation();
  const l = t.admin.lootHistory;
  const uid = useAuthStore((state) => state.user?.discord_id);
  const startFilters = () => ({ ...initialFilters(), ...(initialOfficial ? { scope: "official" } : {}) });
  const [draft, setDraft] = useState(startFilters);
  const [filters, setFilters] = useState(startFilters);
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (!uid) return;
    const controller = new AbortController();
    setResult(null);
    setError(false);
    fetchLootHistory(uid, filters, offset, controller.signal, view)
      .then((value) => {
        if (controller.signal.aborted) return;
        if (offset && !value.records.length) {
          setOffset(Math.max(0, Math.floor((value.total - 1) / pageSize) * pageSize));
        } else setResult(value);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [uid, filters, offset, revision, view]);

  const apply = (event) => {
    event.preventDefault();
    setResult(null);
    setExpanded(null);
    setOffset(0);
    setFilters({ ...draft, cp: draft.cp.trim() });
  };
  const update = (key, value) => setDraft((old) => ({ ...old, [key]: value }));
  const switchScope = (scope) => {
    if (scope === filters.scope) return;
    setResult(null);
    setExpanded(null);
    setOffset(0);
    setDraft((old) => ({ ...old, scope }));
    setFilters((old) => ({ ...old, scope }));
  };
  const page = (step) => {
    setResult(null);
    setOffset((old) => Math.max(0, old + step * pageSize));
    setExpanded(null);
  };
  const changed = () => { setResult(null); setExpanded(null); setRevision((n) => n + 1); };
  const parties = [...(result?.parties ?? [])].sort((a, b) => b.won - a.won || b.played - a.played ||
    a.name.localeCompare(b.name));

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-2 gap-2">
        {["official", "test"].map((scope) => (
          <button key={scope} type="button" aria-pressed={filters.scope === scope} onClick={() => switchScope(scope)}
            className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm
              font-bold cursor-pointer ${filters.scope === scope ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-300"
            : "border-slate-800 bg-slate-950 text-slate-400"}`}>
            {scope === "test" ? <FlaskConical size={16} /> : <Trophy size={16} />}{l[scope]}
          </button>
        ))}
      </div>
      <form className={`grid grid-cols-2 gap-2 sm:grid-cols-3
        ${view === "analytics" ? "xl:grid-cols-4" : "xl:grid-cols-5"}`} onSubmit={apply}>
        <label className="col-span-2 text-xs text-slate-400 sm:col-span-1">
          {l.cp}
          <input className={inputStyle} maxLength={128} value={draft.cp}
            onChange={(event) => update("cp", event.target.value)} />
        </label>
        {view === "history" && <label className="text-xs text-slate-400">
          {l.mode}
          <NativeSelect className={inputStyle} wrapperClassName="w-full" value={draft.mode}
            onChange={(event) => update("mode", event.target.value)}>
            <option value="all">{l.all}</option>
            <option value="classic">{t.loot.classicMode}</option>
            <option value="weighted">{t.loot.weightedMode}</option>
          </NativeSelect>
        </label>}
        <label className="min-w-0 text-xs text-slate-400">
          {l.from}
          <input type="date" className={inputStyle} value={draft.start} max={draft.end || undefined}
            onChange={(event) => update("start", event.target.value)} />
        </label>
        <label className="min-w-0 text-xs text-slate-400">
          {l.to}
          <input type="date" className={inputStyle} value={draft.end} min={draft.start || undefined}
            onChange={(event) => update("end", event.target.value)} />
        </label>
        <button type="submit"
          className="flex items-center justify-center self-end gap-2 rounded-lg bg-slate-800 px-3 py-2
            font-semibold text-sm text-slate-100 cursor-pointer">
          <Search size={16} /> {l.apply}
        </button>
      </form>
      {!result && !error && <p role="status" className="py-6 text-center text-sm text-slate-400">{t.loading}</p>}
      {error && <div role="alert" className="flex justify-between gap-2 text-sm text-rose-300">
        {l.loadError}
        <button type="button" onClick={() => setRevision((n) => n + 1)}
          className="text-amber-300 cursor-pointer">{t.retry}</button>
      </div>}
      {result && (
        <>
          <div className="grid grid-cols-3 gap-2 text-left">
            {[[Calendar, l.counted, result.counted, "text-cyan-300"],
              [Trophy, l.lots, result.lots, "text-amber-300"],
              [Users, l.voided, result.voided, "text-rose-300"]].map(([Icon, label, count, color]) => (
              <div key={label} className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/60 p-2 sm:p-3">
                <div className="flex flex-wrap items-center gap-1 text-xs text-slate-400">
                  <Icon size={14} /> {label}
                </div>
                <p className={`mt-1 text-xl font-black tabular-nums ${color}`}>{count}</p>
              </div>
            ))}
          </div>
          {view === "analytics" ? (
            <section className="rounded-xl border border-slate-800 bg-slate-950/60">
              <table className="w-full table-fixed text-sm tabular-nums">
                <thead className="border-b border-slate-800 text-xs text-slate-400">
                  <tr>
                    <th scope="col" className="w-[40%] p-2 text-left">{l.cp}</th>
                    <th scope="col" className="w-[20%] p-2 text-right break-words">{l.played}</th>
                    <th scope="col" className="w-[20%] p-2 text-right break-words">{l.won}</th>
                    <th scope="col" className="w-[20%] p-2 text-right">{l.rate}</th>
                  </tr>
                </thead>
                <tbody>
                  {!parties.length && <tr><td colSpan={4} className="p-4 text-center text-slate-400">
                    {l.empty}
                  </td></tr>}
                  {parties.map((row) => (
                    <tr key={row.name} className="border-b border-slate-800/70 last:border-0">
                      <th scope="row" className="p-2 text-left font-semibold text-slate-100 wrap-anywhere">
                        {row.name}
                      </th>
                      <td className="p-2 text-right text-slate-200">{row.played}</td>
                      <td className="p-2 text-right font-bold text-emerald-300">{row.won}</td>
                      <td className="p-2 text-right font-bold text-cyan-300">
                        {row.played ? (row.won / row.played * 100).toFixed(1) : "0.0"}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : (
            <div className="space-y-2">
              {!result.records.length && <p className="py-5 text-center text-sm text-slate-400">{l.empty}</p>}
              {result.records.map((record) => (
                <div key={record.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                  <button type="button" aria-expanded={expanded === record.id}
                    onClick={() => setExpanded((old) => old === record.id ? null : record.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 cursor-pointer text-left">
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-slate-100">
                        {record.manual ? record.manual.draw_date : new Date(record.saved_at).toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-400">
                        {record.manual && <span className="text-amber-300">{l.manual.label} · </span>}
                        {record.mode === "weighted" ? t.loot.weightedMode : t.loot.classicMode} ·
                        {" "}{record.participants} {l.participants} · {record.lots} {l.lots}
                      </p>
                      <p className="text-xs text-amber-300 wrap-anywhere">
                        {record.winners.slice(0, 4).join(", ")}
                        {record.winners.length > 4 && ` +${record.winners.length - 4}`}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-cyan-300">
                      {record.voided ? <span className="text-rose-300">{l.voided}</span> : l.details}
                    </span>
                  </button>
                  {expanded === record.id && (
                    <LootRecordDetail key={record.id} uid={uid} scope={filters.scope} id={record.id}
                      onClose={() => setExpanded(null)} onChanged={changed} />
                  )}
                </div>
              ))}
              {result.total > pageSize && (
                <div className="flex justify-between items-center gap-2 text-sm text-slate-400">
                  <button type="button" aria-label={l.previous} disabled={!offset} onClick={() => page(-1)}
                    className="rounded-lg bg-slate-800 p-2 cursor-pointer disabled:opacity-30"><ChevronLeft /></button>
                  <span>{offset + 1}–{Math.min(offset + pageSize, result.total)} / {result.total}</span>
                  <button type="button" aria-label={l.next} disabled={offset + pageSize >= result.total}
                    onClick={() => page(1)} className="rounded-lg bg-slate-800 p-2 cursor-pointer disabled:opacity-30">
                    <ChevronRight />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default LootHistoryPanel;
