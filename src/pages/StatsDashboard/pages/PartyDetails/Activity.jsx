import { Activity, CalendarDays, Swords } from "lucide-react";
import { useState } from "react";
import {
  Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import useTranslation from "../../../../hooks/useTranslation";
import { dateLabel, labels } from "./labels";

function DailyChart({ rows, name }) {
  const [online, setOnline] = useState(true);
  const { language } = useTranslation();
  const t = labels(language);
  const label = (day) => dateLabel(day, language);
  return (
    <section className="cp-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3><Activity />{t.progress}</h3>
        <div className="flex rounded-xl bg-slate-950 p-1">
          {[true, false].map((mode) => (
            <button key={String(mode)} type="button" aria-pressed={online === mode} onClick={() => setOnline(mode)}
              className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-slate-400
                aria-pressed:bg-sky-400/15 aria-pressed:text-sky-300 hover:text-white">
              {mode ? t.online : t.attendance}
            </button>
          ))}
        </div>
      </div>
      <p className="my-3 text-xs text-slate-400">{online ? t.compareNote : t.legend}</p>
      <div className="mb-2 flex flex-wrap gap-4 text-xs font-semibold">
        <span className="text-sky-300">● {name}</span>
        {online && <span className="text-amber-300">● {t.average}</span>}
      </div>
      {rows.length ? (
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={rows} margin={{ right: 12, top: 12 }}>
            <CartesianGrid vertical={false} stroke="#1e293b" strokeDasharray="4 4" />
            <XAxis dataKey="date" tickFormatter={label} minTickGap={32} stroke="#94a3b8" fontSize={11} />
            <YAxis width={42} domain={online ? [0, "auto"] : [0, 100]} unit={online ? "" : "%"}
              stroke="#94a3b8" fontSize={11} />
            <Tooltip labelFormatter={label} cursor={{ stroke: "#475569", fill: "#1e293b" }}
              contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }} />
            {online && <Line name={t.average} dataKey="average" stroke="#fbbf24" strokeDasharray="5 4"
              dot={rows.length < 2} isAnimationActive={false} />}
            {online ? (
              <Line name={name} dataKey="online" stroke="#38bdf8" strokeWidth={2.5}
                dot={{ r: rows.length > 40 ? 1 : 3 }} isAnimationActive={false} />
            ) : (
              <Bar dataKey="attendance" name={t.attendance} unit="%" fill="#38bdf8"
                radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      ) : <p>{t.unavailable}</p>}
    </section>
  );
}

export default function PartyActivity({ breakdown, name }) {
  const { language } = useTranslation();
  const t = labels(language);
  const { types, daily, weekdays } = breakdown;
  return (
    <>
      <DailyChart rows={daily} name={name} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="cp-panel">
          <h3><CalendarDays />{t.weekdays}</h3>
          <p className="my-3 text-xs text-slate-400">{t.legend}</p>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {weekdays.map(({ rate, total, attended }, i) => (
              <div key={i} className="text-center">
                <div className="text-xs font-semibold capitalize text-slate-300">
                  {dateLabel(`2024-01-0${i + 1}`, language, { weekday: "short" })}
                </div>
                <div className="my-2 grid h-16 place-items-center rounded-lg border border-white/10
                  text-[10px] font-bold tabular-nums text-white sm:text-sm"
                style={{ backgroundColor: rate == null ? "#151e31" : `rgb(2 132 199 / ${0.08 + rate * 0.007})` }}>
                  {rate == null ? "—" : `${rate}%`}
                </div>
                <span className="text-[10px] tabular-nums text-slate-300 sm:text-xs">
                  {total ? `${attended}/${total}` : "—"}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-slate-400">{t.warning}</p>
        </section>
        <section className="cp-panel">
          <h3><Swords />{t.byType}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {types.map(({ name, rate, attended, total }) => (
              <div key={name}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="wrap-anywhere font-semibold">{name}</span>
                  <span className="shrink-0 tabular-nums text-slate-400">
                    {attended}/{total} <b className="ml-1 text-sky-300">{rate}%</b>
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-sky-400" style={{ width: rate + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
