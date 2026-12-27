import { ChevronLeft, ChevronRight, Gem, History } from "lucide-react";
import { useState } from "react";

import useTranslation from "../../../../hooks/useTranslation";
import { FULL_PARTY_SIZE } from "../../../../utils/partyAttendance";
import { matchParty } from "../../../../utils/partyDetails";
import { partyLoot } from "../../../../utils/partyLoot";
import useDashboardSnapshot from "../../useDashboardSnapshot";
import { dateLabel, labels } from "./labels";

const PAGE_SIZE = 10;

function Entries({ rows, render }) {
  const { language } = useTranslation();
  const t = labels(language);
  const [page, setPage] = useState(0);
  const pages = Math.ceil(rows.length / PAGE_SIZE);
  const index = Math.min(page, pages - 1);
  if (!rows.length) return <p className="py-4 text-sm text-slate-400">—</p>;
  return (
    <>
      <ul className="mt-3 divide-y divide-slate-800">
        {rows.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE).map((item, i) => (
          <li key={i} className="flex min-h-11 items-center gap-2 py-2 text-xs sm:text-sm">{render(item)}</li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-2 text-sm">
          <button className="cp-page" disabled={!index} onClick={() => setPage(index - 1)}>
            <ChevronLeft size={16} /> {t.previous}
          </button>
          <span className="tabular-nums text-slate-400">{index + 1} / {pages}</span>
          <button className="cp-page" disabled={index === pages - 1} onClick={() => setPage(index + 1)}>
            {t.next} <ChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}

export function EventHistory({ events }) {
  const { language } = useTranslation();
  const t = labels(language);
  const [mode, setMode] = useState("all");
  const rows = mode === "all" ? events : events.filter((row) => (row.count > 0) === (mode === "attended"));
  return (
    <section className="cp-panel">
      <h3><History />{t.history}</h3>
      <select className="mt-3 w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-950 p-2 text-sm"
        aria-label={t.history} value={mode} onChange={(event) => setMode(event.target.value)}>
        {["all", "attended", "missed"].map((key) => <option key={key} value={key}>{t[key]}</option>)}
      </select>
      <Entries key={mode} rows={rows} render={({ date, action, count }) => (
        <>
          <span className="min-w-20 text-slate-400">
            {dateLabel(date, language, { day: "numeric", month: "short", year: "2-digit" })}
          </span>
          <span className="wrap-anywhere font-semibold">{action}</span>
          <span className={`ml-auto text-right font-semibold ${count ? "text-sky-300" : "text-rose-300"}`}>
            {count ? `${count} ${t.players}` : t.absent}
          </span>
          {count >= FULL_PARTY_SIZE && <span className="text-xs text-emerald-300">9+</span>}
        </>
      )} />
    </section>
  );
}

export function LootHistory({ name, rankings, refreshId }) {
  const { t: app, language } = useTranslation();
  const t = labels(language);
  const { snapshot, busy, refresh } = useDashboardSnapshot("epic", refreshId);
  const parties = snapshot?.data.epicData.cp_distribution || [];
  const key = matchParty(parties.map((row) => row.cp_name), name);
  const { items, total, undated } = partyLoot(snapshot?.data.epicData.all_farmed_epics || [], key, rankings);
  return (
    <section className="cp-panel">
      <h3>
        <Gem />{t.loot}
        <span className="ml-auto text-xs text-slate-400">
          {rankings.period ? `${rankings.period} ${app.attendancePeriod.days}` : app.attendancePeriod.all}
        </span>
      </h3>
      {snapshot?.stale && <p className="text-xs text-amber-300">{t.stale}</p>}
      {!snapshot && (busy ? <p>{app.loading}</p> : (
        <button className="cp-page" onClick={refresh}>
          {t.offline} · {t.retry}
        </button>
      ))}
      {rankings.period > 0 && undated > 0 && (
        <p className="mt-3 text-xs text-slate-400">{t.undated} · {undated}</p>
      )}
      {snapshot && !items.length && <p className="mt-4 text-sm text-slate-400">{t.noLoot}</p>}
      {items.length > 0 && (
        <>
          <div className="mt-4 flex items-center justify-between text-sm font-bold text-amber-300">
            <span>{items.length} {t.items}</span><span>{total} GB</span>
          </div>
          <Entries key={rankings.period} rows={items} render={({ date, epic_name, price_gb }) => (
            <>
              <span className="min-w-20 text-slate-400">
                {date ? dateLabel(date, language, { day: "numeric", month: "short", year: "2-digit" }) : t.unknown}
              </span>
              <span className="font-semibold">{epic_name}</span>
              <span className="ml-auto text-amber-300">{price_gb ?? "—"} GB</span>
            </>
          )} />
        </>
      )}
    </section>
  );
}
