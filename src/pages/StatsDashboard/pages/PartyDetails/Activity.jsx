import { Activity, CalendarDays, Swords } from "lucide-react";
import { useId } from "react";
import {
  Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useTranslation from "../../../../hooks/useTranslation";
import EventBadge, { eventColor } from "./EventBadge";
import { dateLabel, labels } from "./labels";

function DailyChart({ rows, name }) {
  const gradient = useId();
  const { language } = useTranslation();
  const t = labels(language);
  const label = (day) => dateLabel(day, language);
  return (
    <section className="cp-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3><Activity />{t.daily}</h3>
        <div className="flex flex-wrap gap-4 text-sm font-semibold">
          <span className="text-emerald-400">● {name}</span>
          <span className="text-amber-400">● {t.average}</span>
        </div>
      </div>
      <p className="my-3 text-left text-xs text-slate-400 sm:text-sm">{t.compareNote}</p>
      {rows.length ? (
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={rows} margin={{ right: 12, top: 12 }}>
            <CartesianGrid vertical={false} stroke="#1e293b" strokeDasharray="4 4" />
            <XAxis dataKey="date" tickFormatter={label} minTickGap={32} stroke="#94a3b8" fontSize={11} />
            <YAxis width={42} domain={[0, "auto"]}
              stroke="#94a3b8" fontSize={11} />
            <Tooltip labelFormatter={label} cursor={{ stroke: "#475569", fill: "#1e293b" }}
              contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 12 }} />
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <Area name={name} dataKey="online" stroke="#34d399" strokeWidth={2.5} fill={`url(#${gradient})`}
              dot={{ r: rows.length > 40 ? 1 : 3 }} isAnimationActive={false} />
            <Line name={t.average} dataKey="average" stroke="#fbbf24" strokeDasharray="5 4"
              dot={rows.length < 2} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      ) : <p>{t.unavailable}</p>}
    </section>
  );
}

export default function PartyActivity({ breakdown, name }) {
  const desktop = useMediaQuery(BREAKPOINTS.MIN_MD);
  const { language } = useTranslation();
  const t = labels(language);
  const { types, daily, weekdays } = breakdown;
  return (
    <>
      {desktop && <DailyChart rows={daily} name={name} />}
      <div className="grid gap-4 xl:grid-cols-[2fr_3fr]">
        <section className="cp-panel">
          <h3><CalendarDays />{t.weekdays}</h3>
          <p className="my-3 text-xs text-slate-400">{t.legend}</p>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {weekdays.map(({ rate, total, attended }, i) => (
              <div key={i} className="text-center">
                <div className="text-xs font-semibold capitalize text-slate-300">
                  {dateLabel(`2024-01-0${i + 1}`, language, { weekday: "short" })}
                </div>
                <div className="my-2 grid h-20 place-items-center rounded-lg border border-white/10
                  text-[10px] font-bold tabular-nums text-white sm:text-sm"
                style={{
                  backgroundColor: rate == null ? "#151e31" : `hsl(${Math.max(0, Math.min(100, rate)) * 1.4} 65% 29%)`,
                }}>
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
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {types.map(({ name, rate, attended, total }) => (
              <div key={name}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <EventBadge name={name} />
                  <span className="shrink-0 tabular-nums text-slate-400">
                    {attended}/{total} <b className="ml-1 text-sky-300">{rate}%</b>
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full"
                    style={{ width: rate + "%", background: eventColor(name) }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
