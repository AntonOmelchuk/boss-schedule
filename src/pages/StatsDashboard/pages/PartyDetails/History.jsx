import { ChevronLeft, ChevronRight, Gem, History } from "lucide-react";
import { useState } from "react";

import NativeSelect from "../../../../components/UI/NativeSelect";
import useTranslation from "../../../../hooks/useTranslation";
import { FULL_PARTY_SIZE, PERIODS } from "../../../../utils/partyAttendance";
import { matchParty } from "../../../../utils/partyDetails";
import { partyLoot } from "../../../../utils/partyLoot";
import useDashboardSnapshot from "../../useDashboardSnapshot";
import EventBadge from "./EventBadge";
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
          <li key={i} className="flex min-h-11 items-center gap-1 py-2 sm:gap-3 text-xs sm:text-sm">{render(item)}</li>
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
      <NativeSelect wrapperClassName="mt-3 w-full" name="event-history"
        className="w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-950 p-2 text-sm"
        aria-label={t.history} value={mode} onChange={(event) => setMode(event.target.value)}>
        {["all", "attended", "missed"].map((key) => <option key={key} value={key}>{t[key]}</option>)}
      </NativeSelect>
      <Entries key={mode} rows={rows} render={({ date, action, count }) => (
        <>
          <span className="w-16 shrink-0 text-slate-400 sm:w-24">
            {dateLabel(date, language, { day: "numeric", month: "short", year: "2-digit" })}
          </span>
          <EventBadge name={action} />
          <span className={`ml-auto text-right font-semibold
            ${count >= FULL_PARTY_SIZE ? "text-emerald-400" : count ? "text-sky-300" : "text-rose-300"}`}>
            {count ? `${count} ${t.players}` : t.absent}
          </span>
        </>
      )} />
    </section>
  );
}

export function LootHistory({ name, refreshId }) {
  const { t: app, language } = useTranslation();
  const t = labels(language);
  const { snapshot, busy, refresh } = useDashboardSnapshot("epic", refreshId);
  const [period, setPeriod] = useState(0);
  const now = Date.now();
  const end = new Date(now).toISOString().slice(0, 10);
  const start = period ? new Date(now - (period - 1) * 86400000).toISOString().slice(0, 10) : null;
  const parties = snapshot?.data.epicData.cp_distribution || [];
  const key = matchParty(parties.map((row) => row.cp_name), name);
  const { items, total, undated } = partyLoot(snapshot?.data.epicData.all_farmed_epics || [], key, { start, end });
  return (
    <section className="cp-panel">
      <h3>
        <Gem />{t.loot}
      </h3>
      <div role="group" aria-label={t.loot}
        className="mt-3 grid grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
        {PERIODS.map((days) => (
          <button key={days} type="button" aria-pressed={period === days} onClick={() => setPeriod(days)}
            className="min-h-10 cursor-pointer rounded-lg px-1 text-xs font-semibold text-slate-400
              hover:text-sky-300 aria-pressed:bg-sky-400/15 aria-pressed:text-sky-300">
            {days ? `${days} ${app.attendancePeriod.days}` : app.attendancePeriod.all}
          </button>
        ))}
      </div>
      {snapshot?.stale && <p className="text-xs text-amber-300">{t.stale}</p>}
      {!snapshot && (busy ? <p>{app.loading}</p> : (
        <button className="cp-page" onClick={refresh}>
          {t.offline} · {t.retry}
        </button>
      ))}
      {period > 0 && undated > 0 && (
        <p className="mt-3 text-xs text-slate-400">{t.undated} · {undated}</p>
      )}
      {snapshot && !items.length && <p className="mt-4 text-sm text-slate-400">{t.noLoot}</p>}
      {items.length > 0 && (
        <>
          <div className="mt-4 flex items-center justify-between text-sm font-bold text-amber-300">
            <span>{items.length} {t.items}</span><span>{total} GB</span>
          </div>
          <Entries key={period} rows={items} render={({ date, epic_name, price_gb }) => (
            <>
              <span className="w-16 shrink-0 text-slate-400 sm:w-24">
                {date ? dateLabel(date, language, { day: "numeric", month: "short", year: "2-digit" }) : t.unknown}
              </span>
              <EventBadge name={epic_name} />
              <span className="ml-auto shrink-0 text-amber-300">{price_gb ?? "—"} GB</span>
            </>
          )} />
        </>
      )}
    </section>
  );
}
