import {
  ArrowDownRight, ArrowUpRight, CalendarCheck, CalendarX, Check, Flame, Link2, Trophy, Users, UsersRound
} from "lucide-react";
import { useEffect, useState } from "react";

import useTranslation from "../../../../hooks/useTranslation";
import { trend } from "../../../../utils/partyDetails";
import { partyLink } from "../../../../utils/partyLink";
import { dateLabel, labels } from "./labels";

export function PartyHeading({ party }) {
  const { language } = useTranslation();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-sky-400/30
        bg-sky-400/10 text-sky-300"><UsersRound /></span>
      <div className="min-w-0 text-left">
        <h2 id="party-title" className="wrap-anywhere text-2xl font-black text-white sm:text-3xl">{party.name}</h2>
        {party.rank && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm font-semibold">
            <span className="text-sky-300">{party.points} DKP</span>
            <span className="flex items-center gap-1 text-amber-300">
              <Trophy size={14} /> {labels(language).rank} #{party.rank}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function CopyParty({ name, period, path = partyLink(name, period) }) {
  const { language } = useTranslation();
  const t = labels(language);
  const [manual, setManual] = useState(false);
  const url = new URL(path, globalThis.location.origin).href;
  const [copied, setCopied] = useState(null);
  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(null), 2200);
    return () => clearTimeout(timeout);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
    } catch {
      setManual(true);
    }
  };
  return manual ? (
    <input readOnly aria-label={t.copy} value={url} onFocus={(e) => e.target.select()}
      className="min-w-0 rounded-lg border border-slate-600 bg-slate-950 p-2 text-sm" />
  ) : (
    <button type="button" onClick={copy} aria-label={copied === url ? t.copied : t.copy} title={t.copy}
      className="ml-auto inline-flex min-h-10 shrink-0 cursor-pointer items-center
      justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-semibold
      text-slate-200 transition hover:border-sky-400/70 hover:text-sky-300">
      {copied === url ? <Check size={16} className="text-emerald-400" /> : <Link2 size={16} />}
      <span aria-live="polite" className="sr-only sm:not-sr-only">{copied === url ? t.copied : t.copy}</span>
    </button>
  );
}

export function PartySummary({ summary, period, compact = false }) {
  const { language, t: app } = useTranslation();
  const t = labels(language);
  if (!summary) return <p className="text-sm text-slate-400">{app.attendancePeriod.empty}</p>;
  const { current, previous, previousStart, previousEnd } = summary;
  const metrics = [
    ["attendance", "%", `${current.attended} / ${current.total}`, CalendarCheck, "text-sky-400"],
    ["online", "", t.players, Users, "text-emerald-400"],
    ["efficiency", "%", `${current.full} / ${current.attended}`, Flame, "text-amber-400"],
    ["missed", "", "", CalendarX, "text-rose-400"],
  ];
  return (
    <div>
      <div className={`grid grid-cols-2 gap-2 sm:gap-3 ${compact ? "" : "lg:grid-cols-4"}`}>
        {metrics.map(([key, suffix, detail, Symbol, accent]) => {
          const delta = trend(current, previous, key);
          const better = key === "missed" ? delta < 0 : delta > 0;
          const Icon = delta > 0 ? ArrowUpRight : ArrowDownRight;
          const color = better ? "text-emerald-300" : "text-rose-300";
          return (
            <div key={key} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3 text-left sm:p-5">
              <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-400 sm:text-sm">
                {t[key]}<Symbol className={`hidden size-5 sm:block ${accent}`} />
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <strong className={`text-2xl tabular-nums sm:text-3xl ${accent}`}>
                  {current[key] == null ? "—" : current[key] + suffix}
                </strong>
                {current[key] != null && <span className="text-xs text-slate-400">{detail}</span>}
              </div>
              {delta != null && (
                <span className={`mt-1 inline-flex items-center text-xs font-bold ${delta ? color : "text-slate-400"}`}>
                  {delta !== 0 && <Icon aria-hidden="true" size={15} />}
                  {delta > 0 ? "+" : ""}{delta}{suffix && ` ${t.points}`}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {period > 0 && (
        <p className="mt-2 text-xs text-slate-400">
          {previous ? `${t.compared} ${dateLabel(previousStart, language)} – ${dateLabel(previousEnd, language)} UTC`
            : t.baseline}
        </p>
      )}
    </div>
  );
}
