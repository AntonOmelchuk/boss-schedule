import { Activity, CalendarCheck, Flame, Gem, Swords, Users } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useTranslation from "../../../../hooks/useTranslation";
import { FULL_PARTY_SIZE } from "../../../../utils/partyAttendance";
import { compareParties, comparisonGradient } from "../../../../utils/partyComparison";
import { partyLink } from "../../../../utils/partyLink";
import useDashboardSnapshot from "../../useDashboardSnapshot";
import EventBadge from "../PartyDetails/EventBadge";
import { dateLabel, labels } from "../PartyDetails/labels";

function Bars({ parties, metric, period, suffix = "", rates, max, fraction }) {
  const values = parties.map((party, i) => rates ? rates[i].rate : party[metric]);
  const scale = max || Math.max(1, ...values.map((value) => value ?? 0));
  return (
    <div className="mt-4 space-y-3">
      {parties.map(({ name, color }, i) => (
        <div key={name}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm font-semibold">
            <Link className="flex min-w-0 items-center gap-2 text-slate-200 hover:underline"
              to={partyLink(name, period)}>
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
              <span className="wrap-anywhere">{name}</span>
            </Link>
            <span className="shrink-0 tabular-nums">
              {fraction && values[i] != null && (
                <span className="mr-2 text-xs text-slate-400">{fraction(rates?.[i] || parties[i])}</span>
              )}
              {values[i] == null ? "—" : values[i] + suffix}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full border border-slate-800/80 p-0.5">
            <div className="h-full rounded-full motion-safe:transition-all"
              style={{ width: (values[i] || 0) * 100 / scale + "%", backgroundImage: comparisonGradient(i) }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const attended = (row) => `${row.attended}/${row.total}`;

export default function Results({ names, history, rankings, refreshId }) {
  const { language, t: app } = useTranslation();
  const t = labels(language);
  const desktop = useMediaQuery(BREAKPOINTS.MIN_MD);
  const { snapshot, refresh, busy } = useDashboardSnapshot("epic", refreshId);
  const { parties, daily, types } = useMemo(
    () => compareParties(names, history, rankings, snapshot?.data.epicData), [names, history, rankings, snapshot],
  );
  const common = { parties, period: rankings.period };
  const date = (day) => dateLabel(day, language);
  return (
    <>
      {!rankings.events.length && <p className="cp-panel">{app.attendancePeriod.empty}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {!!rankings.events.length && <>
          <section className="cp-panel">
            <h3><CalendarCheck />{t.attendance}</h3>
            <Bars {...common} metric="attendance" max={100} suffix="%" fraction={attended} />
          </section>
          <section className="cp-panel">
            <h3><Users />{t.online}</h3>
            <Bars {...common} metric="online" max={Math.max(FULL_PARTY_SIZE, ...parties.map((p) => p.online))} />
          </section>
          <section className="cp-panel">
            <h3><Flame />{t.efficiency}</h3>
            <Bars {...common} metric="efficiency" max={100} suffix="%"
              fraction={(row) => `${row.full}/${row.attended}`} />
          </section>
        </>}
        <section className="cp-panel">
          <h3><Gem />{t.loot}</h3>
          {snapshot ? <>
            <Bars {...common} metric="value" suffix=" GB" fraction={(p) => `${p.items} ${t.items}`} />
            {snapshot.stale && <p className="text-xs text-amber-300">{t.stale}</p>}
            {!!rankings.period && parties.some((p) => p.undated > 0) &&
              <p className="mt-3 text-xs text-slate-400">{t.undated}</p>}
          </> : busy ? <p>{app.loading}</p> :
            <button className="cp-page" onClick={refresh}>{t.offline} · {t.retry}</button>}
        </section>
      </div>
      {desktop && daily.length > 0 && (
        <section className="cp-panel">
          <h3><Activity />{t.daily}</h3>
          <div className="my-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            {parties.map((p) => (
              <span key={p.name} className="inline-flex items-center gap-2 text-slate-200">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                {p.name}
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={245}>
            <LineChart data={daily} margin={{ top: 8, right: 12 }}>
              <CartesianGrid vertical={false} stroke="#1e293b" strokeDasharray="4 4" />
              <XAxis dataKey="date" tickFormatter={date} minTickGap={25} stroke="#94a3b8" fontSize={11} />
              <YAxis width={28} domain={[0, "auto"]} stroke="#94a3b8" fontSize={11} />
              <Tooltip labelFormatter={date} contentStyle={{ background: "#0f172a", borderColor: "#334155" }} />
              {parties.map((p, i) => <Line key={p.name} dataKey={`values[${i}]`} name={p.name}
                stroke={p.color} strokeWidth={2} dot={{ r: daily.length > 40 ? 1 : 3 }} isAnimationActive={false} />)}
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
      {types.length > 0 && <section className="cp-panel">
        <h3><Swords />{t.byType}</h3>
        <p className="my-3 text-xs text-slate-400">{t.warning}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {types.map(({ name, rates }) => (
            <div key={name} className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <EventBadge name={name} />
              <Bars {...common} rates={rates} max={100} suffix="%" fraction={attended} />
            </div>
          ))}
        </div>
      </section>}
    </>
  );
}
